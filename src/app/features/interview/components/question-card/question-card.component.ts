import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { Component, input, output, computed, linkedSignal, effect, viewChild, ElementRef } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { type InterviewQuestion } from '@core/models/interview.models';
import { CodeBlockComponent } from '@shared/components/code-block/code-block.component';
import { InlineTextPipe } from '@shared/pipes/inline-text.pipe';
import { AnswerParagraphsComponent } from '@shared/components/answer-paragraphs/answer-paragraphs.component';
import { ExampleBlockComponent } from '@shared/components/example-block/example-block.component';
import { NoteEditorComponent } from '../note-editor/note-editor.component';
import { FlashcardRevealComponent } from '../flashcard-reveal/flashcard-reveal.component';

@Component({
  selector: 'app-question-card',
  imports: [MatCardModule, MatButtonModule, 
    LucideDynamicIcon,
    CodeBlockComponent,
    InlineTextPipe,
    AnswerParagraphsComponent,
    ExampleBlockComponent,
    NoteEditorComponent,
    FlashcardRevealComponent,
  ],
  styles: `
    :host { display: block; min-width: 0; }
    .study-question { overflow: hidden; min-width: 0; }
    .question-heading { display: flex; align-items: flex-start; gap: 8px; }
    .question-title { color: var(--mat-sys-on-surface); font: var(--mat-sys-title-medium); font-weight: 700; line-height: 1.5; margin: 0; overflow-wrap: anywhere; }
    .question-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; color: var(--mat-sys-on-surface-variant); font: var(--mat-sys-label-medium); margin-bottom: 4px; }
    .category-tag { padding: 3px 8px; background: var(--mat-sys-secondary-container); color: var(--mat-sys-on-secondary-container); border-radius: var(--mat-sys-corner-full); }
    .bookmark-btn-active { color: var(--mat-sys-tertiary); }
    .answer-body { padding-top: 12px; color: var(--mat-sys-on-surface); }
    .example-note { font: var(--mat-sys-body-medium); color: var(--mat-sys-on-surface-variant); margin: 8px 0 0; overflow-wrap: anywhere; }
    .question-actions { display: flex; justify-content: flex-start; gap: 4px; flex-wrap: wrap; padding: 4px 12px 8px; }
    .question-actions button { white-space: nowrap; }
    .note-panel { margin-top: 12px; }
    @media (min-width: 640px) { .question-title { font: var(--mat-sys-title-large); font-weight: 600; } }
  `,
  template: `
    <mat-card appearance="filled" class="study-question">
      <mat-card-content>
        <div class="question-heading">
          <div class="flex-1 min-w-0">
            @if (categoryName() || (indexInCategory() > 0 && totalInCategory() > 1)) {
              <div class="question-meta">
                @if (categoryName()) { <span class="category-tag">{{ categoryName() }}</span> }
                @if (indexInCategory() > 0 && totalInCategory() > 1) {
                  <span>{{ indexInCategory() }} / {{ totalInCategory() }}</span>
                }
              </div>
            }
            <h2 class="question-title"><span [innerHTML]="question().question | inlineText"></span></h2>
          </div>
          <button matIconButton type="button" (click)="onToggleBookmark()"
            class="bookmark-btn shrink-0" [class.bookmark-btn-active]="isBookmarked()"
            [attr.aria-pressed]="isBookmarked()"
            [attr.aria-label]="isBookmarked() ? 'Retirer des favoris' : 'Ajouter aux favoris'">
            <svg lucideIcon="star" class="h-5 w-5" [class.fill-current]="isBookmarked()" aria-hidden="true" />
          </button>
        </div>
        @if (noteFirst()) {
          <div class="note-panel">
            <app-note-editor [note]="noteText()" (noteChange)="onNoteChange($event)" />
          </div>
        }
        <div class="answer-body">
        @if (isHidden()) {
          <app-flashcard-reveal
            [isRevealed]="isRevealed()" [emphasis]="revealEmphasis()"
            (revealed)="onReveal()">
            <app-answer-paragraphs [answer]="question().answer"></app-answer-paragraphs>
          </app-flashcard-reveal>
        } @else {
          <div #visibleAnswer>
            <app-answer-paragraphs [answer]="question().answer"></app-answer-paragraphs>
          </div>
        }

        @if (showAnswer() && question().code) {
          <app-code-block [code]="question().code!" [language]="question().language"></app-code-block>
        }

        @if (showAnswer() && question().example) {
          @if (question().code) {
            <p class="example-note" [innerHTML]="question().example! | inlineText"></p>
          } @else {
            <app-example-block [example]="question().example!"></app-example-block>
          }
        }

        @if (!noteFirst() && openNotes() === question().id) {
          <div class="note-panel">
            <app-note-editor
              [note]="noteText()"
              (noteChange)="onNoteChange($event)">
            </app-note-editor>
          </div>
        }
        </div>
      </mat-card-content>
      <mat-card-actions class="question-actions">
        @if (!noteFirst()) {
        <button matButton="text" type="button" (click)="toggleNotes()" [attr.aria-expanded]="openNotes() === question().id">
          <svg matButtonIcon lucideIcon="sticky-note" class="h-3.5 w-3.5"></svg>
          Note
          @if (hasNote()) {
            <svg matButtonIcon iconPositionEnd lucideIcon="check" class="h-3 w-3" style="color: var(--color-success)"></svg>
          }
        </button>
        }

        @if (hasDeepDive()) {
          <button matButton="text" type="button" (click)="openDeepDiveModal.emit(question().id)">
            <svg matButtonIcon lucideIcon="graduation-cap" class="h-3.5 w-3.5"></svg>
            Deep Dive
          </button>
        }
      </mat-card-actions>
    </mat-card>
  `,
})
export class QuestionCardComponent {
  question = input.required<InterviewQuestion>();
  categoryName = input<string>();
  categoryColor = input<string>();
  flashcardMode = input(false);
  revealEmphasis = input(true);
  noteFirst = input(false);
  revealedCards = input<Set<string>>(new Set());
  bookmarks = input<Set<string>>(new Set());
  notes = input<Record<string, string>>({});
  totalInCategory = input(0);
  indexInCategory = input(0);
  highlightQuery = input<string>('');

