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
        <button class="prism-expressive-action" [matButton]="emphasis() ? 'filled' : 'tonal'" type="button" (click)="revealed.emit()">
          <svg matButtonIcon lucideIcon="eye" class="h-5 w-5" aria-hidden="true" />
          Révéler la réponse
        </button>
      </div>
    }
  `,
  styles: `
    .flashcard-action {
      display: flex; align-items: center; justify-content: center; padding: 16px 0 4px;
    }
    @media (max-width: 599px) { .flashcard-action button { width: 100%; } }
  `,
})
export class FlashcardRevealComponent {
  readonly isRevealed = input(false);
  readonly emphasis = input(true);
  readonly revealed = output<void>();
}
