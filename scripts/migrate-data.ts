import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { interviewCategories, RETIRED_QUESTION_REMAP } from './seed/index';
import type { InterviewCategory } from '../src/app/core/models/interview.models';

interface CategoryRow {
  id: string;
  title: string;
  color: string;
  description: string;
  i18n: Record<string, unknown>;
  sort_order: number;
}

interface SectionRow {
  id: string;
  category_id: string;
  title: string;
  i18n: Record<string, unknown>;
  sort_order: number;
}

interface QuestionRow {
  id: string;
  section_id: string;
  category_id: string;
  question: string;
  answer: string;
  example: string | null;
  code: string | null;
  language: string | null;
  deep_dive: string | null;
  i18n: Record<string, unknown>;
  sort_order: number;
}

export interface Catalog {
  categories: CategoryRow[];
  sections: SectionRow[];
  questions: QuestionRow[];
}

function required(value: unknown, field: string): asserts value is string {
  if (typeof value !== 'string' || !value.trim() || value.includes('\0')) {
    throw new Error('Missing or invalid ' + field);
  }
}

function identifier(id: unknown, seen: Set<string>, kind: string): asserts id is string {
  required(id, kind + ' ID');
  if (seen.has(id)) throw new Error('Duplicate ' + kind + ' ID: ' + id);
  seen.add(id);
}

function optional(value: unknown, field: string): string | null {
  if (value == null) return null;
  if (typeof value !== 'string' || value.includes('\0')) throw new Error('Invalid ' + field);
  return value;
}

/** Canonical order from seed/index; validate everything before emitting SQL. */
export function buildCatalog(source: readonly InterviewCategory[]): Catalog {
  const categories: CategoryRow[] = [];
  const sections: SectionRow[] = [];
  const questions: QuestionRow[] = [];
  const categoryIds = new Set<string>();
  const sectionIds = new Set<string>();
  const questionIds = new Set<string>();
  source.forEach((category, sort_order) => {
    identifier(category.id, categoryIds, 'category');
    required(category.title, category.id + ' title');
    required(category.color, category.id + ' color');
    required(category.description, category.id + ' description');
    categories.push({
      id: category.id,
      title: category.title,
      color: category.color,
      description: category.description,
      i18n: (category.i18n ?? {}) as Record<string, unknown>,
      sort_order,
    });
    if (!Array.isArray(category.sections) || !category.sections.length) {
      throw new Error('Category without sections: ' + category.id);
    }
    category.sections.forEach((section, sectionOrder) => {
      identifier(section.id, sectionIds, 'section');
      required(section.title, section.id + ' title');
      sections.push({
        id: section.id,
        category_id: category.id,
        title: section.title,
        i18n: (section.i18n ?? {}) as Record<string, unknown>,
        sort_order: sectionOrder,
      });
      if (!Array.isArray(section.questions) || !section.questions.length) {
        throw new Error('Section without questions: ' + section.id);
      }
      section.questions.forEach((question, questionOrder) => {
        identifier(question.id, questionIds, 'question');
        required(question.question, question.id + ' question');
        required(question.answer, question.id + ' answer');
        questions.push({
          id: question.id,
          section_id: section.id,
          category_id: category.id,
          question: question.question,
          answer: question.answer,
          example: optional(question.example, question.id + ' example'),
          code: optional(question.code, question.id + ' code'),
          language: optional(question.language, question.id + ' language'),
          deep_dive: optional(question.deepDive, question.id + ' deepDive'),
          i18n: (question.i18n ?? {}) as Record<string, unknown>,
          sort_order: questionOrder,
        });
      });
    });
  });
  if (!categories.length || !sections.length || !questions.length) throw new Error('Catalog is empty');
  return { categories, sections, questions };
}

function jsonLiteral(rows: object[]): string {
  return "'" + JSON.stringify(rows).replaceAll("'", "''") + "'::jsonb";
}

/**
 * Fresh-catalog-only transaction. Refuses to overwrite an existing catalog.
 */
export function seedSql(catalog: Catalog, extraStatements: readonly string[] = []): string {
  return [
    'begin;',
    'set local standard_conforming_strings = on;',
    'lock table public.categories, public.sections, public.questions in share row exclusive mode;',
    'do $seed$ begin',
    '  if exists (select 1 from public.categories) or exists (select 1 from public.sections)',
    '     or exists (select 1 from public.questions) then',
    "    raise exception 'Refusing to seed a non-empty Prism catalog; preserve administrator edits';",
    '  end if;',
    'end; $seed$;',
    'insert into public.categories (id, title, color, description, i18n, sort_order)',
    'select id, title, color, description, i18n, sort_order from jsonb_to_recordset(' + jsonLiteral(catalog.categories) + ')',
    '  as r(id text, title text, color text, description text, i18n jsonb, sort_order int);',
    'insert into public.sections (id, category_id, title, i18n, sort_order)',
    'select id, category_id, title, i18n, sort_order from jsonb_to_recordset(' + jsonLiteral(catalog.sections) + ')',
    '  as r(id text, category_id text, title text, i18n jsonb, sort_order int);',
    'insert into public.questions (id, section_id, category_id, question, answer, example, code, language, deep_dive, i18n, sort_order)',
    'select id, section_id, category_id, question, answer, example, code, language, deep_dive, i18n, sort_order',
    '  from jsonb_to_recordset(' + jsonLiteral(catalog.questions) + ')',
    '  as r(id text, section_id text, category_id text, question text, answer text,',
    '       example text, code text, language text, deep_dive text, i18n jsonb, sort_order int);',
    ...extraStatements,
    'commit;',
    '',
  ].join('\n');
}

