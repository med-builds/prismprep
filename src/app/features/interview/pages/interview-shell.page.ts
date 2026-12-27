import { ProgressBarComponent } from '@shared/components/progress-bar/progress-bar.component';
import { MatButtonModule } from '@angular/material/button';
import { Component, inject, effect, computed, untracked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideDynamicIcon } from '@lucide/angular';
import { Interview } from '../state/interview';
import { SeoService } from '@core/services/seo.service';
import { DeepDiveModalComponent } from '../components/deep-dive-modal/deep-dive-modal.component';

import { HeaderComponent } from '../components/header/header.component';
import { ToolbarComponent } from '../components/toolbar/toolbar.component';
import { CategoryPillsComponent } from '../components/category-pills/category-pills.component';
import { QuestionCardComponent } from '../components/question-card/question-card.component';
import { QuestionListComponent } from '../components/question-list/question-list.component';
import { TodayComponent } from '../components/today/today.component';
import { SectionHeaderComponent } from '@shared/components/section-header/section-header.component';

@Component({
  selector: 'app-interview-shell',
  imports: [ProgressBarComponent, MatButtonModule, 
    LucideDynamicIcon,
    HeaderComponent,
    ToolbarComponent,
    CategoryPillsComponent,
    QuestionCardComponent,
    QuestionListComponent,
    SectionHeaderComponent,
    DeepDiveModalComponent,
    TodayComponent,
  ],
  templateUrl: './interview-shell.page.html',
  styleUrl: './interview-shell.page.css',
})
export class InterviewShellPage {
  readonly svc = inject(Interview);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  private readonly queryParams = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  readonly categoryId = computed(() => this.params().get('categoryId'));
  readonly questionId = computed(() => this.params().get('questionId'));
  readonly routeQuestion = computed(() => this.svc.allQuestionsFlat().find(item => item.question.id === this.questionId()));
  readonly reading = computed(() => this.queryParams().get('read') === '1');
  readonly dailyRoute = computed(() => this.queryParams().get('daily') === '1');
  readonly isToday = computed(() =>
    !this.categoryId() && !this.questionId() && !this.queryParams().get('q')?.trim() && !this.dailyRoute());
  readonly deepDiveQuestion = computed(() => {
    const question = this.routeQuestion()?.question;
    return question?.deepDive && (!this.reading() || this.queryParams().get('details') === '1') ? question : null;
  });
  readonly routeMissing = computed(() => {
    if (!this.svc.loaded()) return false;
    const category = this.categoryId();
    const question = this.questionId();
    return Boolean((category && !this.svc.categoryTree().some(item => item.id === category)) ||
      (question && !this.routeQuestion()));
  });
  readonly todayDate = this.svc.todayDate;
  readonly nextReadingQuestion = computed(() => {
    const item = this.routeQuestion();
    if (!item || !this.reading()) return null;
    const questions = item.category.sections.flatMap(section => section.questions);
    return questions[questions.findIndex(question => question.id === item.question.id) + 1] ?? null;
  });

  get mockCurrent() {
    return this.svc.mockQuestions()[this.svc.mockInterviewIdx()]!;
  }

  constructor() {
    effect(() => {
      const category = this.categoryId();
      const question = this.routeQuestion();
      if (this.svc.loaded()) {
        untracked(() => {
          if (question) this.svc.setCategory(question.category.id);
          else if (category && !this.routeMissing()) this.svc.setCategory(category);
        });
      }
    });
    effect(() => {
      const q = this.queryParams().get('q') ?? '';
      const today = this.isToday();
      const daily = this.dailyRoute();
      untracked(() => {
        this.svc.setSearchQuery(q);
        if (today) this.resetStudyMode();
        else if (daily && !this.svc.showDailyChallenge()) {
          this.svc.setShowDailyChallenge(true);
        }
      });
    });
    effect(() => {
      const categoryId = this.categoryId();
      const question = this.routeQuestion();
      if (question) {
        this.seo.updatePage({
          title: question.question.question,
          description: question.question.answer.replace(/[*#`_\n]/g, ' ').slice(0, 160),
          route: 'question/' + encodeURIComponent(question.question.id),
        });
      } else if (categoryId) {
        const category = this.svc.categoryTree().find(item => item.id === categoryId);
        this.seo.updatePage({
          title: category?.title ?? 'Prism',
          description: category?.description ?? '',
          route: encodeURIComponent(categoryId),
        });
      } else {
        this.seo.updatePage({
          title: 'Prism',
          description: 'Entraînez-vous aux entretiens techniques avec des questions détaillées et des réponses approfondies.',
          route: '',
        });
      }
    });
  }

  private resetStudyMode(): void {
    if (this.svc.showDailyChallenge()) this.svc.setShowDailyChallenge(false);
    if (this.svc.showMockInterview()) this.svc.setShowMockInterview(false);
    if (this.svc.flashcardMode()) this.svc.setFlashcardMode(false);
    if (this.svc.showBookmarksOnly()) this.svc.setShowBookmarksOnly(false);
  }

  goToday(): void {
    this.resetStudyMode();
    this.svc.setSearchQuery('');
    void this.router.navigate(['/']);
  }

  explore(): void {
    this.resetStudyMode();
    this.selectCategory(this.svc.activeCategory());
  }

  readToday(questionId: string): void {
    this.resetStudyMode();
    void this.router.navigate(['/question', questionId], { queryParams: { read: 1 } });
  }

  startDaily(): void {
    this.resetStudyMode();
    void this.router.navigate(['/'], { queryParams: { daily: 1 } });
  }

  toggleDaily(): void {
    if (this.dailyRoute()) this.goToday();
    else this.svc.toggleDailyChallenge();
  }

  toggleMock(): void {
    if (this.dailyRoute()) {
      this.selectCategory(this.svc.activeCategory());
      this.svc.setShowMockInterview(true);
    } else {
      this.svc.toggleMockInterview();
    }
  }

  simulateToday(): void {
    const topic = this.svc.todayRecommendation();
    if (!topic) return;
    this.resetStudyMode();
    this.selectCategory(topic.category.id);
    this.svc.setShowMockInterview(true);
  }

  selectCategory(id: string): void {
    this.svc.setCategory(id);
    if (this.svc.showDailyChallenge()) this.svc.setShowDailyChallenge(false);
    if (this.svc.showMockInterview()) this.svc.setShowMockInterview(false);
    this.svc.setSearchQuery('');
    void this.router.navigate(['/', id]);
  }

  search(query: string): void {
    this.svc.setSearchQuery(query);
    void this.router.navigate(this.questionId() ? ['/'] : [], { relativeTo: this.route, queryParams: query.trim() ? { q: query } : {}, replaceUrl: true });
  }

  openDeepDive(questionId: string): void {
    void this.router.navigate(['/question', questionId], this.reading()
      ? { queryParams: { read: 1, details: 1 } }
      : { queryParamsHandling: 'preserve' });
  }

  closeDeepDive(): void {
    if (this.reading() && this.queryParams().get('details') === '1') {
      void this.router.navigate(['/question', this.questionId()], { queryParams: { read: 1 } });
      return;
    }
    this.backToQuestions();
  }

  backToQuestions(): void {
    const category = this.routeQuestion()?.category.id;
    void this.router.navigate(this.svc.searchQuery() ? ['/'] : category ? ['/', category] : ['/'],
      { queryParams: this.svc.searchQuery() ? { q: this.svc.searchQuery() } : {} });
  }

  resetRoute(): void { void this.router.navigate(['/']); }
}
