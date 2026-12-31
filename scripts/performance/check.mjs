// Production browser regression suite. Run after npm run build.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../', import.meta.url));
const build = resolve(process.env.PRISM_BUILD_DIR ?? resolve(root, 'dist/interview-prep-angular/browser'));
const output = resolve(process.env.PRISM_REPORT_DIR ?? resolve(root, 'test-results/performance'));
const runs = Number(process.env.PRISM_RUNS ?? 3);
assert.ok(Number.isInteger(runs) && runs >= 3 && runs % 2 === 1, 'PRISM_RUNS must be an odd number ≥3');
const mode = process.env.PRISM_MODE ?? 'all';
assert.ok(['all', 'flows', 'lighthouse'].includes(mode), 'Invalid PRISM_MODE');
const chromePath = process.env.CHROME_PATH ?? chromium.executablePath();
const chromeFlags = ['--headless', ...(process.env.PRISM_CHROME_FLAGS ?? '').split(/\s+/).filter(Boolean)];
const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const budgets = { score: 90, lcpMs: 2500, tbtMs: 600, cls: 0.1, searchMs: 3000, readerMs: 2000, navigationMs: 2000, studyScriptKiB: 270 };
const results = { targetScore: 100, budgets, flows: [], lighthouse: {} };
const errors = [];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.ico': 'image/x-icon', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

// Serve the real built files and production CSP, with compressed text assets.
// Local audits are deliberately isolated from public CDN latency.
async function serveBuild() {
  const config = JSON.parse(await readFile(resolve(root, 'vercel.json'), 'utf8'));
  const commonHeaders = config.headers.find(entry => entry.source === '/(.*)').headers;
  const pathRedirects = new Map((config.redirects ?? []).filter(entry => entry.permanent && !entry.has).map(entry => [entry.source, entry.destination]));
  const cache = new Map();
  const server = createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url, 'http://localhost');
      const redirectTarget = pathRedirects.get(reqUrl.pathname);
      if (redirectTarget) {
        res.writeHead(301, { Location: redirectTarget + reqUrl.search }).end();
        return;
      }
      let file = resolve(build, '.' + decodeURIComponent(reqUrl.pathname));
      if (file !== build && !file.startsWith(build + sep)) return res.writeHead(403).end();
      try { if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html'); }
      catch {
        const path = reqUrl.pathname;
        if (!/^\/(?:question\/[a-z0-9-]+(?:\/[a-z0-9-]+)?|[a-z0-9-]+)$/.test(path)) return res.writeHead(404).end();
        file = resolve(build, 'index.csr.html');
      }
      if (!cache.has(file)) {
        const plain = await readFile(file);
        const mime = MIME[extname(file)] ?? 'application/octet-stream';
        cache.set(file, { plain, mime, compressed: /^(text\/|application\/(javascript|json|xml))/.test(mime) ? gzipSync(plain) : null });
      }
      const { plain, mime, compressed } = cache.get(file);
      const zip = compressed && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
      for (const { key, value } of commonHeaders) {
        // Loopback HTTP has no TLS redirect. All other production security
        // directives, including exact script hashes, remain in force.
        if (key.toLowerCase() === 'strict-transport-security') continue;
        res.setHeader(key, key.toLowerCase() === 'content-security-policy'
          ? value.replace(/;\s*upgrade-insecure-requests\s*;?/g, '') : value);
      }
      res.setHeader('Content-Type', mime);
      res.setHeader('Cache-Control', file.includes('/catalog-snapshots/') ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate');
      res.setHeader('Vary', 'Accept-Encoding');
      if (zip) res.setHeader('Content-Encoding', 'gzip');
      const body = zip ? compressed : plain;
      res.setHeader('Content-Length', body.length);
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
    }
  });
  await new Promise((ok, fail) => { server.once('error', fail); server.listen(0, '127.0.0.1', ok); });
  return { server, origin: 'http://127.0.0.1:' + server.address().port };
}

