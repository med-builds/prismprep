import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import type { InterviewCategory } from '@core/models/interview.models';
import { LocaleService } from '@core/services/locale.service';
import { categoryIcon } from '../../data/category-icon';
import { categoryTone } from '../../data/home-expressive';
import type { CategoryStat } from '../../state/interview';

const MOBILE_PAGE_SIZE = 4;

@Component({
  selector: 'app-home-domain-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, MatButtonToggleModule, MatIconModule, MatRippleModule],
  styles: `
    :host {
      min-height: 0;
      display: flex;
      flex-direction: column;
    }

    .catalog-surface {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      background: var(--mat-sys-surface-container-low);
      border-radius: var(--mat-sys-corner-extra-large);
      padding: clamp(1rem, 2.2vh, 1.5rem);
      box-sizing: border-box;
      overflow: hidden;
    }

    .catalog-header {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0 0.25rem clamp(0.75rem, 1.6vh, 1rem);
    }

    .catalog-heading-group {
      min-width: 0;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .catalog-title {
      margin: 0;
      font: var(--mat-sys-title-medium);
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .catalog-subtitle {
      margin: 0;
      height: 1.25rem;
      font: var(--mat-sys-body-small);
      line-height: 1.25rem;
      color: var(--mat-sys-on-surface-variant);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .catalog-subtitle-strong {
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .mobile-page-toggle {
      display: none;
    }

    .topic-grid {
      flex: 1;
      min-height: 0;
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: repeat(6, minmax(0, 1fr));
      gap: clamp(0.5rem, 1.1vh, 0.75rem);
    }

    .topic-item {
      min-height: 0;
      display: flex;
    }

    .topic-link {
      flex: 1;
      min-width: 0;
      min-height: 56px;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: clamp(0.5rem, 1.1vh, 0.75rem) clamp(0.75rem, 1.2vw, 1rem);
      border-radius: var(--mat-sys-corner-large);
      background: light-dark(
        var(--mat-sys-surface-container-lowest),
        var(--mat-sys-surface-container)
      );
      text-decoration: none;
      color: var(--mat-sys-on-surface);
      box-sizing: border-box;
      transition:
        background-color 200ms var(--prism-motion-standard),
        border-radius 260ms var(--prism-motion-spring-fast),
        transform 220ms var(--prism-motion-spring-fast);
    }

    .topic-link:hover,
    .topic-link:focus-visible {
      background: light-dark(
        var(--mat-sys-surface-bright),
        var(--mat-sys-surface-container-high)
      );
      outline: none;
    }

    .topic-link:focus-visible {
      box-shadow: inset 0 0 0 2px var(--mat-sys-primary);
    }

    .topic-link:active {
      border-radius: 14px;
      transform: scale(0.985);
    }

    .topic-icon-badge {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: var(--cat-bg, var(--mat-sys-surface-container));
      color: var(--cat-fg, var(--mat-sys-on-surface-variant));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition:
        background-color 220ms var(--prism-motion-standard),
        color 220ms var(--prism-motion-standard),
        border-radius 320ms var(--prism-motion-spring-fast),
        transform 280ms var(--prism-motion-spring-fast);
    }

    .topic-icon-badge--leaf {
      border-radius: 16px 6px 16px 6px;
    }

    .topic-icon-badge--pill {
      border-radius: 18px 18px 7px 18px;
    }

    .topic-icon-badge--clover {
      border-radius: 14px 14px 4px 14px;
    }

    .topic-link:hover .topic-icon-badge,
    .topic-link:focus-visible .topic-icon-badge,
    .topic-link:active .topic-icon-badge {
      border-radius: var(--mat-sys-corner-full);
      transform: scale(1.06);
    }

    .topic-icon {
      font-size: 1.25rem;
      width: 1.25rem;
      height: 1.25rem;
    }

    .topic-copy {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .topic-title {
      font: var(--mat-sys-title-small);
      font-size: clamp(0.84375rem, 0.92vw, 0.9375rem);
      font-weight: 600;
      line-height: 1.22;
      color: var(--mat-sys-on-surface);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .topic-meta-line {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font: var(--mat-sys-label-small);
      font-variant-numeric: tabular-nums;
      color: var(--mat-sys-on-surface-variant);
    }

    .topic-meta-line--started {
      color: var(--mat-sys-primary);
      font-weight: 600;
    }

    .topic-meta-line--done {
      color: var(--prism-success);
      font-weight: 600;
    }

    .topic-done-icon {
      font-size: 0.875rem;
      width: 0.875rem;
      height: 0.875rem;
    }

    .topic-desc,
    .topic-meta-line--mobile,
    .carousel-indicators {
      display: none;
    }

    .topic-chevron {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      color: var(--mat-sys-on-surface-variant);
      flex-shrink: 0;
      opacity: 0;
      transform: translateX(-4px);
      transition:
        opacity 200ms var(--prism-motion-standard),
        transform 240ms var(--prism-motion-spring-fast),
        color 200ms var(--prism-motion-standard);
    }

    .topic-link:hover .topic-chevron,
    .topic-link:focus-visible .topic-chevron {
      opacity: 1;
      transform: translateX(0);
      color: var(--mat-sys-primary);
    }

    .skeleton-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: repeat(6, minmax(0, 1fr));
      gap: 0.625rem;
    }

    .skeleton-tile {
      border-radius: var(--mat-sys-corner-large);
      background: var(--mat-sys-surface-container);
    }

    .panel-error {
      padding: 1.5rem 0.5rem;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-body-medium);
    }

    .panel-error p {
      margin: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .topic-link,
      .topic-icon-badge,
      .topic-chevron,
      .indicator-pill {
        transition: none;
      }

      .topic-link:active {
        transform: none;
      }
    }

    /* Tablet (600-959px): unclipped responsive 3-col / 2-col card grid with clear tap affordance */
    @media (max-width: 959.98px) and (min-width: 600px) {
      .catalog-surface {
        flex: 0 0 auto;
        overflow: visible;
        padding: 1.125rem 1.25rem 1.25rem;
      }

      .catalog-header {
        padding: 0 0.125rem 0.875rem;
      }

      .topic-grid,
      .skeleton-grid {
        flex: 0 0 auto;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-template-rows: auto;
        gap: 0.625rem;
      }

      .topic-link {
        min-height: 62px;
        padding: 0.625rem 0.6875rem;
        gap: 0.625rem;
      }

      .topic-icon-badge {
        width: 36px;
        height: 36px;
      }

      .topic-title {
        font-size: 0.84375rem;
      }

      .topic-chevron {
        opacity: 0.55;
        transform: none;
      }
    }

    @media (max-width: 749.98px) and (min-width: 600px) {
      .topic-grid,
      .skeleton-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 599.98px) {
      :host {
        flex: 0 1 auto;
      }

      .catalog-subtitle {
        display: none;
      }

      .catalog-surface {
        flex: 0 1 auto;
        border-radius: var(--mat-sys-corner-extra-large);
        padding: 0.875rem 0 0.5rem;
      }

      .catalog-header {
        padding: 0 0.875rem 0.625rem 1rem;
      }

      .catalog-title {
        font-size: 1rem;
      }

      .mobile-page-toggle {
        display: inline-flex;
        flex-shrink: 0;
        --mat-button-toggle-height: 34px;
        --mat-button-toggle-label-text-size: 0.75rem;
      }

      .topic-grid {
        flex: 0 1 auto;
        display: grid;
        grid-template-columns: none;
        grid-auto-flow: column;
        grid-template-rows: repeat(2, minmax(112px, auto));
        grid-auto-columns: calc(50% - 10px);
        gap: 0.5rem;
        padding: 0 0.875rem;
        overflow-x: auto;
        overflow-y: hidden;
        scroll-snap-type: x mandatory;
        scroll-padding-inline: 0.875rem;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
        touch-action: pan-x;
        -webkit-overflow-scrolling: touch;
      }

      .topic-grid::-webkit-scrollbar {
        display: none;
      }

      .topic-item:nth-child(4n + 1) {
        scroll-snap-align: start;
        scroll-snap-stop: always;
      }

      .topic-link {
        flex-direction: column;
        align-items: flex-start;
        justify-content: flex-start;
        gap: 0.4375rem;
        padding: 0.75rem;
        border-radius: 16px;
        min-height: 0;
        -webkit-tap-highlight-color: transparent;
      }

      .topic-top-row {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.375rem;
      }

      .topic-icon-badge {
        width: 34px;
        height: 34px;
        border-radius: 10px;
      }

      .topic-icon-badge--leaf {
        border-radius: 13px 5px 13px 5px;
      }

      .topic-icon-badge--pill {
        border-radius: 14px 14px 6px 14px;
      }

      .topic-icon-badge--clover {
        border-radius: 11px 11px 4px 11px;
      }

      .topic-icon {
        font-size: 1.125rem;
        width: 1.125rem;
        height: 1.125rem;
      }

      .topic-copy {
        width: 100%;
        gap: 0.1875rem;
      }

      .topic-title {
        font-size: 0.875rem;
        line-height: 1.22;
        white-space: normal;
      }

      .topic-desc {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        font: var(--mat-sys-body-small);
        font-size: 0.75rem;
        line-height: 1.34;
        color: var(--mat-sys-on-surface-variant);
      }

      .topic-chevron,
      .topic-meta-line--desktop {
        display: none;
      }

      .topic-meta-line--mobile {
        display: inline-flex;
      }

      .carousel-indicators {
        flex-shrink: 0;
        padding-top: 0.375rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.125rem;
      }

      .indicator-btn {
        min-width: 36px;
        height: 36px;
        padding: 0 0.25rem;
        border: none;
        background: transparent;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }

      .indicator-pill {
        display: block;
        width: 6px;
        height: 6px;
        border-radius: var(--mat-sys-corner-full);
        background: var(--mat-sys-outline-variant);
        transition:
          width 280ms var(--prism-motion-spring-fast),
          background-color 200ms var(--prism-motion-standard);
      }

      .indicator-pill--active {
        width: 24px;
        background: var(--mat-sys-primary);
      }

      .skeleton-grid {
        padding: 0 0.75rem;
        grid-template-rows: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-height: 679.98px) and (min-width: 960px) {
      .topic-grid {
        grid-template-rows: auto;
      }
    }
  `,
  template: `
    <section class="catalog-surface" aria-labelledby="catalog-heading">
      <div class="catalog-header">
        <div class="catalog-heading-group">
          <h2 id="catalog-heading" class="catalog-title">{{ i18n.t('home.domainsTitle') }}</h2>
          <p class="catalog-subtitle" aria-live="polite">
            @if (activePreview(); as preview) {
              <span class="catalog-subtitle-strong">{{ preview.title }}</span>
              @if (preview.description) {
                <span> — {{ preview.description }}</span>
              }
            } @else if (loaded() && categoryCount() > 0) {
              <span>{{ i18n.t('home.domainsSubtitle') }}</span>
            } @else {
              <span>{{ i18n.t('home.domainsLoading') }}</span>
            }
          </p>
        </div>

        @if (loaded() && mobilePageCount() > 1) {
          <mat-button-toggle-group
            class="mobile-page-toggle"
            [value]="activeMobilePage()"
            (change)="pageSelect.emit({ page: $event.value })"
            hideSingleSelectionIndicator
            [attr.aria-label]="i18n.t('home.domainsPagesAria')"
          >
            @for (page of mobilePageIndices(); track page) {
              <mat-button-toggle [value]="page">{{ formatShortRange(page) }}</mat-button-toggle>
            }
          </mat-button-toggle-group>
        }
      </div>

      @if (error(); as err) {
        <div class="panel-error" role="alert">
          <p>{{ err }}</p>
          <button matButton="filled" type="button" (click)="retry.emit($event)">
            {{ i18n.t('app.retry') }}
          </button>
        </div>
      } @else if (!loaded()) {
        <div class="skeleton-grid" role="status" [attr.aria-label]="i18n.t('home.domainsLoadingAria')">
          @for (item of skeletonSlots; track item) {
            <div class="skeleton-tile" aria-hidden="true"></div>
          }
        </div>
      } @else {
        <ul
          #topicDeck
          class="topic-grid"
          (pointerdown)="deckPointerDown.emit($event)"
          (scroll)="deckScroll.emit()"
        >
          @for (cat of categories(); track cat.id) {
            @let stat = stats()[cat.id];
            @let tone = categoryTone(cat.id);
            <li class="topic-item">
              <a
                [routerLink]="i18n.categoryLink(cat.id)"
                matRipple
                class="topic-link"
                (click)="topicClick.emit($event)"
                (mouseenter)="setPreview(cat.id)"
                (mouseleave)="clearPreview(cat.id)"
                (focus)="setPreview(cat.id)"
                (blur)="clearPreview(cat.id)"
              >
                <div class="topic-top-row">
                  <span
                    class="topic-icon-badge"
                    [class.topic-icon-badge--leaf]="tone.shape === 'leaf'"
                    [class.topic-icon-badge--pill]="tone.shape === 'pill'"
                    [class.topic-icon-badge--clover]="tone.shape === 'clover'"
                    [style.--cat-bg]="tone.container"
                    [style.--cat-fg]="tone.onContainer"
                    aria-hidden="true"
                  >
                    <mat-icon class="topic-icon">{{ categoryIcon(cat.id) }}</mat-icon>
                  </span>

                  @if (!isPrerender() && (stat?.percent ?? 0) === 100) {
                    <span class="topic-meta-line topic-meta-line--mobile topic-meta-line--done" [attr.aria-label]="i18n.t('home.domainDoneAria')">
                      <mat-icon class="topic-done-icon icon-filled" aria-hidden="true">check_circle</mat-icon>
                    </span>
                  } @else if (!isPrerender() && (stat?.viewed ?? 0) > 0) {
                    <span class="topic-meta-line topic-meta-line--mobile topic-meta-line--started">{{ stat?.viewed }}/{{ stat?.total }}</span>
                  } @else {
                    <span class="topic-meta-line topic-meta-line--mobile">{{ stat?.total ?? 0 }}</span>
                  }
                </div>

                <div class="topic-copy">
                  <span class="topic-title">{{ cat.title }}</span>

                  @if (!isPrerender() && (stat?.percent ?? 0) === 100) {
                    <span class="topic-meta-line topic-meta-line--desktop topic-meta-line--done">
                      <mat-icon class="topic-done-icon icon-filled" aria-hidden="true">check_circle</mat-icon>
                      <span>{{ i18n.t('home.domainDone') }}</span>
                    </span>
                  } @else if (!isPrerender() && (stat?.viewed ?? 0) > 0) {
                    <span class="topic-meta-line topic-meta-line--desktop topic-meta-line--started">
                      {{ i18n.t('home.domainViewed', { viewed: stat?.viewed ?? 0, total: stat?.total ?? 0 }) }}
                    </span>
                  } @else {
                    <span class="topic-meta-line topic-meta-line--desktop">
                      {{ i18n.t('home.domainQuestions', { total: stat?.total ?? 0 }) }}
                    </span>
                  }

                  @if (cat.description) {
                    <span class="topic-desc">{{ cat.description }}</span>
                  }
                </div>

                <mat-icon class="topic-chevron" aria-hidden="true">chevron_right</mat-icon>
              </a>
            </li>
          }
        </ul>

        @if (mobilePageCount() > 1) {
          <div class="carousel-indicators" role="group" [attr.aria-label]="i18n.t('home.domainsPageGroupAria')">
            @for (page of mobilePageIndices(); track page) {
              <button
                type="button"
                class="indicator-btn"
                [attr.aria-label]="mobilePageAriaLabel(page)"
                [attr.aria-current]="activeMobilePage() === page ? 'page' : null"
                (click)="pageSelect.emit({ page, event: $event })"
              >
                <span
                  class="indicator-pill"
                  [class.indicator-pill--active]="activeMobilePage() === page"
                ></span>
              </button>
            }
          </div>
        }
      }
    </section>
  `,
})
export class HomeDomainCatalogComponent {
  protected readonly i18n = inject(LocaleService);

