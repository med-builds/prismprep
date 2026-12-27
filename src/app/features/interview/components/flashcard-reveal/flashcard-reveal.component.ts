import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-flashcard-reveal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  styles: `
    details {
      border-radius: var(--mat-sys-corner-medium);
      border: 1px dashed var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-low);
      overflow: hidden;
      transition: border-color 180ms ease, background-color 180ms ease;
    }

    details[open] {
      border-style: solid;
      border-color: var(--mat-sys-outline);
      background: var(--mat-sys-surface-container-lowest);
    }

    summary {
      padding: 1.25rem 1.5rem;
      cursor: pointer;
      list-style: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
      user-select: none;
      transition: background-color 150ms ease;
    }

    summary::-webkit-details-marker {
      display: none;
    }

    summary:hover {
      background: var(--mat-sys-surface-container);
    }

    details[open] summary {
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }

    .reveal-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font: var(--mat-sys-label-large);
      color: var(--mat-sys-on-surface-variant);
    }

    .reveal-label mat-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
    }

    .reveal-hint {
      margin: 0;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }

    .content-wrapper {
      padding: 1.25rem 1.5rem 1.5rem;
    }
  `,
  template: `
    <details [open]="isRevealed()" (toggle)="onToggle($event)">
      <summary>
        <div class="reveal-label">
          <mat-icon aria-hidden="true">{{ isRevealed() ? 'visibility' : 'visibility_off' }}</mat-icon>
          <span>{{ isRevealed() ? 'Réponse révélée' : 'Réponse masquée' }}</span>
        </div>
        <p class="reveal-hint">Cliquez pour {{ isRevealed() ? 'masquer' : 'révéler' }}</p>
      </summary>
      <div class="content-wrapper">
        <ng-content />
      </div>
    </details>
  `,
})
export class FlashcardRevealComponent {
  readonly isRevealed = input(false);
  readonly revealed = output<void>();

  onToggle(event: Event): void {
    if ((event.target as HTMLDetailsElement).open && !this.isRevealed()) this.revealed.emit();
  }
}