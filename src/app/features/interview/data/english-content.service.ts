import { inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { QuestionContentPack } from '@core/models/interview.models';

const CATEGORY_ID_RE = /^[a-z0-9-]+$/;

/**
 * Lazily fetches static per-category English content packs (`/content/en/<categoryId>.json`)
 * when the user switches to English, adding zero bytes to the initial JS bundle.
 * Database `i18n.en` values always take precedence when present.
 */
@Service()
export class EnglishContentService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _packs = signal<Readonly<Record<string, QuestionContentPack>>>({});
  private readonly loadedIds = new Set<string>();
  private readonly pending = new Map<string, Promise<void>>();

  readonly packs = this._packs.asReadonly();

  ensureCategory(categoryId: string): void {
    if (!this.browser || !categoryId || !CATEGORY_ID_RE.test(categoryId)) return;
    if (this.loadedIds.has(categoryId) || this.pending.has(categoryId)) return;

    const req = this.fetchPack(categoryId);
    this.pending.set(categoryId, req);
    void req.finally(() => {
      this.pending.delete(categoryId);
    });
  }

  ensureAll(categoryIds: readonly string[]): void {
    for (const id of categoryIds) {
      this.ensureCategory(id);
    }
  }

  private async fetchPack(categoryId: string): Promise<void> {
    try {
      const response = await fetch(`/content/en/${encodeURIComponent(categoryId)}.json`, {
        credentials: 'omit',
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) return;
      const data: unknown = await response.json();
      if (!data || typeof data !== 'object' || Array.isArray(data)) return;
      this.loadedIds.add(categoryId);
      this._packs.update((prev) => ({
        ...prev,
        [categoryId]: data as QuestionContentPack,
      }));
    } catch {
      // Network/offline errors degrade gracefully to the French fallback.
    }
  }
}
