import { ProgressBarComponent } from '@shared/components/progress-bar/progress-bar.component';
import { MatButtonModule } from '@angular/material/button';
import { Component, inject, effect, computed, untracked, afterRenderEffect, ElementRef, viewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
import { ExplorerComponent, type ExplorerView } from '../components/explorer/explorer.component';
import { PracticeComponent, type PracticeMode } from '../components/practice/practice.component';
import { LibraryComponent, type LibraryFilter } from '../components/library/library.component';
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
    ExplorerComponent,
    PracticeComponent,
    LibraryComponent,
    RouterLink,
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
  readonly isPractice = this.route.snapshot.routeConfig?.path === 'practice';
  readonly practiceMode = computed<PracticeMode | null>(() => {
    const mode = this.queryParams().get('mode');
    return mode === 'flashcards' || mode === 'daily' || mode === 'simulation' ? mode : null;
  });
  readonly practiceTopic = computed(() => this.queryParams().get('topic'));
  readonly practiceFromLibrary = computed(() => this.queryParams().get('source') === 'library');
  readonly isLibrary = this.route.snapshot.routeConfig?.path === 'library';
  readonly libraryFilter = computed<LibraryFilter>(() => {
    const value = this.queryParams().get('filter');
    return value === 'favorites' || value === 'notes' ? value : 'all';
  });
  readonly libraryTopic = computed(() => this.queryParams().get('topic'));
  readonly libraryQuestion = computed(() => this.queryParams().get('question'));
  readonly explorerLanding = this.route.snapshot.routeConfig?.path === 'explore';
  readonly legacyView = computed(() => {
    const view = this.queryParams().get('view');
    return view === 'continuous' || view === 'flashcards' || view === 'favorites' || view === 'simulation' ? view : null;
  });
  readonly reading = computed(() => this.queryParams().get('read') === '1');
  readonly dailyRoute = computed(() => this.queryParams().get('daily') === '1');
  readonly isToday = computed(() =>
    !this.isLibrary && !this.isPractice && !this.explorerLanding && !this.categoryId() && !this.questionId() &&
    !this.queryParams().get('q')?.trim() && !this.dailyRoute() && !this.legacyView());
  readonly isExplorer = computed(() => !this.isLibrary && !this.isPractice && !this.questionId() && !this.dailyRoute() && !this.legacyView() &&
    Boolean(this.explorerLanding || this.categoryId() || this.queryParams().get('q')?.trim()));
  readonly primaryDestination = computed(() => this.isLibrary || this.legacyView() === 'favorites' ? 'library' :
    this.isPractice || this.dailyRoute() || this.legacyView() === 'flashcards' || this.legacyView() === 'simulation' ? 'practice' :
    this.isToday() || this.reading() ? 'today' : 'explore');
  readonly legacyControls = computed(() => !this.isToday() && !this.isExplorer() && !this.isPractice && !this.isLibrary && !this.reading());
  readonly navigationVisible = computed(() => !(this.isPractice && this.practiceMode()) && !this.svc.showMockInterview());
  readonly destinations = [
    { id: 'today', label: 'Aujourd’hui', path: '/', icon: 'house' },
    { id: 'explore', label: 'Explorer', path: '/explore', icon: 'book-open' },
    { id: 'practice', label: 'S’entraîner', path: '/practice', icon: 'layers' },
    { id: 'library', label: 'Bibliothèque', path: '/library', icon: 'bookmark' },
  ] as const;
  readonly explorerCategory = computed(() => {
    const category = this.svc.categoryTree().find(item => item.id === this.categoryId());
    return category ? { ...category, sections: category.sections.map(section => ({
      ...section, questions: this.svc.getOrderedQuestions(section),
    })) } : null;
  });
  readonly selectedExplorerQuestion = computed(() => {
    const id = this.queryParams().get('question');
    if (!id || !this.isExplorer()) return null;
    if (this.svc.isSearching()) return this.svc.searchResults()?.find(item => item.question.id === id) ?? null;
    const category = this.explorerCategory();
    const question = category?.sections.flatMap(section => section.questions).find(item => item.id === id);
    return category && question ? { category, question } : null;
  });
  readonly deepDiveQuestion = computed(() => {
    if (this.isPractice || this.isLibrary) {
      const id = this.queryParams().get('details');
      const question = this.svc.allQuestionsFlat().find(item => item.question.id === id)?.question;
      return question?.deepDive ? question : null;
    }
    if (this.isExplorer()) {
      const selected = this.selectedExplorerQuestion()?.question;
      return selected?.deepDive && this.queryParams().get('details') === '1' ? selected : null;
    }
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
  readonly readingPosition = computed(() => {
    const item = this.routeQuestion();
    if (!item || !this.reading()) return null;
    const questions = item.category.sections.flatMap(section => section.questions);
    const index = questions.findIndex(question => question.id === item.question.id);
    return { index: index + 1, total: questions.length, previous: questions[index - 1] ?? null, next: questions[index + 1] ?? null };
  });
  readonly readerHeading = viewChild<ElementRef<HTMLElement>>('readerHeading');
  readonly legacySearchResults = computed(() => {
    const items = this.svc.searchResults() ?? [];
    return this.svc.showBookmarksOnly() ? items.filter(item => this.svc.bookmarks().has(item.question.id)) : items;
  });
  readonly legacyDailyQuestions = computed(() => this.svc.showBookmarksOnly()
    ? this.svc.dailyQuestions().filter(item => this.svc.bookmarks().has(item.question.id)) : this.svc.dailyQuestions());
  readonly hasLegacyCategoryQuestions = computed(() => this.svc.category().sections.some(section => this.svc.getFilteredQuestions(section).length));

  get mockCurrent() {
    return this.svc.mockQuestions()[this.svc.mockInterviewIdx()]!;
  }

  constructor() {
    let previousReading: string | null = null;
    afterRenderEffect(() => {
      const id = this.reading() ? this.questionId() : null;
      const heading = this.readerHeading();
      if (id && heading && id !== previousReading) {
        heading.nativeElement.focus();
        previousReading = id;
      } else if (!id) previousReading = null;
    });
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
      const explorer = this.isExplorer();
      const view = this.legacyView();
      const cards = view === 'flashcards' || this.queryParams().get('cards') === '1';
      const favorites = view === 'favorites' || this.queryParams().get('favorites') === '1';
      const reading = this.reading();
      // Re-run when the topic changes but not for reading progress or mode toggles.
      this.categoryId();
      untracked(() => {
        if (this.isPractice) { this.svc.setSearchQuery(''); return; }
        this.svc.setSearchQuery(q);
        if (today || explorer || this.isLibrary || reading) this.resetStudyMode();
        else if (daily || view) {
          const mock = !daily && view === 'simulation' && !q.trim();
          // Preserve the running clock when the route or a secondary filter changes.
          if (daily) {
            if (!this.svc.showDailyChallenge()) this.svc.setShowDailyChallenge(true);
          } else {
            if (this.svc.showDailyChallenge()) this.svc.setShowDailyChallenge(false);
            if (this.svc.showMockInterview() !== mock) this.svc.setShowMockInterview(mock);
          }
          if (this.svc.flashcardMode() !== cards) this.svc.setFlashcardMode(cards);
          if (this.svc.showBookmarksOnly() !== favorites) this.svc.setShowBookmarksOnly(favorites);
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
      } else if (this.isLibrary) {
        this.seo.updatePage({ title: 'Bibliothèque', description: 'Retrouvez vos favoris et notes personnelles.', route: 'library' });
      } else if (this.isPractice) {
        this.seo.updatePage({ title: 'S’entraîner', description: 'Fiches, défi du jour et simulation d’entretien.', route: 'practice' });
      } else if (this.explorerLanding) {
        this.seo.updatePage({ title: 'Explorer', description: 'Explorez les sujets et les questions des entretiens techniques.', route: 'explore' });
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

  private legacyParams() {
    const daily = this.svc.showDailyChallenge();
    const simulation = this.svc.showMockInterview();
    const cards = this.svc.flashcardMode();
    const favorites = this.svc.showBookmarksOnly();
    return {
      ...(daily ? { daily: 1 } : { view: simulation ? 'simulation' : cards ? 'flashcards' : favorites ? 'favorites' : 'continuous' }),
      ...(cards && (daily || simulation) ? { cards: 1 } : {}),
      ...(favorites && (daily || cards || simulation) ? { favorites: 1 } : {}),
      ...(this.svc.searchQuery().trim() ? { q: this.svc.searchQuery() } : {}),
    };
  }

  private syncLegacyRoute(): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: this.legacyParams() });
  }

  changeFlashcards(value: boolean): void {
    this.svc.setFlashcardMode(value);
    this.syncLegacyRoute();
  }

  changeFavorites(value: boolean): void {
    this.svc.setShowBookmarksOnly(value);
    this.syncLegacyRoute();
  }


  openLegacyView(view: ExplorerView): void {
    const category = this.categoryId();
    if (category && view === 'favorites') {
      void this.router.navigate(['/library'], { queryParams: { filter: 'favorites', topic: category } });
      return;
    }
    if (category && (view === 'flashcards' || view === 'simulation')) {
      void this.router.navigate(['/practice'], { queryParams: { mode: view, topic: category } });
      return;
    }
    const q = this.svc.searchQuery().trim();
    void this.router.navigate(category ? ['/', category] : this.explorerLanding ? ['/explore'] : ['/'],
      { queryParams: { view, ...(q ? { q } : {}) } });
  }

  returnToExplorer(): void {
    const category = this.categoryId();
    const q = this.svc.searchQuery().trim();
    this.resetStudyMode();
    void this.router.navigate(category ? ['/', category] : ['/explore'],
      { queryParams: q ? { q } : {} });
  }

  readToday(questionId: string): void {
    this.resetStudyMode();
    void this.router.navigate(['/question', questionId], { queryParams: { read: 1 } });
  }

  startDaily(): void {
    this.resetStudyMode();
    void this.router.navigate(['/practice'], { queryParams: { mode: 'daily' } });
  }

  toggleDaily(): void {
    this.svc.toggleDailyChallenge();
    this.syncLegacyRoute();
  }

  toggleMock(): void {
    this.svc.toggleMockInterview();
    this.syncLegacyRoute();
  }

  finishLegacySimulation(): void {
    this.svc.finishMock();
    this.syncLegacyRoute();
  }

  reviewSaved(): void {
    this.resetStudyMode();
    void this.router.navigate(['/practice'], { queryParams: { mode: 'flashcards', source: 'library' } });
  }

  simulateToday(): void {
    const topic = this.svc.todayRecommendation();
    if (!topic) return;
    this.resetStudyMode();
    void this.router.navigate(['/practice'], { queryParams: { mode: 'simulation', topic: topic.category.id } });
  }

  selectCategory(id: string): void {
    this.svc.setCategory(id);
    if (this.svc.showDailyChallenge()) this.svc.setShowDailyChallenge(false);
    if (this.svc.showMockInterview()) this.svc.setShowMockInterview(false);
    this.svc.setSearchQuery('');
    void this.router.navigate(['/', id], { queryParams: this.legacyParams() });
  }

  search(query: string): void {
    if (this.isPractice) {
      if (query.trim()) void this.router.navigate(['/explore'], { queryParams: { q: query } });
      return;
    }
    const legacy = this.legacyView() || this.dailyRoute();
    this.svc.setSearchQuery(query);
    void this.router.navigate(this.questionId() ? ['/'] : [], { relativeTo: this.route, queryParams: legacy ? this.legacyParams() : query.trim() ? { q: query } : {}, replaceUrl: true });
  }

  openDeepDive(questionId: string): void {
    if (this.isPractice || this.isLibrary) {
      void this.router.navigate([], { relativeTo: this.route, queryParams: { details: questionId }, queryParamsHandling: 'merge' });
      return;
    }
    if (this.isExplorer() && this.selectedExplorerQuestion()?.question.id === questionId) {
      void this.router.navigate([], { relativeTo: this.route, queryParams: { details: 1 }, queryParamsHandling: 'merge' });
      return;
    }
    if (this.reading()) {
      void this.router.navigate(['/question', questionId], { queryParams: { read: 1, details: 1 } });
    } else if (this.svc.showDailyChallenge()) {
      void this.router.navigate(['/question', questionId], { queryParams: this.legacyParams() });
    } else if (this.legacyView()) {
      void this.router.navigate(['/question', questionId], { queryParams: this.legacyParams() });
    } else {
      void this.router.navigate(['/question', questionId], { queryParamsHandling: 'preserve' });
    }
  }

  closeDeepDive(): void {
    if (this.isExplorer() || this.isPractice || this.isLibrary) {
      void this.router.navigate([], { relativeTo: this.route, queryParams: { details: null }, queryParamsHandling: 'merge' });
      return;
    }
    if (this.reading() && this.queryParams().get('details') === '1') {
      void this.router.navigate(['/question', this.questionId()], { queryParams: { read: 1 } });
      return;
    }
    this.backToQuestions();
  }

  backToQuestions(): void {
    if (this.dailyRoute()) {
      void this.router.navigate(['/'], { queryParams: this.legacyParams() });
      return;
    }
    const category = this.routeQuestion()?.category.id;
    void this.router.navigate(this.svc.searchQuery() ? ['/'] : category ? ['/', category] : ['/'],
      { queryParams: {
        ...(this.svc.searchQuery() ? { q: this.svc.searchQuery() } : {}),
        ...(this.legacyView() ? { view: this.legacyView() } : {}),
        ...(this.queryParams().get('favorites') === '1' ? { favorites: 1 } : {}),
        ...(this.queryParams().get('cards') === '1' ? { cards: 1 } : {}),
      } });
  }

  resetRoute(): void { void this.router.navigate(['/']); }
}