/**
 * Transactional in-place catalog refactor for existing Prism databases.
 * Adds i18n JSONB columns, upserts the refactored 12-category catalog, remaps
 * user progress from retired duplicate question IDs, and removes obsolete rows.
 */
export function refactorMigrationSql(
  catalog: Catalog,
  remap: Readonly<Record<string, string>>,
): string {
  const validIds = new Set(catalog.questions.map((q) => q.id));
  const remapRows = Object.entries(remap).map(([old_id, new_id]) => {
    if (!validIds.has(new_id)) throw new Error(`Remap target "${new_id}" does not exist in catalog`);
    if (validIds.has(old_id)) throw new Error(`Remap source "${old_id}" is still present in catalog`);
    return { old_id, new_id };
  });

  return [
    '-- Prism Catalog v2 Refactor + i18n schema migration',
    '-- Consolidates 21 fragmented categories into 12 cohesive categories,',
    '-- removes duplicate questions and AI slop, fixes French typography, adds',
    '-- JSONB i18n columns for future English support, and migrates user progress.',
    'begin;',
    'set local standard_conforming_strings = on;',
    '',
    '-- 1. Add extensible i18n JSONB columns (non-breaking, defaults to empty object)',
    "alter table public.categories add column if not exists i18n jsonb not null default '{}'::jsonb;",
    "alter table public.sections add column if not exists i18n jsonb not null default '{}'::jsonb;",
    "alter table public.questions add column if not exists i18n jsonb not null default '{}'::jsonb;",
    '',
    'lock table public.categories, public.sections, public.questions in share row exclusive mode;',
    '',
    '-- 2. Upsert v2 categories, sections, and questions',
    'insert into public.categories (id, title, color, description, i18n, sort_order)',
    'select id, title, color, description, i18n, sort_order',
    '  from jsonb_to_recordset(' + jsonLiteral(catalog.categories) + ')',
    '  as r(id text, title text, color text, description text, i18n jsonb, sort_order int)',
    'on conflict (id) do update set',
    '  title = excluded.title,',
    '  color = excluded.color,',
    '  description = excluded.description,',
    '  i18n = excluded.i18n,',
    '  sort_order = excluded.sort_order;',
    '',
    'insert into public.sections (id, category_id, title, i18n, sort_order)',
    'select id, category_id, title, i18n, sort_order',
    '  from jsonb_to_recordset(' + jsonLiteral(catalog.sections) + ')',
    '  as r(id text, category_id text, title text, i18n jsonb, sort_order int)',
    'on conflict (id) do update set',
    '  category_id = excluded.category_id,',
    '  title = excluded.title,',
    '  i18n = excluded.i18n,',
    '  sort_order = excluded.sort_order;',
    '',
    'insert into public.questions (id, section_id, category_id, question, answer, example, code, language, deep_dive, i18n, sort_order)',
    'select id, section_id, category_id, question, answer, example, code, language, deep_dive, i18n, sort_order',
    '  from jsonb_to_recordset(' + jsonLiteral(catalog.questions) + ')',
    '  as r(id text, section_id text, category_id text, question text, answer text,',
    '       example text, code text, language text, deep_dive text, i18n jsonb, sort_order int)',
    'on conflict (id) do update set',
    '  section_id = excluded.section_id,',
    '  category_id = excluded.category_id,',
    '  question = excluded.question,',
    '  answer = excluded.answer,',
    '  example = excluded.example,',
    '  code = excluded.code,',
    '  language = excluded.language,',
    '  deep_dive = excluded.deep_dive,',
    '  i18n = excluded.i18n,',
    '  sort_order = excluded.sort_order;',
    '',
    '-- 3. Migrate user progress from retired duplicate IDs onto surviving canonical IDs',
    'create temp table _q_remap (old_id text primary key, new_id text not null) on commit drop;',
    'insert into _q_remap (old_id, new_id)',
    'select old_id, new_id from jsonb_to_recordset(' + jsonLiteral(remapRows) + ') as r(old_id text, new_id text);',
    '',
    'insert into public.user_bookmarks (user_id, question_id, created_at)',
    'select ub.user_id, r.new_id, ub.created_at',
    '  from public.user_bookmarks ub join _q_remap r on r.old_id = ub.question_id',
    'on conflict (user_id, question_id) do nothing;',
    '',
    'insert into public.user_revealed (user_id, question_id, created_at)',
    'select ur.user_id, r.new_id, ur.created_at',
    '  from public.user_revealed ur join _q_remap r on r.old_id = ur.question_id',
    'on conflict (user_id, question_id) do nothing;',
    '',
    'insert into public.user_viewed (user_id, question_id, created_at)',
    'select uv.user_id, r.new_id, uv.created_at',
    '  from public.user_viewed uv join _q_remap r on r.old_id = uv.question_id',
    'on conflict (user_id, question_id) do nothing;',
    '',
    'insert into public.user_notes (user_id, question_id, note, updated_at)',
    "select un.user_id, r.new_id, string_agg(un.note, E'\\n\\n---\\n\\n' order by un.updated_at), max(un.updated_at)",
    '  from public.user_notes un join _q_remap r on r.old_id = un.question_id',
    " where length(trim(un.note)) > 0",
    ' group by un.user_id, r.new_id',
    'on conflict (user_id, question_id) do update set',
    "  note = case when length(trim(public.user_notes.note)) = 0 then excluded.note",
    "              when position(excluded.note in public.user_notes.note) > 0 then public.user_notes.note",
    "              else public.user_notes.note || E'\\n\\n---\\n\\n' || excluded.note end,",
    '  updated_at = greatest(public.user_notes.updated_at, excluded.updated_at);',
    '',
    '-- 4. Remove retired duplicate questions, sections, and categories',
    'delete from public.questions where id not in (',
    '  select id from jsonb_to_recordset(' + jsonLiteral(catalog.questions.map((q) => ({ id: q.id }))) + ') as r(id text)',
    ');',
    'delete from public.sections where id not in (',
    '  select id from jsonb_to_recordset(' + jsonLiteral(catalog.sections.map((s) => ({ id: s.id }))) + ') as r(id text)',
    ');',
    'delete from public.categories where id not in (',
    '  select id from jsonb_to_recordset(' + jsonLiteral(catalog.categories.map((c) => ({ id: c.id }))) + ') as r(id text)',
    ');',
    '',
    'commit;',
    '',
  ].join('\n');
}

