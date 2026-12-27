import assert from 'node:assert/strict';
import test from 'node:test';
import { interviewCategories } from './seed/index';
import { buildCatalog, seedSql } from './migrate-data';

test('bundled fixture validates and follows canonical order', () => {
  const catalog = buildCatalog(interviewCategories);
  assert.deepEqual(catalog.categories.map((category) => category.id), interviewCategories.map((category) => category.id));
  assert.deepEqual(catalog.categories.map((category) => category.sort_order), Array.from({ length: catalog.categories.length }, (_, i) => i));
  assert.equal(catalog.categories.length, 21);
  assert.equal(catalog.sections.length, 61);
  assert.equal(catalog.questions.length, 295);
  assert.deepEqual(catalog.questions.filter(q => q.category_id === 'sql').map(q => q.id),
    Array.from({length: 13}, (_, i) => 'sql-' + (i + 1)));
  assert.ok(catalog.sections.some(s => s.id === 'java-memoire'));
  assert.ok(catalog.sections.some(s => s.id === 'sp-donnees'));
  assert.ok(catalog.questions.every((question) =>
    catalog.sections.some((section) => section.id === question.section_id && section.category_id === question.category_id),
  ));
});

test('duplicate IDs and empty content fail before any SQL is emitted', () => {
  const first = interviewCategories[0]!;
  assert.throws(() => buildCatalog([first, first]), /Duplicate category/);
  assert.throws(() => buildCatalog([{ ...first, sections: [] }]), /without sections/);
  assert.throws(() => buildCatalog([]), /empty/);
});

test('seed has an empty-catalog guard, transaction, explicit deep dive and no upsert', () => {
  const catalog = buildCatalog(interviewCategories);
  const sql = seedSql(catalog);
  assert.match(sql, /^begin;/);
  assert.match(sql, /lock table public.categories, public.sections, public.questions/);
  assert.match(sql, /Refusing to seed a non-empty Prism catalog/);
  assert.match(sql, /deep_dive/);
  assert.match(sql, /commit;\n$/);
  assert.doesNotMatch(sql, /on conflict.*do update/i);
});

