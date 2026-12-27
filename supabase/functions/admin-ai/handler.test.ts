import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminAiHandler, buildPrompt } from './handler.ts';

const uid = '10000000-0000-4000-a000-000000000001';
const config = {
  supabaseUrl: 'https://local.example',
  anonKey: 'test-public-key',
  serviceRoleKey: 'test-service-key',
  geminiKey: 'test-provider-key',
  geminiModel: 'test-model',
};
const requestBody = { type: 'generate', field: 'answer', action: 'rewrite', content: 'Example question' };
function request(body: Record<string, unknown> = requestBody, authenticated = true) {
  return new Request('https://local.example/functions/v1/admin-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(authenticated ? { Authorization: 'Bearer test-jwt' } : {}) },
    body: JSON.stringify(body),
  });
}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });

function mock(role = 'admin', allowed = true, finish = 'STOP', output = 'Safe output') {
  const calls: string[] = [];
  const fetcher: typeof fetch = async (input, opts) => {
    const url = String(input);
    calls.push(url);
    if (url.endsWith('/auth/v1/user')) return json({ id: uid });
    if (url.includes('/rest/v1/profiles')) {
      assert.equal(new Headers(opts?.headers).get('Authorization'), 'Bearer test-jwt');
      return json([{ role }]);
    }
    if (url.endsWith('/rpc/reserve_admin_ai_quota')) {
      assert.equal(new Headers(opts?.headers).get('apikey'), config.serviceRoleKey);
      return json(allowed);
    }
    assert.equal(new Headers(opts?.headers).get('x-goog-api-key'), config.geminiKey);
    return json({ candidates: [{ finishReason: finish, content: { parts: [{ text: 'secret', thought: true }, { text: output }] } }] });
  };
  return { calls, fetcher };
}

test('unauthenticated callers never reach auth or provider', async () => {
  const { calls, fetcher } = mock();
  const res = await createAdminAiHandler(config, fetcher)(request(requestBody, false));
  assert.equal(res.status, 401);
  assert.equal(calls.length, 0);
});

test('non-admin cannot consume quota or call provider', async () => {
  const { calls, fetcher } = mock('user');
  const res = await createAdminAiHandler(config, fetcher)(request());
  assert.equal(res.status, 403);
  assert.equal(calls.length, 2);
});

test('status does not call provider, even with configured secret', async () => {
  const { calls, fetcher } = mock();
  const handler = createAdminAiHandler(config, fetcher);
  assert.deepEqual(await (await handler(request({ type: 'status' }))).json(), { available: true });
  assert.equal(calls.length, 2);
  const missing = createAdminAiHandler({ ...config, geminiKey: '' }, fetcher);
  assert.deepEqual(await (await missing(request({ type: 'status' }))).json(), { available: false });
});

test('quota denial stops before provider call', async () => {
  const { calls, fetcher } = mock('admin', false);
  const res = await createAdminAiHandler(config, fetcher)(request());
  assert.equal(res.status, 429);
  assert.equal(calls.length, 3);
});

test('authorized admin receives only completed output; no thinking content', async () => {
  const { fetcher } = mock();
  const res = await createAdminAiHandler(config, fetcher)(request());
  assert.deepEqual(await res.json(), { result: 'Safe output' });
  const partial = mock('admin', true, 'MAX_TOKENS');
  assert.equal((await createAdminAiHandler(config, partial.fetcher)(request())).status, 502);
});

test('reject arbitrary prompts, unsupported actions and oversized inputs', () => {
  assert.equal(buildPrompt({ ...requestBody, action: 'constructor' }), null);
  assert.equal(buildPrompt({ ...requestBody, field: 'deepDive', action: 'code' }), null);
  assert.equal(buildPrompt({ ...requestBody, content: 'x'.repeat(16_001) }), null);
});

test('code suggestions strip enclosing fences and review requests require full revised text', async () => {
  const { fetcher } = mock('admin', true, 'STOP', '```ts\nlet x = 1;\n```');
  const handler = createAdminAiHandler(config, fetcher);
  const body = { ...requestBody, action: 'code', question: 'example', language: 'typescript' };
  assert.deepEqual(await (await handler(request(body))).json(), { result: 'let x = 1;' });
  assert.match(buildPrompt({ ...requestBody, action: 'review' })!, /complete revised answer/);
  assert.match(buildPrompt({ ...requestBody, action: 'review', field: 'deepDive' })!, /complete revised deep-dive/);
});