/**
 * Additive transactional migration that merges English question answers,
 * examples, and deep-dive articles into public.questions.i18n->'en' without
 * touching French fields, question IDs, or any user progress tables.
 */
export function i18nEnMigrationSql(catalog: Catalog): string {
  const rows = catalog.questions.map((question) => {
    const en = (question.i18n['en'] ?? {}) as Record<string, unknown>;
    if (
      typeof en['answer'] !== 'string' ||
      !en['answer'].trim() ||
      typeof en['deepDive'] !== 'string' ||
      !en['deepDive'].trim()
    ) {
      throw new Error(`Missing English content for question "${question.id}"`);
    }
    return { id: question.id, en };
  });

  return [
    '-- Prism English content migration (answers, examples, and Deep Dives)',
    '-- Merges i18n.en payloads into public.questions without touching French',
    '-- content, identifiers, or user progress tables.',
    'begin;',
    'set local standard_conforming_strings = on;',
    'lock table public.questions in share row exclusive mode;',
    'update public.questions q',
    "set i18n = coalesce(q.i18n, '{}'::jsonb) || jsonb_build_object(",
    "  'en',",
    "  coalesce(q.i18n->'en', '{}'::jsonb) || r.en",
    ')',
    'from jsonb_to_recordset(' + jsonLiteral(rows) + ')',
    '  as r(id text, en jsonb)',
    'where q.id = r.id;',
    'commit;',
    '',
  ].join('\n');
}

function main(): void {
  const args = process.argv.slice(2);
  if (
    args.length > 1 ||
    (args[0] && !['--dry-run', '--sql', '--refactor-sql', '--i18n-en-sql'].includes(args[0]))
  ) {
    throw new Error(
      'Usage: tsx scripts/migrate-data.ts [--dry-run | --sql | --refactor-sql | --i18n-en-sql]',
    );
  }
  const catalog = buildCatalog(interviewCategories);
  console.error(
    'Validated ' + catalog.categories.length + ' categories, ' +
    catalog.sections.length + ' sections, ' + catalog.questions.length + ' questions.',
  );
  if (args[0] === '--sql') {
    process.stdout.write(seedSql(catalog));
    return;
  }
  if (args[0] === '--refactor-sql') {
    process.stdout.write(refactorMigrationSql(catalog, RETIRED_QUESTION_REMAP));
    return;
  }
  if (args[0] === '--i18n-en-sql') {
    process.stdout.write(i18nEnMigrationSql(catalog));
    return;
  }
  console.error(
    'Dry run only. Use --sql (empty DB), --refactor-sql (in-place v2 upgrade), or --i18n-en-sql (English content merge).',
  );
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? '')).href) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Catalog validation failed');
    process.exitCode = 1;
  }
}
