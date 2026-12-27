import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-flashcard-reveal',
  imports: [MatButtonModule, LucideDynamicIcon],
  template: `
    @if (isRevealed()) {
      <ng-content />
    } @else {
      <div class="flashcard-action">
        <button [matButton]="emphasis() ? 'filled' : 'tonal'" type="button" (click)="revealed.emit()">
          <svg matButtonIcon lucideIcon="eye" class="h-5 w-5" aria-hidden="true" />
          Révéler la réponse
        </button>
      </div>
    }
  `,
  styles: `
    .flashcard-action {
      display: flex; align-items: center; justify-content: center; padding: 20px 8px;
      background: var(--mat-sys-secondary-container); border-radius: var(--mat-sys-corner-large);
    }
  `,
})
export class FlashcardRevealComponent {
  readonly isRevealed = input(false);
  readonly emphasis = input(true);
  readonly revealed = output<void>();
}
