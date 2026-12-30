import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import type { Catalog } from '../src/app/features/interview/data/catalog';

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
assert.equal(paths.length, 1 + catalog.categories.length + catalog.questions.length);
assert.equal(new Set(paths).size, paths.length);
const titles = new Set<string>();
for (const path of paths) {
  const doc = readFileSync(resolve(root, '.' + path, 'index.html'), 'utf8');
  assert.ok(doc.includes('rel="preload" as="fetch" href="' + href + '"'), path);
  assert.match(doc, /<app-root\b[^>]*\bngh="[^"]+"/, 'Missing hydration metadata: ' + path);
  for (const script of doc.matchAll(/<script\b([^>]*)>/gi)) {
    assert.ok(/\bsrc=/.test(script[1]!) || /\btype="application\/(?:ld\+)?json"/.test(script[1]!),
      'Unexpected executable inline script: ' + path);
  }
  const canonical = [...doc.matchAll(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/gi)];
  assert.equal(canonical.length, 1, path);
  assert.equal(canonical[0]![1], 'https://prismprep.dev' + path, path);
  const title = doc.match(/<title>([^<]+)<\/title>/i)?.[1];
  assert.ok(title && !titles.has(title), 'Missing or duplicate title: ' + path);
  titles.add(title);
  assert.match(doc, /<meta name="robots" content="index, follow"/i);
  assert.doesNotMatch(doc, /"@type"\s*:\s*"QAPage"/);
  assert.match(doc, /<app-question-card\b/, path);
  const category = catalog.categories.find(c => '/' + c.id === path);
  if (category) {
    for (const question of catalog.questions.filter(q => q.category_id === category.id)) {
      assert.ok(doc.includes('href="/question/' + question.id + '"'), 'Unlinked question: ' + question.id);
    }
  }
  const question = catalog.questions.find(q => '/question/' + q.id === path);
  if (question) {
    assert.ok(doc.includes('data-question-id="' + question.id + '"'), 'Missing question: ' + question.id);
    if (question.deep_dive) {
      assert.match(doc, /<app-deep-dive-pane\b/, path);
      assert.match(doc, /<div[^>]*class="deep-dive-body"[^>]*>\s*<[^>]+>/, 'Empty Deep Dive: ' + path);
    }
  }
}
assert.ok(readFileSync(resolve(root, 'index.csr.html'), 'utf8').includes('<app-root>'));
console.log('Verified ' + paths.length + ' static pages, unique titles/canonicals, question links and public content.');
