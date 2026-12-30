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
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatRippleModule } from '@angular/material/core';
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
import { SeoService } from '@core/services/seo.service';
import { ThemeService } from '@core/services/theme.service';
import { categoryIcon } from '../data/category-icon';
import { buildExpressDeck, categoryTone } from '../data/home-expressive';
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
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatRippleModule,
    MatTooltipModule,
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

    .nav-mobile-only {
      display: none;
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
      gap: clamp(1.5rem, 3.2vw, 3rem);
      align-items: stretch;
    }

    /* Left pane: Calm, direct Material 3 Expressive hero */
    .hero-pane {
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      padding: clamp(0.5rem, 2vh, 1.5rem) 0;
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

    .hero-cta-secondary {
      flex-shrink: 0;
    }

    .cta-label {
      display: inline;
    }

    .cta-progress {
      margin-left: 0.25rem;
      opacity: 0.88;
      font-variant-numeric: tabular-nums;
    }

    /* Interactive M3 Expressive "Question express" flashcard preview */
    .express-card {
      width: 100%;
      max-width: 420px;
      margin-top: clamp(0.875rem, 2vh, 1.375rem);
      padding: 0.75rem 0.875rem 0.625rem;
      border-radius: var(--mat-sys-corner-large);
      background: var(--mat-sys-surface-container-low);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 0.4375rem;
    }

    .express-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .express-head-left {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
    }

    .express-domain-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.3125rem;
      height: 24px;
      padding: 0 0.5625rem 0 0.4375rem;
      border-radius: var(--mat-sys-corner-full);
      background: var(--cat-bg, var(--mat-sys-primary-container));
      color: var(--cat-fg, var(--mat-sys-on-primary-container));
      font: var(--mat-sys-label-small);
      font-weight: 600;
      flex: 0 1 auto;
      min-width: 0;
      max-width: 176px;
    }

    .express-domain-label {
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .express-domain-icon {
      font-size: 0.875rem;
      width: 0.875rem;
      height: 0.875rem;
      flex-shrink: 0;
    }

    .express-kicker {
      font: var(--mat-sys-label-small);
      color: var(--mat-sys-on-surface-variant);
      white-space: nowrap;
    }

    .express-shuffle-btn {
      width: 28px;
      height: 28px;
      border: none;
      border-radius: var(--mat-sys-corner-full);
      background: transparent;
      color: var(--mat-sys-on-surface-variant);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition:
        background-color 180ms var(--prism-motion-standard),
        color 180ms var(--prism-motion-standard),
        transform 220ms var(--prism-motion-spring-fast);
    }

    .express-shuffle-btn:hover,
    .express-shuffle-btn:focus-visible {
      background: var(--mat-sys-surface-container-high);
      color: var(--mat-sys-on-surface);
      outline: none;
    }

    .express-shuffle-btn:focus-visible {
      box-shadow: inset 0 0 0 2px var(--mat-sys-primary);
    }

    .express-shuffle-btn:active {
      transform: scale(0.92);
    }

    .express-shuffle-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
    }

    .express-trigger {
      width: 100%;
      padding: 0.125rem 0;
      border: none;
      border-radius: 10px;
      background: transparent;
      text-align: left;
      cursor: pointer;
      color: var(--mat-sys-on-surface);
      -webkit-tap-highlight-color: transparent;
    }

    .express-trigger:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 2px;
    }

    .express-question {
      margin: 0;
      font: var(--mat-sys-title-small);
      font-size: 0.875rem;
      font-weight: 600;
      line-height: 1.32;
      color: var(--mat-sys-on-surface);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .express-answer {
      margin: 0;
      font: var(--mat-sys-body-small);
      font-size: 0.8125rem;
      line-height: 1.4;
      color: var(--mat-sys-on-surface-variant);
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .express-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding-top: 0.125rem;
    }

    .express-toggle-btn {
      padding: 0;
      border: none;
      background: transparent;
      display: inline-flex;
      align-items: center;
      gap: 0.3125rem;
      font: var(--mat-sys-label-small);
      font-weight: 600;
      color: var(--mat-sys-primary);
      cursor: pointer;
    }

    .express-toggle-btn:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 2px;
      border-radius: 6px;
    }

    .express-open-link {
      display: inline-flex;
      align-items: center;
      gap: 0.1875rem;
      font: var(--mat-sys-label-small);
      font-weight: 600;
      color: var(--mat-sys-on-surface-variant);
      text-decoration: none;
      transition: color 180ms var(--prism-motion-standard);
    }

    .express-open-link:hover,
    .express-open-link:focus-visible {
      color: var(--mat-sys-primary);
      outline: none;
    }

    .express-foot-icon {
      font-size: 0.9375rem;
      width: 0.9375rem;
      height: 0.9375rem;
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

    /* Right pane: Material 3 Expressive Tonal Container (surface-container-low, 28px corners) */
    .catalog-surface {
      min-height: 0;
      display: flex;
      flex-direction: column;
      background: var(--mat-sys-surface-container-low);
      border-radius: var(--mat-sys-corner-extra-large);
      padding: clamp(1rem, 2.2vh, 1.5rem);
      box-sizing: border-box;
      overflow: hidden;
    }

    .sheet-handle {
      display: none;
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

    /* M3 Expressive tonal domain tiles */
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

    /* M3 Expressive domain tonal icon badges with varied shapes that spring-morph on interaction */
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

    .topic-desc {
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

    .carousel-indicators {
      display: none;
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

    .danger-item,
    .danger-item mat-icon {
      color: var(--mat-sys-error);
    }

    @media (prefers-reduced-motion: reduce) {
      .brand-link,
      .hero-search,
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

    /* Tablet portrait (600-959px): single-viewport vertical M3 two-pane layout */
    @media (max-width: 959.98px) {
      .home-grid {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto minmax(0, 1fr);
        gap: clamp(0.875rem, 2vh, 1.5rem);
      }

      .hero-pane {
        padding: clamp(0.25rem, 1vh, 0.75rem) 0 0;
      }

      .hero-title {
        font-size: clamp(1.75rem, 4.8vw, 2.5rem);
        max-width: 22ch;
      }

      .hero-lead {
        margin: 0.5rem 0 0.875rem;
        max-width: 56ch;
      }

      .hero-search {
        height: 48px;
        margin-bottom: 0.875rem;
      }

      .hero-note {
        display: none;
      }
    }

    /* Compact mobile (< 600px): Edge-to-edge M3 Expressive Bottom Sheet + top-bar search */
    @media (max-width: 599.98px) {
      .home-shell {
        padding: env(safe-area-inset-top, 0px) 0 0;
      }

      .home-header {
        height: 54px;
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
      .hero-search,
      .hero-note,
      .catalog-subtitle {
        display: none;
      }

      .home-main {
        padding-top: 0.125rem;
      }

      .home-grid {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: clamp(0.625rem, 1.8vh, 1rem);
      }

      .hero-pane {
        flex: 1 0 auto;
        justify-content: center;
        padding: 0 1rem;
      }

      .hero-title {
        font-size: clamp(1.5625rem, 6.8vw, 1.9375rem);
        line-height: 1.08;
        max-width: 18ch;
      }

      .hero-lead {
        margin: 0.375rem 0 0.75rem;
        font-size: 0.84375rem;
        line-height: 1.42;
      }

      .hero-actions {
        width: 100%;
        flex-wrap: nowrap;
        gap: 0.5rem;
      }

      .hero-cta-primary,
      .hero-cta-secondary {
        --mat-button-filled-container-height: 40px;
        --mat-button-tonal-container-height: 40px;
        --mat-button-filled-horizontal-padding: 14px;
        --mat-button-tonal-horizontal-padding: 14px;
        font-size: 0.84375rem;
      }

      .hero-cta-primary {
        flex: 0 1 auto;
        min-width: 0;
      }

      .hero-cta-secondary {
        flex: 0 0 auto;
      }

      .cta-label-extended,
      .cta-progress {
        display: none;
      }

      .express-card {
        max-width: none;
        margin-top: 0.75rem;
        padding: 0.625rem 0.75rem 0.5625rem;
        border-radius: 18px;
        gap: 0.3125rem;
      }

      .express-question {
        font-size: 0.8125rem;
        line-height: 1.3;
      }

      .express-answer {
        font-size: 0.75rem;
        line-height: 1.34;
        -webkit-line-clamp: 2;
      }

      .hero-progress {
        margin-top: 0.5rem;
        font-size: 0.75rem;
      }

      /* Edge-to-edge M3 Expressive Bottom Sheet anchored to bottom of screen */
      .catalog-surface {
        flex: 0 1 auto;
        border-radius: var(--mat-sys-corner-extra-large) var(--mat-sys-corner-extra-large) 0 0;
        padding: 0.5rem 0 max(0.625rem, env(safe-area-inset-bottom, 0px));
        box-shadow: 0 -2px 14px color-mix(in srgb, var(--mat-sys-scrim) 5%, transparent);
      }

      .sheet-handle {
        display: block;
        width: 32px;
        height: 4px;
        margin: 0 auto 0.5rem;
        border-radius: var(--mat-sys-corner-full);
        background: var(--mat-sys-outline-variant);
        opacity: 0.8;
      }

      .catalog-header {
        padding: 0 0.875rem 0.5rem 1rem;
      }

      .catalog-title {
        font-size: 0.9375rem;
      }

      .mobile-page-toggle {
        display: inline-flex;
        flex-shrink: 0;
        --mat-button-toggle-height: 30px;
        --mat-button-toggle-label-text-size: 0.75rem;
      }

      /* Horizontal M3 Carousel (4 compact domains per step, 2x2) with edge peek */
      .topic-grid {
        flex: 0 1 auto;
        display: grid;
        grid-template-columns: none;
        grid-auto-flow: column;
        grid-template-rows: repeat(2, clamp(106px, 14.2vh, 122px));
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
        padding: 0.6875rem 0.75rem;
        border-radius: 18px;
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
        width: 32px;
        height: 32px;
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
        font-size: 0.84375rem;
        line-height: 1.2;
        white-space: normal;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .topic-desc {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        font: var(--mat-sys-body-small);
        font-size: 0.71875rem;
        line-height: 1.32;
        color: var(--mat-sys-on-surface-variant);
      }

      .topic-chevron,
      .topic-meta-line--desktop {
        display: none;
      }

      /* M3 Expressive morphing pill page indicators */
      .carousel-indicators {
        flex-shrink: 0;
        padding-top: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.25rem;
      }

      .indicator-btn {
        height: 24px;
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

    /* Desktop hides mobile top-row count (count lives neatly under title on desktop) */
    .topic-meta-line--mobile {
      display: none;
    }

    @media (max-width: 599.98px) {
      .topic-meta-line--mobile {
        display: inline-flex;
      }
    }

    /* Compact-height portrait phones (e.g. 360x740 & 375x667 iPhone SE): keep zero scroll */
    @media (max-width: 599.98px) and (max-height: 759.98px) {
      .home-header {
        height: 48px;
      }

      .hero-title {
        font-size: clamp(1.4375rem, 6.2vw, 1.75rem);
      }

      .hero-lead {
        margin: 0.3125rem 0 0.625rem;
        font-size: 0.8125rem;
        line-height: 1.38;
      }

      .hero-cta-primary,
      .hero-cta-secondary {
        --mat-button-filled-container-height: 36px;
        --mat-button-tonal-container-height: 36px;
        font-size: 0.8125rem;
      }

      .express-card {
        display: none;
      }

      .catalog-surface {
        padding: 0.4375rem 0 max(0.4375rem, env(safe-area-inset-bottom, 0px));
      }

      .catalog-header {
        padding: 0 0.75rem 0.4375rem 0.875rem;
      }

      .topic-icon-badge {
        width: 30px;
        height: 30px;
      }

      .topic-title {
        font-size: 0.8125rem;
      }

      .topic-desc {
        -webkit-line-clamp: 1;
        font-size: 0.71875rem;
      }

      .carousel-indicators {
        padding-top: 0.3125rem;
      }
    }

    /* Unlock natural scroll only on very short landscape viewports */
    @media (max-height: 619.98px) {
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

      .topic-grid {
        grid-template-rows: auto;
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
              placeholder="Rechercher Java, SQL, Angular…"
              aria-label="Rechercher une question ou un thème"
            />
            @if (searchText().trim()) {
              <button matIconButton type="submit" aria-label="Lancer la recherche">
                <mat-icon>arrow_forward</mat-icon>
              </button>
            }
            <button
              matIconButton
              type="button"
              (click)="closeMobileSearch($event)"
              aria-label="Fermer la recherche"
            >
              <mat-icon>close</mat-icon>
            </button>
          </form>
        } @else {
          <a routerLink="/" class="brand-link" aria-label="Prism — Accueil" (click)="onTouchTap($event)">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" class="brand-mark" aria-hidden="true">
              <polygon points="16,2 30,28 16,22 2,28" fill="var(--mat-sys-primary)" />
              <polygon points="16,2 22,14 16,11 10,14" fill="var(--mat-sys-on-primary)" opacity="0.9" />
              <polygon points="16,22 22,14 16,17 10,14" fill="var(--mat-sys-on-primary)" opacity="0.5" />
            </svg>
            <span class="brand-wordmark">Prism</span>
          </a>

          <nav class="home-nav" aria-label="Navigation principale">
            <button
              matIconButton
              type="button"
              class="nav-mobile-only"
              (click)="openMobileSearch($event)"
              aria-label="Rechercher une question"
            >
              <mat-icon>search</mat-icon>
            </button>

            <button
              matButton="text"
              type="button"
              class="nav-desktop-only"
              (click)="openGuidedPractice($event)"
            >
              Parcours
            </button>

            <button
              matIconButton
              type="button"
              (click)="toggleTheme($event)"
              [matTooltip]="isDark() ? 'Passer en mode clair' : 'Passer en mode sombre'"
              aria-label="Basculer le thème"
            >
              <mat-icon>{{ isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
            </button>

            @if (auth.user(); as user) {
              <button
                matIconButton
                type="button"
                [matMenuTriggerFor]="userMenu"
                (click)="onTouchTap($event)"
                aria-label="Menu du compte"
              >
                <span class="user-initial" aria-hidden="true">{{ user.email?.[0]?.toUpperCase() ?? '?' }}</span>
              </button>
            } @else {
              <button matButton="tonal" type="button" (click)="openAuthModal($event)">
                Connexion
              </button>
            }
          </nav>
        }
      </header>

      <main id="main-content" class="home-main">
        <section class="home-grid" aria-labelledby="home-title">
          <div class="hero-pane">
            <h1 id="home-title" class="hero-title">
              Préparez vos <em class="hero-accent">entretiens</em> techniques
            </h1>

            <p class="hero-lead">
              @if (svc.loaded() && svc.totalQuestions() > 0) {
                {{ svc.totalQuestions() }} questions corrigées sur {{ svc.categoryCount() }} domaines, avec exemples de code, fiches Deep Dive et révision espacée.
              } @else {
                Questions corrigées avec exemples de code, fiches Deep Dive et révision espacée, accessibles sans inscription.
              }
            </p>

            <form class="hero-search" role="search" (submit)="submitSearch($event)">
              <mat-icon class="hero-search-icon" aria-hidden="true">search</mat-icon>
              <input
                type="search"
                class="hero-search-input"
                [value]="searchText()"
                (input)="onSearchInput($event)"
                placeholder="Rechercher Java, Signals, SQL, OAuth…"
                aria-label="Rechercher une question ou un thème"
              />
              @if (searchText().trim()) {
                <button matIconButton type="submit" aria-label="Lancer la recherche">
                  <mat-icon>arrow_forward</mat-icon>
                </button>
              }
            </form>

            <div class="hero-actions">
              @if (resumeCategory(); as resume) {
                <a
                  matButton="filled"
                  class="hero-cta-primary prism-cta-btn"
                  [routerLink]="['/', resume.id]"
                  (click)="onPrimaryCtaClick($event)"
                >
                  <mat-icon aria-hidden="true">play_arrow</mat-icon>
                  <span class="cta-label">
                    Reprendre · {{ resume.title }}
                    @if (resume.viewed > 0) {
                      <span class="cta-progress">({{ resume.viewed }}/{{ resume.total }})</span>
                    }
                  </span>
                </a>
              } @else {
                <a
                  matButton="filled"
                  class="hero-cta-primary prism-cta-btn"
                  [routerLink]="['/', firstCategoryId()]"
                  (click)="onPrimaryCtaClick($event)"
                >
                  <mat-icon aria-hidden="true">menu_book</mat-icon>
                  <span class="cta-label">Commencer<span class="cta-label-extended"> à étudier</span></span>
                </a>
              }

              <button
                matButton="tonal"
                type="button"
                class="hero-cta-secondary prism-cta-btn"
                (click)="openGuidedPractice($event)"
              >
                <mat-icon aria-hidden="true">school</mat-icon>
                <span class="cta-label">Parcours guidé</span>
              </button>
            </div>

            @if (activeExpressCard(); as card) {
              @let cardTone = categoryTone(card.categoryId);
              <article class="express-card" aria-label="Question express">
                <div class="express-head">
                  <div class="express-head-left">
                    <span
                      class="express-domain-pill"
                      [style.--cat-bg]="cardTone.container"
                      [style.--cat-fg]="cardTone.onContainer"
                    >
                      <mat-icon class="express-domain-icon" aria-hidden="true">{{ categoryIcon(card.categoryId) }}</mat-icon>
                      <span class="express-domain-label">{{ card.categoryTitle }}</span>
                    </span>
                    <span class="express-kicker">Question express</span>
                  </div>

                  @if (expressDeck().length > 1) {
                    <button
                      type="button"
                      class="express-shuffle-btn"
                      (click)="nextExpressCard($event)"
                      aria-label="Autre question express"
                      matTooltip="Autre question"
                    >
                      <mat-icon class="express-shuffle-icon" aria-hidden="true">shuffle</mat-icon>
                    </button>
                  }
                </div>

                <button
                  type="button"
                  matRipple
                  class="express-trigger"
                  [attr.aria-expanded]="expressRevealed()"
                  (click)="toggleExpressAnswer($event)"
                >
                  @if (expressRevealed()) {
                    <p class="express-answer">{{ card.answerSummary }}</p>
                  } @else {
                    <p class="express-question">{{ card.question }}</p>
                  }
                </button>

                <div class="express-foot">
                  <button
                    type="button"
                    class="express-toggle-btn"
                    (click)="toggleExpressAnswer($event)"
                  >
                    <mat-icon class="express-foot-icon" aria-hidden="true">{{ expressRevealed() ? 'visibility_off' : 'visibility' }}</mat-icon>
                    <span>{{ expressRevealed() ? 'Voir la question' : 'Voir la réponse' }}</span>
                  </button>

                  <a
                    class="express-open-link"
                    [routerLink]="['/', card.categoryId]"
                    (click)="onTopicClick($event)"
                  >
                    <span>Ouvrir</span>
                    <mat-icon class="express-foot-icon" aria-hidden="true">arrow_forward</mat-icon>
                  </a>
                </div>
              </article>
            }

            @if (!isPrerender() && totalViewed() > 0 && svc.totalQuestions() > 0) {
              <div class="hero-progress" aria-label="Progression globale">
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
                  vues ({{ overallProgressPercent() }}%)
                </span>
              </div>
            } @else {
              <p class="hero-note">
                Accès libre sans compte · Flashcards actives et raccourcis clavier
              </p>
            }
          </div>

          <section class="catalog-surface" aria-labelledby="catalog-heading">
            <div class="sheet-handle" aria-hidden="true"></div>
            <div class="catalog-header">
              <div class="catalog-heading-group">
                <h2 id="catalog-heading" class="catalog-title">Domaines</h2>
                <p class="catalog-subtitle" aria-live="polite">
                  @if (activePreview(); as preview) {
                    <span class="catalog-subtitle-strong">{{ preview.title }}</span>
                    @if (preview.description) {
                      <span> — {{ preview.description }}</span>
                    }
                  } @else if (svc.loaded() && svc.categoryCount() > 0) {
                    <span>Choisissez un thème pour ouvrir les questions</span>
                  } @else {
                    <span>Chargement du catalogue…</span>
                  }
                </p>
              </div>

              @if (svc.loaded() && mobilePageCount() > 1) {
                <mat-button-toggle-group
                  class="mobile-page-toggle"
                  [value]="activeMobilePage()"
                  (change)="goToMobilePage($event.value)"
                  hideSingleSelectionIndicator
                  aria-label="Afficher une page de domaines"
                >
                  @for (page of mobilePageIndices(); track page) {
                    <mat-button-toggle [value]="page">{{ formatShortRange(page) }}</mat-button-toggle>
                  }
                </mat-button-toggle-group>
              }
            </div>

            @if (svc.questions.error(); as error) {
              <div class="panel-error" role="alert">
                <p>{{ error }}</p>
                <button matButton="filled" type="button" (click)="retryLoad($event)">
                  Réessayer
                </button>
              </div>
            } @else if (!svc.loaded()) {
              <div class="skeleton-grid" role="status" aria-label="Chargement des domaines">
                @for (item of skeletonSlots; track item) {
                  <div class="skeleton-tile" aria-hidden="true"></div>
                }
              </div>
            } @else {
              <ul
                #topicDeck
                class="topic-grid"
                (pointerdown)="onDeckPointerDown($event)"
                (scroll)="onDeckScroll()"
              >
                @for (cat of categories(); track cat.id) {
                  @let stat = stats()[cat.id];
                  @let tone = categoryTone(cat.id);
                  <li class="topic-item">
                    <a
                      [routerLink]="['/', cat.id]"
                      matRipple
                      class="topic-link"
                      (click)="onTopicClick($event)"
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
                          <span class="topic-meta-line topic-meta-line--mobile topic-meta-line--done" aria-label="Catégorie terminée">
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
                            <span>Terminé</span>
                          </span>
                        } @else if (!isPrerender() && (stat?.viewed ?? 0) > 0) {
                          <span class="topic-meta-line topic-meta-line--desktop topic-meta-line--started">
                            {{ stat?.viewed }}/{{ stat?.total }} vues
                          </span>
                        } @else {
                          <span class="topic-meta-line topic-meta-line--desktop">
                            {{ stat?.total ?? 0 }} questions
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
                <div class="carousel-indicators" role="group" aria-label="Pages de domaines">
                  @for (page of mobilePageIndices(); track page) {
                    <button
                      type="button"
                      class="indicator-btn"
                      [attr.aria-label]="mobilePageAriaLabel(page)"
                      [attr.aria-current]="activeMobilePage() === page ? 'page' : null"
                      (click)="goToMobilePage(page, $event)"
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
        </section>
      </main>
    </div>

    <mat-menu #userMenu="matMenu" xPosition="before">
      <button mat-menu-item type="button" (click)="openPreferences()">
        <mat-icon>settings</mat-icon>
        <span>Préférences</span>
      </button>
      @if (auth.isAdmin()) {
        <a mat-menu-item routerLink="/admin">
          <mat-icon>admin_panel_settings</mat-icon>
          <span>Admin</span>
        </a>
      }
      <mat-divider />
      <button mat-menu-item type="button" class="danger-item" (click)="signOut()">
        <mat-icon>logout</mat-icon>
        <span>Déconnexion</span>
      </button>
    </mat-menu>
  `,
})
export class HomePage {
  readonly svc = inject(Interview);
  readonly auth = inject(AuthService);
  private readonly themeService = inject(ThemeService);
  private readonly haptics = inject(Haptics);
  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);
  private readonly dialog = inject(LazyDialog);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly hydrating = inject(PRERENDER_HYDRATION);

  private readonly topicDeck = viewChild<ElementRef<HTMLUListElement>>('topicDeck');
  private readonly mobileSearchInput = viewChild<ElementRef<HTMLInputElement>>('mobileSearchInput');
  private deckSwipeFromTouch = false;
  private deckProgrammaticScrollUntil = 0;

  /** Preserves legacy /?q= search links by forwarding them into the study workspace. */
  readonly q = input('', { transform: (value: string | undefined) => value ?? '' });

  protected readonly categoryIcon = categoryIcon;
  protected readonly categoryTone = categoryTone;
  protected readonly progressRingCircumference = PROGRESS_RING_CIRCUMFERENCE;
  protected readonly skeletonSlots = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  readonly isDark = this.themeService.isDark;
  readonly isPrerender = computed(() => !this.browser || this.hydrating());
  readonly categories = computed(() => this.svc.activeCategories());
  readonly stats = computed(() => this.svc.categoryStats());
  readonly firstCategoryId = computed(() => this.categories()[0]?.id ?? 'java');

  readonly searchText = signal('');
  readonly mobileSearchOpen = signal(false);
  private readonly previewCategoryId = signal<string | null>(null);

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

  /** Contextual scope line shown in the desktop Domains header on hover or focus. */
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
      const query = this.q().trim();
      if (!query || !this.browser) return;
      const target = untracked(this.firstCategoryId);
      void this.router.navigate(['/', target], { queryParams: { q: query }, replaceUrl: true });
    });

    effect(() => {
      const loaded = this.svc.loaded();
      const total = this.svc.totalQuestions();
      const cats = this.svc.categoryTree();
      const baseUrl = 'https://prismprep.dev/';

      this.seo.updatePage({
        title: '',
        description: loaded && total > 0
          ? `Préparez vos entretiens techniques avec ${total} questions corrigées sur ${cats.length} domaines : Java, Spring Boot, Angular, SQL, Git et System Design. Exemples, Deep Dives et parcours guidés.`
          : 'Préparez vos entretiens techniques en Java, Spring Boot, Angular, SQL, Git et System Design avec réponses, exemples et parcours guidés.',
        route: '',
        noindex: Boolean(this.q().trim()),
        structuredData: loaded && cats.length > 0 ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              name: 'Prism',
              url: baseUrl,
              inLanguage: 'fr',
            },
            {
              '@type': 'ItemList',
              name: 'Domaines de préparation aux entretiens techniques',
              itemListElement: cats.map((cat, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: cat.title,
                url: baseUrl + encodeURIComponent(cat.id),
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
    void this.router.navigate(['/', target], { queryParams: { q: query } });
  }

  formatShortRange(page: number): string {
    const total = this.categories().length;
    if (total === 0) return '1–4';
    const start = page * MOBILE_PAGE_SIZE + 1;
    const end = Math.min((page + 1) * MOBILE_PAGE_SIZE, total);
    return `${start}–${end}`;
  }

  mobilePageAriaLabel(page: number): string {
    const total = this.categories().length;
    const start = page * MOBILE_PAGE_SIZE + 1;
    const end = Math.min((page + 1) * MOBILE_PAGE_SIZE, total);
    return `Afficher les domaines ${start} à ${end}`;
  }

  onDeckPointerDown(event: PointerEvent): void {
    this.deckSwipeFromTouch = isTouchPointerType(event.pointerType);
    if (this.deckSwipeFromTouch) {
      this.deckProgrammaticScrollUntil = 0;
    }
  }

  onDeckScroll(): void {
    const el = this.topicDeck()?.nativeElement;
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
    const el = this.topicDeck()?.nativeElement;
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

  setPreview(categoryId: string): void {
    this.previewCategoryId.set(categoryId);
  }

  clearPreview(categoryId: string): void {
    if (this.previewCategoryId() === categoryId) {
      this.previewCategoryId.set(null);
    }
  }

  openGuidedPractice(event?: Event): void {
    this.haptics.pulseOnTouch('action', event);
    const target = this.resumeCategory()?.id ?? this.firstCategoryId();
    this.svc.setShowGuidedStudy(true);
    void this.router.navigate(['/', target]);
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
