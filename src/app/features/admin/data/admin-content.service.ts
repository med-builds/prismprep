import { Service, signal, inject } from '@angular/core';
import { SupabaseClientService } from '@core/services/supabase-client.service';
import type { Tables, TablesInsert, TablesUpdate } from '@core/models/database.types';

export type CategoryRow = Tables<'categories'>;
export type SectionRow = Tables<'sections'>;
export type QuestionRow = Tables<'questions'>;

export type AdminEntityKind = 'category' | 'section' | 'question';

export interface DependentCounts {
  sections: number;
  questions: number;
  bookmarks: number;
  notes: number;
  revealed: number;
  viewed: number;
  revision: string;
}

export type AdminErrorKind = 'forbidden' | 'conflict' | 'unknown';
export interface AdminError {
  kind: AdminErrorKind;
  message: string;
}

function mapError(error: { code?: string; message: string } | null): AdminError | null {
  if (!error) return null;
  if (error.code === '42501') return { kind: 'forbidden', message: "You don't have permission to do this." };
  if (error.code === '40001' || error.code === '55P03') return { kind: 'conflict', message: error.message };
  if (error.code === '23505') return { kind: 'conflict', message: 'That ID is already in use.' };
  return { kind: 'unknown', message: error.message };
}

interface DbError { code?: string; message: string }

function parseImpact(value: unknown): DependentCounts | null {
  if (typeof value !== 'object' || value === null) return null;
  const row = value as Record<string, unknown>;
  const keys = ['sections', 'questions', 'bookmarks', 'notes', 'revealed', 'viewed'] as const;
  if (typeof row['revision'] !== 'string' || !row['revision'] ||
      keys.some(key => typeof row[key] !== 'number' || !Number.isSafeInteger(row[key]) || Number(row[key]) < 0)) return null;
  return {
    sections: Number(row['sections']),
    questions: Number(row['questions']),
    bookmarks: Number(row['bookmarks']),
    notes: Number(row['notes']),
    revealed: Number(row['revealed']),
    viewed: Number(row['viewed']),
    revision: row['revision'],
  };
}

// Stable secondary ordering is required for both pagination and the SQL compare-and-swap.
const compareRows = (a: { sort_order: number; id: string }, b: { sort_order: number; id: string }) =>
  a.sort_order - b.sort_order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

