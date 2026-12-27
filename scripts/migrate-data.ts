import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { interviewCategories } from './seed/index';
import type { InterviewCategory } from '../src/app/core/models/interview.models';

const contentVersions = [
  '20260520145426_sql_questions_deepdive_content',
  '20260520164009_sql_rich_deepdives_v2',
  '20260520164107_sql_rich_deepdives_v2_part2',
  '20260520164200_sql_rich_deepdives_v2_part3',
  '20260520165854_sql_rich_deepdives_v2_part4',
  '20260520165952_sql_rich_deepdives_v2_part5',
  '20260520225631_sql_rich_deepdives_final',
  '20260520225704_sql_rich_deepdives_final_part2',
  '20260520225745_sql_rich_deepdives_final_part3',
  '20260521235335_update_java20_record',
] as const;

interface CategoryRow {
  id: string;
  title: string;
  color: string;
  description: string;
  sort_order: number;
}

interface SectionRow {
  id: string;
  category_id: string;
  title: string;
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

/** Canonical order from data/index; validate everything before emitting SQL. */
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
      id: category.id, title: category.title, color: category.color,
      description: category.description, sort_order,
    });
    if (!Array.isArray(category.sections) || !category.sections.length) {
      throw new Error('Category without sections: ' + category.id);
    }
    category.sections.forEach((section, sectionOrder) => {
      identifier(section.id, sectionIds, 'section');
      required(section.title, section.id + ' title');
      sections.push({
        id: section.id, category_id: category.id, title: section.title,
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
          sort_order: questionOrder,
        });
      });
    });
  });
  if (!categories.length || !sections.length || !questions.length) throw new Error('Catalog is empty');
  return { categories, sections, questions };
}

function jsonLiteral(rows: object[]): string {
  // standard_conforming_strings makes backslashes literal. Double quotes and
  // apostrophes in code examples remain data, never executable SQL.
  return "'" + JSON.stringify(rows).replaceAll("'", "''") + "'::jsonb";
}

/**
 * Fresh-catalog-only transaction. No API keys, network calls, or writes from
 * this script; review and explicitly run the output on a new/local database.
 */
export function seedSql(catalog: Catalog, publicContentPatches: readonly string[] = []): string {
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
    'insert into public.categories (id, title, color, description, sort_order)',
    'select id, title, color, description, sort_order from jsonb_to_recordset(' + jsonLiteral(catalog.categories) + ')',
    '  as r(id text, title text, color text, description text, sort_order int);',
    'insert into public.sections (id, category_id, title, sort_order)',
    'select id, category_id, title, sort_order from jsonb_to_recordset(' + jsonLiteral(catalog.sections) + ')',
    '  as r(id text, category_id text, title text, sort_order int);',
    'insert into public.questions (id, section_id, category_id, question, answer, example, code, language, deep_dive, sort_order)',
    'select id, section_id, category_id, question, answer, example, code, language, deep_dive, sort_order',
    '  from jsonb_to_recordset(' + jsonLiteral(catalog.questions) + ')',
    '  as r(id text, section_id text, category_id text, question text, answer text,',
    '       example text, code text, language text, deep_dive text, sort_order int);',
    // Historical patches update the public catalog only. They run after the
    // fresh inserts since migrations precede seeding on a new project.
    ...publicContentPatches,
    'commit;',
    '',
  ].join('\n');
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args[0] && !['--dry-run', '--sql'].includes(args[0]))) {
    throw new Error('Usage: tsx scripts/migrate-data.ts [--dry-run | --sql]');
  }
  const catalog = buildCatalog(interviewCategories);
  console.error(
    'Validated ' + catalog.categories.length + ' categories, ' +
    catalog.sections.length + ' sections, ' + catalog.questions.length + ' questions.',
  );
  if (args[0] !== '--sql') {
    console.error('Dry run only. Use --sql to generate a reviewed, transactional empty-catalog seed.');
    return;
  }
  const patches = contentVersions.map((version) =>
    readFileSync(resolve('supabase/migrations', version + '.sql'), 'utf8'),
  );
  process.stdout.write(seedSql(catalog, patches));
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? '')).href) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Catalog validation failed');
    process.exitCode = 1;
  }
}
