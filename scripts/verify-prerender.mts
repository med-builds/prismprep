import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import type { Catalog } from '../src/app/features/interview/data/catalog';
import { questionUrlPath } from '../src/app/shared/utils/slug';

const root = 'dist/interview-prep-angular/browser';
const catalog = JSON.parse(readFileSync('.prism-prerender/catalog.json', 'utf8')) as Catalog;
const { href } = JSON.parse(readFileSync('.prism-prerender/catalog-file.json', 'utf8')) as { href: string };
const snapshot = readFileSync(resolve(root, '.' + href), 'utf8');
const studyCatalog = JSON.parse(snapshot) as Catalog;
const restored = { ...studyCatalog, questions: studyCatalog.questions.map(({ deepDiveHref, ...question }) => {
  if (!deepDiveHref) return question;
  assert.match(deepDiveHref, /^\/catalog-snapshots\/[a-f0-9]{64}\.json$/);
  const body = readFileSync(resolve(root, '.' + deepDiveHref), 'utf8');
  assert.equal(deepDiveHref, '/catalog-snapshots/' + createHash('sha256').update(body).digest('hex') + '.json');
  return { ...question, deep_dive: JSON.parse(body) };
}) };
assert.deepEqual(restored, catalog);
assert.equal(href, '/catalog-snapshots/' + createHash('sha256').update(snapshot).digest('hex') + '.json');
const sitemap = readFileSync(resolve(root, 'sitemap.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/prismprep\.dev([^<]+)<\/loc>/g)].map(match => match[1]!);
assert.equal(paths.length, 2 + catalog.categories.length + catalog.questions.length);
assert.equal(new Set(paths).size, paths.length);
const lastmods = [...sitemap.matchAll(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)];
assert.equal(lastmods.length, paths.length, 'Missing or malformed sitemap lastmod entries');
const titles = new Set<string>();
// Only the Latin reading fonts and tiny Material Symbols subset used above the fold.
// Discover the actual hashed asset so preload is reused by CSS, not downloaded twice.
// Material Symbols keep font-display:block per Google's ligature FOUC guidance.
const criticalFonts = readdirSync(resolve(root, 'media')).filter(file =>
  /^(?:dm-sans-latin-wght-normal|fraunces-latin-wght-normal|material-symbols-outlined)-[A-Z0-9]+\.woff2$/.test(file));
assert.equal(criticalFonts.length, 3, 'Missing critical font assets');
const fontPreloads = criticalFonts.map(file =>
  `<link rel="preload" as="font" type="font/woff2" href="/media/${file}" crossorigin>`).join('');
// Angular's event replay emits the shared runtime plus a route-specific bootstrap
// script (home vs study routes). Only their exact CSP hashes are allowed; any
// new executable inline script fails the build.
const expectedBootstrapHash = {
  home: 'Or64c88Kli/nIm7N4fOW6sypaP7D+ibN/d4R7HRkwNE=',
  about: 'PRzsL0jBkybPTf4YYqDqSZKagCUMNJDaehdLWsoMqOE=',
  study: '6OXd7D3c2kRIgfBQMBOdiCxHyfk0qhn6HEhOZt4d2bk=',
} as const;
const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const csp = config.headers.flatMap((entry: { headers: { key: string; value: string }[] }) => entry.headers)
  .find((header: { key: string; value: string }) => header.key === 'Content-Security-Policy').value as string;
const scriptPolicy = csp.split(';').find(directive => directive.trim().startsWith('script-src ')) ?? '';
const allowedScriptHashes = new Set(scriptPolicy.match(/'sha256-[A-Za-z0-9+/=]+'/g) ?? []);
const redirectMap = new Map<string, string>(
  (config.redirects ?? [])
    .filter((entry: { source: string; destination: string; permanent?: boolean; has?: unknown }) => entry.permanent && !entry.has)
    .map((entry: { source: string; destination: string }) => [entry.source, entry.destination]),
);
const rewriteSources = new Set<string>(
  (config.rewrites ?? []).map((entry: { source: string }) => entry.source),
);
assert.ok(rewriteSources.has('/question/:id/:slug'), 'Missing /question/:id/:slug rewrite in vercel.json');
const llmsTxt = readFileSync(resolve(root, 'llms.txt'), 'utf8');
assert.ok(llmsTxt.includes('https://prismprep.dev/a-propos'), 'Missing /a-propos in llms.txt');
assert.ok(llmsTxt.includes('https://prismprep.dev/llms-full.txt'), 'Missing /llms-full.txt reference in llms.txt');
const llmsFullTxt = readFileSync(resolve(root, 'llms-full.txt'), 'utf8');
for (const cat of catalog.categories) {
  assert.ok(llmsTxt.includes('https://prismprep.dev/' + cat.id), 'Missing category in llms.txt: ' + cat.id);
  assert.ok(llmsFullTxt.includes('https://prismprep.dev/' + cat.id), 'Missing category in llms-full.txt: ' + cat.id);
  assert.ok(readFileSync(resolve(root, 'og', cat.id + '.png')).byteLength > 1000, 'Missing OG card: ' + cat.id);
}
const questionByPath = new Map(catalog.questions.map(q => [questionUrlPath(q.id, q.question), q]));
for (const qPath of questionByPath.keys()) {
  assert.ok(llmsFullTxt.includes('https://prismprep.dev' + qPath), 'Missing question in llms-full.txt: ' + qPath);
}
for (const path of paths) {
  const file = resolve(root, '.' + path, 'index.html');
  const originalDoc = readFileSync(file, 'utf8');
  // Static documents can intentionally fall back to CSR when user state or
  // the matching catalogue differs. Let bootstrap enable Angular's generated
  // event contract only after that eligibility check, not on every document.
  let doc = originalDoc.replace(/<script>(window\.__jsaction_bootstrap\([^<]+)<\/script>/, (_, bootstrap: string) => {
    const expected =
      path === '/'
        ? expectedBootstrapHash.home
        : path === '/a-propos'
          ? expectedBootstrapHash.about
          : expectedBootstrapHash.study;
    assert.equal(createHash('sha256').update(bootstrap).digest('base64'),
      expected, 'Unexpected Angular event replay bootstrap: ' + path);
    return '<script>window.prismStartHydrationEvents=()=>{' + bootstrap + '};</script>';
  });
  if (!doc.includes(fontPreloads)) doc = doc.replace('</head>', fontPreloads + '</head>');
  if (doc !== originalDoc) writeFileSync(file, doc);
  assert.ok(doc.includes('rel="preload" as="fetch" href="' + href + '"'), path);
  assert.match(doc, /<app-root\b[^>]*\bngh="[^"]+"/, 'Missing hydration metadata: ' + path);
  for (const script of doc.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc=/.test(script[1]!) || /\btype="application\/(?:ld\+)?json"/.test(script[1]!)) continue;
    const hash = "'sha256-" + createHash('sha256').update(script[2]!).digest('base64') + "'";
    assert.ok(allowedScriptHashes.has(hash), 'Unexpected executable inline script: ' + path);
  }
  const canonical = [...doc.matchAll(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/gi)];
  assert.equal(canonical.length, 1, path);
  assert.equal(canonical[0]![1], 'https://prismprep.dev' + path, path);
  assert.ok(doc.includes('hreflang="fr"') && doc.includes('hreflang="x-default"'), 'Missing hreflang links: ' + path);
  const rawTitle = doc.match(/<title>([^<]+)<\/title>/i)?.[1];
  const title = rawTitle?.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  assert.ok(title && !titles.has(title), 'Missing or duplicate title: ' + path);
  assert.ok(title.length <= 70, `Title exceeds 70 chars (${title.length}): ${path} -> ${title}`);
  titles.add(title);
  const rawDesc = doc.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? '';
  const desc = rawDesc.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  assert.ok(desc.length >= 70 && desc.length <= 160, `Description out of 70-160 char window (${desc.length}): ${path}`);
  assert.match(doc, /<meta name="robots" content="index, follow"/i);
  assert.doesNotMatch(doc, /"@type"\s*:\s*"QAPage"/);
  assert.equal((doc.match(/<h1\b/gi) ?? []).length, 1, 'Expected single h1: ' + path);
  assert.equal((doc.match(/type="application\/ld\+json"/gi) ?? []).length, 1, 'Expected single JSON-LD block: ' + path);
  if (path === '/') {
    assert.match(doc, /"@type"\s*:\s*"SearchAction"/, 'Missing SearchAction schema on home');
    assert.match(doc, /"@type"\s*:\s*"WebApplication"/, 'Missing WebApplication schema on home');
    assert.ok(doc.includes('href="/a-propos"'), 'Missing /a-propos link on home');
    for (const legal of ['privacy', 'terms']) {
      const legalPath = '/legal/' + legal + '.html';
      assert.ok(doc.includes('href="' + legalPath + '"'), 'Missing legal link: ' + legalPath);
      const legalDoc = readFileSync(resolve(root, '.' + legalPath), 'utf8');
      assert.ok(legalDoc.includes('https://prismprep.dev' + legalPath), 'Missing legal canonical: ' + legalPath);
      assert.match(legalDoc, /<h1\b/, 'Missing legal heading: ' + legalPath);
      assert.ok(legalDoc.includes('mailto:support@prismprep.dev'), 'Missing verified support address: ' + legalPath);
    }
    for (const cat of catalog.categories) {
      assert.ok(doc.includes('href="/' + cat.id + '"'), 'Unlinked category on home: ' + cat.id);
    }
  } else if (path === '/a-propos') {
    assert.match(doc, /"@type"\s*:\s*"AboutPage"/, 'Missing AboutPage schema on /a-propos');
    assert.match(doc, /"@type"\s*:\s*"FAQPage"/, 'Missing FAQPage schema on /a-propos');
    assert.match(doc, /"@type"\s*:\s*"BreadcrumbList"/, 'Missing BreadcrumbList schema on /a-propos');
    for (const cat of catalog.categories) {
      assert.ok(doc.includes('href="/' + cat.id + '"'), 'Unlinked category on /a-propos: ' + cat.id);
    }
  } else {
    assert.match(doc, /<app-question-card\b/, path);
  }
  const category = catalog.categories.find(c => '/' + c.id === path);
  if (category) {
    assert.match(doc, /"@type"\s*:\s*"CollectionPage"/, 'Missing CollectionPage schema: ' + path);
    assert.match(doc, /"@type"\s*:\s*"ItemList"/, 'Missing ItemList schema: ' + path);
    assert.ok(doc.includes('class="study-domain-context"'), 'Missing visible domain context: ' + path);
    assert.ok(doc.includes('class="study-related-domains"'), 'Missing complementary domains: ' + path);
    assert.ok(doc.includes('https://prismprep.dev/og/' + category.id + '.png'), 'Missing category OG image: ' + path);
    const catQuestions = catalog.questions.filter(q => q.category_id === category.id);
    for (const question of catQuestions) {
      const qPath = questionUrlPath(question.id, question.question);
      assert.ok(doc.includes('href="' + qPath + '"'), 'Unlinked question: ' + qPath);
    }
  }
  const question = questionByPath.get(path);
  if (question) {
    assert.match(doc, /"@type"\s*:\s*"TechArticle"/, 'Missing TechArticle schema: ' + path);
    assert.match(doc, /"@type"\s*:\s*"BreadcrumbList"/, 'Missing BreadcrumbList schema: ' + path);
    assert.match(doc, /<meta\s+property="article:section"\s+content="[^"]+"/i, 'Missing article:section meta: ' + path);
    assert.ok(doc.includes('class="pane-breadcrumb"'), 'Missing visible breadcrumb in Deep Dive pane: ' + path);
    assert.ok(doc.includes('https://prismprep.dev/og/' + question.category_id + '.png'), 'Missing question domain OG image: ' + path);
    const legacySource = '/question/' + question.id;
    if (legacySource !== path) {
      assert.equal(redirectMap.get(legacySource), path, 'Missing or stale 301 redirect in vercel.json: ' + legacySource);
    }
    assert.ok(doc.includes('data-question-id="' + question.id + '"'), 'Missing question: ' + question.id);
    if (question.deep_dive) {
      assert.match(doc, /<app-deep-dive-pane\b/, path);
      assert.match(doc, /<div[^>]*class="deep-dive-body"[^>]*>\s*<[^>]+>/, 'Empty Deep Dive: ' + path);
    }
  }
}
assert.ok(readFileSync(resolve(root, 'index.csr.html'), 'utf8').includes('<app-root>'));
console.log('Verified ' + paths.length + ' static pages, unique titles/canonicals, question links and public content.');
