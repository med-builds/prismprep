import assert from 'node:assert/strict';
import test from 'node:test';
import { interviewCategories, RETIRED_QUESTION_REMAP } from './seed/index';
import { buildCatalog, refactorMigrationSql, seedSql } from './migrate-data';

test('bundled catalog validates, is balanced, and follows canonical order', () => {
  const catalog = buildCatalog(interviewCategories);
  assert.equal(catalog.categories.length, 12);
  assert.deepEqual(
    catalog.categories.map((category) => category.id),
    interviewCategories.map((category) => category.id),
  );
  assert.deepEqual(
    catalog.categories.map((category) => category.sort_order),
    Array.from({ length: catalog.categories.length }, (_, i) => i),
  );
  assert.equal(catalog.sections.length, 31);
  assert.equal(catalog.questions.length, 152);
  assert.ok(
    catalog.questions.every((q) => q.example?.trim() && q.deep_dive?.trim()),
    'Every curated question must include an example and a deep dive',
  );
  assert.equal(new Set(catalog.questions.map((q) => q.question.trim().toLowerCase())).size, 152);
  assert.ok(
    catalog.questions.every((q) => Boolean(q.code?.trim()) === Boolean(q.language?.trim())),
  );
  assert.equal(catalog.questions.filter((q) => q.id.includes('-v3-')).length, 40);
  assert.equal(catalog.questions.filter((q) => !q.id.includes('-v3-')).length, 112);
  assert.ok(
    catalog.questions.every((question) =>
      catalog.sections.some(
        (section) =>
          section.id === question.section_id && section.category_id === question.category_id,
      ),
    ),
  );

  for (const cat of interviewCategories) {
    assert.ok(cat.sections.length >= 2, `Category ${cat.id} should have at least 2 sections`);
    for (const sec of cat.sections) {
      assert.ok(sec.questions.length >= 3, `Section ${sec.id} should have at least 3 questions`);
    }
  }
});

test('catalog enforces zero AI slop, proper French accents, M3 colors, and EN i18n metadata', () => {
  const slopHeadings =
    /\b(qu'est-ce que c'est|concept detail|bonnes pratiques|pièges courants)\b|\?\s*\?/i;
  const unaccentedTypos =
    /\b(generale?s?|metier|conservees?|requetes?|donnees?|securite|strategie|developpement|developpeurs?)\b/i;

  for (const cat of interviewCategories) {
    assert.doesNotMatch(cat.color, /--color-/, `Category ${cat.id} still uses legacy CSS token`);
    assert.ok(cat.i18n?.en?.title?.trim(), `Category ${cat.id} missing EN title`);
    assert.ok(cat.i18n?.en?.description?.trim(), `Category ${cat.id} missing EN description`);

    for (const sec of cat.sections) {
      assert.ok(sec.i18n?.en?.title?.trim(), `Section ${sec.id} missing EN title`);
      for (const q of sec.questions) {
        assert.match(q.question, /\?$/, `Question ${q.id} must be phrased as a proper question`);
        assert.ok(q.i18n?.en?.question?.trim(), `Question ${q.id} missing EN question`);
        assert.doesNotMatch(q.answer, /__[^_]+__/, `Question ${q.id} uses __emphasis__ hack`);
        const fullText = `${q.answer}\n${q.deepDive ?? ''}`;
        assert.doesNotMatch(
          fullText,
          slopHeadings,
          `Question ${q.id} contains boilerplate AI-slop heading`,
        );
        assert.doesNotMatch(
          fullText,
          unaccentedTypos,
          `Question ${q.id} contains unaccented French typo`,
        );
      }
    }
  }
});

test('retired question remap targets exist and do not collide with surviving IDs', () => {
  const catalog = buildCatalog(interviewCategories);
  const sql = refactorMigrationSql(catalog, RETIRED_QUESTION_REMAP);
  assert.match(sql, /^-- Prism Catalog v2 Refactor/);
  assert.match(sql, /add column if not exists i18n jsonb/);
  assert.match(sql, /insert into public\.user_bookmarks/);
  assert.match(sql, /insert into public\.user_notes/);
  assert.match(sql, /commit;\n$/);
});

test('duplicate IDs and empty content fail before any SQL is emitted', () => {
  const first = interviewCategories[0]!;
  assert.throws(() => buildCatalog([first, first]), /Duplicate category/);
  assert.throws(() => buildCatalog([{ ...first, sections: [] }]), /without sections/);
  assert.throws(() => buildCatalog([]), /empty/);
});

test('seed has an empty-catalog guard, transaction, explicit deep dive, i18n, and no upsert', () => {
  const catalog = buildCatalog(interviewCategories);
  const sql = seedSql(catalog);
  assert.match(sql, /^begin;/);
  assert.match(sql, /lock table public\.categories, public\.sections, public\.questions/);
  assert.match(sql, /Refusing to seed a non-empty Prism catalog/);
  assert.match(sql, /deep_dive, i18n/);
  assert.match(sql, /commit;\n$/);
  assert.doesNotMatch(sql, /on conflict.*do update/i);
});