  toggleBookmark = output<string>();
  toggleRevealed = output<string>();
  noteChange = output<{ id: string; note: string }>();
  markViewed = output<string>();
  openDeepDiveModal = output<string>();

  openNotes = linkedSignal<string | null, string | null>({
    source: () => this.question().id,
    computation: () => null,
  });

  readonly hasDeepDive = computed(() => Boolean(this.question().deepDive?.trim()));
  readonly isBookmarked = computed(() => this.bookmarks().has(this.question().id));
  readonly isRevealed = computed(() => this.revealedCards().has(this.question().id));
  readonly showAnswer = computed(() => !this.flashcardMode() || this.isRevealed());
  readonly isHidden = computed(() => this.flashcardMode() && !this.isRevealed());

  noteText = computed(() => this.notes()[this.question().id] ?? '');
  hasNote = computed(() => Boolean(this.noteText().trim()));

  private readonly visibleAnswer = viewChild<ElementRef<HTMLElement>>('visibleAnswer');

  constructor() {
    effect(onCleanup => {
      const id = this.question().id;
      const target = this.visibleAnswer()?.nativeElement;
      if (!target || !this.showAnswer() || typeof IntersectionObserver === 'undefined') return;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let inViewport = false;
      let reported = false;
      const clear = () => {
        if (timer !== undefined) clearTimeout(timer);
        timer = undefined;
      };
      const schedule = () => {
        clear();
        if (!reported && inViewport && !document.hidden) {
          timer = setTimeout(() => {
            if (!document.hidden && this.showAnswer() && this.question().id === id) {
              reported = true;
              this.markViewed.emit(id);
            }
          }, 750);
        }
      };
      const observer = new IntersectionObserver(entries => {
        inViewport = entries.some(entry => entry.isIntersecting);
        schedule();
      });
      observer.observe(target);
      document.addEventListener('visibilitychange', schedule);
      onCleanup(() => {
        clear();
        observer.disconnect();
        document.removeEventListener('visibilitychange', schedule);
      });
    });
  }

  onToggleBookmark(): void { this.toggleBookmark.emit(this.question().id); }
  onReveal(): void {
    if (this.isHidden()) {
      const id = this.question().id;
      this.toggleRevealed.emit(id);
      this.markViewed.emit(id);
    }
  }

  toggleNotes(): void {
    const id = this.question().id;
    this.openNotes.update(v => v === id ? null : id);
  }

  onNoteChange(note: string): void {
    this.noteChange.emit({ id: this.question().id, note });
  }
}