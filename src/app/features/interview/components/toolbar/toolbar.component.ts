import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-toolbar',
  imports: [MatButtonModule, MatMenuModule, LucideDynamicIcon],
  template: `
    <button matButton="outlined" type="button" [matMenuTriggerFor]="options" aria-label="Options d’étude">
      <svg matButtonIcon lucideIcon="settings" aria-hidden="true" /> Options
    </button>
    <mat-menu #options="matMenu">
      @if (!showMockInterview()) {
      <button mat-menu-item (click)="flashcardModeChange.emit(!flashcardMode())">
        {{ flashcardMode() ? 'Afficher les réponses' : 'Masquer les réponses' }}
      </button>
      <button mat-menu-item (click)="bookmarksOnlyChange.emit(!showBookmarksOnly())">
        {{ showBookmarksOnly() ? 'Toutes les questions' : 'Favoris uniquement' }}
      </button>
      @if (!showDailyChallenge()) {
        <button mat-menu-item (click)="shuffleChange.emit()">Mélanger les questions</button>
      }
      }
      <button mat-menu-item (click)="dailyChallengeChange.emit()">
        {{ showDailyChallenge() ? 'Quitter le défi du jour' : 'Défi du jour' }}
      </button>
      <button mat-menu-item (click)="mockInterviewChange.emit()">
        {{ showMockInterview() ? 'Quitter la simulation' : 'Simulation d’entretien' }}
      </button>
    </mat-menu>
  `,
  styles: `:host { display: block; } button { min-height: 48px; }`,
})
export class ToolbarComponent {
  readonly flashcardMode = input(false);
  readonly showBookmarksOnly = input(false);
  readonly showDailyChallenge = input(false);
  readonly showMockInterview = input(false);
  readonly flashcardModeChange = output<boolean>();
  readonly bookmarksOnlyChange = output<boolean>();
  readonly shuffleChange = output<void>();
  readonly dailyChallengeChange = output<void>();
  readonly mockInterviewChange = output<void>();
}
