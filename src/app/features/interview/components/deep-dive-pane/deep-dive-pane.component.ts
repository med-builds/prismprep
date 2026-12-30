import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, Injector, input, output, resource, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { fetchPrerenderArticle } from '../../data/prerender-catalog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DeepDiveContentComponent } from '../deep-dive-modal/deep-dive-content.component';

@Component({
  selector: 'app-deep-dive-pane',
  imports: [DeepDiveContentComponent, MatButtonModule, MatIconModule, MatTooltipModule, MatProgressSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    <header class="pane-header">
      <button class="pane-back" matIconButton type="button" (click)="closed.emit()" aria-label="Fermer le Deep Dive">
        <mat-icon>arrow_back</mat-icon>
      </button>
      <span class="pane-mobile-label">Deep Dive</span>
      <div class="pane-title-group">
        <div class="pane-badge" aria-hidden="true">
          <mat-icon>school</mat-icon>
        </div>
        <div class="pane-meta">
          <h1 class="pane-title">{{ question() }}</h1>
          @if (articleText()) { <p class="pane-reading-time">Deep Dive · {{ readingTime() }} min de lecture</p> }
        </div>
      </div>

      <div class="pane-actions">
        <button
          #searchButton
          matIconButton
          type="button"
          (click)="toggleSearch()"
          [matTooltip]="showSearch() ? 'Fermer la recherche' : 'Rechercher (/ ou Ctrl+F)'"
          [attr.aria-label]="showSearch() ? 'Fermer la recherche' : 'Rechercher dans le Deep Dive'"
          [attr.aria-pressed]="showSearch()"
          [disabled]="!articleText()"
        >
          <mat-icon>search</mat-icon>
        </button>

        <button
          class="pane-close"
          matIconButton
          type="button"
          (click)="closed.emit()"
          matTooltip="Fermer"
          aria-label="Fermer le Deep Dive"
        >
          <mat-icon>close</mat-icon>
        </button>
      </div>
    </header>

    @if (showSearch()) {
      <div class="pane-search-bar">
        <mat-icon class="pane-search-icon" aria-hidden="true">search</mat-icon>
        <input
          #searchInput
          type="text"
          class="pane-search-input"
          placeholder="Rechercher dans le Deep Dive…"
          aria-label="Rechercher dans le Deep Dive"
          [value]="searchQuery()"
          (input)="searchQuery.set($any($event.target).value)"
          (keydown.escape)="clearSearch(); $event.stopPropagation()"
        />
        @if (searchQuery().trim()) {
          <span class="pane-search-count" role="status">
            {{ searchResults() }} occurrence{{ searchResults() > 1 ? 's' : '' }}
          </span>
          <button matIconButton type="button" (click)="clearSearch()" aria-label="Effacer la recherche">
            <mat-icon>close</mat-icon>
          </button>
        }
      </div>
    }

    @if (headings().length > 1) {
      <nav class="pane-outline" aria-label="Sections du Deep Dive">
        @for (heading of headings(); track heading.index) {
          <button
            type="button"
            class="outline-chip"
            (click)="scrollToHeading(heading.index)"
          >
            {{ heading.label }}
          </button>
        }
      </nav>
    }

    <div #scrollBody class="pane-body">
      <div class="pane-article-title">
        <h1>{{ question() }}</h1>
        @if (articleText()) { <p class="pane-reading-time">{{ readingTime() }} min de lecture</p> }
      </div>
      @if (article.isLoading()) {
        <div role="status" class="article-state"><mat-spinner diameter="32" aria-label="Chargement du Deep Dive" /></div>
      } @else if (article.error()) {
        <div role="alert" class="article-state">
          <p>Impossible de charger le Deep Dive.</p>
          <button matButton="outlined" type="button" (click)="article.reload()">Réessayer</button>
        </div>
      } @else {
        <app-deep-dive-content [content]="articleText()" [searchQuery]="searchQuery()" />
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 0;
      min-width: 0;
      background: var(--mat-sys-surface-container-low);
      color: var(--mat-sys-on-surface);
    }

    .article-state { display: grid; justify-items: center; gap: 0.75rem; padding: 2rem 0; }

    .pane-back,
    .pane-mobile-label,
    .pane-article-title {
      display: none;
    }

    .pane-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 1rem 0.75rem 0.875rem 1.25rem;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      flex-shrink: 0;
    }

    .pane-title-group {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      min-width: 0;
      flex: 1;
    }

    .pane-badge {
      width: 36px;
      height: 36px;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 0.125rem;
    }

    .pane-badge mat-icon {
      font-size: 1.25rem;
      width: 1.25rem;
      height: 1.25rem;
    }

    .pane-meta {
      min-width: 0;
      flex: 1;
    }

    .pane-title {
      margin: 0;
      font-family: var(--prism-font-display);
      font-size: 1.0625rem;
      font-weight: 600;
      line-height: 1.35;
      color: var(--mat-sys-on-surface);
    }

    .pane-reading-time {
      margin: 0.2rem 0 0;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }

    .pane-actions {
      display: flex;
      align-items: center;
      flex-shrink: 0;
    }

    .pane-search-bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.25rem 0.75rem 0.25rem 1.25rem;
      background: var(--mat-sys-surface-container);
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      min-height: 48px;
      flex-shrink: 0;
    }

    .pane-search-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      color: var(--mat-sys-on-surface-variant);
      flex-shrink: 0;
    }

    .pane-search-input {
      flex: 1;
      min-width: 0;
      border: none;
      background: transparent;
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-body-medium);
      outline: none;
    }

    .pane-search-count {
      font: var(--mat-sys-label-medium);
      color: var(--mat-sys-on-surface-variant);
      white-space: nowrap;
    }

    .pane-outline {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.625rem 1.25rem;
      overflow-x: auto;
      scrollbar-width: none;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      flex-shrink: 0;
    }

    .pane-outline::-webkit-scrollbar {
      display: none;
    }

    .outline-chip {
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-lowest);
      color: var(--mat-sys-on-surface-variant);
      border-radius: var(--mat-sys-corner-full);
      padding: 0.25rem 0.75rem;
      font: var(--mat-sys-label-small);
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 150ms var(--prism-motion-standard), color 150ms var(--prism-motion-standard);
    }

    .outline-chip:hover {
      background: var(--mat-sys-secondary-container);
      color: var(--mat-sys-on-secondary-container);
      border-color: transparent;
    }

    .pane-body {
      flex: 1;
      min-height: 0;
      min-width: 0;
      overflow-y: auto;
      padding: 1.25rem 1.5rem 2.5rem;
    }

    @media (max-width: 599.98px), (max-width: 959.98px) and (max-height: 499.98px) {
      .pane-header {
        align-items: center;
        min-height: 56px;
        gap: 0.5rem;
        padding-block: env(safe-area-inset-top, 0px) 0;
        padding-inline: max(0.5rem, env(safe-area-inset-left, 0px)) max(0.5rem, env(safe-area-inset-right, 0px));
        background: var(--mat-sys-surface-container-low);
      }

      .pane-back, .pane-mobile-label, .pane-article-title {
        display: block;
      }

      .pane-back {
        display: inline-flex;
        flex-shrink: 0;
      }

      .pane-mobile-label {
        flex: 1;
        min-width: 0;
        font: var(--mat-sys-title-medium);
        overflow-wrap: anywhere;
      }

      .pane-title-group, .pane-close {
        display: none;
      }

      .pane-body {
        padding: 1rem max(1rem, env(safe-area-inset-right, 0px))
          max(1.5rem, env(safe-area-inset-bottom, 0px))
          max(1rem, env(safe-area-inset-left, 0px));
        overscroll-behavior-y: contain;
      }

      .pane-article-title {
        margin: 0 0 1.5rem;
      }

      .pane-article-title h1 {
        margin: 0;
        font: var(--mat-sys-title-large);
        font-family: var(--prism-font-display);
        font-weight: 600;
        overflow-wrap: anywhere;
      }

      .pane-article-title .pane-reading-time {
        margin-top: 0.375rem;
      }

      .pane-search-bar, .pane-outline {
        padding-inline: max(1rem, env(safe-area-inset-left, 0px)) max(1rem, env(safe-area-inset-right, 0px));
      }

      .outline-chip {
        min-height: 44px;
      }
    }
  `,
})
export class DeepDivePaneComponent {
  readonly question = input.required<string>();
  readonly deepDive = input.required<string>();
  readonly deepDiveHref = input<string>();
  readonly article = resource({
    params: () => !this.deepDive() ? this.deepDiveHref() : undefined,
    loader: ({ params, abortSignal }) => fetchPrerenderArticle(params, abortSignal),
  });
  readonly articleText = computed(() => this.deepDive() || (this.article.hasValue() ? this.article.value() : '') || '');
  readonly closed = output<void>();

  readonly searchQuery = signal('');
  readonly showSearch = signal(false);

  private readonly injector = inject(Injector);
  private readonly searchButtonRef = viewChild('searchButton', { read: ElementRef });
  private readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly scrollBodyRef = viewChild<ElementRef<HTMLDivElement>>('scrollBody');

  readonly readingTime = computed(() => {
    const words = this.articleText().trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  });

  readonly headings = computed(() => {
    const lines = this.articleText().split('\n');
    const found: { index: number; label: string }[] = [];
    let idx = 0;
    for (const line of lines) {
      const m = /^##\s+(.+)$/.exec(line.trim());
      if (m?.[1]) {
        found.push({ index: idx, label: m[1].replace(/[*_`]/g, '').trim() });
        idx++;
      }
    }
    return found;
  });

  readonly searchResults = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return 0;
    const body = this.articleText().toLowerCase();
    let count = 0;
    let pos = 0;
    while ((pos = body.indexOf(q, pos)) !== -1) {
      count++;
      pos += q.length;
    }
    return count;
  });

  scrollToHeading(index: number): void {
    const body = this.scrollBodyRef()?.nativeElement;
    if (!body) return;
    const el = body.querySelectorAll('h2').item(index);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  toggleSearch(): void {
    const next = !this.showSearch();
    this.showSearch.set(next);
    if (!next) {
      this.searchQuery.set('');
    } else {
      this.focusSearchInput();
    }
  }

  onKeydown(e: KeyboardEvent): void {
    const typing = e.target instanceof HTMLInputElement;
    if ((e.key === '/' && !typing) || (e.key === 'f' && (e.metaKey || e.ctrlKey))) {
      e.preventDefault();
      this.showSearch.set(true);
      this.focusSearchInput();
    } else if (e.key === 'Escape' && !this.showSearch()) {
      this.closed.emit();
    }
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.showSearch.set(false);
    this.searchButtonRef()?.nativeElement.focus();
  }

  private focusSearchInput(): void {
    afterNextRender(() => this.searchInputRef()?.nativeElement.focus(), { injector: this.injector });
  }
}
