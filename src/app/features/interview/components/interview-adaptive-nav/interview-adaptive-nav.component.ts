import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LocaleService } from '@core/services/locale.service';

@Component({
  selector: 'app-interview-adaptive-nav',
  imports: [RouterLink, MatButtonModule, MatIconModule, MatRippleModule, MatTooltipModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (mode() === 'rail') {
      <nav class="nav-rail" [attr.aria-label]="i18n.t('nav.main')">
        <a routerLink="/" class="rail-brand" [attr.aria-label]="i18n.t('nav.brandHome')">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <polygon points="16,2 30,28 16,22 2,28" fill="var(--mat-sys-primary)" />
            <polygon points="16,2 22,14 16,11 10,14" fill="var(--mat-sys-on-primary)" opacity="0.9" />
            <polygon points="16,22 22,14 16,17 10,14" fill="var(--mat-sys-on-primary)" opacity="0.5" />
          </svg>
        </a>

        <button
          matIconButton
          type="button"
          class="rail-menu-btn"
          (click)="toggleDrawer.emit()"
          [matTooltip]="i18n.t('nav.categories')"
          [attr.aria-label]="i18n.t('nav.openCategories')"
        >
          <mat-icon>menu</mat-icon>
        </button>

        <div class="rail-destinations">
          <button
            type="button"
            class="rail-item"
            [class.rail-item--active]="activeDestination() === 'study'"
            [attr.aria-current]="activeDestination() === 'study' ? 'page' : null"
            (click)="goStudy.emit()"
          >
            <span class="rail-pill" matRipple>
              <mat-icon [class.icon-filled]="activeDestination() === 'study'">menu_book</mat-icon>
            </span>
            <span class="rail-label">{{ i18n.t('nav.study') }}</span>
          </button>

          <button
            type="button"
            class="rail-item"
            [class.rail-item--active]="activeDestination() === 'practice'"
            [attr.aria-current]="activeDestination() === 'practice' ? 'page' : null"
            (click)="goPractice.emit()"
          >
            <span class="rail-pill" matRipple>
              <mat-icon [class.icon-filled]="activeDestination() === 'practice'">quiz</mat-icon>
            </span>
            <span class="rail-label">{{ i18n.t('nav.practice') }}</span>
          </button>

          <button
            type="button"
            class="rail-item"
            [class.rail-item--active]="activeDestination() === 'saved'"
            [attr.aria-current]="activeDestination() === 'saved' ? 'page' : null"
            (click)="goSaved.emit()"
          >
            <span class="rail-pill" matRipple>
              <mat-icon [class.icon-filled]="activeDestination() === 'saved'">star</mat-icon>
              @if (bookmarkCount() > 0) {
                <span class="nav-badge">{{ bookmarkCount() }}</span>
              }
            </span>
            <span class="rail-label">{{ i18n.t('nav.saved') }}</span>
          </button>
        </div>

        <div class="rail-footer">
          <button
            matIconButton
            type="button"
            (click)="toggleLocale.emit()"
            [matTooltip]="i18n.t('lang.switchToOther')"
            [attr.aria-label]="i18n.t('lang.switchLabel')"
          >
            <span class="rail-lang-code" aria-hidden="true">{{ i18n.t('lang.code') }}</span>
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
      </nav>
    } @else {
      <nav class="bottom-nav" [attr.aria-label]="i18n.t('nav.main')">
        <button
          type="button"
          class="bottom-nav-item"
          [class.bottom-nav-item--active]="activeDestination() === 'study'"
          [attr.aria-current]="activeDestination() === 'study' ? 'page' : null"
          (click)="goStudy.emit()"
        >
          <span class="bottom-nav-pill" matRipple>
            <mat-icon [class.icon-filled]="activeDestination() === 'study'">menu_book</mat-icon>
          </span>
          <span class="bottom-nav-label">{{ i18n.t('nav.study') }}</span>
        </button>

        <button
          type="button"
          class="bottom-nav-item"
          [class.bottom-nav-item--active]="activeDestination() === 'practice'"
          [attr.aria-current]="activeDestination() === 'practice' ? 'page' : null"
          (click)="goPractice.emit()"
        >
          <span class="bottom-nav-pill" matRipple>
            <mat-icon [class.icon-filled]="activeDestination() === 'practice'">quiz</mat-icon>
          </span>
          <span class="bottom-nav-label">{{ i18n.t('nav.practice') }}</span>
        </button>

        <button
          type="button"
          class="bottom-nav-item"
          [class.bottom-nav-item--active]="activeDestination() === 'saved'"
          [attr.aria-current]="activeDestination() === 'saved' ? 'page' : null"
          (click)="goSaved.emit()"
        >
          <span class="bottom-nav-pill" matRipple>
            <mat-icon [class.icon-filled]="activeDestination() === 'saved'">star</mat-icon>
            @if (bookmarkCount() > 0) {
              <span class="nav-badge">{{ bookmarkCount() }}</span>
            }
          </span>
          <span class="bottom-nav-label">{{ i18n.t('nav.saved') }}</span>
        </button>
      </nav>
    }
  `,
  styles: `
    :host {
      display: contents;
    }

    .nav-rail {
      width: 80px;
      flex-shrink: 0;
      height: 100dvh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0.875rem 0 1rem;
      gap: 0.75rem;
      background: var(--mat-sys-surface-container-low);
      border-right: 1px solid var(--mat-sys-outline-variant);
      z-index: 30;
    }

    .rail-brand,
    .rail-pill,
    .bottom-nav-pill,
    .nav-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .rail-brand {
      width: 44px;
      height: 44px;
      border-radius: var(--mat-sys-corner-medium);
    }

    .rail-destinations,
    .rail-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .rail-footer {
      gap: 0.25rem;
    }

    .rail-lang-code {
      font: var(--mat-sys-label-medium);
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--mat-sys-on-surface-variant);
    }

    .rail-destinations {
      gap: 0.875rem;
      margin-top: 0.5rem;
      flex: 1;
    }

    .rail-item,
    .bottom-nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.25rem;
      border: none;
      background: transparent;
      color: var(--mat-sys-on-surface-variant);
      cursor: pointer;
      padding: 0;
    }

    .rail-item {
      width: 68px;
    }

    .bottom-nav-item {
      height: 100%;
    }

    .rail-pill,
    .bottom-nav-pill {
      position: relative;
      height: 32px;
      border-radius: var(--mat-sys-corner-full);
      transition:
        background-color 180ms var(--prism-motion-standard),
        border-radius 260ms var(--prism-motion-spring-fast);
    }

    .rail-pill {
      width: 56px;
    }

    .bottom-nav-pill {
      width: 64px;
    }

    .rail-item:hover .rail-pill {
      background: var(--mat-sys-surface-container-high);
    }

    .rail-item--active,
    .bottom-nav-item--active {
      color: var(--mat-sys-on-surface);
    }

    .rail-item--active .rail-pill,
    .bottom-nav-item--active .bottom-nav-pill {
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      border-radius: var(--mat-sys-corner-medium);
    }

    .rail-label,
    .bottom-nav-label {
      font: var(--mat-sys-label-medium);
      font-weight: 500;
    }

    .rail-item--active .rail-label,
    .bottom-nav-item--active .bottom-nav-label {
      font-weight: 700;
    }

    .nav-badge {
      position: absolute;
      top: -2px;
      right: 6px;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      font: var(--mat-sys-label-small);
      font-weight: 700;
    }

    .bottom-nav {
      position: fixed;
      inset: auto 0 0;
      height: 72px;
      z-index: 40;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      align-items: center;
      background: var(--mat-sys-surface-container);
      border-top: 1px solid var(--mat-sys-outline-variant);
      padding: 0 0.5rem env(safe-area-inset-bottom, 0);
    }
  `,
})
export class InterviewAdaptiveNavComponent {
  protected readonly i18n = inject(LocaleService);

  readonly mode = input.required<'rail' | 'bottom'>();
  readonly activeDestination = input.required<'study' | 'practice' | 'saved'>();
  readonly bookmarkCount = input(0);
  readonly isDark = input(false);

  readonly toggleDrawer = output<void>();
  readonly goStudy = output<void>();
  readonly goPractice = output<void>();
  readonly goSaved = output<void>();
  readonly toggleTheme = output<void>();
  readonly toggleLocale = output<void>();
}