test('French editorial pilot remains complete and each row has a distinct prompt and reference', () => {
  const pilot = buildCatalog(interviewCategories).questions.filter(q => ['java', 'angular'].includes(q.category_id));
  assert.equal(pilot.length, 43);
  assert.equal(new Set(pilot.map(q => q.question)).size, pilot.length);
  for (const row of pilot) {
    assert.ok(row.question.endsWith('?'), row.id);
    assert.match(row.deep_dive ?? '', /Source : \[Documentation de référence\]\(https:\/\//, row.id);
    assert.ok((row.deep_dive ?? '').split(/\s+/).length < 200, row.id);
    assert.equal(Boolean(row.code), Boolean(row.language), row.id);
  }
});

test('backend and security editorial phase preserves all 52 question IDs and source references', () => {
  const rows = buildCatalog(interviewCategories).questions.filter(q => ['spring', 'database', 'sql', 'security'].includes(q.category_id));
  assert.equal(rows.length, 52);
  assert.equal(new Set(rows.map(q => q.question)).size, rows.length);
  assert.equal(rows.filter(q => q.category_id === 'spring').length, 20);
  assert.equal(rows.filter(q => q.category_id === 'database').length, 8);
  assert.equal(rows.filter(q => q.category_id === 'sql').length, 13);
  assert.equal(rows.filter(q => q.category_id === 'security').length, 11);
  for (const row of rows) {
    assert.ok(row.question.endsWith('?'), row.id);
    assert.match(row.deep_dive ?? '', /Source : \[Documentation de référence\]\(https:\/\//, row.id);
    assert.ok((row.deep_dive ?? '').split(/\s+/).length < 200, row.id);
    assert.equal(Boolean(row.code), Boolean(row.language), row.id);
  }
  assert.match(rows.find(q => q.id === 'sec-2')!.answer, /2025/);
  assert.match(rows.find(q => q.id === 'sql-11')!.answer, /skip scan/);
  assert.match(rows.find(q => q.id === 'sql-4')!.answer, /NULL/);
});

test('design editorial phase preserves all 64 IDs and separates overlapping concepts', () => {
  const topics = ['rest-api', 'oop', 'patterns', 'architecture', 'microservices', 'system-design'];
  const rows = buildCatalog(interviewCategories).questions.filter(q => topics.includes(q.category_id));
  assert.equal(rows.length, 64);
  assert.equal(new Set(rows.map(q => q.question)).size, rows.length);
  for (const [topic, count] of [['rest-api',12], ['oop',11], ['patterns',9], ['architecture',7], ['microservices',13], ['system-design',12]] as const) {
    assert.equal(rows.filter(q => q.category_id === topic).length, count);
  }
  for (const row of rows) {
    assert.ok(row.question.endsWith('?'), row.id);
    assert.match(row.deep_dive ?? '', /Source : \[Documentation de référence\]\(https:\/\//, row.id);
    assert.ok((row.deep_dive ?? '').split(/\s+/).length < 200, row.id);
    assert.equal(Boolean(row.code), Boolean(row.language), row.id);
  }
  const prompt = (id: string) => rows.find(row => row.id === id)!.question;
  assert.match(prompt('api-9'), /diagnostiquer/); // distinct from CORS definition in sec-4
  assert.match(prompt('api-8'), /contrat HTTP/);
  assert.match(prompt('sd-12'), /distribué/);
  assert.match(prompt('arch-7'), /théorème CAP/);
  assert.match(prompt('sd-6'), /partition coupe/);
});

test('platform editorial phase preserves the 74 stable IDs, scoped prompts and references', () => {
  const counts = { git: 22, linux: 12, devops: 10, cloud: 12, performance: 7, methodology: 11 };
  const rows = buildCatalog(interviewCategories).questions.filter(q => Object.keys(counts).includes(q.category_id));
  assert.equal(rows.length, 74);
  assert.equal(new Set(rows.map(q => q.question)).size, rows.length);
  for (const [topic, count] of Object.entries(counts)) {
    assert.equal(rows.filter(q => q.category_id === topic).length, count);
  }
  for (const row of rows) {
    assert.ok(row.question.endsWith('?'), row.id);
    assert.match(row.deep_dive ?? '', /Source : \[Documentation de référence\]\(https:\/\//, row.id);
    assert.ok((row.deep_dive ?? '').split(/\s+/).length < 200, row.id);
    assert.equal(Boolean(row.code), Boolean(row.language), row.id);
    if (row.code) assert.ok(row.example, row.id);
  }
  const get = (id: string) => rows.find(q => q.id === id)!;
  assert.match(get('git-7').question, /fast-forward/);
  assert.match(get('git-19').question, /conflit/);
  assert.match(get('perf-5').question, /latence/);
  assert.match(get('perf-7').question, /image/);
  assert.match(get('perf-6').answer, /INP/);
  assert.match(get('git-17').answer, /non suivis/);
  assert.match(get('git-12').answer, /revert/);
});

test('final HR, behavioral and AI phase preserves 62 IDs and the entire French catalogue has distinct prompts and references', () => {
  const catalog = buildCatalog(interviewCategories);
  const counts = { rh: 30, behavioral: 12, ai: 20 };
  const rows = catalog.questions.filter(q => Object.keys(counts).includes(q.category_id));
  assert.equal(rows.length, 62);
  for (const [topic, count] of Object.entries(counts)) {
    assert.equal(rows.filter(q => q.category_id === topic).length, count);
  }
  assert.equal(new Set(catalog.questions.map(q => q.question)).size, 295);
  for (const row of catalog.questions) {
    assert.ok(row.question.endsWith('?'), row.id);
    assert.match(row.deep_dive ?? '', /Source : \[Documentation de référence\]\(https:\/\//, row.id);
    assert.ok((row.deep_dive ?? '').split(/\s+/).length < 200, row.id);
    assert.equal(Boolean(row.code), Boolean(row.language), row.id);
  }
  const get = (id: string) => rows.find(q => q.id === id)!;
  assert.match(get('rh-15').answer, /projet réel/);
  assert.match(get('rh-25').question, /jugement technique/);
  assert.match(get('beh-2').question, /objectif manqué/);
  assert.match(get('ai-18').deep_dive ?? '', /droits d’accès/);
  assert.match(get('ai-20').deep_dive ?? '', /permissions côté serveur/);
  assert.match(get('ai-19').deep_dive ?? '', /fausse ou non autorisée/);
  assert.deepEqual(catalog.categories.map(c => c.id), [
    'angular', 'ai', 'architecture', 'behavioral', 'cloud', 'database', 'patterns',
    'devops', 'git', 'java', 'linux', 'methodology', 'microservices', 'oop',
    'performance', 'rest-api', 'rh', 'security', 'spring', 'sql', 'system-design',
  ]);
});
