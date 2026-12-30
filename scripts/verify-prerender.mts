import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import type { Catalog } from '../src/app/features/interview/data/catalog';

const root = 'dist/interview-prep-angular/browser';
const catalog = JSON.parse(readFileSync('.prism-prerender/catalog.json', 'utf8')) as Catalog;
assert.deepEqual(JSON.parse(readFileSync(resolve(root, 'catalog.json'), 'utf8')), catalog);
const sitemap = readFileSync(resolve(root, 'sitemap.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/prismprep\.dev([^<]+)<\/loc>/g)].map(match => match[1]!);
assert.equal(paths.length, 1 + catalog.categories.length + catalog.questions.length);
assert.equal(new Set(paths).size, paths.length);
const titles = new Set<string>();
for (const path of paths) {
  const doc = readFileSync(resolve(root, '.' + path, 'index.html'), 'utf8');
  assert.match(doc, /<link[^>]*rel="preload"[^>]*as="fetch"[^>]*href="\/catalog.json"/i, path);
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