const snapshotRequest = url => new URL(url).pathname.startsWith('/catalog-snapshots/');
const fullCatalogueRequest = url => /\/rest\/v1\/(questions|sections|categories)$/.test(new URL(url).pathname);
const paint = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
async function ready(page) {
  await page.locator('.adaptive-shell:not(.adaptive-shell--prerender)').waitFor({ timeout: 30000 });
}
async function contextFor(browser, width) {
  return browser.newContext({ viewport: { width, height: 844 }, isMobile: width < 600, hasTouch: width < 600 });
}
function observe(page) {
  const requests = [], consoleErrors = [];
  page.on('request', req => requests.push(req.url()));
  page.on('pageerror', error => consoleErrors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  return { requests, consoleErrors };
}

async function studyFlow(browser, origin, width, run) {
  const context = await contextFor(browser, width);
  const page = await context.newPage();
  const { requests, consoleErrors } = observe(page);
  try {
    const snapshotPromise = page.waitForResponse(res => snapshotRequest(res.url()) && res.ok());
    const revisionPromise = page.waitForResponse(res => res.url().includes('/rpc/catalog_revision') && res.request().method() === 'POST', { timeout: 30000 });
    await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
    const snapshot = await (await snapshotPromise).json();
    assert.ok(snapshot.questions?.length > 0, 'Expected complete study snapshot');
    await ready(page);
    const revisionResponse = await revisionPromise;
    assert.ok(revisionResponse.ok(), 'Catalogue revision request did not succeed');
    assert.equal(await revisionResponse.json(), snapshot.revision, 'Catalogue changed since this build; rebuild before measuring');
    await page.locator('app-question-card').first().waitFor();

    const categories = new Map(snapshot.categories.map(cat => [cat.id, cat.title]));
    const query = 'de';
    const matches = snapshot.questions.filter(q => [q.question, q.answer, categories.get(q.category_id)].some(text => text?.toLowerCase().includes(query)));
    assert.ok(matches.length > 50, 'A broad French search must exercise a substantial result list');
    const mobile = width < 600;
    const cdp = mobile ? await context.newCDPSession(page) : null;
    if (cdp) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const searchAt = performance.now();
    await page.locator('#search-input').fill(query);
    const rows = page.locator('.result-trigger');
    await rows.nth(matches.length - 1).waitFor({ state: 'attached', timeout: 30000 });
    await paint(page);
    const searchMs = performance.now() - searchAt;
    assert.equal(await rows.count(), matches.length, 'Search omitted results');
    assert.equal(await page.locator('app-question-card').count(), 0, 'Collapsed search must not render full cards');
    if (cdp) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    const target = matches.find((q, index) => index >= 20 && q.deepDiveHref);
    assert.ok(target, 'Search fixture must include a non-first article');
    const row = page.locator(`.result-trigger[data-search-question-id="${target.id}"]`);
    await row.scrollIntoViewIfNeeded();
    await row.click();
    const card = page.locator('app-search-results app-question-card');
    await card.waitFor();
    assert.equal(await card.count(), 1, 'Expanding must mount exactly one card');
    assert.equal(await card.getAttribute('data-question-id'), target.id);
    const note = page.locator('textarea[placeholder*="notes"]');
    await card.getByRole('button', { name: 'Ajouter aux favoris' }).click();
    await card.getByRole('button', { name: 'Retirer des favoris' }).waitFor();
    await card.getByText('Note', { exact: true }).click();
    await note.waitFor();
    await note.fill('Note de vérification locale');
    const readerLink = card.getByText('Deep Dive', { exact: true });
    await readerLink.scrollIntoViewIfNeeded();
    await paint(page);
    const before = await readerLink.boundingBox();
    const readerAt = performance.now();
    await readerLink.click();
    await page.locator('.deep-dive-body p:visible').first().waitFor({ timeout: 30000 });
    await paint(page);
    const readerMs = performance.now() - readerAt;
    await page.locator('button[aria-label="Fermer le Deep Dive"]:visible').first().click();
    await page.waitForURL(url => url.pathname === '/' && url.searchParams.get('q') === query);
    await card.waitFor();
    await readerLink.waitFor();
    // Wait for the drawer/modal transition to finish without animating a new scroll.
    const restoreDeadline = performance.now() + 5000;
    let after;
    do {
      await paint(page);
      after = await readerLink.boundingBox();
      if (after && Math.abs(after.y - before.y) < 4) break;
      await page.waitForTimeout(50);
    } while (performance.now() < restoreDeadline);
    assert.ok(after && Math.abs(after.y - before.y) < 4, 'Reader did not restore the original scroll position');
    assert.equal(await note.inputValue(), 'Note de vérification locale');
    assert.equal(await card.getAttribute('data-question-id'), target.id);
    await card.getByRole('button', { name: 'Retirer des favoris' }).waitFor();

    assert.equal(new Set(requests.filter(snapshotRequest)).size, 2, 'Only catalogue and selected article should be requested');
    const snapshotTransfers = await page.evaluate(() => performance.getEntriesByType('resource')
      .filter(entry => new URL(entry.name).pathname.startsWith('/catalog-snapshots/') && entry.transferSize > 0));
    assert.ok(snapshotTransfers.length <= 2, 'The browser downloaded a public snapshot more than once');
    assert.ok(!requests.some(fullCatalogueRequest), 'Matching catalogue revision triggered redundant downloads');
    assert.deepEqual(consoleErrors, [], 'Uncaught browser or CSP errors');
    const metrics = { width, run, results: matches.length, searchMs: Math.round(searchMs), readerMs: Math.round(readerMs) };
    results.flows.push(metrics);
    console.log('Study flow:', metrics);
  } finally {
    await context.close();
  }
}

async function navigationFlow(browser, origin, width, run) {
  const context = await contextFor(browser, width);
  const page = await context.newPage();
  const { consoleErrors } = observe(page);
  try {
    await page.goto(origin + '/java', { waitUntil: 'domcontentloaded' });
    await ready(page);
    const at = performance.now();
    if (width < 600) await page.locator('.compact-cat-trigger').click();
    else if (width < 840) await page.locator('.medium-cat-trigger').click();
    const picker = page.locator(width < 600 ? 'app-category-picker-sheet' : 'app-interview-drawer-content');
    const gitLink = picker.locator('a[href="/git"]');
    await gitLink.waitFor();
    assert.equal(await gitLink.locator('.category-symbol').innerText(), 'account_tree');
    assert.equal(await gitLink.locator('.category-symbol').getAttribute('aria-hidden'), 'true');
    await gitLink.click();
    await page.waitForURL(url => url.pathname === '/git');
    // A URL change alone is insufficient: wait for the new section/card.
    await page.locator('app-question-card[data-question-id^="git-"]').first().waitFor();
    await paint(page);
    const navigationMs = Math.round(performance.now() - at);
    const headingIcon = page.locator('app-study-header .category-symbol');
    assert.equal(await headingIcon.innerText(), 'account_tree');
    assert.ok(await headingIcon.evaluate(icon => icon.classList.contains('icon-filled')));


    // Scroll and click exactly once; catches lost interactions in deferred blocks.
    const last = page.locator('app-question-card').last();
    const id = await last.getAttribute('data-question-id');
    await last.scrollIntoViewIfNeeded();
    await last.getByRole('button', { name: 'Ajouter aux favoris' }).click();
    await last.getByRole('button', { name: 'Retirer des favoris' }).waitFor({ timeout: 5000 });
    await last.getByText('Note', { exact: true }).click();
    const note = page.locator('textarea[placeholder*="notes"]');
    await note.waitFor();
    await note.fill('Progression conservée');
    // Persist through the app's normal debounced save rather than setting storage directly.
    await page.waitForTimeout(800);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await ready(page);
    const saved = page.locator(`app-question-card[data-question-id="${id}"]`);
    await saved.scrollIntoViewIfNeeded();
    await saved.getByRole('button', { name: 'Retirer des favoris' }).waitFor();
    await saved.getByText('Note', { exact: true }).click();
    await note.waitFor();
    assert.equal(await note.inputValue(), 'Progression conservée');
    assert.deepEqual(consoleErrors, []);
    results.flows.push({ width, run, navigationMs, restoredProgress: true });
    console.log('Navigation + returning learner:', { width, run, navigationMs });
  } finally { await context.close(); }
}

async function returningLearner(browser, origin) {
  const context = await contextFor(browser, 390);
  // Observe the actual server node as the document is parsed, before bootstrap.
  // Keeping the same node is stronger evidence than checking a CSS label.
  await context.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const shell = document.querySelector('app-interview-shell[ngh]');
      if (shell) { window.__prismServerShell = shell; observer.disconnect(); }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  const page = await context.newPage();
  const { consoleErrors } = observe(page);
  try {
    await page.goto(origin + '/git', { waitUntil: 'domcontentloaded' });
    await ready(page);
    const cards = page.locator('app-question-card');
    await cards.nth(1).waitFor();
    const ids = await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-question-id')));
    const shuffled = ids.toReversed();
    const id = shuffled[0];
    // Device-local fixture only; no real accounts, credentials or remote writes.
    await page.evaluate(({ id, shuffled }) => {
      localStorage.setItem('prism-local-stack', JSON.stringify(['git']));
      localStorage.setItem('prism-last-category', JSON.stringify('git'));
      localStorage.setItem('shuffled-ids', JSON.stringify(shuffled));
      localStorage.setItem('prism.study.v1.guest', JSON.stringify({
        bookmarks: [id], viewed: [id], revealed: [], pending: [],
        notes: { [id]: { text: 'Note de reprise', updatedAt: new Date().toISOString() } },
      }));
    }, { id, shuffled });
    for (const route of ['/git', '/']) {
      await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
      await ready(page);
      await page.getByRole('button', { name: 'Retirer de Ma stack' }).waitFor();
      await page.locator(`app-question-card[data-question-id="${id}"] .viewed-tag`).waitFor({ state: 'attached' });
      // The restored viewed record may change the selected first unread section;
      // the remaining cards in this section still honor the saved shuffle.
      const current = await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-question-id')));
      const expected = shuffled.filter(item => current.includes(item));
      assert.ok(expected.length > 1, 'Returning learner lost the expected reading section');
      assert.deepEqual(current.filter(item => shuffled.includes(item)), expected, 'Shuffle was discarded on returning learner navigation');
      const saved = page.locator(`app-question-card[data-question-id="${id}"]`);
      await saved.scrollIntoViewIfNeeded();
      await saved.getByRole('button', { name: 'Retirer des favoris' }).waitFor();
      await saved.getByText('Note', { exact: true }).click();
      const note = page.locator('textarea[placeholder*="notes"]');
      await note.waitFor();
      assert.equal(await note.inputValue(), 'Note de reprise');
      assert.ok(await page.evaluate(() => window.__prismServerShell === document.querySelector('app-interview-shell')), 'Returning learner replaced prerendered shell instead of hydrating it');
      await page.getByRole('heading', { name: /Git & Pratiques/ }).first().waitFor();
    }
    assert.deepEqual(consoleErrors, []);
    results.flows.push({ width: 390, hydratedReturningLearner: true });
    console.log('Returning learner: same static shell, pinned category, order, progress and note retained on /git and /');
  } finally { await context.close(); }
}

async function directReader(browser, origin) {
  const context = await contextFor(browser, 390);
  const page = await context.newPage();
  const { requests, consoleErrors } = observe(page);
  try {
    await page.goto(origin + '/question/git-v7-ignore', { waitUntil: 'domcontentloaded' });
    await ready(page);
    await page.locator('.deep-dive-body p:visible').first().waitFor({ timeout: 30000 });
    assert.match(await page.locator('.deep-dive-body:visible').innerText(), /\.gitignore/);
    assert.equal(new Set(requests.filter(snapshotRequest)).size, 2, 'Direct reading should fetch only catalogue and requested article');
    assert.deepEqual(consoleErrors, []);
  } finally { await context.close(); }
}

async function runLighthouse(origin, route, label) {
  const path = resolve(output, label);
  const args = [fileURLToPath(new URL('./node_modules/lighthouse/cli/index.js', import.meta.url)), origin + route,
    '--output=json', '--output=html', '--output-path=' + path, '--chrome-flags=' + chromeFlags.join(' '),
    '--port=0', '--throttling-method=simulate', '--quiet'];
  await new Promise((ok, fail) => {
    const child = spawn(process.execPath, args, { stdio: 'inherit', env: { ...process.env, CHROME_PATH: chromePath } });
    child.on('error', fail);
    child.on('exit', code => code === 0 ? ok() : fail(new Error('Lighthouse exited ' + code)));
  });
  const report = JSON.parse(await readFile(path + '.report.json', 'utf8'));
  assert.ok(!report.runtimeError, JSON.stringify(report.runtimeError));
  assert.ok(report.categories.performance?.score != null, 'No mobile performance score');
  assert.equal(report.configSettings.formFactor, 'mobile');
  assert.equal(report.audits['errors-in-console']?.score, 1, 'Lighthouse detected console errors');
  const get = name => report.audits[name]?.numericValue;
  // Measure only first-party script transfer in a fresh extension-free context.
  // This guard catches eager-loading the SDK or optional view features again.
  const source = new URL(origin).origin;
  const scriptBytes = report.audits['network-requests'].details.items
    .filter(item => item.resourceType === 'Script' && new URL(item.url).origin === source)
    .reduce((sum, item) => sum + item.transferSize, 0);
  assert.ok(scriptBytes > 0, 'No first-party script transfer measurements');
  const run = {
    score: Math.round(report.categories.performance.score * 100),
    lcpMs: Math.round(get('largest-contentful-paint')),
    tbtMs: Math.round(get('total-blocking-time')),
    cls: get('cumulative-layout-shift'),
    fcpMs: Math.round(get('first-contentful-paint')),
    speedIndexMs: Math.round(get('speed-index')),
    transferBytes: report.audits['total-byte-weight']?.numericValue,
    scriptKiB: Math.round(scriptBytes / 1024),
    benchmarkIndex: report.environment?.benchmarkIndex,
    accessibility: Math.round(report.categories.accessibility.score * 100),
    bestPractices: Math.round(report.categories['best-practices'].score * 100),
    seo: Math.round(report.categories.seo.score * 100),
  };
  assert.ok(Object.values(run).every(Number.isFinite), 'Missing Lighthouse measurements');
  return run;
}

function gate(value, limit, message, higherIsBetter = false) {
  if (higherIsBetter ? value < limit : value > limit) errors.push(`${message}: ${value} (budget ${higherIsBetter ? '≥' : '≤'} ${limit})`);
}

await mkdir(output, { recursive: true });
let local;
try {
  local = process.env.PRISM_BASE_URL ? null : await serveBuild();
  const origin = process.env.PRISM_BASE_URL?.replace(/\/$/, '') ?? local.origin;
  results.origin = origin;
  if (mode !== 'lighthouse') {
    const browser = await chromium.launch({ executablePath: chromePath, args: chromeFlags });
    try {
      for (let i = 1; i <= runs; i++) {
        await studyFlow(browser, origin, 390, i);
        await navigationFlow(browser, origin, 390, i);
      }
      await studyFlow(browser, origin, 1280, 1);
      await navigationFlow(browser, origin, 768, 1);
      await navigationFlow(browser, origin, 1280, 1);
      await directReader(browser, origin);
      await returningLearner(browser, origin);
    } finally { await browser.close(); }
    for (const name of ['searchMs', 'readerMs', 'navigationMs']) {
      const values = results.flows.filter(flow => flow.width === 390 && name in flow).map(flow => flow[name]);
      gate(median(values), budgets[name], 'Median mobile ' + name);
    }

  }
  if (mode !== 'flows') {
    // Sequential cold Lighthouse loads, never concurrent. Keep every run, not
    // the best score. Use multiple runs to mitigate normal machine variance.
    for (const [label, route] of Object.entries({ home: '/', java: '/java', 'deep-dive': '/question/git-v7-ignore' })) {
      const samples = [];
      results.lighthouse[label] = { route, samples };
      for (let i = 1; i <= runs; i++) {
        const sample = await runLighthouse(origin, route, `${label}-${i}`);
        samples.push(sample);
        console.log(label, i, sample);
      }
      const summary = Object.fromEntries(Object.keys(samples[0]).map(key => [key, median(samples.map(r => r[key]))]));
      results.lighthouse[label].median = summary;
      for (const field of ['score', 'lcpMs', 'tbtMs', 'cls']) gate(summary[field], budgets[field], label + ' median ' + field, field === 'score');
      if (label !== 'deep-dive') gate(summary.scriptKiB, budgets.studyScriptKiB, label + ' median first-party script KiB');
      for (const field of ['accessibility', 'bestPractices', 'seo']) gate(summary[field], 100, label + ' median ' + field, true);
    }
  }
} catch (error) {
  errors.push(error.stack ?? String(error));
} finally {
  if (local) await new Promise(resolve => local.server.close(resolve));
  results.errors = errors;
  await writeFile(resolve(output, 'summary.json'), JSON.stringify(results, null, 2) + '\n');
}
console.log('Performance report:', output);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
