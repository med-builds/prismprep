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
    <div style="border-bottom: 1px solid var(--color-border); background: var(--color-bg)">
      <div class="max-w-3xl mx-auto px-4 sm:px-6">
        <div class="flex items-center min-h-12 overflow-x-auto py-1">
          <div ngToolbar class="flex items-center gap-1 sm:gap-0.5 shrink-0">
            <div ngToolbarWidgetGroup role="group" aria-label="Modes">
              <button ngToolbarWidget [matButton]="flashcardMode() ? 'tonal' : 'text'"
                      id="flashcard" aria-label="Flashcard"
                      [attr.aria-pressed]="flashcardMode()"
                      (click)="flashcardModeChange.emit(!flashcardMode())"
                      class="toolbar-btn"
                      [class.toolbar-btn-active]="flashcardMode()"
                      [class.toolbar-btn-inactive]="!flashcardMode()">
                <svg matButtonIcon [lucideIcon]="flashcardMode() ? 'eye-off' : 'eye'" class="h-4 w-4"></svg>
                <span class="hidden sm:inline">Flashcard</span>
              </button>

              <button ngToolbarWidget [matButton]="showBookmarksOnly() ? 'tonal' : 'text'"
                      id="bookmarks" aria-label="Favoris"
                      [attr.aria-pressed]="showBookmarksOnly()"
                      (click)="bookmarksOnlyChange.emit(!showBookmarksOnly())"
                      class="toolbar-btn"
                      [class.toolbar-btn-active]="showBookmarksOnly()"
                      [class.toolbar-btn-inactive]="!showBookmarksOnly()">
                <svg matButtonIcon lucideIcon="bookmark" class="h-4 w-4"></svg>
                <span class="hidden sm:inline">Favoris</span>
                @if (bookmarkCount() > 0) {
                  <span class="bookmark-count">{{ bookmarkCount() }}</span>
                }
              </button>

              <button matButton="text" ngToolbarWidget
                      id="shuffle" aria-label="Mélanger"
                      (click)="shuffleChange.emit()"
                      class="toolbar-btn toolbar-btn-inactive">
                <svg matButtonIcon lucideIcon="shuffle" class="h-4 w-4"></svg>
                <span class="hidden sm:inline">Mélanger</span>
              </button>
            </div>

            <div class="toolbar-divider shrink-0 mx-1 sm:mx-0.5"></div>

            <div ngToolbarWidgetGroup role="group" aria-label="Défis">
              <button ngToolbarWidget [matButton]="showDailyChallenge() ? 'tonal' : 'text'"
                      id="daily" aria-label="Défi du jour"
                      [attr.aria-pressed]="showDailyChallenge()"
                      (click)="dailyChallengeChange.emit()"
                      class="toolbar-btn toolbar-btn-challenge"
                      [class.toolbar-btn-active]="showDailyChallenge()"
                      [class.toolbar-btn-ghost]="!showDailyChallenge()">
                <svg matButtonIcon lucideIcon="calendar" class="h-4 w-4"></svg>
                <span class="hidden sm:inline">Défi du jour</span>
              </button>

              <button ngToolbarWidget [matButton]="showMockInterview() ? 'tonal' : 'text'"
                      id="mock" aria-label="Simulation"
                      [attr.aria-pressed]="showMockInterview()"
                      (click)="mockInterviewChange.emit()"
                      class="toolbar-btn toolbar-btn-challenge"
                      [class.toolbar-btn-active]="showMockInterview()"
                      [class.toolbar-btn-ghost]="!showMockInterview()">
                <svg matButtonIcon lucideIcon="clock" class="h-4 w-4"></svg>
                <span class="hidden sm:inline">Simulation</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: sticky;
      top: 56px;
      z-index: 40;
    }
    @media (min-width: 640px) {
      :host { top: 64px; }
    }
    .toolbar-btn { white-space: nowrap; }
    @media (max-width: 639px) { .toolbar-btn [matButtonIcon] { margin-inline: 0; } }
    .toolbar-divider {
      width: 1px;
      height: 22px;
      background: var(--color-border);
      flex-shrink: 0;
    }
    .bookmark-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 18px;
      padding: 0 5px;
      border-radius: var(--radius-full);
      font-size: 0.6875rem;
      font-weight: 600;
      background: var(--color-accent);
      color: var(--color-accent-text);
    }
    .toolbar-btn-inactive .bookmark-count {
      background: var(--color-text-muted);
      color: var(--color-surface);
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
