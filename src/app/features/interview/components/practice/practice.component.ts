import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, input, OnDestroy, output, signal, untracked, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { LucideDynamicIcon } from '@lucide/angular';
import { ProgressBarComponent } from '@shared/components/progress-bar/progress-bar.component';
import { QuestionCardComponent } from '../question-card/question-card.component';
import { Interview } from '../../state/interview';
import type { InterviewCategory, InterviewQuestion } from '@core/models/interview.models';

export type PracticeMode = 'flashcards' | 'daily' | 'simulation';
interface QuestionItem { category: InterviewCategory; question: InterviewQuestion }

@Component({
  selector: 'app-practice',
  imports: [RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule, MatListModule, LucideDynamicIcon, ProgressBarComponent, QuestionCardComponent],
  templateUrl: './practice.component.html',
  styleUrl: './practice.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeComponent implements OnDestroy {
  readonly svc = inject(Interview);
  readonly mode = input<PracticeMode | null>(null);
  readonly topic = input<string | null>(null);
  readonly details = output<string>();
  readonly deck = signal<QuestionItem[]>([]);
  readonly index = signal(0);
  readonly selectedTopic = signal('');
  readonly started = signal(false);
  readonly finished = signal<{ reviewed: number; elapsed: number } | null>(null);
  private readonly reviewed = signal(new Set<string>());
  readonly current = computed(() => this.deck()[this.index()]);
  readonly title = computed(() => this.mode() === 'daily' ? 'Défi du jour' : this.mode() === 'simulation' ? 'Simulation d’entretien' : 'Fiches');
  readonly topicId = computed(() => this.selectedTopic() || this.svc.todayRecommendation()?.category.id || this.svc.activeCategory());
  readonly topicTitle = computed(() => this.svc.categoryTree().find(category => category.id === this.topicId())?.title ?? 'Sujet');
  readonly revealed = computed(() => !!this.current() && this.svc.revealedCards().has(this.current()!.question.id));
  readonly last = computed(() => this.index() === this.deck().length - 1);
  readonly focusQuestion = viewChild<ElementRef<HTMLElement>>('questionFocus');

  constructor() {
    effect(() => {
      const mode = this.mode();
      const topic = this.topic();
      untracked(() => {
        if (this.svc.showMockInterview()) this.svc.finishMock();
        this.svc.resetRevealedCards();
        this.index.set(0);
        this.started.set(false);
        this.finished.set(null);
        this.reviewed.set(new Set());
        const category = this.svc.categoryTree().find(c => c.id === topic)
          ?? this.svc.categoryTree().find(c => c.id === this.topicId());
        if (category) {
          this.selectedTopic.set(category.id);
          this.svc.setCategory(category.id);
        }
        if (mode === 'simulation') this.svc.setShowMockInterview(true);
        this.deck.set(mode === 'daily' ? this.svc.dailyQuestions() :
          mode === 'simulation' ? this.svc.mockQuestions() :
          mode === 'flashcards' && category ? category.sections.flatMap(section =>
            this.svc.getOrderedQuestions(section).map(question => ({ category, question }))) : []);
      });
    });
    let previous: string | undefined;
    afterRenderEffect(() => {
      const id = this.current()?.question.id;
      if (previous !== undefined && id && id !== previous) this.focusQuestion()?.nativeElement.focus();
      previous = id;
    });
  }

  changeTopic(event: Event): void {
    this.selectedTopic.set((event.target as HTMLSelectElement).value);
  }
  toggleTimer(): void {
    this.started.set(true);
    this.svc.toggleTimer();
  }
  move(delta: number): void {
    this.index.update(i => Math.max(0, Math.min(i + delta, this.deck().length - 1)));
    if (this.mode() === 'simulation') this.svc.resetRevealedCards();
  }
  reveal(id: string): void {
    this.svc.toggleRevealedCard(id);
    this.reviewed.update(previous => new Set([...previous, id]));
  }
  finish(): void {
    if (this.mode() === 'simulation') this.svc.stopTimer();
    this.finished.set({ reviewed: this.reviewed().size, elapsed: this.svc.mockTimer() });
    if (this.svc.showMockInterview()) this.svc.finishMock();
  }
  ngOnDestroy(): void {
    if (this.svc.showMockInterview()) this.svc.finishMock();
  }
}
