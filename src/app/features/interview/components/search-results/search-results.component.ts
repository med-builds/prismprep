import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import type { InterviewQuestion } from '@core/models/interview.models';
import { LocaleService } from '@core/services/locale.service';
import { QuestionCardComponent } from '../question-card/question-card.component';

interface Result { category: { title: string; color: string }; question: InterviewQuestion }
const EXCERPT_LENGTH = 140;

function plain(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\s+/g, ' ').trim();
}

/** Show the context of an answer match rather than an unrelated opening sentence. */
export function searchExcerpt(answer: string, query: string): string {
  const text = plain(answer);
  if (text.length <= EXCERPT_LENGTH) return text;
  const match = text.toLowerCase().indexOf(query.trim().toLowerCase());
  const start = Math.min(Math.max(0, match - 36), Math.max(0, text.length - EXCERPT_LENGTH));
  const end = Math.min(text.length, start + EXCERPT_LENGTH);
  return (start === 0 ? '' : '…') + text.slice(start, end).trim() + (end === text.length ? '' : '…');
}

@Component({
  selector: 'app-search-results',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, QuestionCardComponent],
  template: `
    <ul class="results" [attr.aria-label]="i18n.t('study.searchResultsAria')">
      @for (row of rows(); track row.item.question.id) {
        @let id = row.item.question.id;
        @let expanded = expandedId() === id;
        <li class="result">
          <h2 class="result-heading">
            <button
              matButton="text"
              type="button"
              class="result-trigger"
              [attr.data-search-question-id]="id"
              [attr.aria-expanded]="expanded"
              [attr.aria-controls]="expanded ? 'search-answer-' + id : null"
              (click)="toggle(id)"
            >
              <span class="result-copy">
                <span class="result-category">{{ row.item.category.title }}</span>
                <span class="result-title">{{ row.title }}</span>
                @if (!expanded && row.excerpt) {
                  <span class="result-excerpt">{{ row.excerpt }}</span>
                }
              </span>
              <mat-icon iconPositionEnd aria-hidden="true">{{ expanded ? 'keyboard_arrow_up' : 'expand_more' }}</mat-icon>
            </button>
          </h2>
          @if (expanded) {
            <app-question-card
              [id]="'search-answer-' + id"
              [attr.data-question-id]="id"
              [question]="row.item.question"
              [categoryName]="row.item.category.title"
              [categoryColor]="row.item.category.color"
              [flashcardMode]="flashcardMode()"
              [revealedCards]="revealedCards()"
              [bookmarks]="bookmarks()"
              [notes]="notes()"
              [isViewed]="viewedIds().has(id)"
              [highlightQuery]="query()"
              [showCategoryBadge]="false"
              [showQuestionHeading]="false"
              (toggleBookmark)="toggleBookmark.emit($event)"
              (toggleRevealed)="toggleRevealed.emit($event)"
              (noteChange)="noteChange.emit($event)"
              (markViewed)="markViewed.emit($event)"
              (openDeepDiveModal)="openDeepDive.emit($event)"
            />
          }
        </li>
      }
    </ul>
  `,
  styles: `
    .results { list-style: none; margin: 0; padding: 0; }
    .result + .result { border-block-start: 1px solid var(--mat-sys-outline-variant); }
    .result-heading { margin: 0; }
    .result-trigger {
      width: 100%;
      height: auto;
      min-height: 64px;
      padding: 12px 8px;
      border-radius: var(--mat-sys-corner-medium);
      justify-content: space-between;
      text-align: start;
      white-space: normal;
    }
    .result-copy { display: flex; flex-direction: column; gap: 4px; text-align: start; min-width: 0; }
    .result-category { font: var(--mat-sys-label-medium); color: var(--mat-sys-primary); }
    .result-title { font: var(--mat-sys-title-small); color: var(--mat-sys-on-surface); overflow-wrap: anywhere; }
    .result-excerpt {
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
      overflow-wrap: anywhere;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }
    app-question-card { display: block; margin-block-end: 12px; }
  `,
})
export class SearchResultsComponent {
  protected readonly i18n = inject(LocaleService);
  readonly items = input.required<Result[]>();
  readonly query = input('');
  readonly flashcardMode = input(false);
  readonly revealedCards = input<Set<string>>(new Set());
  readonly bookmarks = input<Set<string>>(new Set());
  readonly notes = input<Record<string, string>>({});
  readonly viewedIds = input<Set<string>>(new Set());

  readonly toggleBookmark = output<string>();
  readonly toggleRevealed = output<string>();
  readonly noteChange = output<{ id: string; note: string }>();
  readonly markViewed = output<string>();
  readonly openDeepDive = output<string>();

  readonly expandedId = linkedSignal({
    source: this.items,
    computation: (items, previous): string | null =>
      items.some(item => item.question.id === previous?.value) ? previous!.value : null,
  });

  readonly rows = computed(() => this.items().map(item => ({
    item,
    title: plain(item.question.question),
    excerpt: this.flashcardMode() && !this.revealedCards().has(item.question.id)
      ? '' : searchExcerpt(item.question.answer, this.query()),
  })));

  toggle(id: string): void {
    this.expandedId.update(current => current === id ? null : id);
  }
}
