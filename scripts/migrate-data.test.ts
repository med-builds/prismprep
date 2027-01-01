import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { interviewCategories, RETIRED_QUESTION_REMAP } from './seed/index';
import { buildCatalog, i18nEnMigrationSql, refactorMigrationSql, seedSql } from './migrate-data';
import { buildLearningPath } from '../src/app/features/interview/state/learning-path';
import { questionUrlPath } from '../src/app/shared/utils/slug';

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
  assert.equal(catalog.sections.length, 54);
  assert.equal(catalog.questions.length, 291);
  assert.ok(
    catalog.questions.every((q) => q.example?.trim() && q.deep_dive?.trim()),
    'Every curated question must include an example and a deep dive',
  );
  assert.equal(new Set(catalog.questions.map((q) => q.question.trim().toLowerCase())).size, 291);
  assert.ok(
    catalog.questions.every((q) => Boolean(q.code?.trim()) === Boolean(q.language?.trim())),
  );
  assert.equal(catalog.questions.filter((q) => q.id.includes('-v3-')).length, 40);
  assert.equal(catalog.questions.filter((q) => q.id.includes('-v4-')).length, 30);
  assert.equal(catalog.questions.filter((q) => q.id.includes('-v6-')).length, 12);
  assert.equal(catalog.questions.filter((q) => q.id.includes('-v7-')).length, 9);
  assert.equal(catalog.questions.filter((q) => q.id.includes('-v8-')).length, 88);
  assert.equal(
    catalog.questions.filter(
      (q) =>
        !q.id.includes('-v3-') &&
        !q.id.includes('-v4-') &&
        !q.id.includes('-v6-') &&
        !q.id.includes('-v7-') &&
        !q.id.includes('-v8-'),
    ).length,
    112,
  );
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
  assert.doesNotMatch(sql, /^\s*on conflict\b.*do update/im);
});