  readonly categories = input.required<InterviewCategory[]>();
  readonly stats = input.required<Record<string, CategoryStat>>();
  readonly loaded = input.required<boolean>();
  readonly categoryCount = input.required<number>();
  readonly error = input<string | null>(null);
  readonly isPrerender = input.required<boolean>();
  readonly activeMobilePage = input.required<number>();
  readonly mobilePageCount = input.required<number>();
  readonly mobilePageIndices = input.required<number[]>();

  readonly retry = output<Event>();
  readonly topicClick = output<Event>();
  readonly pageSelect = output<{ page: number; event?: Event }>();
  readonly deckPointerDown = output<PointerEvent>();
  readonly deckScroll = output<void>();

  private readonly topicDeck = viewChild<ElementRef<HTMLUListElement>>('topicDeck');
  private readonly previewCategoryId = signal<string | null>(null);

  protected readonly categoryIcon = categoryIcon;
  protected readonly categoryTone = categoryTone;
  protected readonly skeletonSlots = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  readonly activePreview = computed(() => {
    const id = this.previewCategoryId();
    if (!id) return null;
    const cat = this.categories().find(item => item.id === id);
    if (!cat) return null;
    return {
      title: cat.title,
      description: cat.description ?? '',
    };
  });

  getDeckElement(): HTMLUListElement | undefined {
    return this.topicDeck()?.nativeElement;
  }

  protected setPreview(categoryId: string): void {
    this.previewCategoryId.set(categoryId);
  }

  protected clearPreview(categoryId: string): void {
    if (this.previewCategoryId() === categoryId) {
      this.previewCategoryId.set(null);
    }
  }

  protected formatShortRange(page: number): string {
    const total = this.categories().length;
    if (total === 0) return '1–4';
    const start = page * MOBILE_PAGE_SIZE + 1;
    const end = Math.min((page + 1) * MOBILE_PAGE_SIZE, total);
    return `${start}–${end}`;
  }

  protected mobilePageAriaLabel(page: number): string {
    const total = this.categories().length;
    const start = page * MOBILE_PAGE_SIZE + 1;
    const end = Math.min((page + 1) * MOBILE_PAGE_SIZE, total);
    return this.i18n.t('home.domainsPageRangeAria', { start, end });
  }
}
