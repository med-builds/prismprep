import { ChangeDetectionStrategy, Component, inject, input, output, computed, linkedSignal, effect, viewChild, ElementRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { type InterviewQuestion } from '@core/models/interview.models';
import { LocaleService } from '@core/services/locale.service';
import { CodeBlockComponent } from '@shared/components/code-block/code-block.component';
import { InlineTextPipe } from '@shared/pipes/inline-text.pipe';
import { AnswerParagraphsComponent } from '@shared/components/answer-paragraphs/answer-paragraphs.component';
import { ExampleBlockComponent } from '@shared/components/example-block/example-block.component';
import { questionPathSegments } from '@shared/utils/slug';
import { NoteEditorComponent } from '../note-editor/note-editor.component';
import { FlashcardRevealComponent } from '../flashcard-reveal/flashcard-reveal.component';

@Component({
  selector: 'app-question-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    NgTemplateOutlet,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTooltipModule,
    CodeBlockComponent,
    InlineTextPipe,
    AnswerParagraphsComponent,
    ExampleBlockComponent,
    NoteEditorComponent,
    FlashcardRevealComponent,
  ],
  styles: `
    :host {
      display: block;
    }

    .q-card {
      overflow: hidden;
      transition:
        border-color 220ms var(--prism-motion-standard),
        box-shadow 220ms var(--prism-motion-standard);
    }

    .q-card:hover {
      border-color: var(--mat-sys-outline);
      box-shadow: var(--mat-sys-level1);
    }

    .q-header {
      padding: 1.375rem 1.375rem 0.5rem;
    }

    @media (min-width: 640px) {
      .q-header {
        padding: 1.625rem 1.875rem 0.625rem;
      }
    }

    .q-header-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .q-title-wrap {
      flex: 1;
      min-width: 0;
    }

    .q-meta-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem;
      min-height: 24px;
      margin-bottom: 0.5rem;
    }

    .question-index {
      font: var(--mat-sys-label-medium);
      color: var(--mat-sys-on-surface-variant);
      letter-spacing: 0.02em;
    }

    .category-tag {
      display: inline-flex;
      align-items: center;
      height: 24px;
      padding: 0 0.625rem;
      border-radius: var(--mat-sys-corner-full);
      font: var(--mat-sys-label-small);
      font-weight: 600;
      background: var(--mat-sys-secondary-container);
      color: var(--mat-sys-on-secondary-container);
    }

    .viewed-tag {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      height: 22px;
      padding: 0 0.5rem 0 0.375rem;
      border-radius: var(--mat-sys-corner-full);
      background: var(--prism-success-container);
      color: var(--prism-on-success-container);
      font: var(--mat-sys-label-small);
      font-weight: 600;
    }

    .viewed-tag mat-icon {
      font-size: 0.875rem;
      width: 0.875rem;
      height: 0.875rem;
    }

    .q-heading {
      margin: 0;
      font-family: var(--prism-font-display);
      font-variation-settings: 'SOFT' 40, 'opsz' 24;
      font-size: 1.125rem;
      font-weight: 600;
      line-height: 1.4;
      letter-spacing: -0.01em;
      color: var(--mat-sys-on-surface);
    }

    @media (min-width: 640px) {
      .q-heading {
        font-size: 1.25rem;
      }
    }

    .q-heading-link {
      color: inherit;
      text-decoration: none;
      border-radius: 4px;
      transition: color 150ms var(--prism-motion-standard);
    }

    .q-heading-link:hover {
      color: var(--mat-sys-primary);
      text-decoration: underline;
      text-underline-offset: 3px;
    }

    .q-heading-link:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 2px;
    }

    .bookmark-btn {
      flex-shrink: 0;
      margin-top: -0.375rem;
      margin-right: -0.375rem;
      color: var(--mat-sys-on-surface-variant);
    }

    .bookmark-btn--active {
      color: var(--mat-sys-tertiary) !important;
    }

    .q-body {
      padding: 0.5rem 1.375rem 1.375rem;
    }

    @media (min-width: 640px) {
      .q-body {
        padding: 0.625rem 1.875rem 1.625rem;
      }
    }

    .note-wrap {
      margin-top: 1.125rem;
    }

    .note-placeholder {
      height: 112px;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-low);
    }

    .q-actions {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.375rem;
      padding: 0.625rem 0.875rem;
      background: var(--mat-sys-surface-container-low);
    }

    .q-actions-right {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      gap: 0.375rem;
      margin-left: auto;
      min-width: 0;
    }

    .q-action-btn {
      flex-shrink: 0;
      min-width: 0;
      white-space: nowrap;
      --mat-button-text-container-height: 36px;
      --mat-button-filled-container-height: 36px;
      --mat-button-tonal-container-height: 36px;
      --mat-button-text-horizontal-padding: 8px;
      --mat-button-filled-horizontal-padding: 12px;
      --mat-button-tonal-horizontal-padding: 12px;
      font-size: 0.8125rem;
    }

    @media (min-width: 640px) {
      .q-actions {
        gap: 0.5rem;
        padding: 0.75rem 1.875rem;
      }

      .q-actions-right {
        gap: 0.5rem;
      }

      .q-action-btn {
        --mat-button-text-container-height: 40px;
        --mat-button-filled-container-height: 40px;
        --mat-button-tonal-container-height: 40px;
        --mat-button-text-horizontal-padding: 12px;
        --mat-button-filled-horizontal-padding: 20px;
        --mat-button-tonal-horizontal-padding: 20px;
        font-size: 0.875rem;
      }
    }

    .note-check {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
      margin-left: 0.25rem;
      color: var(--prism-success);
    }

    .lang-fallback-note {
      margin: 0 0 0.75rem;
      font: var(--mat-sys-label-small);
      color: var(--mat-sys-on-surface-variant);
      font-style: italic;
    }
  `,
  template: `
    <mat-card appearance="outlined" class="q-card">
      <div class="q-header">
        <div class="q-header-row">
          <div class="q-title-wrap">
            @if ((indexInCategory() > 0 && totalInCategory() > 0) || (showCategoryBadge() && categoryName()) || isViewed()) {
              <div class="q-meta-row">
                @if (indexInCategory() > 0 && totalInCategory() > 0) {
                  <span class="question-index">{{ indexInCategory() }} / {{ totalInCategory() }}</span>
                }
                @if (showCategoryBadge() && categoryName()) {
                  <span class="category-tag">{{ categoryName() }}</span>
                }
                @if (isViewed()) {
                  <span class="viewed-tag">
                    <mat-icon aria-hidden="true">check_circle</mat-icon>
                    <span>{{ i18n.t('card.viewed') }}</span>
                  </span>
                }
              </div>
            }

            @if (showQuestionHeading() && headingLevel() === 2) {
              <h2 class="q-heading">
                @if (hasDeepDive()) {
                  <a
                    class="q-heading-link"
                    [routerLink]="questionLink()"
                    (click)="onDeepDiveClick($event)"
                    [innerHTML]="question().question | inlineText"
                  ></a>
                } @else {
                  <span [innerHTML]="question().question | inlineText"></span>
                }
              </h2>
            } @else if (showQuestionHeading()) {
              <h3 class="q-heading">
                @if (hasDeepDive()) {
                  <a
                    class="q-heading-link"
                    [routerLink]="questionLink()"
                    (click)="onDeepDiveClick($event)"
                    [innerHTML]="question().question | inlineText"
                  ></a>
                } @else {
                  <span [innerHTML]="question().question | inlineText"></span>
                }
              </h3>
            }
          </div>

          <button
            matIconButton
            type="button"
            class="bookmark-btn"
            [class.bookmark-btn--active]="isBookmarked()"
            [attr.aria-pressed]="isBookmarked()"
            [attr.aria-label]="isBookmarked() ? i18n.t('card.bookmarkRemove') : i18n.t('card.bookmarkAdd')"
            [matTooltip]="isBookmarked() ? i18n.t('card.bookmarkRemove') : i18n.t('card.bookmarkAdd')"
            (click)="onToggleBookmark()"
          >
            <mat-icon [class.icon-filled]="isBookmarked()">star</mat-icon>
          </button>
        </div>
      </div>

      <div class="q-body">
        @if (isHidden()) {
          <app-flashcard-reveal
            [isRevealed]="isRevealed()"
            (revealed)="onReveal()"
          >
            @if (isFrenchFallback()) {
              <p class="lang-fallback-note">{{ i18n.t('card.answerInFrench') }}</p>
            }
            <app-answer-paragraphs [answer]="question().answer" />
          </app-flashcard-reveal>
        } @else if (deferAnswer()) {
          <!-- Keep action controls and the first answer eager. Offscreen,
               read-only answers hydrate as the reader reaches them. -->
          @defer (on immediate; hydrate on viewport; hydrate on interaction) {
            <div [ngTemplateOutlet]="readOnlyAnswer"></div>
          }
        } @else {
          <ng-container [ngTemplateOutlet]="readOnlyAnswer" />
        }

        <ng-template #readOnlyAnswer>
          @if (isFrenchFallback()) {
            <p class="lang-fallback-note">{{ i18n.t('card.answerInFrench') }}</p>
          }
          <div #visibleAnswer>
            <app-answer-paragraphs [answer]="question().answer" />
          </div>
          @if (question().example) {
            <app-example-block [example]="question().example!" [label]="i18n.t('example.label')" />
          }
        </ng-template>
        @if (showAnswer() && question().code) {
          <app-code-block
            [code]="question().code!"
            [language]="question().language"
            [copyLabel]="i18n.t('code.copy')"
            [copiedLabel]="i18n.t('code.copied')"
            [copyAriaLabel]="i18n.t('code.copyAria')"
            [copiedAriaLabel]="i18n.t('code.copiedAria')"
          />
        }

        @if (openNotes() === question().id) {
          <div class="note-wrap">
            @defer (on immediate) {
              <app-note-editor
                [note]="noteText()"
                (noteChange)="onNoteChange($event)"
              />
            } @placeholder {
              <div class="note-placeholder" aria-hidden="true"></div>
            }
          </div>
        }
      </div>

      <div class="q-actions">
        <button
          [matButton]="openNotes() === question().id ? 'tonal' : 'text'"
          type="button"
          class="q-action-btn"
          [attr.aria-expanded]="openNotes() === question().id"
          (click)="toggleNotes()"
        >
          <mat-icon aria-hidden="true">sticky_note_2</mat-icon>
          <span>{{ i18n.t('card.note') }}</span>
          @if (hasNote()) {
            <mat-icon class="note-check" aria-hidden="true">check</mat-icon>
          }
        </button>

        <div class="q-actions-right">
          @if (flashcardMode() && !isRevealed()) {
            <button matButton="filled" type="button" class="q-action-btn prism-cta-btn" (click)="onReveal()">
              <mat-icon aria-hidden="true">visibility</mat-icon>
              <span>{{ i18n.t('card.reveal') }}</span>
            </button>
          }

          @if (hasDeepDive()) {
            <a
              matButton="tonal"
              class="q-action-btn prism-cta-btn"
              [routerLink]="questionLink()"
              (click)="onDeepDiveClick($event)"
            >
              <mat-icon aria-hidden="true">school</mat-icon>
              <span>{{ i18n.t('card.deepDive') }}</span>
            </a>
          }
        </div>
      </div>
    </mat-card>
  `,
})
export class QuestionCardComponent {
  protected readonly i18n = inject(LocaleService);

