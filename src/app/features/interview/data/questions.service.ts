import { Service, signal, computed, inject, injectAsync, InjectionToken, afterNextRender, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@core/config/supabase.config';
import type { InterviewCategory } from '@core/models/interview.models';
import { getActiveLocale, translate } from '@shared/i18n/translations';

import { buildCategoryTree, fetchCatalogPages, isCatalogRevision, type Catalog, type PrerenderCatalog, type QuestionRow } from './catalog';
export { buildCategoryTree, fetchCatalogPages, type QuestionRow } from './catalog';
export const PRERENDER_CATALOG = new InjectionToken<PrerenderCatalog>('prism.prerender.catalog');
type CategoryRow = Catalog['categories'][number];
type SectionRow = Catalog['sections'][number];

@Service()
export class QuestionsService {
  private readonly supabase = injectAsync(() => import('@core/services/supabase-client.service').then(m => m.SupabaseClientService));
  private readonly url = inject(SUPABASE_URL);
  private readonly anonKey = inject(SUPABASE_ANON_KEY);
  private readonly prerenderCatalog = inject(PRERENDER_CATALOG, { optional: true });
  private readonly catalog = signal<Catalog | null>(this.prerenderCatalog ? {
    categories: this.prerenderCatalog.categories, sections: this.prerenderCatalog.sections, questions: this.prerenderCatalog.questions,
  } : null);
  private revision = this.prerenderCatalog?.revision;
  private readonly _categoryTree = signal<InterviewCategory[]>(this.prerenderCatalog ? buildCategoryTree(this.prerenderCatalog) : []);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly questions = computed(() => this.catalog()?.questions ?? []);
  readonly loaded = computed(() => this.catalog() !== null);
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly categoryTree = this._categoryTree.asReadonly();

  constructor() {
    // Refresh against the authoritative API once the prerendered catalogue is interactive.
    // The server never performs a live fetch from its build-time snapshot.
    if (this.prerenderCatalog && isPlatformBrowser(inject(PLATFORM_ID))) {
      afterNextRender(() => { void this.load(); });
    }
  }

  init(): void {
    if (!this.loaded()) void this.load();
  }

  async load(): Promise<void> {
    if (this.loading()) return;
    this._loading.set(true);
    this._error.set(null);
    try {
      // A matching build snapshot is already the current catalogue. If the RPC
      // is absent, fails, or reports a change, use the existing complete fetch.
      if (isCatalogRevision(this.revision)) {
        try {
          // This is a public, read-only RPC. Check its fingerprint without
          // importing the full database/auth SDK or waiting on a user session.
          const headers: Record<string, string> = { apikey: this.anonKey, 'Content-Type': 'application/json' };
          if (this.anonKey.split('.').length === 3) headers['Authorization'] = `Bearer ${this.anonKey}`;
          const response = await fetch(new URL('/rest/v1/rpc/catalog_revision', this.url), {
            method: 'POST', headers, body: '{}', credentials: 'omit', signal: AbortSignal.timeout(10_000),
          });
          if (response.ok && await response.json() === this.revision) return;
        } catch { /* live fetch below remains the fallback */ }
        this.revision = undefined;
      }
      const client = (await this.supabase()).client;
      const [questions, sections, categories] = await Promise.all([
        fetchCatalogPages<QuestionRow>((from, to) => client.from('questions').select('*', { count: 'exact' }).order('sort_order').order('id').range(from, to)),
        fetchCatalogPages<SectionRow>((from, to) => client.from('sections').select('*', { count: 'exact' }).order('sort_order').order('id').range(from, to)),
        fetchCatalogPages<CategoryRow>((from, to) => client.from('categories').select('*', { count: 'exact' }).order('sort_order').order('id').range(from, to)),
      ]);
      const catalog = { categories, sections, questions };
      // If nothing changed, retain the same objects and reading position.
      if (this.catalog() && JSON.stringify(this.catalog()) === JSON.stringify(catalog)) return;
      const tree = buildCategoryTree(catalog);
      this.catalog.set(catalog);
      this._categoryTree.set(tree);
    } catch {
      this._error.set(translate(getActiveLocale(), 'error.loadQuestions'));
    } finally {
      this._loading.set(false);
    }
  }
}
