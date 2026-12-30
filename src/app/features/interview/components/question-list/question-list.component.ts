import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { type InterviewQuestion } from '@core/models/interview.models';
import { QuestionCardComponent } from '../question-card/question-card.component';

@Component({
  selector: 'app-question-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [QuestionCardComponent],
  styles: `
    .question-stack {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    /* Preserve every result and its keyboard/Find-in-page access, while the browser
       skips layout and paint for far-offscreen cards in unusually large searches. */
    :host(.large-search-results) app-question-card {
      content-visibility: auto;
      contain-intrinsic-block-size: auto 560px;
    }
  `,
  template: `
    <div class="question-stack">
      @for (item of items(); track item.question.id; let i = $index) {
        <app-question-card
          [attr.data-question-id]="item.question.id"
          tabindex="-1"
          [question]="item.question"
          [categoryName]="item.category.title"
          [categoryColor]="item.category.color"
          [flashcardMode]="flashcardMode()"
          [revealedCards]="revealedCards()"
          [bookmarks]="bookmarks()"
          [notes]="notes()"
          [highlightQuery]="highlightQuery()"
          [totalInCategory]="totalInCategory()"
          [indexInCategory]="indexInCategory() ? i + 1 : 0"
          [headingLevel]="headingLevel()"
          [showCategoryBadge]="showCategoryBadge()"
          [isViewed]="viewedIds().has(item.question.id)"
          (toggleBookmark)="toggleBookmark.emit($event)"
          (toggleRevealed)="toggleRevealed.emit($event)"
          (noteChange)="noteChange.emit($event)"
          (markViewed)="markViewed.emit($event)"
          (openDeepDiveModal)="openDeepDiveModal.emit($event)"
        />
      }
    </div>
  `,
})
export class QuestionListComponent {
  readonly items = input.required<{ category: { title: string; color: string }; question: InterviewQuestion }[]>();
  readonly flashcardMode = input(false);
  readonly revealedCards = input<Set<string>>(new Set());
  readonly bookmarks = input<Set<string>>(new Set());
  readonly notes = input<Record<string, string>>({});
  readonly highlightQuery = input<string>('');
  readonly totalInCategory = input(0);
  readonly indexInCategory = input<number>(0);
  readonly headingLevel = input<2 | 3>(3);
  readonly showCategoryBadge = input(true);
  readonly viewedIds = input<Set<string>>(new Set());

  readonly toggleBookmark = output<string>();
  readonly toggleRevealed = output<string>();
  readonly noteChange = output<{ id: string; note: string }>();
  readonly markViewed = output<string>();
  readonly openDeepDiveModal = output<string>();
}