import {
  formatAnswer, rewriteAnswer, expandAnswer, reviewAnswer, generateCodeExample,
} from './answer-prompts.ts';
import {
  formatDeepDive, rewriteDeepDive, expandDeepDive, reviewDeepDive,
} from './deep-dive-prompts.ts';

export interface AdminAiConfig {
  supabaseUrl: string;
  anonKey: string;
  serviceRoleKey: string;
  geminiKey?: string;
  geminiModel?: string;
}

const allowedOrigins = new Set(['https://prismprep.dev', 'https://www.prismprep.dev', 'http://localhost:4200']);
const corsHeaders = {
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
  'Cache-Control': 'no-store',
};

const MAX_BODY = 64 * 1024;
const MAX_CONTENT = 16_000;
const MAX_RESULT = 24_000;

async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  if (!req.body) return null;
  const reader = req.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const item of parts) {
    bytes.set(item, offset);
    offset += item.byteLength;
  }
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

export function buildPrompt(body: Record<string, unknown>): string | null {
  const { field, action, content, question, language } = body;
  if (typeof content !== 'string' || content.length > MAX_CONTENT ||
      (field !== 'answer' && field !== 'deepDive')) return null;
  if (field === 'answer') {
    if (action === 'format' && content.trim()) return formatAnswer(content);
    if (action === 'rewrite' && content.trim()) return rewriteAnswer(content);
    if (action === 'expand' && content.trim()) return expandAnswer(content);
    if (action === 'review' && content.trim()) return reviewAnswer(content);
    if (action === 'code' && typeof question === 'string' && question.trim() && question.length <= 2_000 &&
        typeof language === 'string' && /^[\w+#. -]{1,32}$/.test(language)) {
      return generateCodeExample(question, language);
    }
    return null;
  }
  if (!content.trim()) return null;
  if (action === 'format') return formatDeepDive(content);
  if (action === 'rewrite') return rewriteDeepDive(content);
  if (action === 'expand') return expandDeepDive(content);
  if (action === 'review') return reviewDeepDive(content);
  return null;
}

function candidateText(data: unknown): string {
  const candidate = data as { candidates?: { finishReason?: string; content?: { parts?: { text?: unknown; thought?: boolean }[] } }[] };
  const first = candidate?.candidates?.[0];
  // Never return hidden thinking or partial output that could overwrite an answer.
  if (first?.finishReason !== 'STOP') return '';
  return first.content?.parts?.filter(part => !part.thought && typeof part.text === 'string')
    .map(part => part.text).join('').trim() ?? '';
}

export function createAdminAiHandler(config: AdminAiConfig, request = fetch) {
  return async (req: Request): Promise<Response> => {
    const origin = req.headers.get('origin');
    const originAllowed = !origin || allowedOrigins.has(origin);
    const headers: Record<string, string> = {
      ...corsHeaders, 'Content-Type': 'application/json',
      ...(origin && originAllowed ? { 'Access-Control-Allow-Origin': origin } : {}),
    };
    const send = (status: number, body: Record<string, unknown>) =>
      new Response(JSON.stringify(body), { status, headers });
    if (!originAllowed) return send(403, { error: 'origin_not_allowed' });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (req.method !== 'POST') return send(405, { error: 'method_not_allowed' });

    // The gateway verification is not sufficient: legacy API keys may pass it.
    const bearer = req.headers.get('authorization');
    if (!bearer || !/^Bearer [^ ]+$/.test(bearer)) return send(401, { error: 'authentication_required' });
    if (!config.supabaseUrl || !config.anonKey || !config.serviceRoleKey) return send(503, { error: 'unavailable' });
    try {
      const userHeaders = { apikey: config.anonKey, Authorization: bearer };
      const userRes = await request(config.supabaseUrl + '/auth/v1/user', {
        headers: userHeaders, signal: AbortSignal.timeout(5_000),
      });
      if (!userRes.ok) return send(401, { error: 'authentication_required' });
      const user = await userRes.json() as { id?: unknown };
      if (typeof user.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(user.id)) return send(401, { error: 'authentication_required' });

      // Under this caller's RLS context, query the server-owned profile role.
      const params = new URLSearchParams({ select: 'role', id: 'eq.' + user.id, limit: '1' });
      const roleRes = await request(config.supabaseUrl + '/rest/v1/profiles?' + params, {
        headers: userHeaders, signal: AbortSignal.timeout(5_000),
      });
      if (!roleRes.ok) return send(403, { error: 'admin_required' });
      const roles = await roleRes.json() as { role?: string }[];
      if (roles[0]?.role !== 'admin') return send(403, { error: 'admin_required' });

      const body = await readBody(req);
      if (!body) return send(400, { error: 'invalid_body' });
      const model = config.geminiModel ?? '';
      const configured = Boolean(config.geminiKey && /^[\w.-]{1,100}$/.test(model));
      if (body['type'] === 'status') return send(200, { available: configured });
      if (body['type'] !== 'generate') return send(400, { error: 'unsupported_action' });
      if (!configured || !config.geminiKey) return send(503, { error: 'unavailable' });
      const prompt = buildPrompt(body);
      if (!prompt) return send(400, { error: 'invalid_content' });

      const quotaRes = await request(config.supabaseUrl + '/rest/v1/rpc/reserve_admin_ai_quota', {
        method: 'POST',
        headers: { apikey: config.serviceRoleKey, Authorization: 'Bearer ' + config.serviceRoleKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_user_id: user.id }),
        signal: AbortSignal.timeout(5_000),
      });
      if (!quotaRes.ok) return send(503, { error: 'unavailable' });
      if (await quotaRes.json() !== true) return send(429, { error: 'rate_limit' });

      // The key stays in an HTTP header and no raw upstream errors are exposed.
      const upstream = await request('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
        method: 'POST',
        headers: { 'x-goog-api-key': config.geminiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 4096, candidateCount: 1 },
        }),
        signal: AbortSignal.timeout(30_000),
      });
      if (upstream.status === 429) return send(429, { error: 'rate_limit' });
      if (!upstream.ok) return send(502, { error: 'provider_error' });
      let result = candidateText(await upstream.json());
      if (body['action'] === 'code') {
        // The editor stores source, not a Markdown code fence.
        const fence = result.match(/^\s*```[\w+#.-]*[ \t]*\r?\n([\s\S]*?)\r?\n```\s*$/);
        if (fence?.[1]) result = fence[1];
      }
      if (!result || result.length > MAX_RESULT) return send(502, { error: 'empty_or_incomplete_response' });
      return send(200, { result });
    } catch {
      return send(503, { error: 'unavailable' });
    }
  };
}
