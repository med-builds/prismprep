import { MatButtonModule } from '@angular/material/button';
import { Component, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { Toolbar, ToolbarWidget, ToolbarWidgetGroup } from '@angular/aria/toolbar';

@Component({
  selector: 'app-toolbar',
  imports: [MatButtonModule, LucideDynamicIcon, Toolbar, ToolbarWidget, ToolbarWidgetGroup],
  host: {
    'role': 'toolbar',
    '[attr.aria-label]': '"Actions"',
  },
  template: `
    <div class="mode-bar">
      <div class="mode-shell">
        <div class="mode-scroller">
          <div ngToolbar class="mode-row">
            <div ngToolbarWidgetGroup class="mode-group" role="group" aria-label="Modes">
              <button ngToolbarWidget [matButton]="flashcardMode() ? 'tonal' : 'text'"
                      id="flashcard" aria-label="Flashcard"
                      [attr.aria-pressed]="flashcardMode()"
                      (click)="flashcardModeChange.emit(!flashcardMode())"
                      class="toolbar-btn"
                      [class.toolbar-btn-active]="flashcardMode()"
                      [class.toolbar-btn-inactive]="!flashcardMode()">
                <span class="mode-content"><svg [lucideIcon]="flashcardMode() ? 'eye-off' : 'eye'" class="h-4 w-4"></svg><span>Fiches</span></span>
              </button>

              <button ngToolbarWidget [matButton]="showBookmarksOnly() ? 'tonal' : 'text'"
                      id="bookmarks" aria-label="Favoris"
                      [attr.aria-pressed]="showBookmarksOnly()"
                      (click)="bookmarksOnlyChange.emit(!showBookmarksOnly())"
                      class="toolbar-btn"
                      [class.toolbar-btn-active]="showBookmarksOnly()"
                      [class.toolbar-btn-inactive]="!showBookmarksOnly()">
                <span class="mode-content"><svg lucideIcon="bookmark" class="h-4 w-4"></svg><span>Favoris</span></span>
                @if (bookmarkCount() > 0) {
                  <span class="bookmark-count">{{ bookmarkCount() }}</span>
                }
              </button>

              <button matButton="text" ngToolbarWidget
                      id="shuffle" aria-label="Mélanger"
                      (click)="shuffleChange.emit()"
                      class="toolbar-btn toolbar-btn-inactive">
                <span class="mode-content"><svg lucideIcon="shuffle" class="h-4 w-4"></svg><span>Mélanger</span></span>
              </button>
            </div>

            <div class="toolbar-divider shrink-0 mx-1 sm:mx-0.5"></div>

            <div ngToolbarWidgetGroup class="mode-group" role="group" aria-label="Défis">
              <button ngToolbarWidget [matButton]="showDailyChallenge() ? 'tonal' : 'text'"
                      id="daily" aria-label="Défi du jour"
                      [attr.aria-pressed]="showDailyChallenge()"
                      (click)="dailyChallengeChange.emit()"
                      class="toolbar-btn toolbar-btn-challenge"
                      [class.toolbar-btn-active]="showDailyChallenge()"
                      [class.toolbar-btn-ghost]="!showDailyChallenge()">
                <span class="mode-content"><svg lucideIcon="calendar" class="h-4 w-4"></svg><span>Défi</span></span>
              </button>

              <button ngToolbarWidget [matButton]="showMockInterview() ? 'tonal' : 'text'"
                      id="mock" aria-label="Simulation"
                      [attr.aria-pressed]="showMockInterview()"
                      (click)="mockInterviewChange.emit()"
                      class="toolbar-btn toolbar-btn-challenge"
                      [class.toolbar-btn-active]="showMockInterview()"
                      [class.toolbar-btn-ghost]="!showMockInterview()">
                <span class="mode-content"><svg lucideIcon="clock" class="h-4 w-4"></svg><span class="wide-label">Simulation</span><span class="compact-label">Simu.</span></span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .mode-bar { background: var(--mat-sys-surface); border-bottom: 1px solid var(--mat-sys-outline-variant); }
    .mode-shell { max-width: 1240px; margin: auto; padding-inline: 24px; }
    .mode-scroller { overflow-x: auto; padding-block: 4px; }
    .mode-row, .mode-group { display: flex; align-items: center; gap: 4px; min-width: max-content; }
    .mode-content { display: inline-flex; gap: 8px; align-items: center; white-space: nowrap; }
    .toolbar-divider { width: 1px; height: 24px; flex-shrink: 0; background: var(--mat-sys-outline-variant); }
    .compact-label { display: none; }
    .bookmark-count { font: var(--mat-sys-label-small); margin-inline-start: 4px; }
    @media (max-width: 639px) {
      .mode-shell { padding-inline: 4px; }
      .mode-row { display: grid; grid-template-columns: 3fr 1px 2fr; min-width: 0; gap: 0; }
      .mode-group { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); min-width: 0; gap: 0; }
      .mode-scroller { scrollbar-width: thin; }
      .mode-content { flex-direction: column; gap: 3px; font-size: 0.75rem; line-height: 1.2; }
      .toolbar-btn { padding-inline: 2px; min-width: 0; }
      .wide-label { display: none; }
      .compact-label { display: inline; }
      .toolbar-divider { margin-inline: 0; }
    }
  `,
})
export class ToolbarComponent {
  flashcardMode = input(false);
  showBookmarksOnly = input(false);
  showDailyChallenge = input(false);
  showMockInterview = input(false);
  bookmarkCount = input(0);

  flashcardModeChange = output<boolean>();
  bookmarksOnlyChange = output<boolean>();
  shuffleChange = output<void>();
  dailyChallengeChange = output<void>();
  mockInterviewChange = output<void>();
}