  readonly question = input.required<InterviewQuestion>();
  readonly deferAnswer = input(false);
  readonly categoryName = input<string>();
  readonly categoryColor = input<string>();
  readonly flashcardMode = input(false);
  readonly revealedCards = input<Set<string>>(new Set());
  readonly bookmarks = input<Set<string>>(new Set());
  readonly notes = input<Record<string, string>>({});
  readonly totalInCategory = input(0);
  readonly indexInCategory = input(0);
  readonly highlightQuery = input<string>('');
  readonly headingLevel = input<2 | 3>(3);
  readonly showCategoryBadge = input(true);
  readonly showQuestionHeading = input(true);
  readonly isViewed = input(false);

  readonly toggleBookmark = output<string>();
  readonly toggleRevealed = output<string>();
  readonly noteChange = output<{ id: string; note: string }>();
  readonly markViewed = output<string>();
  readonly openDeepDiveModal = output<string>();

  readonly openNotes = linkedSignal<string | null, string | null>({
    source: () => this.question().id,
    computation: () => null,
  });

  readonly questionLink = computed(() =>
    questionPathSegments(this.question().id, this.question().question, this.i18n.locale()),
  );
  readonly hasDeepDive = computed(() => Boolean(this.question().deepDive?.trim() || this.question().deepDiveHref));
  readonly isFrenchFallback = computed(() => this.i18n.isEn() && !this.question().i18n?.en?.answer);
  readonly isBookmarked = computed(() => this.bookmarks().has(this.question().id));
  readonly isRevealed = computed(() => this.revealedCards().has(this.question().id));
  readonly showAnswer = computed(() => !this.flashcardMode() || this.isRevealed());
  readonly isHidden = computed(() => this.flashcardMode() && !this.isRevealed());

  readonly noteText = computed(() => this.notes()[this.question().id] ?? '');
  readonly hasNote = computed(() => Boolean(this.noteText().trim()));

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

  onDeepDiveClick(event: MouseEvent): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    this.openDeepDiveModal.emit(this.question().id);
  }
}