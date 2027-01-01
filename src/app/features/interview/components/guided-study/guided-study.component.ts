import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { afterNextRender, ChangeDetectionStrategy, Component, computed, ElementRef, inject, Injector, linkedSignal, output, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '@core/services/auth.service';
import { LocaleService } from '@core/services/locale.service';
import { readLocalStorage, setLocalStorage } from '@core/services/local-storage.service';
import { Interview } from '../../state/interview';
import { buildLearningPath, getTracks, localStudyDay, nextLearningItem, parseLearningProgress, REVIEW_DAYS, TRACKS, type LearningProgress, type Rating, type Track } from '../../state/learning-path';
import { QuestionCardComponent } from '../question-card/question-card.component';

@Component({
  selector: 'app-guided-study',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatButtonToggleModule, MatExpansionModule, MatIconModule, MatProgressBarModule, QuestionCardComponent],
  host: { '(window:focus)': 'refreshDay()' },
  templateUrl: './guided-study.component.html',
  styleUrl: './guided-study.component.css',
})
export class GuidedStudyComponent {
  readonly svc = inject(Interview);
  readonly auth = inject(AuthService);
  readonly i18n = inject(LocaleService);
  private readonly injector = inject(Injector);
  private readonly nextHeading = viewChild<ElementRef<HTMLElement>>('nextHeading');
  readonly openDeepDive = output<string>();
  readonly browse = output<void>();
  readonly tracks = computed(() => getTracks(this.i18n.locale()));
  private readonly compactSelector = toSignal(inject(BreakpointObserver).observe('(max-width: 379px)'), { initialValue: null });
  readonly verticalSelector = computed(() => this.compactSelector()?.matches ?? false);
  readonly day = signal(localStudyDay());
  private readonly key = computed(() => `prism.learning.v1.${this.auth.uid ?? 'guest'}`);
  readonly progress = linkedSignal({
    source: this.key,
    computation: key => readLocalStorage(key, parseLearningProgress(null), parseLearningProgress),
  });
  readonly storageError = linkedSignal({ source: this.key, computation: () => false });
  readonly phases = computed(() => buildLearningPath(this.svc.categoryTree(), this.progress().track, this.i18n.locale()));
  readonly phaseStats = computed(() => this.phases().map(phase => ({
    ...phase,
    assessed: phase.items.filter(item => Object.hasOwn(this.progress().reviews, item.question.id)).length,
  })));
  readonly total = computed(() => this.phaseStats().reduce((n, phase) => n + phase.items.length, 0));
  readonly assessed = computed(() => this.phaseStats().reduce((n, phase) => n + phase.assessed, 0));
  readonly item = computed(() => nextLearningItem(this.phases(), this.progress().reviews, this.day()));
  readonly currentReview = computed(() => {
    const id = this.item()?.question.id;
    return id ? this.progress().reviews[id] : undefined;
  });
  readonly revealed = linkedSignal({
    source: () => ({ key: this.key(), track: this.progress().track, id: this.item()?.question.id }),
    computation: () => new Set<string>(),
  });
  readonly nextReview = computed(() => {
    const dates = this.phases().flatMap(phase => phase.items.map(item => this.progress().reviews[item.question.id]?.dueDay))
      .filter((day): day is number => day !== undefined && day > this.day());
    return dates.length ? new Date(Math.min(...dates) * 86_400_000).toLocaleDateString(this.i18n.dateLocale(), { timeZone: 'UTC', day: 'numeric', month: 'long' }) : null;
  });

  refreshDay(): void { this.day.set(localStudyDay()); }

  selectTrack(track: unknown): void {
    if (this.auth.loading() || !TRACKS.some(item => item.id === track) || track === this.progress().track) return;
    this.refreshDay();
    this.save({ ...this.progress(), track: track as Track });
  }

  reveal(id: string): void {
    if (this.auth.loading() || this.item()?.question.id !== id) return;
    this.revealed.set(new Set([id]));
    this.svc.toggleRevealedCard(id);
  }

  rate(id: string, rating: Rating): void {
    if (this.auth.loading() || this.item()?.question.id !== id || !this.revealed().has(id)) return;
    const today = localStudyDay();
    this.save({ ...this.progress(), reviews: { ...this.progress().reviews, [id]: { rating, dueDay: today + REVIEW_DAYS[rating] } } });
    this.day.set(today);
    this.revealed.set(new Set());
    afterNextRender(() => this.nextHeading()?.nativeElement.focus(), { injector: this.injector });
  }

  private save(progress: LearningProgress): void {
    this.storageError.set(!setLocalStorage(this.key(), progress));
    this.progress.set(progress);
  }
}