test('catalogue migrations preserve identities and reproduce the current seed and sitemap', () => {
  const priorSql = readFileSync(
    'supabase/migrations/20261230003041_refactor_catalog_v3_learning_roadmap.sql',
    'utf8',
  );
  const currentSql = readFileSync(
    'supabase/migrations/20261230005537_refactor_catalog_v4_practical_questions.sql',
    'utf8',
  );
  const priorSets = Array.from(priorSql.matchAll(/^from jsonb_to_recordset\('(.+)'::jsonb\)/gm));
  const patchSets = Array.from(currentSql.matchAll(/^from jsonb_to_recordset\('(.+)'::jsonb\)/gm));
  const catalog = buildCatalog(interviewCategories);
  const old = JSON.parse(priorSets[2]![1]!.replaceAll("''", "'")) as typeof catalog.questions;
  const patch = JSON.parse(patchSets[0]![1]!.replaceAll("''", "'")) as typeof catalog.questions;
  const expected = new Map(old.map((q) => [q.id, q]));
  assert.equal(old.length, 152);
  assert.equal(patch.length, 58);
  assert.equal(patch.filter((q) => !expected.has(q.id)).length, 30);
  for (const q of patch) {
    const previous = expected.get(q.id);
    if (previous) {
      assert.equal(q.category_id, previous.category_id);
      assert.equal(q.section_id, previous.section_id);
    }
    expected.set(q.id, q);
  }
  assert.equal(expected.size, 182);
  const v5File = readdirSync('supabase/migrations').find((file) =>
    file.endsWith('_refactor_catalog_v5_deep_content.sql'),
  );
  assert.ok(v5File);
  const v5Sql = readFileSync('supabase/migrations/' + v5File, 'utf8');
  const v5Set = v5Sql.match(/^from jsonb_to_recordset\('(.+)'::jsonb\)/m);
  assert.ok(v5Set);
  const v5 = JSON.parse(v5Set[1]!.replaceAll("''", "'")) as typeof catalog.questions;
  assert.equal(v5.length, 182);
  assert.equal(new Set(v5.map((q) => q.id)).size, 182);
  for (const q of v5) {
    const previous = expected.get(q.id);
    assert.ok(previous);
    assert.deepEqual(
      [q.category_id, q.section_id, q.sort_order],
      [previous.category_id, previous.section_id, previous.sort_order],
    );
    assert.notEqual(q.deep_dive, previous.deep_dive);
    expected.set(q.id, q);
  }
  const v6File = readdirSync('supabase/migrations').find((file) =>
    file.endsWith('_refactor_java_roadmap.sql'),
  );
  assert.ok(v6File);
  const v6Sql = readFileSync('supabase/migrations/' + v6File, 'utf8');
  const v6Sets = Array.from(v6Sql.matchAll(/^from jsonb_to_recordset\('(.+)'::jsonb\)/gm));
  const javaSections = JSON.parse(v6Sets[0]![1]!.replaceAll("''", "'")) as typeof catalog.sections;
  const javaQuestions = JSON.parse(
    v6Sets[1]![1]!.replaceAll("''", "'"),
  ) as typeof catalog.questions;
  assert.equal(javaSections.length, 6);
  assert.deepEqual(
    javaSections.map((s) => s.id),
    [
      'java-jvm',
      'java-collections',
      'java-modern',
      'java-concurrency',
      'java-runtime',
      'java-practical',
    ],
  );
  assert.deepEqual(
    javaSections.map((s) => javaQuestions.filter((q) => q.section_id === s.id).length),
    [6, 7, 6, 7, 7, 3],
  );
  assert.equal(javaQuestions.length, 36);
  assert.equal(new Set(javaQuestions.map((q) => q.id)).size, 36);
  const originalJava = v5.filter((q) => q.category_id === 'java');
  assert.equal(originalJava.length, 24);
  assert.ok(originalJava.every((q) => javaQuestions.some((p) => p.id === q.id)));
  assert.equal(javaQuestions.filter((q) => !expected.has(q.id)).length, 12);
  for (const q of javaQuestions) {
    assert.equal(q.category_id, 'java');
    if (expected.has(q.id)) assert.equal(expected.get(q.id)!.category_id, 'java');
    expected.set(q.id, q);
  }
  assert.equal(expected.size, 194);
  const priorSections = JSON.parse(
    priorSets[1]![1]!.replaceAll("''", "'"),
  ) as typeof catalog.sections;
  const expectedSections = new Map(priorSections.map((s) => [s.id, s]));
  for (const s of javaSections) {
    assert.equal(s.category_id, 'java');
    expectedSections.set(s.id, s);
  }
  assert.equal(expectedSections.size, 34);
  const v7File = readdirSync('supabase/migrations').find((file) =>
    file.endsWith('_refactor_git_roadmap.sql'),
  );
  assert.ok(v7File);
  const v7Sql = readFileSync('supabase/migrations/' + v7File, 'utf8');
  const v7Sets = Array.from(v7Sql.matchAll(/^from jsonb_to_recordset\('(.+)'::jsonb\)/gm));
  const gitSections = JSON.parse(v7Sets[0]![1]!.replaceAll("''", "'")) as typeof catalog.sections;
  const gitQuestions = JSON.parse(v7Sets[1]![1]!.replaceAll("''", "'")) as typeof catalog.questions;
  assert.deepEqual(
    gitSections.map((s) => s.id),
    ['git-workflow', 'git-collaboration', 'git-recovery', 'git-practices'],
  );
  assert.deepEqual(
    gitSections.map((s) => gitQuestions.filter((q) => q.section_id === s.id).length),
    [5, 5, 5, 5],
  );
  assert.equal(gitQuestions.length, 20);
  assert.equal(new Set(gitQuestions.map((q) => q.id)).size, 20);
  const originalGit = v5.filter((q) => q.category_id === 'git');
  assert.equal(originalGit.length, 11);
  assert.ok(originalGit.every((q) => gitQuestions.some((p) => p.id === q.id)));
  assert.equal(gitQuestions.filter((q) => !expected.has(q.id)).length, 9);
  for (const q of gitQuestions) {
    assert.equal(q.category_id, 'git');
    if (expected.has(q.id)) assert.equal(expected.get(q.id)!.category_id, 'git');
    expected.set(q.id, q);
  }
  for (const s of gitSections) {
    assert.equal(s.category_id, 'git');
    expectedSections.set(s.id, s);
  }
  assert.equal(expected.size, 203);
  assert.equal(expectedSections.size, 36);
  const v8File = readdirSync('supabase/migrations').find((file) =>
    file.endsWith('_refactor_remaining_roadmaps.sql'),
  );
  assert.ok(v8File);
  const v8Sql = readFileSync('supabase/migrations/' + v8File, 'utf8');
  const v8Sets = Array.from(v8Sql.matchAll(/^from jsonb_to_recordset\('(.+)'::jsonb\)/gm));
  const roadmapSections = JSON.parse(v8Sets[0]![1]!.replaceAll("''", "'")) as typeof catalog.sections;
  const roadmapQuestions = JSON.parse(v8Sets[1]![1]!.replaceAll("''", "'")) as typeof catalog.questions;
  const unchanged = new Set(['java', 'git']);
  const previousQuestions = [...expected.values()].filter(q => !unchanged.has(q.category_id));
  const previousSections = [...expectedSections.values()].filter(s => !unchanged.has(s.category_id));
  assert.equal(previousQuestions.length, 147);
  assert.equal(previousSections.length, 26);
  assert.ok(previousQuestions.every(q => roadmapQuestions.some(next => next.id === q.id && next.category_id === q.category_id)));
  assert.ok(previousSections.every(s => roadmapSections.some(next => next.id === s.id && next.category_id === s.category_id)));
  for (const q of roadmapQuestions) {
    assert.ok(!unchanged.has(q.category_id));
    const prior = expected.get(q.id);
    if (prior) assert.equal(q.category_id, prior.category_id);
    else assert.match(q.id, /-v8-/);
    expected.set(q.id, q);
  }
  for (const s of roadmapSections) {
    assert.ok(!unchanged.has(s.category_id));
    const prior = expectedSections.get(s.id);
    if (prior) assert.equal(s.category_id, prior.category_id);
    expectedSections.set(s.id, s);
  }
  assert.equal(expected.size, catalog.questions.length);
  assert.equal(expectedSections.size, catalog.sections.length);
  assert.match(v8Sql, /questions changed since editorial audit/);
  assert.doesNotMatch(v8Sql, /public\.user_(bookmarks|notes|progress|viewed|revealed)/);
  assert.doesNotMatch(v8Sql, /delete from public\.(questions|sections|categories)/i);
  for (const s of catalog.sections) assert.deepEqual(s, expectedSections.get(s.id));
  assert.match(v7Sql, /questions changed since editorial audit/);
  assert.doesNotMatch(v7Sql, /public\.user_(bookmarks|notes|progress|viewed|revealed)/);
  assert.doesNotMatch(v7Sql, /delete from public\.(questions|sections|categories)/i);
  assert.match(v6Sql, /questions changed since editorial audit/);
  assert.doesNotMatch(v6Sql, /public\.user_(bookmarks|notes|progress|viewed|revealed)/);
  assert.doesNotMatch(v6Sql, /delete from public\.(questions|sections|categories)/i);

  const enFile = readdirSync('supabase/migrations').find((file) =>
    file.endsWith('_add_english_content.sql'),
  );
  assert.ok(enFile, 'Missing English content migration SQL file');
  const enSql = readFileSync('supabase/migrations/' + enFile, 'utf8');
  const enSet = enSql.match(/^from jsonb_to_recordset\('(.+)'::jsonb\)/m);
  assert.ok(enSet);
  const enRows = JSON.parse(enSet[1]!.replaceAll("''", "'")) as Array<{
    id: string;
    en: Record<string, unknown>;
  }>;
  assert.equal(enRows.length, catalog.questions.length);
  for (const row of enRows) {
    const prior = expected.get(row.id);
    assert.ok(prior, `English migration references unknown question ${row.id}`);
    const priorEn = (prior.i18n['en'] ?? {}) as Record<string, unknown>;
    expected.set(row.id, {
      ...prior,
      i18n: {
        ...prior.i18n,
        en: { ...priorEn, ...row.en },
      },
    });
  }
  assert.doesNotMatch(enSql, /public\.user_(bookmarks|notes|progress|viewed|revealed)/);
  assert.doesNotMatch(enSql, /delete from public\.(questions|sections|categories)/i);
  assert.equal(enSql, i18nEnMigrationSql(catalog));

  for (const q of catalog.questions) {
    assert.deepEqual(q, expected.get(q.id));
    assert.ok(q.deep_dive && q.deep_dive.length >= 600);
    assert.match(q.deep_dive!, /^## .+/m);
    assert.match(q.deep_dive!, /\[Référence\]\(https:\/\/[^)]+\)$/);
  }
  assert.equal(new Set(catalog.questions.map((q) => q.deep_dive)).size, 291);
  assert.match(v5Sql, /questions changed since editorial audit/);
  assert.doesNotMatch(v5Sql, /public\.user_(bookmarks|notes|progress|viewed|revealed)/);
  assert.doesNotMatch(v5Sql, /(?:delete from|insert into) public\.questions/i);
  assert.match(currentSql, /lock table public\.categories, public\.sections, public\.questions/);
  assert.match(currentSql, /questions changed since editorial audit/);
  assert.doesNotMatch(currentSql, /public\.user_(bookmarks|notes|progress|viewed|revealed)/);
  assert.deepEqual(
    catalog.questions
      .filter((q) => q.section_id === 'ng-reactivity')
      .slice(0, 3)
      .map((q) => q.id),
    ['ng-v4-event-loop', 'ng-v3-typescript', 'ng-v4-runtime-types'],
  );
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  const paths = Array.from(
    sitemap.matchAll(/<loc>https:\/\/prismprep\.dev\/([^<]*)<\/loc>/g),
    (match) => match[1],
  );
  assert.equal(paths.length, 610);
  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  assert.equal([...sitemap.matchAll(/hreflang="fr"/g)].length, 610);
  assert.equal([...sitemap.matchAll(/hreflang="en"/g)].length, 610);
  assert.equal([...sitemap.matchAll(/hreflang="x-default"/g)].length, 610);
  assert.deepEqual(
    new Set(paths),
    new Set([
      '',
      'a-propos',
      'en',
      'en/about',
      ...catalog.categories.map((c) => c.id),
      ...catalog.categories.map((c) => 'en/' + c.id),
      ...catalog.questions.map((q) => questionUrlPath(q.id, q.question, 'fr').slice(1)),
      ...catalog.questions.map((q) => {
        const enObj = q.i18n['en'] as { question?: string } | undefined;
        return questionUrlPath(q.id, enObj?.question ?? q.question, 'en').slice(1);
      }),
    ]),
  );
});

