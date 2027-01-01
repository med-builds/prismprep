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
const restored = {
  ...studyCatalog,
  questions: studyCatalog.questions.map(({ deepDiveHref, ...question }) => {
    let next: Catalog['questions'][number] = question;
    if (deepDiveHref) {
      assert.match(deepDiveHref, /^\/catalog-snapshots\/[a-f0-9]{64}\.json$/);
      const body = readFileSync(resolve(root, '.' + deepDiveHref), 'utf8');
      assert.equal(deepDiveHref, '/catalog-snapshots/' + createHash('sha256').update(body).digest('hex') + '.json');
      next = { ...next, deep_dive: JSON.parse(body) };
    }
    const i18nObj = next.i18n && typeof next.i18n === 'object' && !Array.isArray(next.i18n)
      ? (next.i18n as Record<string, unknown>)
      : null;
    const enObj = i18nObj?.['en'] && typeof i18nObj['en'] === 'object' && !Array.isArray(i18nObj['en'])
      ? (i18nObj['en'] as Record<string, unknown>)
      : null;
    const enHref = typeof enObj?.['deepDiveHref'] === 'string' ? enObj['deepDiveHref'] : undefined;
    if (enHref) {
      assert.match(enHref, /^\/catalog-snapshots\/[a-f0-9]{64}\.json$/);
      const enBody = readFileSync(resolve(root, '.' + enHref), 'utf8');
      assert.equal(enHref, '/catalog-snapshots/' + createHash('sha256').update(enBody).digest('hex') + '.json');
      const restEn = Object.fromEntries(Object.entries(enObj!).filter(([key]) => key !== 'deepDiveHref'));
      next = {
        ...next,
        i18n: {
          ...i18nObj,
          en: { ...restEn, deepDive: JSON.parse(enBody) },
        } as typeof next.i18n,
      };
    }
    return next;
  }),
};
assert.deepEqual(restored, catalog);
assert.equal(href, '/catalog-snapshots/' + createHash('sha256').update(snapshot).digest('hex') + '.json');
const sitemap = readFileSync(resolve(root, 'sitemap.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/prismprep\.dev([^<]+)<\/loc>/g)].map(match => match[1]!);
assert.equal(paths.length, 2 * (2 + catalog.categories.length + catalog.questions.length));
assert.equal(new Set(paths).size, paths.length);
const lastmods = [...sitemap.matchAll(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)];
assert.equal(lastmods.length, paths.length, 'Missing or malformed sitemap lastmod entries');
assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), 'Missing xhtml namespace in sitemap');
assert.equal([...sitemap.matchAll(/hreflang="en"/g)].length, paths.length, 'Missing hreflang="en" annotations in sitemap');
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
  home: 'THRptlcJPdYJTRdAAbetP4BFng7wHOkLYUBAMuU0vbA=',
  about: 'ztMFlFwmEuiIJt8YQ4LNMr6+dOZ3zfF4ENjcFelyWp4=',
  study: 'TFRR8qHLx30gKjLzqC/MEzzODVm5BHXcFNFg5q3GVvQ=',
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
assert.ok(rewriteSources.has('/en/question/:id/:slug'), 'Missing /en/question/:id/:slug rewrite in vercel.json');
const llmsTxt = readFileSync(resolve(root, 'llms.txt'), 'utf8');
assert.ok(llmsTxt.includes('https://prismprep.dev/a-propos'), 'Missing /a-propos in llms.txt');
assert.ok(llmsTxt.includes('https://prismprep.dev/llms-full.txt'), 'Missing /llms-full.txt reference in llms.txt');
assert.ok(llmsTxt.includes('https://prismprep.dev/llms-en.txt'), 'Missing /llms-en.txt reference in llms.txt');
const llmsFullTxt = readFileSync(resolve(root, 'llms-full.txt'), 'utf8');
const llmsEnTxt = readFileSync(resolve(root, 'llms-en.txt'), 'utf8');
assert.ok(llmsEnTxt.includes('https://prismprep.dev/en/about'), 'Missing /en/about in llms-en.txt');
assert.ok(llmsEnTxt.includes('https://prismprep.dev/llms-full-en.txt'), 'Missing /llms-full-en.txt in llms-en.txt');
const llmsFullEnTxt = readFileSync(resolve(root, 'llms-full-en.txt'), 'utf8');
for (const cat of catalog.categories) {
  assert.ok(llmsTxt.includes('https://prismprep.dev/' + cat.id), 'Missing category in llms.txt: ' + cat.id);
  assert.ok(llmsFullTxt.includes('https://prismprep.dev/' + cat.id), 'Missing category in llms-full.txt: ' + cat.id);
  assert.ok(llmsEnTxt.includes('https://prismprep.dev/en/' + cat.id), 'Missing category in llms-en.txt: ' + cat.id);
  assert.ok(llmsFullEnTxt.includes('https://prismprep.dev/en/' + cat.id), 'Missing category in llms-full-en.txt: ' + cat.id);
  assert.ok(readFileSync(resolve(root, 'og', cat.id + '.png')).byteLength > 1000, 'Missing OG card: ' + cat.id);
}
const enTitleOf = (q: Catalog['questions'][number]): string => {
  const i18nObj = q.i18n && typeof q.i18n === 'object' && !Array.isArray(q.i18n) ? (q.i18n as Record<string, unknown>) : null;
  const enObj = i18nObj?.['en'] && typeof i18nObj['en'] === 'object' && !Array.isArray(i18nObj['en']) ? (i18nObj['en'] as Record<string, unknown>) : null;
  return typeof enObj?.['question'] === 'string' && enObj['question'].trim() ? enObj['question'] : q.question;
};
const questionByPath = new Map<string, Catalog['questions'][number]>();
for (const q of catalog.questions) {
  const frPath = questionUrlPath(q.id, q.question, 'fr');
  const enPath = questionUrlPath(q.id, enTitleOf(q), 'en');
  questionByPath.set(frPath, q);
  questionByPath.set(enPath, q);
  assert.ok(llmsFullTxt.includes('https://prismprep.dev' + frPath), 'Missing question in llms-full.txt: ' + frPath);
  assert.ok(llmsFullEnTxt.includes('https://prismprep.dev' + enPath), 'Missing question in llms-full-en.txt: ' + enPath);
}
for (const path of paths) {
  const isEn = path === '/en' || path.startsWith('/en/');
  const file = resolve(root, '.' + path, 'index.html');
  const originalDoc = readFileSync(file, 'utf8');
  let doc = originalDoc.replace(/<script>(window\.__jsaction_bootstrap\([^<]+)<\/script>/, (_, bootstrap: string) => {
    const expected =
      path === '/' || path === '/en'
        ? expectedBootstrapHash.home
        : path === '/a-propos' || path === '/en/about'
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
  assert.ok(
    doc.includes('hreflang="fr"') && doc.includes('hreflang="en"') && doc.includes('hreflang="x-default"'),
    'Missing bilingual hreflang links: ' + path,
  );
  assert.ok(
    doc.includes(`property="og:locale" content="${isEn ? 'en_US' : 'fr_FR'}"`),
    'Missing or mismatched og:locale: ' + path,
  );
  assert.match(doc, new RegExp(`<html\\b[^>]*\\blang="${isEn ? 'en' : 'fr'}"`, 'i'), 'Mismatched html lang: ' + path);
  const decodeEntities = (value: string) => value
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
  const rawTitle = doc.match(/<title>([^<]+)<\/title>/i)?.[1];
  const title = rawTitle ? decodeEntities(rawTitle) : rawTitle;
  assert.ok(title && !titles.has(title), 'Missing or duplicate title: ' + path);
  assert.ok(title.length <= 70, `Title exceeds 70 chars (${title.length}): ${path} -> ${title}`);
  titles.add(title);
  const rawDesc = doc.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? '';
  const desc = decodeEntities(rawDesc);
  assert.ok(desc.length >= 70 && desc.length <= 160, `Description out of 70-160 char window (${desc.length}): ${path}`);
  assert.match(doc, /<meta name="robots" content="index, follow"/i);
  assert.doesNotMatch(doc, /"@type"\s*:\s*"QAPage"/);
  assert.equal((doc.match(/<h1\b/gi) ?? []).length, 1, 'Expected single h1: ' + path);
  assert.equal((doc.match(/type="application\/ld\+json"/gi) ?? []).length, 1, 'Expected single JSON-LD block: ' + path);
  if (path === '/' || path === '/en') {
    assert.match(doc, /"@type"\s*:\s*"SearchAction"/, 'Missing SearchAction schema on home');
    assert.match(doc, /"@type"\s*:\s*"WebApplication"/, 'Missing WebApplication schema on home');
    assert.ok(doc.includes(`href="${isEn ? '/en/about' : '/a-propos'}"`), 'Missing about link on home: ' + path);
    if (!isEn) {
      for (const legal of ['privacy', 'terms']) {
        const legalPath = '/legal/' + legal + '.html';
        assert.ok(doc.includes('href="' + legalPath + '"'), 'Missing legal link: ' + legalPath);
        const legalDoc = readFileSync(resolve(root, '.' + legalPath), 'utf8');
        assert.ok(legalDoc.includes('https://prismprep.dev' + legalPath), 'Missing legal canonical: ' + legalPath);
        assert.match(legalDoc, /<h1\b/, 'Missing legal heading: ' + legalPath);
        assert.ok(legalDoc.includes('mailto:support@prismprep.dev'), 'Missing verified support address: ' + legalPath);
      }
    }
    for (const cat of catalog.categories) {
      assert.ok(doc.includes(`href="${isEn ? '/en/' : '/'}${cat.id}"`), 'Unlinked category on home: ' + cat.id);
    }
  } else if (path === '/a-propos' || path === '/en/about') {
    assert.match(doc, /"@type"\s*:\s*"AboutPage"/, 'Missing AboutPage schema: ' + path);
    assert.match(doc, /"@type"\s*:\s*"FAQPage"/, 'Missing FAQPage schema: ' + path);
    assert.match(doc, /"@type"\s*:\s*"BreadcrumbList"/, 'Missing BreadcrumbList schema: ' + path);
    for (const cat of catalog.categories) {
      assert.ok(doc.includes(`href="${isEn ? '/en/' : '/'}${cat.id}"`), 'Unlinked category on about: ' + cat.id);
    }
  } else {
    assert.match(doc, /<app-question-card\b/, path);
  }
  const category = catalog.categories.find(c => (isEn ? '/en/' + c.id : '/' + c.id) === path);
  if (category) {
    assert.match(doc, /"@type"\s*:\s*"CollectionPage"/, 'Missing CollectionPage schema: ' + path);
    assert.match(doc, /"@type"\s*:\s*"ItemList"/, 'Missing ItemList schema: ' + path);
    assert.ok(doc.includes('class="study-domain-context"'), 'Missing visible domain context: ' + path);
    assert.ok(doc.includes('class="study-related-domains"'), 'Missing complementary domains: ' + path);
    assert.ok(doc.includes('https://prismprep.dev/og/' + category.id + '.png'), 'Missing category OG image: ' + path);
    const catQuestions = catalog.questions.filter(q => q.category_id === category.id);
    for (const question of catQuestions) {
      const qPath = questionUrlPath(question.id, isEn ? enTitleOf(question) : question.question, isEn ? 'en' : 'fr');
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
    if (!isEn) {
      const legacySource = '/question/' + question.id;
      if (legacySource !== path) {
        assert.equal(redirectMap.get(legacySource), path, 'Missing or stale 301 redirect in vercel.json: ' + legacySource);
      }
    }
    assert.ok(doc.includes('data-question-id="' + question.id + '"'), 'Missing question: ' + question.id);
    if (question.deep_dive) {
      assert.match(doc, /<app-deep-dive-pane\b/, path);
      assert.match(doc, /<div[^>]*class="deep-dive-body"[^>]*>\s*<[^>]+>/, 'Empty Deep Dive: ' + path);
    }
  }
}
assert.ok(readFileSync(resolve(root, 'index.csr.html'), 'utf8').includes('<app-root>'));
console.log('Verified ' + paths.length + ' static pages (FR + EN), unique titles/canonicals, hreflang, question links and public content.');
