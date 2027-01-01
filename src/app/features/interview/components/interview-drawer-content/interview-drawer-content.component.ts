import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenu, MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { InterviewCategory } from '@core/models/interview.models';
import { LocaleService } from '@core/services/locale.service';
import { categoryIcon } from '../../data/category-icon';
import type { CategoryStat } from '../../state/interview';

@Component({
  selector: 'app-interview-drawer-content',
  imports: [
    RouterLink,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatRippleModule,
    MatTooltipModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="drawer-inner">
      <div class="drawer-header">
        <a routerLink="/" class="brand-link" [attr.aria-label]="i18n.t('nav.brandHome')">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" class="brand-mark" aria-hidden="true">
            <polygon points="16,2 30,28 16,22 2,28" fill="var(--mat-sys-primary)" />
            <polygon points="16,2 22,14 16,11 10,14" fill="var(--mat-sys-on-primary)" opacity="0.9" />
            <polygon points="16,22 22,14 16,17 10,14" fill="var(--mat-sys-on-primary)" opacity="0.5" />
          </svg>
          <span class="logo-text">Prism</span>
        </a>

        <div class="drawer-header-actions">
          @if (isExpanded()) {
            <button
              matIconButton
              type="button"
              (click)="openShortcuts.emit()"
              [matTooltip]="i18n.t('nav.shortcuts')"
              [attr.aria-label]="i18n.t('nav.shortcutsAria')"
            >
              <mat-icon>keyboard</mat-icon>
            </button>
          }

          <button
            matIconButton
            type="button"
            class="drawer-lang-btn"
            (click)="toggleLocale.emit()"
            [matTooltip]="i18n.t('lang.switchToOther')"
            [attr.aria-label]="i18n.t('lang.switchLabel')"
          >
            <span class="drawer-lang-code" aria-hidden="true">{{ i18n.t('lang.code') }}</span>
          </button>

          <button
            matIconButton
            type="button"
            (click)="toggleTheme.emit()"
            [matTooltip]="isDark() ? i18n.t('theme.switchToLight') : i18n.t('theme.switchToDark')"
            [attr.aria-label]="i18n.t('theme.toggleAria')"
          >
            <mat-icon>{{ isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>
        </div>
      </div>

      @if (isExpanded()) {
        <nav class="drawer-destinations" [attr.aria-label]="i18n.t('nav.destinations')">
          <button
            type="button"
            matRipple
            class="dest-btn"
            [class.dest-btn--active]="activeDestination() === 'study'"
            [attr.aria-current]="activeDestination() === 'study' ? 'page' : null"
            (click)="goStudy.emit()"
          >
            <mat-icon [class.icon-filled]="activeDestination() === 'study'" aria-hidden="true">menu_book</mat-icon>
            <span>{{ i18n.t('nav.study') }}</span>
          </button>

          <button
            type="button"
            matRipple
            class="dest-btn"
            [class.dest-btn--active]="activeDestination() === 'practice'"
            [attr.aria-current]="activeDestination() === 'practice' ? 'page' : null"
            (click)="goPractice.emit()"
          >
            <mat-icon [class.icon-filled]="activeDestination() === 'practice'" aria-hidden="true">quiz</mat-icon>
            <span>{{ i18n.t('nav.practice') }}</span>
          </button>

          <button
            type="button"
            matRipple
            class="dest-btn"
            [class.dest-btn--active]="activeDestination() === 'saved'"
            [attr.aria-current]="activeDestination() === 'saved' ? 'page' : null"
            (click)="goSaved.emit()"
          >
            <mat-icon [class.icon-filled]="activeDestination() === 'saved'" aria-hidden="true">star</mat-icon>
            <span class="dest-label">{{ i18n.t('nav.saved') }}</span>
            @if (bookmarkCount() > 0) {
              <span class="dest-count">{{ bookmarkCount() }}</span>
            }
          </button>
        </nav>

        <mat-divider class="drawer-divider" />
      }

      <nav class="drawer-categories" [attr.aria-label]="i18n.t('nav.categories')">
        @if (pinnedCategories().length > 0) {
          <div class="cat-section-header">
            <span>{{ i18n.t('nav.myStack') }}</span>
            <span class="cat-section-count">{{ pinnedCategories().length }}</span>
          </div>
          @for (cat of pinnedCategories(); track cat.id) {
            @let stat = categoryStats()[cat.id];
            <div
              class="drawer-cat-row"
              [class.drawer-cat-row--active]="activeDestination() === 'study' && activeCategory() === cat.id"
            >
              <a
                [routerLink]="['/', cat.id]"
                matRipple
                class="drawer-cat-btn"
                [attr.aria-current]="activeDestination() === 'study' && activeCategory() === cat.id ? 'page' : null"
                (click)="onCategoryClick($event, cat.id)"
              >
                <mat-icon class="category-symbol" [class.icon-filled]="activeDestination() === 'study' && activeCategory() === cat.id" aria-hidden="true">{{ categoryIcon(cat.id) }}</mat-icon>
                <span class="drawer-cat-title">{{ cat.title }}</span>
                @if ((stat?.percent ?? 0) === 100) {
                  <mat-icon class="drawer-cat-done icon-filled" [attr.aria-label]="i18n.t('nav.completed')">check_circle</mat-icon>
                } @else {
                  <span class="drawer-cat-stat" [class.drawer-cat-stat--started]="(stat?.viewed ?? 0) > 0">
                    {{ stat?.viewed ?? 0 }}/{{ stat?.total ?? 0 }}
                  </span>
                }
              </a>
              <button
                matIconButton
                type="button"
                class="drawer-pin-btn drawer-pin-btn--active"
                (click)="togglePin.emit({ id: cat.id, event: $event })"
                [matTooltip]="i18n.t('nav.unpinCategory', { title: cat.title })"
                [attr.aria-label]="i18n.t('nav.unpinCategory', { title: cat.title })"
              >
                <mat-icon class="icon-filled">push_pin</mat-icon>
              </button>
            </div>
          }
        }

        <div class="cat-section-header">
          <span>{{ pinnedCategories().length > 0 ? i18n.t('nav.otherCategories') : i18n.t('nav.categories') }}</span>
          <span class="cat-section-count">{{ otherCategories().length }}</span>
        </div>

        @for (cat of otherCategories(); track cat.id) {
          @let stat = categoryStats()[cat.id];
          <div
            class="drawer-cat-row"
            [class.drawer-cat-row--active]="activeDestination() === 'study' && activeCategory() === cat.id"
          >
            <a
              [routerLink]="['/', cat.id]"
              matRipple
              class="drawer-cat-btn"
              [attr.aria-current]="activeDestination() === 'study' && activeCategory() === cat.id ? 'page' : null"
              (click)="onCategoryClick($event, cat.id)"
            >
              <mat-icon class="category-symbol" [class.icon-filled]="activeDestination() === 'study' && activeCategory() === cat.id" aria-hidden="true">{{ categoryIcon(cat.id) }}</mat-icon>
              <span class="drawer-cat-title">{{ cat.title }}</span>
              @if ((stat?.percent ?? 0) === 100) {
                <mat-icon class="drawer-cat-done icon-filled" [attr.aria-label]="i18n.t('nav.completed')">check_circle</mat-icon>
              } @else {
                <span class="drawer-cat-stat" [class.drawer-cat-stat--started]="(stat?.viewed ?? 0) > 0">
                  {{ stat?.viewed ?? 0 }}/{{ stat?.total ?? 0 }}
                </span>
              }
            </a>
            <button
              matIconButton
              type="button"
              class="drawer-pin-btn"
              (click)="togglePin.emit({ id: cat.id, event: $event })"
              [matTooltip]="i18n.t('nav.pinCategory', { title: cat.title })"
              [attr.aria-label]="i18n.t('nav.pinCategory', { title: cat.title })"
            >
              <mat-icon>push_pin</mat-icon>
            </button>
          </div>
        }
      </nav>

      <div class="drawer-footer">
        @if (userEmail(); as email) {
          <button
            matButton="outlined"
            type="button"
            class="account-trigger"
            [matMenuTriggerFor]="userMenu()"
            [attr.aria-label]="i18n.t('nav.accountMenu')"
          >
            <span class="user-initial" aria-hidden="true">{{ email[0]?.toUpperCase() ?? '?' }}</span>
            <span class="user-email">{{ email }}</span>
            <mat-icon iconPositionEnd aria-hidden="true">expand_more</mat-icon>
          </button>
        } @else {
          <button matButton="tonal" type="button" class="account-cta" (click)="openAuth.emit()">
            <mat-icon aria-hidden="true">login</mat-icon>
            <span>{{ i18n.t('nav.signIn') }}</span>
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100%; }

    .drawer-inner {
      display: flex;
      flex-direction: column;
      height: 100%;
      box-sizing: border-box;
    }

    .drawer-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 0.5rem 0.75rem 1.25rem;
      min-height: 64px;
      flex-shrink: 0;
    }

    .drawer-header-actions {
      display: flex;
      align-items: center;
    }

    .drawer-lang-code {
      font: var(--mat-sys-label-medium);
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--mat-sys-on-surface-variant);
    }

    .brand-link {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      text-decoration: none;
      color: var(--mat-sys-on-surface);
      border-radius: var(--mat-sys-corner-small);
      padding: 0.25rem;
      margin-left: -0.25rem;
    }

    .brand-mark { width: 28px; height: 28px; flex-shrink: 0; }

    .logo-text {
      font-family: var(--prism-font-display);
      font-variation-settings: 'SOFT' 50, 'opsz' 32;
      font-weight: 700;
      font-size: 1.375rem;
      letter-spacing: -0.02em;
      color: var(--mat-sys-on-surface);
      line-height: 1;
    }

    .drawer-destinations {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: 0 0.75rem 0.75rem;
      flex-shrink: 0;
    }

    .dest-btn {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      width: 100%;
      min-height: 44px;
      padding: 0 1rem;
      border: none;
      border-radius: var(--mat-sys-corner-full);
      background: transparent;
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-large);
      font-weight: 500;
      text-align: left;
      cursor: pointer;
      transition:
        background-color 180ms var(--prism-motion-standard),
        border-radius 260ms var(--prism-motion-spring-fast),
        color 180ms var(--prism-motion-standard);
    }

    .dest-btn:hover { background: var(--mat-sys-surface-container-high); color: var(--mat-sys-on-surface); }

    .dest-btn--active {
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      border-radius: var(--mat-sys-corner-medium);
      font-weight: 700;
    }

    .dest-label { flex: 1; }

    .dest-count {
      min-width: 22px;
      height: 20px;
      padding: 0 6px;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      font: var(--mat-sys-label-small);
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .drawer-divider { margin: 0 1rem; }

    .drawer-categories {
      flex: 1;
      overflow-y: auto;
      padding: 0.625rem 0.75rem 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .cat-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.625rem 0.75rem 0.375rem;
      font: var(--mat-sys-label-small);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--mat-sys-on-surface-variant);
    }

    .cat-section-count { font-variant-numeric: tabular-nums; }

    .drawer-cat-row {
      display: flex;
      align-items: center;
      border-radius: var(--mat-sys-corner-full);
      transition:
        background-color 160ms var(--prism-motion-standard),
        border-radius 240ms var(--prism-motion-spring-fast);
    }

    .drawer-cat-row:hover { background: var(--mat-sys-surface-container); }

    .drawer-cat-row--active {
      background: var(--mat-sys-secondary-container);
      border-radius: var(--mat-sys-corner-medium);
    }

    .drawer-cat-btn {
      flex: 1;
      min-width: 0;
      min-height: 44px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.25rem 0.25rem 0.25rem 0.5rem;
      border: none;
      background: transparent;
      color: var(--mat-sys-on-surface-variant);
      text-align: left;
      text-decoration: none;
      box-sizing: border-box;
      cursor: pointer;
      border-radius: inherit;
    }

    .drawer-cat-title {
      font: var(--mat-sys-body-medium);
      font-weight: 500;
      color: var(--mat-sys-on-surface);
      flex: 1;
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .drawer-cat-row--active .drawer-cat-title {
      color: var(--mat-sys-on-secondary-container);
      font-weight: 700;
    }

    .drawer-cat-stat {
      font: var(--mat-sys-label-small);
      font-variant-numeric: tabular-nums;
      color: var(--mat-sys-on-surface-variant);
      flex-shrink: 0;
    }

    .drawer-cat-stat--started {
      padding: 0.0625rem 0.4rem;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      font-weight: 600;
    }

    .drawer-cat-row--active .drawer-cat-stat { color: var(--mat-sys-on-secondary-container); }

    .drawer-cat-done {
      font-size: 1.0625rem;
      width: 1.0625rem;
      height: 1.0625rem;
      color: var(--prism-success);
      flex-shrink: 0;
    }

    .drawer-pin-btn {
      width: 36px !important;
      height: 36px !important;
      padding: 6px !important;
      color: var(--mat-sys-on-surface-variant);
      opacity: 0;
      transition: opacity 140ms ease, color 140ms ease;
      flex-shrink: 0;
    }

    .drawer-pin-btn mat-icon { font-size: 1rem; width: 1rem; height: 1rem; }

    .drawer-cat-row:hover .drawer-pin-btn,
    .drawer-cat-row:focus-within .drawer-pin-btn,
    .drawer-pin-btn--active { opacity: 1; }

    @media (hover: none), (pointer: coarse) {
      .drawer-pin-btn {
        width: 40px !important;
        height: 40px !important;
        padding: 8px !important;
        opacity: 0.58;
      }

      .drawer-pin-btn--active {
        opacity: 1;
      }
    }

    .drawer-pin-btn--active { color: var(--mat-sys-primary); }

    .drawer-footer {
      padding: 0.75rem;
      border-top: 1px solid var(--mat-sys-outline-variant);
      flex-shrink: 0;
    }

    .account-cta,
    .account-trigger { width: 100%; justify-content: center; }

    .account-trigger {
      justify-content: flex-start;
      padding-left: 0.5rem !important;
      padding-right: 0.625rem !important;
    }

    .user-initial {
      width: 26px;
      height: 26px;
      border-radius: var(--mat-sys-corner-full);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      font: var(--mat-sys-label-small);
      font-weight: 700;
      flex-shrink: 0;
    }

    .user-email {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: left;
      margin: 0 0.5rem;
    }
  `],
})
export class InterviewDrawerContentComponent {
  protected readonly i18n = inject(LocaleService);
  protected readonly categoryIcon = categoryIcon;
  readonly isDark = input(false);
  readonly isExpanded = input(true);
  readonly activeDestination = input<'study' | 'practice' | 'saved'>('study');
  readonly activeCategory = input('');
  readonly bookmarkCount = input(0);
  readonly pinnedCategories = input<InterviewCategory[]>([]);
  readonly otherCategories = input<InterviewCategory[]>([]);
  readonly categoryStats = input<Record<string, CategoryStat>>({});
  readonly userEmail = input<string | null>(null);
  readonly userMenu = input.required<MatMenu>();

  readonly goStudy = output<void>();
  readonly goPractice = output<void>();
  readonly goSaved = output<void>();
  readonly toggleTheme = output<void>();
  readonly toggleLocale = output<void>();
  readonly selectCategory = output<string>();
  readonly togglePin = output<{ id: string; event: Event }>();
  readonly openAuth = output<void>();
  readonly openShortcuts = output<void>();

  onCategoryClick(event: MouseEvent, id: string): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    this.selectCategory.emit(id);
  }
}
