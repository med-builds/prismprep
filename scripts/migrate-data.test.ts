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
