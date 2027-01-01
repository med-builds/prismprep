import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { AuthModalComponent } from '@core/components/auth-modal/auth-modal.component';
import type { UserPreferencesComponent } from '@core/components/user-preferences/user-preferences.component';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { AuthService } from '@core/services/auth.service';
import { Haptics, isTouchPointerType } from '@core/services/haptics';
import { LazyDialog } from '@core/services/lazy-dialog.service';
import { LanguageSwitcherComponent } from '@core/components/language-switcher/language-switcher.component';
import { LocaleService } from '@core/services/locale.service';
import { SITE_BASE_URL, SeoService, buildHreflangLinks, prismOrganizationSchema, prismWebsiteSchema } from '@core/services/seo.service';
import { ThemeService } from '@core/services/theme.service';
import { categoryRoutePath, homeRoutePath } from '@shared/utils/slug';
import { HomeDomainCatalogComponent } from '../components/home-domain-catalog/home-domain-catalog.component';
import { HomeExpressCardComponent } from '../components/home-express-card/home-express-card.component';
import { buildExpressDeck } from '../data/home-expressive';
import { Interview } from '../state/interview';

const MOBILE_PAGE_SIZE = 4;
const PROGRAMMATIC_SCROLL_GUARD_MS = 700;
const PROGRESS_RING_CIRCUMFERENCE = 2 * Math.PI * 9;

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(pointerdown)': 'onHostPointerDown($event)',
    '(keydown)': 'onHostKeyDown()',
  },
  imports: [
    LanguageSwitcherComponent,
    RouterLink,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    HomeExpressCardComponent,
    HomeDomainCatalogComponent,
  ],
  styles: `
    :host {
      display: block;
      height: 100vh;
      height: 100dvh;
      max-height: 100dvh;
      overflow: hidden;
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
    }

    .home-shell {
      height: 100%;
      max-width: 1320px;
      margin: 0 auto;
      padding:
        env(safe-area-inset-top, 0px)
        clamp(1.25rem, 3vw, 2.5rem)
        max(clamp(1rem, 2.4vh, 1.75rem), env(safe-area-inset-bottom, 0px));
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      overflow: hidden;
    }

    /* Material 3 Top App Bar (clean, zero heavy borders) */
    .home-header {
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-shrink: 0;
    }

    .brand-link {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      text-decoration: none;
      color: var(--mat-sys-on-surface);
      border-radius: var(--mat-sys-corner-medium);
      padding: 0.375rem 0.5rem 0.375rem 0.25rem;
      margin-left: -0.25rem;
      white-space: nowrap;
      flex-shrink: 0;
      transition: background-color 180ms var(--prism-motion-standard);
    }

    .brand-link:hover {
      background: var(--mat-sys-surface-container);
    }

    .brand-mark {
      width: 28px;
      height: 28px;
      flex-shrink: 0;
    }

    .brand-wordmark {
      font-family: var(--prism-font-display);
      font-variation-settings: 'SOFT' 50, 'opsz' 32;
      font-weight: 700;
      font-size: 1.375rem;
      letter-spacing: -0.02em;
      line-height: 1;
      color: var(--mat-sys-on-surface);
    }

    .home-nav {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      flex-shrink: 0;
    }

    .nav-mobile-only,
    .sign-in-compact {
      display: none;
    }

    @media (max-width: 419.98px) {
      .home-header { gap: 0.25rem; }
      .home-nav { gap: 0; }
      .sign-in-compact { display: inline-flex; }
      .sign-in-wide { display: none; }
    }

    @media (max-width: 379.98px) {
      .home-header .brand-wordmark { display: none; }
    }

    .mobile-header-search {
      flex: 1;
      min-width: 0;
      height: 42px;
      padding: 0 0.25rem 0 0.875rem;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-surface-container-high);
      display: flex;
      align-items: center;
      gap: 0.375rem;
      box-sizing: border-box;
      box-shadow: inset 0 0 0 1.5px var(--mat-sys-primary);
    }

    .mobile-header-search-input {
      flex: 1;
      min-width: 0;
      height: 100%;
      border: none;
      background: transparent;
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-body-medium);
      outline: none;
    }

    .mobile-header-search-input::placeholder {
      color: var(--mat-sys-on-surface-variant);
    }

    .user-initial {
      width: 28px;
      height: 28px;
      border-radius: var(--mat-sys-corner-full);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      font: var(--mat-sys-label-small);
      font-weight: 700;
    }

    /* Main single-viewport M3 two-pane layout */
    .home-main {
      flex: 1;
      min-height: 0;
      display: flex;
      padding-top: clamp(0.25rem, 1vh, 0.75rem);
      overflow: hidden;
    }

    .home-grid {
      flex: 1;
      min-height: 0;
      width: 100%;
      display: grid;
      grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.24fr);
      grid-template-rows: minmax(0, 1fr) auto;
      column-gap: clamp(1.5rem, 3.2vw, 3rem);
      row-gap: 0.25rem;
      align-items: stretch;
    }

    /* Left pane: Calm, direct Material 3 Expressive hero */
    .hero-pane {
      grid-column: 1;
      grid-row: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      padding: clamp(0.5rem, 2vh, 1.5rem) 0 0;
    }

    .hero-copy {
      display: contents;
    }

    .hero-title {
      margin: 0;
      font-family: var(--prism-font-display);
      font-variation-settings: 'SOFT' 45, 'opsz' 72;
      font-size: clamp(2.125rem, 3.6vw, 3.375rem);
      font-weight: 600;
      line-height: 1.06;
      letter-spacing: -0.028em;
      color: var(--mat-sys-on-surface);
      text-wrap: balance;
      max-width: 15ch;
    }

    .hero-accent {
      font-style: italic;
      font-weight: 500;
      font-variation-settings: 'SOFT' 100, 'opsz' 72;
      color: var(--mat-sys-primary);
    }

    .hero-lead {
      margin: clamp(0.75rem, 1.8vh, 1.125rem) 0 clamp(1rem, 2.2vh, 1.375rem);
      font: var(--mat-sys-body-large);
      font-size: clamp(0.9375rem, 1.05vw, 1.03125rem);
      line-height: 1.5;
      color: var(--mat-sys-on-surface-variant);
      max-width: 40ch;
    }

    /* Official M3 Expressive pill search bar matching Prism workspace */
    .hero-search {
      width: 100%;
      max-width: 420px;
      height: 48px;
      margin-bottom: clamp(0.875rem, 1.8vh, 1.25rem);
      padding: 0 0.5rem 0 1.125rem;
      border-radius: var(--mat-sys-corner-full);
      background: var(--mat-sys-surface-container-high);
      display: flex;
      align-items: center;
      gap: 0.625rem;
      box-sizing: border-box;
      transition:
        background-color 180ms var(--prism-motion-standard),
        box-shadow 180ms var(--prism-motion-standard);
    }

    .hero-search:focus-within {
      background: light-dark(
        var(--mat-sys-surface-container-lowest),
        var(--mat-sys-surface-container-highest)
      );
      box-shadow: inset 0 0 0 2px var(--mat-sys-primary);
    }

    .hero-search-icon {
      font-size: 1.25rem;
      width: 1.25rem;
      height: 1.25rem;
      color: var(--mat-sys-on-surface-variant);
      flex-shrink: 0;
    }

    .hero-search-input {
      flex: 1;
      min-width: 0;
      height: 100%;
      border: none;
      background: transparent;
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-body-large);
      font-size: 0.9375rem;
      outline: none;
    }

    .hero-search-input::placeholder {
      color: var(--mat-sys-on-surface-variant);
    }

    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.625rem;
      max-width: 100%;
    }

    .hero-cta-primary,
    .hero-cta-secondary {
      --mat-button-filled-container-height: 40px;
      --mat-button-tonal-container-height: 40px;
      --mat-button-filled-horizontal-padding: 20px;
      --mat-button-tonal-horizontal-padding: 20px;
      flex: 0 1 auto;
      min-width: 0;
      max-width: 100%;
      white-space: nowrap;
    }

    .hero-cta-primary {
      overflow: hidden;
    }

    .hero-cta-secondary {
      flex-shrink: 0;
    }

    .cta-label {
      display: inline-flex;
      align-items: center;
      min-width: 0;
      max-width: 100%;
    }

    .cta-text {
      display: inline-block;
      min-width: 0;
      max-width: clamp(11rem, 24vw, 19rem);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .cta-progress {
      flex-shrink: 0;
      margin-left: 0.25rem;
      opacity: 0.88;
      font-variant-numeric: tabular-nums;
    }

    /* Compact M3 circular progress indicator for returning learners */
    .hero-progress {
      margin-top: clamp(0.75rem, 1.6vh, 1.125rem);
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
      font-variant-numeric: tabular-nums;
    }

    .progress-ring {
      width: 24px;
      height: 24px;
      transform: rotate(-90deg);
      flex-shrink: 0;
    }

    .progress-ring-track {
      fill: none;
      stroke: var(--mat-sys-surface-container-highest);
      stroke-width: 2.75;
    }

    .progress-ring-fill {
      fill: none;
      stroke: var(--mat-sys-primary);
      stroke-width: 2.75;
      stroke-linecap: round;
      transition: stroke-dashoffset 420ms var(--prism-motion-standard);
    }

    .hero-progress-strong {
      color: var(--mat-sys-on-surface);
      font-weight: 600;
    }

    .hero-note {
      margin: clamp(0.75rem, 1.6vh, 1.125rem) 0 0;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
      font-variant-numeric: tabular-nums;
    }

    .hero-progress,
    .hero-note {
      order: 2;
    }

    app-home-express-card {
      order: 1;
    }

    .home-catalog {
      grid-column: 2;
      grid-row: 1 / -1;
    }

    .home-legal {
      grid-column: 1;
      grid-row: 2;
      display: flex;
      flex-wrap: wrap;
      gap: 0 1rem;
      align-items: center;
      font: var(--mat-sys-body-small);
    }

    .home-legal a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      color: var(--mat-sys-on-surface-variant);
      text-decoration: none;
      text-underline-offset: 0.2em;
    }

    .home-legal a:hover {
      color: var(--mat-sys-on-surface);
      text-decoration: underline;
    }

    .home-legal a:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 2px;
      border-radius: var(--mat-sys-corner-extra-small);
    }

    .danger-item,
    .danger-item mat-icon {
      color: var(--mat-sys-error);
    }

    @media (prefers-reduced-motion: reduce) {
      .brand-link,
      .hero-search,
      .progress-ring-fill {
        transition: none;
      }
    }

    /* Unlock natural vertical scroll on tablets, phones, and short laptop viewports */
    @media (max-width: 959.98px), (max-height: 679.98px) {
      :host {
        height: auto;
        min-height: 100vh;
        min-height: 100dvh;
        max-height: none;
        overflow: visible;
      }

      .home-shell {
        height: auto;
        min-height: 100dvh;
        overflow: visible;
      }

      .home-main {
        overflow: visible;
      }
    }

    /* Tablet (600-959px): balanced 2-column hero header + spacious domain grid + bottom footer */
    @media (max-width: 959.98px) {
      .home-shell {
        padding:
          env(safe-area-inset-top, 0px)
          clamp(1rem, 3.2vw, 2rem)
          max(1.25rem, env(safe-area-inset-bottom, 0px));
      }

      .home-main {
        padding-top: 0.375rem;
      }

      .home-grid {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto auto 1fr;
        gap: 1.25rem;
      }

      .hero-pane,
      .home-catalog,
      .home-legal {
        grid-column: 1;
        grid-row: auto;
      }

      .hero-progress,
      .hero-note,
      app-home-express-card {
        order: 0;
      }

      .hero-pane {
        width: 100%;
        display: grid;
        grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
        column-gap: clamp(1rem, 2.8vw, 1.75rem);
        row-gap: 1rem;
        align-items: center;
        padding: 0.25rem 0 0;
      }

      .hero-copy {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        min-width: 0;
      }

      .hero-title {
        font-size: clamp(1.875rem, 3.8vw, 2.5rem);
        max-width: 17ch;
      }

      .hero-lead {
        margin: 0.5rem 0 0.875rem;
        font-size: 0.9375rem;
        max-width: 48ch;
      }

      .hero-search {
        max-width: none;
        height: 46px;
        margin-bottom: 0.75rem;
      }

      .hero-cta-primary,
      .hero-cta-secondary {
        --mat-button-filled-container-height: 42px;
        --mat-button-tonal-container-height: 42px;
        --mat-button-filled-horizontal-padding: 18px;
        --mat-button-tonal-horizontal-padding: 18px;
      }

      .cta-text {
        max-width: clamp(10rem, 28vw, 16rem);
      }

      .hero-progress {
        margin-top: 0.625rem;
      }

      .hero-note {
        display: none;
      }

      .home-legal {
        align-self: end;
        justify-content: center;
        padding-top: 0.25rem;
        border-top: 1px solid color-mix(in srgb, var(--mat-sys-outline-variant) 55%, transparent);
      }
    }

    /* Narrow tablet (600-719px): single-column full-width hero above 2-col domains */
    @media (max-width: 719.98px) and (min-width: 600px) {
      .hero-pane {
        grid-template-columns: minmax(0, 1fr);
      }

      .hero-title {
        max-width: 22ch;
      }
    }

    /* Small screens (< 600px): calm mobile layout with 44px touch targets & swipeable domain deck */
    @media (max-width: 599.98px) {
      .home-shell {
        padding:
          env(safe-area-inset-top, 0px)
          0
          max(0.75rem, env(safe-area-inset-bottom, 0px));
      }

      .home-header {
        height: 56px;
        padding: 0 0.75rem 0 1rem;
      }

      .home-header--searching {
        padding: 0 0.875rem;
      }

      .brand-mark {
        width: 26px;
        height: 26px;
      }

      .brand-wordmark {
        font-size: 1.25rem;
      }

      .nav-mobile-only {
        display: inline-flex;
      }

      .nav-desktop-only,
      .hero-search {
        display: none;
      }

      .home-main {
        padding-top: 0.25rem;
      }

      .home-grid {
        gap: 0.875rem;
      }

      .hero-pane {
        grid-template-columns: minmax(0, 1fr);
        row-gap: 0.75rem;
        padding: 0 1rem;
        box-sizing: border-box;
      }

      .hero-title {
        font-size: clamp(1.5625rem, 6.8vw, 1.9375rem);
        line-height: 1.08;
        max-width: 18ch;
      }

      .hero-lead {
        margin: 0.375rem 0 0.75rem;
        font-size: 0.875rem;
        line-height: 1.44;
      }

      .hero-actions {
        width: 100%;
        flex-wrap: nowrap;
        gap: 0.5rem;
      }

      .hero-cta-primary,
      .hero-cta-secondary {
        --mat-button-filled-container-height: 44px;
        --mat-button-tonal-container-height: 44px;
        --mat-button-filled-horizontal-padding: 14px;
        --mat-button-tonal-horizontal-padding: 14px;
        font-size: 0.84375rem;
      }

      .hero-cta-primary {
        flex: 1 1 auto;
      }

      .hero-cta-secondary {
        flex: 0 0 auto;
      }

      .cta-text {
        max-width: calc(100vw - 14.25rem);
      }

      .cta-label-extended,
      .cta-progress {
        display: none;
      }

      .hero-progress {
        margin-top: 0.5rem;
        font-size: 0.78125rem;
      }

      .home-catalog {
        padding: 0 0.75rem;
      }

      .home-legal {
        margin: 0.125rem 1rem 0;
        padding-top: 0.375rem;
        gap: 0 1.125rem;
      }
    }

    @media (max-width: 359.98px) {
      .hero-actions {
        flex-wrap: wrap;
      }

      .cta-text {
        max-width: calc(100vw - 5rem);
      }
    }
  `,
  template: `
    <div class="home-shell">
      <header class="home-header" [class.home-header--searching]="mobileSearchOpen()">
        @if (mobileSearchOpen()) {
          <form class="mobile-header-search" role="search" (submit)="submitSearch($event)">
            <mat-icon class="hero-search-icon" aria-hidden="true">search</mat-icon>
            <input
              #mobileSearchInput
              type="search"
              class="mobile-header-search-input"
              [value]="searchText()"
              (input)="onSearchInput($event)"
              [placeholder]="i18n.t('home.mobileSearchPlaceholder')"
              [attr.aria-label]="i18n.t('home.searchAria')"
            />
            @if (searchText().trim()) {
              <button matIconButton type="submit" [attr.aria-label]="i18n.t('home.searchSubmit')">
                <mat-icon>arrow_forward</mat-icon>
              </button>
            }
            <button
              matIconButton
              type="button"
              (click)="closeMobileSearch($event)"
              [attr.aria-label]="i18n.t('home.searchClose')"
            >
              <mat-icon>close</mat-icon>
            </button>
          </form>
        } @else {
          <a [routerLink]="i18n.homeLink()" class="brand-link" [attr.aria-label]="i18n.t('nav.brandHome')" (click)="onTouchTap($event)">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" class="brand-mark" aria-hidden="true">
              <polygon points="16,2 30,28 16,22 2,28" fill="var(--mat-sys-primary)" />
              <polygon points="16,2 22,14 16,11 10,14" fill="var(--mat-sys-on-primary)" opacity="0.9" />
              <polygon points="16,22 22,14 16,17 10,14" fill="var(--mat-sys-on-primary)" opacity="0.5" />
            </svg>
            <span class="brand-wordmark">Prism</span>
          </a>

          <nav class="home-nav" [attr.aria-label]="i18n.t('nav.main')">
            <button
              matIconButton
              type="button"
              class="nav-mobile-only"
              (click)="openMobileSearch($event)"
              [attr.aria-label]="i18n.t('home.searchMobileOpen')"
            >
              <mat-icon>search</mat-icon>
            </button>

            <button
              matButton="text"
              type="button"
              class="nav-desktop-only"
              (click)="openGuidedPractice($event)"
            >
              {{ i18n.t('nav.path') }}
            </button>

            <app-language-switcher />

            <button
              matIconButton
              type="button"
              (click)="toggleTheme($event)"
              [matTooltip]="isDark() ? i18n.t('theme.switchToLight') : i18n.t('theme.switchToDark')"
              [attr.aria-label]="i18n.t('theme.toggleAria')"
            >
              <mat-icon>{{ isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
            </button>

            @if (auth.user(); as user) {
              <button
                matIconButton
                type="button"
                [matMenuTriggerFor]="userMenu"
                (click)="onTouchTap($event)"
                [attr.aria-label]="i18n.t('nav.accountMenu')"
              >
                <span class="user-initial" aria-hidden="true">{{ user.email?.[0]?.toUpperCase() ?? '?' }}</span>
              </button>
            } @else {
              <button matButton="tonal" type="button" class="sign-in-wide" (click)="openAuthModal($event)">
                {{ i18n.t('nav.signIn') }}
              </button>
              <button matIconButton type="button" class="sign-in-compact" (click)="openAuthModal($event)" [attr.aria-label]="i18n.t('nav.signIn')">
                <mat-icon>person</mat-icon>
              </button>
            }
          </nav>
        }
      </header>

      <main id="main-content" class="home-main">
        <section class="home-grid" aria-labelledby="home-title">
          <div class="hero-pane">
            <div class="hero-copy">
              <h1 id="home-title" class="hero-title">
                {{ i18n.t('home.heroPrefix') }}<em class="hero-accent">{{ i18n.t('home.heroAccent') }}</em>{{ i18n.t('home.heroSuffix') }}
              </h1>

              <p class="hero-lead">
                @if (svc.loaded() && svc.totalQuestions() > 0) {
                  {{ i18n.t('home.heroLeadLoaded', { total: svc.totalQuestions(), categories: svc.categoryCount() }) }}
                } @else {
                  {{ i18n.t('home.heroLeadFallback') }}
                }
              </p>

              <form class="hero-search" role="search" (submit)="submitSearch($event)">
                <mat-icon class="hero-search-icon" aria-hidden="true">search</mat-icon>
                <input
                  type="search"
                  class="hero-search-input"
                  [value]="searchText()"
                  (input)="onSearchInput($event)"
                  [placeholder]="i18n.t('home.searchPlaceholder')"
                  [attr.aria-label]="i18n.t('home.searchAria')"
                />
                @if (searchText().trim()) {
                  <button matIconButton type="submit" [attr.aria-label]="i18n.t('home.searchSubmit')">
                    <mat-icon>arrow_forward</mat-icon>
                  </button>
                }
              </form>

              <div class="hero-actions">
                @if (resumeCategory(); as resume) {
                  <a
                    matButton="filled"
                    class="hero-cta-primary prism-cta-btn"
                    [routerLink]="i18n.categoryLink(resume.id)"
                    (click)="onPrimaryCtaClick($event)"
                  >
                    <mat-icon aria-hidden="true">play_arrow</mat-icon>
                    <span class="cta-label">
                      <span class="cta-text">{{ i18n.t('home.resumeCta', { title: resume.title }) }}</span>
                      @if (resume.viewed > 0) {
                        <span class="cta-progress">({{ resume.viewed }}/{{ resume.total }})</span>
                      }
                    </span>
                  </a>
                } @else {
                  <a
                    matButton="filled"
                    class="hero-cta-primary prism-cta-btn"
                    [routerLink]="i18n.categoryLink(firstCategoryId())"
                    (click)="onPrimaryCtaClick($event)"
                  >
                    <mat-icon aria-hidden="true">menu_book</mat-icon>
                    <span class="cta-label">
                      <span class="cta-text">{{ i18n.t('home.startShort') }}<span class="cta-label-extended">{{ i18n.t('home.startExtended') }}</span></span>
                    </span>
                  </a>
                }

                <button
                  matButton="tonal"
                  type="button"
                  class="hero-cta-secondary prism-cta-btn"
                  (click)="openGuidedPractice($event)"
                >
                  <mat-icon aria-hidden="true">school</mat-icon>
                  <span class="cta-label">{{ i18n.t('home.guidedCta') }}</span>
                </button>
              </div>

              @if (!isPrerender() && totalViewed() > 0 && svc.totalQuestions() > 0) {
                <div class="hero-progress" [attr.aria-label]="i18n.t('home.overallProgressAria')">
                  <svg class="progress-ring" viewBox="0 0 24 24" aria-hidden="true">
                    <circle class="progress-ring-track" cx="12" cy="12" r="9" />
                    <circle
                      class="progress-ring-fill"
                      cx="12"
                      cy="12"
                      r="9"
                      [style.stroke-dasharray]="progressRingCircumference"
                      [style.stroke-dashoffset]="progressRingOffset()"
                    />
                  </svg>
                  <span>
                    <strong class="hero-progress-strong">{{ totalViewed() }}/{{ svc.totalQuestions() }}</strong>
                    {{ i18n.t('home.viewedSummary', { percent: overallProgressPercent() }) }}
                  </span>
                </div>
              } @else {
                <p class="hero-note">
                  {{ i18n.t('home.freeAccessNote') }}
                </p>
              }
            </div>

            @if (activeExpressCard(); as card) {
              <app-home-express-card
                [card]="card"
                [canShuffle]="expressDeck().length > 1"
                [revealed]="expressRevealed()"
                (toggleAnswer)="toggleExpressAnswer($event)"
                (shuffle)="nextExpressCard($event)"
                (openTopic)="onTopicClick($event)"
              />
            }
          </div>

          <app-home-domain-catalog
            class="home-catalog"
            [categories]="categories()"
            [stats]="stats()"
            [loaded]="svc.loaded()"
            [categoryCount]="svc.categoryCount()"
            [error]="svc.questions.error()"
            [isPrerender]="isPrerender()"
            [activeMobilePage]="activeMobilePage()"
            [mobilePageCount]="mobilePageCount()"
            [mobilePageIndices]="mobilePageIndices()"
            (retry)="retryLoad($event)"
            (topicClick)="onTopicClick($event)"
            (pageSelect)="goToMobilePage($event.page, $event.event)"
            (deckPointerDown)="onDeckPointerDown($event)"
            (deckScroll)="onDeckScroll()"
          />

          <nav class="home-legal" [attr.aria-label]="i18n.t('home.legalNavAria')">
            <a [routerLink]="i18n.aboutLink()" (click)="onTouchTap($event)">{{ i18n.t('home.methodology') }}</a>
            <a href="/legal/privacy.html">{{ i18n.t('home.privacy') }}</a>
            <a href="/legal/terms.html">{{ i18n.t('home.terms') }}</a>
          </nav>
        </section>
      </main>
    </div>

    <mat-menu #userMenu="matMenu" xPosition="before">
      <button mat-menu-item type="button" (click)="openPreferences()">
        <mat-icon>settings</mat-icon>
        <span>{{ i18n.t('nav.preferences') }}</span>
      </button>
      @if (auth.isAdmin()) {
        <a mat-menu-item routerLink="/admin">
          <mat-icon>admin_panel_settings</mat-icon>
          <span>{{ i18n.t('nav.admin') }}</span>
        </a>
      }
      <mat-divider />
      <button mat-menu-item type="button" class="danger-item" (click)="signOut()">
        <mat-icon>logout</mat-icon>
        <span>{{ i18n.t('nav.signOut') }}</span>
      </button>
    </mat-menu>
  `,
})
export class HomePage {
  readonly svc = inject(Interview);
  readonly auth = inject(AuthService);
  protected readonly i18n = inject(LocaleService);
  private readonly themeService = inject(ThemeService);
  private readonly haptics = inject(Haptics);
  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);
  private readonly dialog = inject(LazyDialog);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly hydrating = inject(PRERENDER_HYDRATION);

  private readonly domainCatalog = viewChild(HomeDomainCatalogComponent);
  private readonly mobileSearchInput = viewChild<ElementRef<HTMLInputElement>>('mobileSearchInput');
  private deckSwipeFromTouch = false;
  private deckProgrammaticScrollUntil = 0;

  /** Preserves legacy /?q= search links by forwarding them into the study workspace. */
  readonly q = input('', { transform: (value: string | undefined) => value ?? '' });

  protected readonly progressRingCircumference = PROGRESS_RING_CIRCUMFERENCE;

  readonly isDark = this.themeService.isDark;
  readonly isPrerender = computed(() => !this.browser || this.hydrating());
  readonly categories = computed(() => this.svc.activeCategories());
  readonly stats = computed(() => this.svc.categoryStats());
  readonly firstCategoryId = computed(() => this.categories()[0]?.id ?? 'java');

  readonly searchText = signal('');
  readonly mobileSearchOpen = signal(false);

  /** Interactive "Question express" teaser deck pulled from live catalog categories. */
  readonly expressDeck = computed(() => (this.svc.loaded() ? buildExpressDeck(this.categories()) : []));
  readonly expressIndex = signal(0);
  readonly expressRevealed = signal(false);
  readonly activeExpressCard = computed(() => {
    const deck = this.expressDeck();
    if (deck.length === 0) return null;
    return deck[this.expressIndex() % deck.length] ?? null;
  });

  /** Active mobile carousel page (0-based, 4 domains per step). */
  readonly activeMobilePage = signal(0);
  readonly mobilePageCount = computed(() => Math.max(1, Math.ceil(this.categories().length / MOBILE_PAGE_SIZE)));
  readonly mobilePageIndices = computed(() => Array.from({ length: this.mobilePageCount() }, (_, i) => i));

  /** Total questions viewed across all domains for returning learners. */
  readonly totalViewed = computed(() => {
    if (this.isPrerender() || !this.svc.loaded()) return 0;
    return Object.values(this.stats()).reduce((sum, stat) => sum + stat.viewed, 0);
  });

  readonly overallProgressPercent = computed(() => {
    const total = this.svc.totalQuestions();
    if (total <= 0) return 0;
    return Math.min(100, Math.round((this.totalViewed() / total) * 100));
  });

  readonly progressRingOffset = computed(
    () => PROGRESS_RING_CIRCUMFERENCE * (1 - this.overallProgressPercent() / 100),
  );

  /** Shows a 1-click resume CTA for returning learners with local/synced study progress. */
  readonly resumeCategory = computed(() => {
    if (this.isPrerender() || !this.svc.loaded()) return null;
    const stats = this.stats();
    const hasProgress = Object.values(stats).some(stat => stat.viewed > 0);
    if (!hasProgress) return null;
    const active = this.svc.category();
    if (!active.id) return null;
    const activeStat = stats[active.id];
    if (!activeStat) return null;
    return {
      id: active.id,
      title: active.title,
      viewed: activeStat.viewed,
      total: activeStat.total,
    };
  });

  private openingModal: 'auth' | 'prefs' | null = null;

  constructor() {
    if (this.hydrating()) {
      afterNextRender(() => this.svc.finishHydration(undefined));
    }

    effect(() => {
      const card = this.activeExpressCard();
      if (this.i18n.isEn() && card?.categoryId) {
        untracked(() => this.svc.ensureEnglishCategory(card.categoryId));
      }
    });

    effect(() => {
      const query = this.q().trim();
      if (!query || !this.browser) return;
      const target = untracked(this.firstCategoryId);
      void this.router.navigate(this.i18n.categoryLink(target), { queryParams: { q: query }, replaceUrl: true });
    });

    effect(() => {
      const loaded = this.svc.loaded();
      const total = this.svc.totalQuestions();
      const cats = this.svc.categoryTree();
      const locale = this.i18n.locale();
      const route = homeRoutePath(locale);
      const pageUrl = SITE_BASE_URL + route;

      this.seo.updatePage({
        title: '',
        description: loaded && total > 0
          ? this.i18n.t('seo.homeDescLoaded', { total, categories: cats.length })
          : this.i18n.t('seo.homeDescFallback'),
        route,
        imageAlt: this.i18n.t('seo.homeImageAlt'),
        noindex: Boolean(this.q().trim()),
        locale,
        alternates: buildHreflangLinks('', 'en'),
        structuredData: loaded && cats.length > 0 ? {
          '@context': 'https://schema.org',
          '@graph': [
            prismOrganizationSchema(),
            prismWebsiteSchema(cats[0]?.id ?? 'java', locale),
            {
              '@type': 'WebApplication',
              name: 'Prism',
              url: pageUrl,
              applicationCategory: 'EducationalApplication',
              operatingSystem: 'Web',
              inLanguage: locale,
              availableLanguage: ['fr', 'en'],
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: locale === 'en' ? 'USD' : 'EUR',
              },
              publisher: { '@id': SITE_BASE_URL + '#organization' },
            },
            {
              '@type': 'ItemList',
              name: this.i18n.t('seo.homeDomainsListName'),
              numberOfItems: cats.length,
              itemListElement: cats.map((cat, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: cat.title,
                url: SITE_BASE_URL + categoryRoutePath(cat.id, locale),
              })),
            },
          ],
        } : null,
      });
    });
  }

  onHostPointerDown(event: PointerEvent): void {
    this.haptics.notePointer(event);
  }

  onHostKeyDown(): void {
    this.haptics.noteKeyboard();
  }

  onTouchTap(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
  }

  onPrimaryCtaClick(event?: Event): void {
    this.haptics.pulseOnTouch('action', event);
  }

  onTopicClick(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
  }

  toggleTheme(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
    this.svc.toggleTheme();
  }

  retryLoad(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
    this.svc.questions.load();
  }

  onSearchInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement | null;
    this.searchText.set(inputEl?.value ?? '');
  }

  openMobileSearch(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
    this.mobileSearchOpen.set(true);
    if (this.browser) {
      queueMicrotask(() => this.mobileSearchInput()?.nativeElement.focus());
    }
  }

  closeMobileSearch(event?: Event): void {
    this.haptics.pulseOnTouch('tick', event);
    this.mobileSearchOpen.set(false);
  }

  toggleExpressAnswer(event?: Event): void {
    this.haptics.pulseOnTouch('tap', event);
    this.expressRevealed.update(revealed => !revealed);
  }

  nextExpressCard(event?: Event): void {
    const count = this.expressDeck().length;
    if (count <= 1) return;
    this.haptics.pulseOnTouch('tick', event);
    this.expressRevealed.set(false);
    this.expressIndex.update(index => (index + 1) % count);
  }

  submitSearch(event: Event): void {
    event.preventDefault();
    const query = this.searchText().trim();
    if (!query) return;
    this.haptics.pulseOnTouch('action');
    this.mobileSearchOpen.set(false);
    const target = this.resumeCategory()?.id ?? this.firstCategoryId();
    void this.router.navigate(this.i18n.categoryLink(target), { queryParams: { q: query } });
  }

  onDeckPointerDown(event: PointerEvent): void {
    this.deckSwipeFromTouch = isTouchPointerType(event.pointerType);
    if (this.deckSwipeFromTouch) {
      this.deckProgrammaticScrollUntil = 0;
    }
  }

  onDeckScroll(): void {
    const el = this.domainCatalog()?.getDeckElement();
    if (!el || el.clientWidth <= 0) return;
    const pageCount = this.mobilePageCount();
    let closestPage = 0;
    let closestDistance = Infinity;
    for (let p = 0; p < pageCount; p++) {
      const dist = Math.abs(el.scrollLeft - this.getPageScrollLeft(el, p));
      if (dist < closestDistance) {
        closestDistance = dist;
        closestPage = p;
      }
    }
    if (closestPage !== this.activeMobilePage()) {
      this.activeMobilePage.set(closestPage);
      if (this.deckSwipeFromTouch && Date.now() > this.deckProgrammaticScrollUntil) {
        this.haptics.pulse('tick');
      }
    }
  }

  goToMobilePage(page: number, event?: Event): void {
    const clamped = Math.max(0, Math.min(this.mobilePageCount() - 1, page));
    const pageChanged = clamped !== this.activeMobilePage();
    this.activeMobilePage.set(clamped);
    if (pageChanged) {
      this.deckProgrammaticScrollUntil = Date.now() + PROGRAMMATIC_SCROLL_GUARD_MS;
      this.haptics.pulseOnTouch('tick', event);
    }
    const el = this.domainCatalog()?.getDeckElement();
    if (!el || !this.browser) return;
    const targetLeft = this.getPageScrollLeft(el, clamped);
    if (typeof el.scrollTo === 'function') {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      el.scrollTo({
        left: targetLeft,
        behavior: reduced ? 'auto' : 'smooth',
      });
    } else {
      el.scrollLeft = targetLeft;
    }
  }

  private getPageScrollLeft(el: HTMLUListElement, page: number): number {
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const pageCount = this.mobilePageCount();
    if (pageCount <= 1 || page <= 0) return 0;
    if (page >= pageCount - 1) return maxScroll;
    const anchor = el.children[page * MOBILE_PAGE_SIZE] as HTMLElement | undefined;
    if (anchor && anchor.offsetLeft > 0) {
      const padLeft = Number.parseFloat(getComputedStyle(el).paddingLeft) || 0;
      return Math.max(0, Math.min(maxScroll, Math.round(anchor.offsetLeft - padLeft)));
    }
    return Math.round((page / (pageCount - 1)) * maxScroll);
  }

  openGuidedPractice(event?: Event): void {
    this.haptics.pulseOnTouch('action', event);
    const target = this.resumeCategory()?.id ?? this.firstCategoryId();
    this.svc.setShowGuidedStudy(true);
    void this.router.navigate(this.i18n.categoryLink(target));
  }

  async openAuthModal(event?: Event): Promise<void> {
    this.haptics.pulseOnTouch('tap', event);
    if (this.openingModal === 'auth') return;
    this.openingModal = 'auth';
    try {
      const [{ AuthModalComponent }, dialog] = await Promise.all([
        import('@core/components/auth-modal/auth-modal.component'),
        this.dialog.get(),
      ]);
      dialog.open<AuthModalComponent>(AuthModalComponent, {
        width: '420px',
        maxWidth: '94vw',
        panelClass: ['prism-dialog-panel', 'prism-sheet-panel'],
        ariaDescribedBy: 'auth-dialog-subtitle',
        autoFocus: false,
        restoreFocus: true,
      });
    } finally {
      if (this.openingModal === 'auth') this.openingModal = null;
    }
  }

  async openPreferences(): Promise<void> {
    if (this.openingModal === 'prefs') return;
    this.openingModal = 'prefs';
    try {
      const [{ UserPreferencesComponent }, dialog] = await Promise.all([
        import('@core/components/user-preferences/user-preferences.component'),
        this.dialog.get(),
      ]);
      dialog.open<UserPreferencesComponent>(UserPreferencesComponent, {
        width: '520px',
        maxWidth: '94vw',
        maxHeight: '88vh',
        panelClass: ['prism-dialog-panel', 'prism-sheet-panel'],
        autoFocus: 'dialog',
        restoreFocus: true,
        data: { categories: this.svc.categoryTree() },
      });
    } finally {
      if (this.openingModal === 'prefs') this.openingModal = null;
    }
  }

  signOut(): void {
    void this.auth.signOut();
  }
}
