import type { InterviewCategory, InterviewSection } from '@core/models/interview.models';
import type { Tables } from '@core/models/database.types';

export type QuestionRow = Tables<'questions'> & { deepDiveHref?: string };
type SectionRow = Tables<'sections'>;
type CategoryRow = Tables<'categories'>;
export interface Catalog { categories: CategoryRow[]; sections: SectionRow[]; questions: QuestionRow[] }
export interface PrerenderCatalog extends Catalog { revision?: string }

export function isCatalogRevision(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}
interface PageResult<T> { data: T[] | null; error: { message: string } | null; count: number | null }

/** Read every page, including when PostgREST applies a lower server-side row cap. */
export async function fetchCatalogPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<PageResult<T>>,
): Promise<T[]> {
  const pageSize = 1000;
  const rows: T[] = [];
  for (;;) {
    const { data, error, count } = await fetchPage(rows.length, rows.length + pageSize - 1);
    if (error) throw new Error(error.message);
    if (!data?.length) {
      if (count !== null && count > rows.length) throw new Error('Catalog changed while loading');
      return rows;
    }
    rows.push(...data);
    if (count !== null && rows.length >= count) return rows;
  }
}

function parseI18n<T>(value: unknown): T | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length > 0
    ? (value as T)
    : undefined;
}

/** Attach sections and questions by key rather than repeatedly scanning parent arrays. */
export function buildCategoryTree(catalog: Catalog): InterviewCategory[] {
  const categories = new Map<string, InterviewCategory>();
  const sections = new Map<string, InterviewSection>();
  for (const row of catalog.categories) {
    categories.set(row.id, {
      id: row.id,
      title: row.title,
      color: row.color,
      description: row.description,
      sections: [],
      i18n: parseI18n(row.i18n),
    });
  }
  for (const row of catalog.sections) {
    const category = categories.get(row.category_id);
    if (!category) throw new Error('Orphaned catalog section');
    const section: InterviewSection = {
      id: row.id,
      title: row.title,
      questions: [],
      i18n: parseI18n(row.i18n),
    };
    sections.set(row.id, section);
    category.sections.push(section);
  }
  for (const row of catalog.questions) {
    const section = sections.get(row.section_id);
    if (!section) throw new Error('Orphaned catalog question');
    section.questions.push({
      id: row.id,
      question: row.question,
      answer: row.answer,
      example: row.example ?? undefined,
      code: row.code ?? undefined,
      language: row.language ?? undefined,
      deepDive: row.deep_dive ?? undefined,
      deepDiveHref: row.deepDiveHref,
      i18n: parseI18n(row.i18n),
    });
  }
  return [...categories.values()];
}