const PAGE_SIZE = 200;
async function allPages<T>(
  fetchPage: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: DbError | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let start = 0; ; start += PAGE_SIZE) {
    const { data, error } = await fetchPage(start, start + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

function toDbError(error: unknown): DbError {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return { message: String(error.message), code: 'code' in error ? String(error.code) : undefined };
  }
  return { message: 'The request could not be completed. Please retry.' };
}

@Service()
export class AdminContentService {
  private readonly supabase = inject(SupabaseClientService);
  private get client() { return this.supabase.client; }

  private readonly _categories = signal<CategoryRow[]>([]);
  private readonly _sections = signal<SectionRow[]>([]);
  private readonly _questions = signal<QuestionRow[]>([]);
  private readonly _loading = signal(false);
  private readonly _loaded = signal(false);
  private readonly _error = signal<AdminError | null>(null);
  private readonly _reordering = signal(false);
  private loadVersion = 0;

  readonly categories = this._categories.asReadonly();
  readonly sections = this._sections.asReadonly();
  readonly questions = this._questions.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly loaded = this._loaded.asReadonly();
  readonly error = this._error.asReadonly();
  readonly reordering = this._reordering.asReadonly();

  /**
   * Tree expand/collapse state lives here rather than on the browser page component —
   * that page is destroyed and recreated on every navigation to/from the question
   * editor, which would otherwise collapse the whole tree each time you save and go back.
   */
  private readonly _expandedCategories = signal<ReadonlySet<string>>(new Set());
  private readonly _expandedSections = signal<ReadonlySet<string>>(new Set());

  readonly expandedCategories = this._expandedCategories.asReadonly();
  readonly expandedSections = this._expandedSections.asReadonly();

  toggleCategoryExpanded(id: string): void {
    this._expandedCategories.update(set => toggled(set, id));
  }

  toggleSectionExpanded(id: string): void {
    this._expandedSections.update(set => toggled(set, id));
  }

  async load(): Promise<void> {
    const version = ++this.loadVersion;
    this._loading.set(true);
    this._error.set(null);
    try {
      const [cats, secs, qs] = await Promise.all([
        allPages<CategoryRow>((start, end) => this.client.from('categories').select('*').order('sort_order').order('id').range(start, end)),
        allPages<SectionRow>((start, end) => this.client.from('sections').select('*').order('sort_order').order('id').range(start, end)),
        allPages<QuestionRow>((start, end) => this.client.from('questions').select('*').order('sort_order').order('id').range(start, end)),
      ]);
      if (version !== this.loadVersion) return;
      this._categories.set(cats);
      this._sections.set(secs);
      this._questions.set(qs);
      this._loaded.set(true);
    } catch (error) {
      if (version === this.loadVersion) this._error.set(mapError(toDbError(error)));
    } finally {
      if (version === this.loadVersion) this._loading.set(false);
    }
  }

  async createCategory(row: TablesInsert<'categories'>): Promise<AdminError | null> {
    return this.write<CategoryRow>(() => this.client.from('categories').insert(row).select().single(),
      data => this._categories.update(rows => [...rows, data].sort(compareRows)));
  }

  async updateCategory(id: string, patch: TablesUpdate<'categories'>): Promise<AdminError | null> {
    return this.write<CategoryRow>(() => this.client.from('categories').update(patch).eq('id', id).select().single(),
      data => this._categories.update(rows => rows.map(row => row.id === id ? data : row).sort(compareRows)));
  }

  async createSection(row: TablesInsert<'sections'>): Promise<AdminError | null> {
    return this.write<SectionRow>(() => this.client.from('sections').insert(row).select().single(),
      data => this._sections.update(rows => [...rows, data].sort(compareRows)));
  }

  async updateSection(id: string, patch: TablesUpdate<'sections'>): Promise<AdminError | null> {
    return this.write<SectionRow>(() => this.client.from('sections').update(patch).eq('id', id).select().single(),
      data => this._sections.update(rows => rows.map(row => row.id === id ? data : row).sort(compareRows)));
  }

  async createQuestion(row: TablesInsert<'questions'>): Promise<AdminError | null> {
    return this.write<QuestionRow>(() => this.client.from('questions').insert(row).select().single(),
      data => this._questions.update(rows => [...rows, data].sort(compareRows)));
  }

  async updateQuestion(id: string, patch: TablesUpdate<'questions'>): Promise<AdminError | null> {
    return this.write<QuestionRow>(() => this.client.from('questions').update(patch).eq('id', id).select().single(),
      data => this._questions.update(rows => rows.map(row => row.id === id ? data : row).sort(compareRows)));
  }

  private async write<T>(request: () => PromiseLike<{data: T | null; error: DbError | null}>, apply: (data: T) => void): Promise<AdminError | null> {
    this._error.set(null);
    try {
      const { data, error } = await request();
      if (error) return this.recordError(error);
      if (data === null) return this.recordError({ message: 'The requested row was not changed.' });
      apply(data);
      return null;
    } catch (error) {
      return this.recordError(toDbError(error));
    }
  }

  /** One transaction, sibling scope, and optimistic compare-and-swap. */
  async reorder(
    table: 'categories' | 'sections' | 'questions',
    parentId: string | null,
    expectedIds: string[],
    orderedIds: string[],
  ): Promise<AdminError | null> {
    if (this._reordering() || expectedIds.every((id, i) => id === orderedIds[i])) return null;
    this._reordering.set(true);
    this._error.set(null);
    try {
      const { error } = await this.client.rpc('admin_reorder', {
        p_table: table, p_parent_id: parentId, p_expected_ids: expectedIds, p_ordered_ids: orderedIds,
      });
      if (error) {
        if (error.code === '40001') await this.load();
        return this.recordError(error);
      }
      const ranks = new Map(orderedIds.map((id, rank) => [id, rank]));
      const withRanks = <T extends {id: string; sort_order: number}>(rows: T[]): T[] =>
        rows.map(row => ranks.has(row.id) ? {...row, sort_order: ranks.get(row.id)!} : row).sort(compareRows);
      if (table === 'categories') this._categories.update(withRanks);
      if (table === 'sections') this._sections.update(withRanks);
      if (table === 'questions') this._questions.update(withRanks);
      return null;
    } catch (error) {
      return this.recordError(toDbError(error));
    } finally {
      this._reordering.set(false);
    }
  }

  /** A failed preview must never become a misleading zero-impact confirmation. */
  async countDependents(kind: AdminEntityKind, id: string): Promise<DependentCounts> {
    const { data, error } = await this.client.rpc('admin_preview_delete', { p_kind: kind, p_id: id });
    if (error) throw new Error(error.message);
    const counts = parseImpact(data);
    if (!counts) throw new Error('The deletion impact could not be verified.');
    return counts;
  }

  async deleteChecked(kind: AdminEntityKind, id: string, revision: string): Promise<AdminError | null> {
    this._error.set(null);
    try {
      const { error } = await this.client.rpc('admin_delete_checked', { p_kind: kind, p_id: id, p_revision: revision });
      if (error) return this.recordError(error);
      // Invalidate only the deleted subtree; all user-related rows are handled by the FK cascade.
      const sectionIds = new Set(this._sections().filter(row =>
        kind === 'category' ? row.category_id === id : kind === 'section' && row.id === id,
      ).map(row => row.id));
      if (kind === 'category') this._categories.update(rows => rows.filter(row => row.id !== id));
      this._sections.update(rows => rows.filter(row => !sectionIds.has(row.id)));
      this._questions.update(rows => rows.filter(row => !(sectionIds.has(row.section_id) ||
        (kind === 'category' && row.category_id === id) || (kind === 'question' && row.id === id))));
      return null;
    } catch (error) {
      return this.recordError(toDbError(error));
    }
  }

  private recordError(error: DbError): AdminError {
    const mapped = mapError(error)!;
    this._error.set(mapped);
    return mapped;
  }
}

function toggled(set: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}
