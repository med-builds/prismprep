import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LocaleService } from '@core/services/locale.service';
import { categoryIcon } from '../../data/category-icon';
import { categoryTone, type ExpressCard } from '../../data/home-expressive';

@Component({
  selector: 'app-home-express-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule, MatRippleModule, MatTooltipModule],
  styles: `
    :host {
      display: block;
      width: 100%;
      max-width: 420px;
      margin-top: clamp(0.875rem, 2vh, 1.375rem);
    }

    .express-card {
      width: 100%;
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
      width: 36px;
      height: 36px;
      margin: -4px -4px -4px 0;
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
      font-size: 1.0625rem;
      width: 1.0625rem;
      height: 1.0625rem;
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
      line-height: 1.34;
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
      line-height: 1.42;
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
      margin: 0 -0.375rem -0.25rem;
    }

    .express-toggle-btn,
    .express-open-link {
      min-height: 36px;
      padding: 0 0.375rem;
      border-radius: var(--mat-sys-corner-small);
      display: inline-flex;
      align-items: center;
      font: var(--mat-sys-label-small);
      font-weight: 600;
      transition:
        background-color 180ms var(--prism-motion-standard),
        color 180ms var(--prism-motion-standard);
    }

    .express-toggle-btn {
      border: none;
      background: transparent;
      gap: 0.3125rem;
      color: var(--mat-sys-primary);
      cursor: pointer;
    }

    .express-toggle-btn:hover {
      background: color-mix(in srgb, var(--mat-sys-primary) 8%, transparent);
    }

    .express-toggle-btn:focus-visible,
    .express-open-link:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 1px;
    }

    .express-open-link {
      gap: 0.1875rem;
      color: var(--mat-sys-on-surface-variant);
      text-decoration: none;
    }

    .express-open-link:hover,
    .express-open-link:focus-visible {
      color: var(--mat-sys-primary);
      background: var(--mat-sys-surface-container);
    }

    .express-foot-icon {
      font-size: 0.9375rem;
      width: 0.9375rem;
      height: 0.9375rem;
    }

    @media (prefers-reduced-motion: reduce) {
      .express-shuffle-btn,
      .express-toggle-btn,
      .express-open-link {
        transition: none;
      }

      .express-shuffle-btn:active {
        transform: none;
      }
    }

    @media (max-width: 959.98px) {
      :host {
        max-width: none;
        margin-top: 0;
      }

      .express-card {
        padding: 0.875rem 1rem 0.625rem;
        border-radius: var(--mat-sys-corner-extra-large);
        gap: 0.5rem;
      }

      .express-question {
        -webkit-line-clamp: 3;
      }

      .express-answer {
        -webkit-line-clamp: 4;
      }

      .express-shuffle-btn {
        width: 40px;
        height: 40px;
        margin: -6px -6px -6px 0;
      }

      .express-toggle-btn,
      .express-open-link {
        min-height: 40px;
        padding: 0 0.5rem;
      }
    }

    @media (max-width: 599.98px) {
      .express-card {
        padding: 0.75rem 0.875rem 0.5rem;
        border-radius: 20px;
        gap: 0.375rem;
      }

      .express-question {
        font-size: 0.84375rem;
        line-height: 1.32;
        -webkit-line-clamp: 2;
      }

      .express-answer {
        font-size: 0.8125rem;
        line-height: 1.38;
        -webkit-line-clamp: 3;
      }
    }
  `,
  template: `
    @let active = card();
    @let cardTone = categoryTone(active.categoryId);
    <article class="express-card" [attr.aria-label]="i18n.t('express.label')">
      <div class="express-head">
        <div class="express-head-left">
          <span
            class="express-domain-pill"
            [style.--cat-bg]="cardTone.container"
            [style.--cat-fg]="cardTone.onContainer"
          >
            <mat-icon class="express-domain-icon" aria-hidden="true">{{ categoryIcon(active.categoryId) }}</mat-icon>
            <span class="express-domain-label">{{ active.categoryTitle }}</span>
          </span>
          <span class="express-kicker">{{ i18n.t('express.label') }}</span>
        </div>

        @if (canShuffle()) {
          <button
            type="button"
            class="express-shuffle-btn"
            (click)="shuffle.emit($event)"
            [attr.aria-label]="i18n.t('express.shuffleAria')"
            [matTooltip]="i18n.t('express.shuffleTooltip')"
          >
            <mat-icon class="express-shuffle-icon" aria-hidden="true">shuffle</mat-icon>
          </button>
        }
      </div>

      <button
        type="button"
        matRipple
        class="express-trigger"
        [attr.aria-expanded]="revealed()"
        (click)="toggleAnswer.emit($event)"
      >
        @if (revealed()) {
          <p class="express-answer">{{ active.answerSummary }}</p>
        } @else {
          <p class="express-question">{{ active.question }}</p>
        }
      </button>

      <div class="express-foot">
        <button
          type="button"
          class="express-toggle-btn"
          (click)="toggleAnswer.emit($event)"
        >
          <mat-icon class="express-foot-icon" aria-hidden="true">{{ revealed() ? 'visibility_off' : 'visibility' }}</mat-icon>
          <span>{{ revealed() ? i18n.t('express.showQuestion') : i18n.t('express.showAnswer') }}</span>
        </button>

        <a
          class="express-open-link"
          [routerLink]="i18n.categoryLink(active.categoryId)"
          (click)="openTopic.emit($event)"
        >
          <span>{{ i18n.t('express.open') }}</span>
          <mat-icon class="express-foot-icon" aria-hidden="true">arrow_forward</mat-icon>
        </a>
      </div>
    </article>
  `,
})
export class HomeExpressCardComponent {
  protected readonly i18n = inject(LocaleService);

  readonly card = input.required<ExpressCard>();
  readonly canShuffle = input(false);
  readonly revealed = input(false);

  readonly toggleAnswer = output<Event>();
  readonly shuffle = output<Event>();
  readonly openTopic = output<Event>();

  protected readonly categoryIcon = categoryIcon;
  protected readonly categoryTone = categoryTone;
}
