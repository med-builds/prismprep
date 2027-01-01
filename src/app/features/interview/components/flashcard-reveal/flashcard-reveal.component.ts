import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { LocaleService } from '@core/services/locale.service';

@Component({
  selector: 'app-flashcard-reveal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  styles: `
    :host {
      display: block;
    }

    .reveal-surface {
      width: 100%;
      padding: 1.25rem 1.25rem;
      border-radius: var(--mat-sys-corner-medium);
      border: 1px dashed var(--mat-sys-outline);
      background: var(--mat-sys-surface-container-low);
      color: var(--mat-sys-on-surface);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.375rem;
      min-height: 88px;
      text-align: center;
      transition:
        border-color 180ms var(--prism-motion-standard),
        background-color 180ms var(--prism-motion-standard);
    }

    .reveal-surface:hover {
      border-color: var(--mat-sys-primary);
      background: var(--mat-sys-surface-container);
    }

    .reveal-surface:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 2px;
    }

    .reveal-title {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font: var(--mat-sys-title-small);
      color: var(--mat-sys-primary);
    }

    .reveal-title mat-icon {
      font-size: 1.25rem;
      width: 1.25rem;
      height: 1.25rem;
    }

    .reveal-hint {
      margin: 0;
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }

    .reveal-kbd {
      display: none;
      padding: 0.0625rem 0.375rem;
      border-radius: var(--mat-sys-corner-extra-small);
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-lowest);
      font-family: var(--prism-font-mono);
      font-size: 0.7rem;
      color: var(--mat-sys-on-surface-variant);
    }

    @media (min-width: 840px) and (hover: hover) and (pointer: fine) {
      .reveal-kbd {
        display: inline-block;
      }
    }
  `,
  template: `
    @if (!isRevealed()) {
      <button type="button" class="reveal-surface" (click)="revealed.emit()">
        <span class="reveal-title">
          <mat-icon aria-hidden="true">visibility</mat-icon>
          <span>{{ i18n.t('flashcard.showAnswer') }}</span>
        </span>
        <span class="reveal-hint">
          {{ i18n.t('flashcard.hint') }}
          <kbd class="reveal-kbd" aria-hidden="true">{{ i18n.t('flashcard.spaceKey') }}</kbd>
        </span>
      </button>
    } @else {
      <ng-content />
    }
  `,
})
export class FlashcardRevealComponent {
  protected readonly i18n = inject(LocaleService);
  readonly isRevealed = input(false);
  readonly revealed = output<void>();
}