test('every official learning path includes the right questions once and preserves each category roadmap', () => {
  for (const track of ['fullstack', 'backend', 'frontend', 'java'] as const) {
    const phases = buildLearningPath(interviewCategories, track);
    const expectedCategories = interviewCategories.filter(c =>
      track === 'java' ? c.id === 'java' :
      track === 'backend' ? c.id !== 'angular' :
      track === 'frontend' ? !['java', 'spring'].includes(c.id) : true,
    );
    const items = phases.flatMap(phase => phase.items);
    const expectedIds = expectedCategories.flatMap(c => c.sections.flatMap(s => s.questions.map(q => q.id)));
    assert.equal(items.length, expectedIds.length);
    assert.deepEqual(new Set(items.map(item => item.question.id)), new Set(expectedIds));
    assert.ok(phases.every(phase => phase.title !== 'Autres sujets'), 'Every curated section must have an explicit phase');
    for (const category of expectedCategories) {
      assert.deepEqual(
        items.filter(item => item.category.id === category.id).map(item => item.question.id),
        category.sections.flatMap(section => section.questions.map(q => q.id)),
        `${track}: ${category.id} questions must follow the canonical roadmap`,
      );
    }
    if (track !== 'java') {
      assert.ok(phases.find(phase => phase.title === 'Spécialisation IA')?.items.every(item => item.category.id === 'ai'));
      assert.ok(phases.find(phase => phase.title === 'Préparer l’entretien')?.items.every(item => item.category.id === 'behavioral'));
    }
  }
});
