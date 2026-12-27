import assert from 'node:assert/strict';
import test from 'node:test';
import { interviewCategories } from './seed/index';
import { buildCatalog, seedSql } from './migrate-data';

test('bundled fixture validates and follows canonical order', () => {
  const catalog = buildCatalog(interviewCategories);
  assert.deepEqual(catalog.categories.map((category) => category.id), interviewCategories.map((category) => category.id));
  assert.deepEqual(catalog.categories.map((category) => category.sort_order), Array.from({ length: catalog.categories.length }, (_, i) => i));
  assert.ok(catalog.questions.length > 0);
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
