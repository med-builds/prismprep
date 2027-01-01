import { Service, signal, computed, effect, inject, linkedSignal, untracked } from '@angular/core';
import { localizeCategory, type InterviewCategory, type InterviewQuestion, type InterviewSection } from '@core/models/interview.models';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { localStorageSignal } from '@core/services/local-storage.service';
import { QuestionsService } from '../data/questions.service';
import { EnglishContentService } from '../data/english-content.service';
import { UserState } from './user-state';
import { AuthService } from '@core/services/auth.service';
import { LocaleService } from '@core/services/locale.service';
import { ThemeService } from '@core/services/theme.service';
import { matchesNormalizedQuery } from '@shared/utils/text-search';

export function seededRandom(seed: string): () => number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  return () => { h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
export function getDailySeed(d = new Date()): string { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
export function shuffle<T>(items: readonly T[], rng = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
function formatTime(s: number): string { return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`; }

export type StudyFilter = 'all' | 'unviewed' | 'deep-dive';
export type RecallRating = 'mastered' | 'review';

export interface CategoryStat {
  viewed: number;
  total: number;
  percent: number;
}

export interface MockSummary {
  total: number;
  mastered: number;
  review: number;
  unrated: number;
  elapsedSeconds: number;
  elapsedFormatted: string;
  reviewIds: string[];
}

@Service()
export class Interview {
  readonly questions = inject(QuestionsService);
  readonly userState = inject(UserState);
  private auth = inject(AuthService);
  private theme = inject(ThemeService);
  private readonly localeService = inject(LocaleService);
  private readonly englishContent = inject(EnglishContentService);
  private readonly hydrating = inject(PRERENDER_HYDRATION);

  readonly categoryTree = computed(() => {
    const raw = this.questions.categoryTree();
    const locale = this.localeService.locale();
    if (locale === 'fr') return raw;
    const enPacks = this.englishContent.packs();
    return raw.map(cat => localizeCategory(cat, locale, enPacks[cat.id]));
  });

  /** Local pinned stack for anonymous users; signed-in users use AuthService.stack(). */
  private readonly _localStack = localStorageSignal<string[]>('prism-local-stack', []);
  private readonly _lastCategory = localStorageSignal<string>('prism-last-category', '');

  readonly pinnedStack = computed<string[]>(() => {
    if (this.hydrating()) return [];
    const remote = this.auth.stack();
    return remote.length > 0 ? remote : this._localStack();
  });

  readonly pinnedSet = computed(() => new Set(this.pinnedStack()));

  /** Sorts categories: user's pinned stack first, then all others. Never hides anything. */
  readonly activeCategories = computed(() => {
    const cats = this.categoryTree();
    const pinned = this.pinnedSet();
    if (!pinned.size) return cats;
    const selected = cats.filter(c => pinned.has(c.id));
    const rest = cats.filter(c => !pinned.has(c.id));
    return [...selected, ...rest];
  });

  readonly pinnedCategories = computed(() => {
    const pinned = this.pinnedSet();
    return this.activeCategories().filter(c => pinned.has(c.id));
  });

  readonly otherCategories = computed(() => {
    const pinned = this.pinnedSet();
    return this.activeCategories().filter(c => !pinned.has(c.id));
  });

  /** Smart Resume: restores last-studied category or first pinned category when catalog loads. */
  private readonly _activeCategory = linkedSignal({
    source: () => this.categoryTree(),
    computation: (cats: InterviewCategory[], previous: { value: string } | undefined) => {
      if (previous?.value && cats.some(c => c.id === previous.value)) {
        return previous.value;
      }
      const last = this.hydrating() ? '' : this._lastCategory();
      if (last && cats.some(c => c.id === last)) {
        return last;
      }
      const firstPinned = this.pinnedStack().find(id => cats.some(c => c.id === id));
      if (firstPinned) {
        return firstPinned;
      }
      return cats[0]?.id ?? previous?.value ?? '';
    },
  });

  private readonly _searchQuery = signal('');
  private readonly _flashcardMode = signal(false);
  private readonly _showBookmarksOnly = signal(false);
  private readonly _studyFilter = signal<StudyFilter>('all');
  // Keep the reading list stable while visibility tracking marks an answer as viewed.
  private readonly viewedAtFilter = linkedSignal({
    source: () => this.auth.uid,
    computation: () => new Set(untracked(this.userState.viewed)),
  });
  private readonly mode = signal<'browse' | 'guided' | 'daily' | 'mock'>('browse');
  private readonly _mockInterviewIdx = signal(0);
  private readonly _mockTimer = signal(0);
  private readonly _mockRunning = signal(false);
  private readonly _mockRatings = signal<Record<string, RecallRating>>({});
  private readonly _mockFinished = signal(false);
  private readonly _mockSubsetIds = signal<readonly string[] | null>(null);
  private readonly _shuffledIds = localStorageSignal<string[]>('shuffled-ids', []);
  private readonly shuffleRanks = computed(() => new Map((this.hydrating() ? [] : this._shuffledIds()).map((id, i) => [id, i])));
  private readonly date = signal(new Date());
  private timerStartedAt: number | null = null;
  private elapsed = 0;

  readonly activeCategory = this._activeCategory.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly flashcardMode = this._flashcardMode.asReadonly();
  readonly showBookmarksOnly = this._showBookmarksOnly.asReadonly();
  readonly studyFilter = this._studyFilter.asReadonly();
  readonly shuffledOrder = computed(() => !this.hydrating() && this._shuffledIds().length > 0);
  readonly showGuidedStudy = computed(() => this.mode() === 'guided');
  readonly showDailyChallenge = computed(() => this.mode() === 'daily');
  readonly showMockInterview = computed(() => this.mode() === 'mock');
  readonly todayDate = computed(() => this.date().toLocaleDateString(this.localeService.dateLocale()));
  readonly mockInterviewIdx = this._mockInterviewIdx.asReadonly();
  readonly mockTimer = this._mockTimer.asReadonly();
  readonly mockRunning = this._mockRunning.asReadonly();
  readonly mockRatings = this._mockRatings.asReadonly();
  readonly mockFinished = this._mockFinished.asReadonly();
  readonly isShuffled = computed(() => this._shuffledIds().length > 0);
  readonly formatTime = formatTime;
  readonly loaded = this.questions.loaded;

  readonly bookmarks = this.userState.bookmarks;
  readonly notes = this.userState.notes;
  readonly revealedCards = this.userState.revealed;
  readonly viewedQuestions = this.userState.viewed;
  readonly bookmarkCount = computed(() => this.userState.bookmarks().size);

  readonly activeDestination = computed<'study' | 'practice' | 'saved'>(() => {
    if (this.mode() !== 'browse') return 'practice';
    if (this._showBookmarksOnly()) return 'saved';
    return 'study';
  });

  readonly category = computed(() => {
    const cats = this.activeCategories();
    return cats.find(c => c.id === this._activeCategory()) ?? cats[0] ?? { id: '', title: '', color: '', description: '', sections: [] };
  });

  readonly allQuestionsFlat = computed<{ category: InterviewCategory; question: InterviewQuestion }[]>(() => {
    const result: { category: InterviewCategory; question: InterviewQuestion }[] = [];
    for (const cat of this.activeCategories()) for (const sec of cat.sections) for (const q of sec.questions) result.push({ category: cat, question: q });
    return result;
  });

  /** Cross-category bookmarked questions so Favoris always matches bookmarkCount(). */
  readonly savedQuestions = computed(() => {
    const bookmarks = this.userState.bookmarks();
    if (!bookmarks.size) return [];
    return this.allQuestionsFlat().filter(({ question }) => bookmarks.has(question.id));
  });

  /** Per-category progress statistics for navigation drawer & bottom sheet. */
  readonly categoryStats = computed<Record<string, CategoryStat>>(() => {
    const viewedSet = this.userState.viewed();
    const map: Record<string, CategoryStat> = {};
    for (const cat of this.activeCategories()) {
      const total = cat.sections.reduce((acc, s) => acc + s.questions.length, 0);
      const viewed = cat.sections.reduce(
        (acc, s) => acc + s.questions.filter(q => viewedSet.has(q.id)).length,
        0
      );
      map[cat.id] = { total, viewed, percent: total > 0 ? Math.round((viewed / total) * 100) : 0 };
    }
    return map;
  });

  /** Expanded accent-insensitive search: matches localized and secondary-language question, answer, or category. */
  readonly searchResults = computed(() => {
    const q = this._searchQuery().trim();
    if (!q || q.length < 2) return null;
    return this.allQuestionsFlat().filter(({ category, question }) =>
      matchesNormalizedQuery(question.question, q) ||
      matchesNormalizedQuery(question.answer, q) ||
      matchesNormalizedQuery(category.title, q) ||
      matchesNormalizedQuery(question.i18n?.en?.question ?? '', q) ||
      matchesNormalizedQuery(question.i18n?.en?.answer ?? '', q) ||
      matchesNormalizedQuery(category.i18n?.en?.title ?? '', q)
    );
  });

  /** Matching categories surfaced at the top of search results for 1-tap topic switching. */
  readonly matchingCategories = computed(() => {
    const q = this._searchQuery().trim();
    if (!q || q.length < 2) return [];
    return this.activeCategories().filter(c =>
      matchesNormalizedQuery(c.title, q) ||
      matchesNormalizedQuery(c.i18n?.en?.title ?? '', q) ||
      matchesNormalizedQuery(c.id, q)
    );
  });

  // Canonical ID order makes daily selection independent of the user's category preferences.
  private readonly canonicalQuestions = computed(() => [...this.allQuestionsFlat()].sort((a, b) => a.question.id < b.question.id ? -1 : a.question.id > b.question.id ? 1 : 0));
  readonly dailyQuestions = computed(() => shuffle(this.canonicalQuestions(), seededRandom(getDailySeed(this.date()))).slice(0, 5));
  readonly mockQuestions = computed(() => {
    const base = shuffle(
      this.canonicalQuestions().filter(({ category: c }) => c.id === this._activeCategory()),
      seededRandom('mock-' + this._activeCategory())
    );
    const subset = this._mockSubsetIds();
    if (!subset?.length) return base;
    const allowed = new Set(subset);
    const filtered = base.filter(({ question }) => allowed.has(question.id));
    return filtered.length > 0 ? filtered : base;
  });

  readonly mockSummary = computed<MockSummary>(() => {
    const list = this.mockQuestions();
    const ratings = this._mockRatings();
    let mastered = 0;
    const reviewIds: string[] = [];
    for (const { question } of list) {
      const r = ratings[question.id];
      if (r === 'mastered') mastered++;
      else if (r === 'review') reviewIds.push(question.id);
    }
    const total = list.length;
    const review = reviewIds.length;
    const unrated = Math.max(0, total - mastered - review);
    const elapsedSeconds = this._mockTimer();
    return {
      total,
      mastered,
      review,
      unrated,
      elapsedSeconds,
      elapsedFormatted: formatTime(elapsedSeconds),
      reviewIds,
    };
  });

  /** Ordered list of questions with a Deep Dive in the active category for pane Prev/Next navigation. */
  readonly categoryDeepDiveQuestions = computed<InterviewQuestion[]>(() => {
    const result: InterviewQuestion[] = [];
    for (const sec of this.category().sections) {
      for (const q of this.getOrderedQuestions(sec)) {
        if (q.deepDive?.trim()) result.push(q);
      }
    }
    return result;
  });

  readonly categoryProgress = computed(() => {
    const cat = this.category();
    return this.categoryStats()[cat.id] ?? { total: 0, viewed: 0, percent: 0 };
  });

  readonly isCategoryCompleted = computed(() => {
    const p = this.categoryProgress();
    return p.total > 0 && p.viewed >= p.total;
  });

  /** Exact counts for the active category's smart filter segments. */
  readonly categoryFilterCounts = computed(() => {
    const viewedSet = this.userState.viewed();
    let all = 0;
    let unviewed = 0;
    let deepDive = 0;
    for (const sec of this.category().sections) {
      for (const q of sec.questions) {
        all++;
        if (!viewedSet.has(q.id)) unviewed++;
        if (q.deepDive?.trim() || q.deepDiveHref) deepDive++;
      }
    }
    return { all, unviewed, deepDive };
  });

  readonly categoryRevealedCount = computed(() => {
    const revealedSet = this.userState.revealed();
    let count = 0;
    for (const sec of this.category().sections) {
      for (const q of sec.questions) {
        if (revealedSet.has(q.id)) count++;
      }
    }
    return count;
  });

  /** Recommends the next unfinished category (prioritizing pinned stack) when all current questions have been viewed. */
  readonly nextRecommendedCategory = computed<InterviewCategory | null>(() => {
    const currentId = this.category().id;
    const stats = this.categoryStats();
    const candidates = this.activeCategories().filter(c => c.id !== currentId);
    return (
      candidates.find(c => (stats[c.id]?.percent ?? 0) < 100 && (stats[c.id]?.total ?? 0) > 0) ??
      null
    );
  });

  /** Template helpers — expose so the dumb shell can call them directly */
  readonly isSearching = computed(() => this._searchQuery().trim().length > 0);
  readonly totalQuestions = computed(() => this.allQuestionsFlat().length);
  readonly categoryCount = computed(() => this.activeCategories().length);

  getOrderedQuestions(section: InterviewSection): InterviewQuestion[] {
    const ranks = this.shuffleRanks();
    if (!ranks.size) return section.questions;
    return [...section.questions].sort((a, b) => (ranks.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (ranks.get(b.id) ?? Number.MAX_SAFE_INTEGER));
  }

  getStudyQuestions(section: InterviewSection): InterviewQuestion[] {
    const questions = this.getOrderedQuestions(section);
    const filter = this._studyFilter();
    if (filter === 'unviewed') {
      return questions.filter(q => !this.viewedAtFilter().has(q.id));
    }
    if (filter === 'deep-dive') {
      return questions.filter(q => Boolean(q.deepDive?.trim() || q.deepDiveHref));
    }
    return questions;
  }

  getFilteredQuestions(section: InterviewSection): InterviewQuestion[] {
    const questions = this.getOrderedQuestions(section);
    return this._showBookmarksOnly() ? questions.filter(q => this.userState.bookmarks().has(q.id)) : questions;
  }

  toQuestionList(questions: InterviewQuestion[]) {
    return questions.map(q => ({ category: this.category(), question: q }));
  }

  isPinned(categoryId: string): boolean {
    return this.pinnedSet().has(categoryId);
  }

  togglePinnedCategory(categoryId: string): boolean {
    const current = this.pinnedStack();
    const willPin = !current.includes(categoryId);
    const next = willPin ? [...current, categoryId] : current.filter(id => id !== categoryId);
    this._localStack.set(next);
    if (this.auth.isAuthenticated?.()) {
      const name = (this.auth.user?.()?.user_metadata?.['name'] as string | undefined) ?? '';
      void this.auth.updateProfile?.(name, next);
    }
    return willPin;
  }

  onFlashcardModeChange(v: boolean): void { this.setFlashcardMode(v); }
  prevMock(): void { this.setMockInterviewIdx(Math.max(0, this._mockInterviewIdx() - 1)); this.resetRevealedCards(); }
  nextMock(): void { this.setMockInterviewIdx(this._mockInterviewIdx() + 1); this.resetRevealedCards(); }
  finishMock(): void {
    this.stopTimer();
    this._mockFinished.set(true);
  }
  exitMock(): void {
    this.setShowMockInterview(false);
  }
  restartMock(subsetIds?: readonly string[]): void {
    this._mockSubsetIds.set(subsetIds?.length ? [...subsetIds] : null);
    this._mockRatings.set({});
    this._mockFinished.set(false);
    this.setMockInterviewIdx(0);
    this.resetTimer();
    this.userState.resetRevealed();
  }
  ensureMockTimerRunning(): void {
    if (this.showMockInterview() && !this._mockFinished() && !this._mockRunning()) {
      this.startTimer();
    }
  }
  rateMockQuestion(id: string, rating: RecallRating, autoAdvance = true): void {
    this.ensureMockTimerRunning();
    this._mockRatings.update(prev => ({ ...prev, [id]: rating }));
    if (rating === 'mastered') {
      this.userState.markViewed?.(id);
    } else {
      this.userState.unmarkViewed?.(id);
    }
    if (!autoAdvance) return;
    const total = this.mockQuestions().length;
    if (this._mockInterviewIdx() < total - 1) {
      this.nextMock();
    } else {
      this.finishMock();
    }
  }
  rateStudyRecall(id: string, rating: RecallRating): void {
    if (rating === 'mastered') {
      this.userState.markViewed?.(id);
    } else {
      this.userState.unmarkViewed?.(id);
    }
  }

  init(): void {
    this.questions.init();
  }

  ensureEnglishCategory(id: string): void {
    if (this.localeService.locale() === 'en' && id) {
      this.englishContent.ensureCategory(id);
    }
  }

  ensureAllEnglish(): void {
    if (this.localeService.locale() !== 'en') return;
    const ids = this.questions.categoryTree().map(cat => cat.id);
    if (ids.length) this.englishContent.ensureAll(ids);
  }

  /** Restore the user's reading position atomically after the static DOM is claimed.
   * Explicit category URLs win; a reload of the same category retains its shuffle. */
  finishHydration(categoryId: string | undefined): void {
    if (!this.hydrating()) return;
    const categories = this.categoryTree();
    const contains = (id: string | undefined) => !!id && categories.some(category => category.id === id);
    const last = this._lastCategory();
    const explicit = contains(categoryId) ? categoryId : undefined;
    const target = explicit ?? (contains(last) ? last : this._localStack().find(contains)) ?? categories[0]?.id ?? '';
    this._activeCategory.set(target);
    if (explicit) {
      if (last && last !== explicit) this._shuffledIds.set([]);
      this._lastCategory.set(explicit);
    }
    this.hydrating.set(false);
  }

  setCategory(id: string): void {
    // Initial routing must match the static document without writing over
    // the returning learner's last category or shuffled order.
    if (this.hydrating()) {
      this._activeCategory.set(id);
      return;
    }
    this._lastCategory.set(id);
    if (id === this._activeCategory()) return;
    this._activeCategory.set(id);
    this._studyFilter.set('all');
    this._shuffledIds.set([]);
    this._mockSubsetIds.set(null);
    this._mockRatings.set({});
    this._mockFinished.set(false);
    this.setMockInterviewIdx(0);
    this.resetTimer();
  }
  setStudyFilter(filter: StudyFilter): void {
    if (filter === 'unviewed') this.viewedAtFilter.set(new Set(this.userState.viewed()));
    this._studyFilter.set(filter);
  }
  setSearchQuery(q: string): void {
    this._searchQuery.set(q);
    if (q.trim() && this.showMockInterview()) this.setShowMockInterview(false);
  }
  setFlashcardMode(v: boolean): void { this._flashcardMode.set(v); if (v) this.userState.resetRevealed(); }
  revealAllInCategory(): void {
    for (const sec of this.category().sections) {
      for (const q of sec.questions) {
        this.userState.toggleRevealed(q.id);
      }
    }
  }
  setShowBookmarksOnly(v: boolean): void {
    this._showBookmarksOnly.set(v);
    if (v) {
      this.mode.set('browse');
      this._mockFinished.set(false);
      this.resetTimer();
    }
  }
  setShowGuidedStudy(v: boolean): void {
    this.mode.set(v ? 'guided' : 'browse');
    if (v) this._showBookmarksOnly.set(false);
    this.resetTimer();
  }
  setShowDailyChallenge(v: boolean): void {
    this.mode.set(v ? 'daily' : 'browse');
    if (v) this._showBookmarksOnly.set(false);
    this._mockFinished.set(false);
    this.resetTimer();
  }
  setShowMockInterview(v: boolean): void {
    this.mode.set(v ? 'mock' : 'browse');
    if (v) this._showBookmarksOnly.set(false);
    this._mockSubsetIds.set(null);
    this._mockRatings.set({});
    this._mockFinished.set(false);
    this.setMockInterviewIdx(0);
    this.resetTimer();
    if (v) this.userState.resetRevealed();
  }
  setMockInterviewIdx(i: number): void {
    this._mockInterviewIdx.set(Math.max(0, Math.min(i, this.mockQuestions().length - 1)));
  }
  private resetTimer(): void {
    this.stopTimer();
    this.elapsed = 0;
    this._mockTimer.set(0);
  }
  private tick(): void {
    const elapsed = this.elapsed + (this.timerStartedAt === null ? 0 : performance.now() - this.timerStartedAt);
    this._mockTimer.set(Math.floor(elapsed / 1000));
  }

  toggleBookmark(id: string): void { this.userState.toggleBookmark(id); }
  bookmarkMany(ids: readonly string[]): number { return this.userState.bookmarkMany?.(ids) ?? 0; }
  toggleRevealedCard(id: string): void { this.userState.toggleRevealed(id); }
  resetRevealedCards(): void { this.userState.resetRevealed(); }
  updateNote(id: string, note: string): void { this.userState.updateNote(id, note); }
  markViewed(id: string): void { this.userState.markViewed(id); }
  unmarkViewed(id: string): void { this.userState.unmarkViewed?.(id); }
  toggleViewed(id: string): boolean { return this.userState.toggleViewed?.(id) ?? false; }

  resetQuestionOrder(): void { this._shuffledIds.set([]); }

  shuffleCurrentCategory(): void {
    const ids = this.category().sections.flatMap(s => s.questions.map(q => q.id));
    this._shuffledIds.set(shuffle(ids));
  }
  resetShuffle(): void {
    this._shuffledIds.set([]);
  }

  toggleMockInterview(): void { this.setShowMockInterview(!this.showMockInterview()); }
  toggleDailyChallenge(): void { this.setShowDailyChallenge(!this.showDailyChallenge()); }

  startTimer(): void {
    if (this._mockRunning() || !this.showMockInterview()) return;
    this.timerStartedAt = performance.now();
    this._mockRunning.set(true);
  }
  stopTimer(): void {
    if (this.timerStartedAt !== null) {
      this.elapsed += performance.now() - this.timerStartedAt;
      this.timerStartedAt = null;
    }
    this._mockRunning.set(false);
    this.tick();
  }
  toggleTimer(): void { if (this.mockRunning()) this.stopTimer(); else this.startTimer(); }

  toggleTheme(): void { this.theme.toggle(); }

  constructor() {
    effect(onCleanup => {
      if (!this._mockRunning()) return;
      const interval = setInterval(() => this.tick(), 250);
      onCleanup(() => clearInterval(interval));
    });
    effect(() => {
      const count = this.mockQuestions().length;
      if (this._mockInterviewIdx() >= count) this.setMockInterviewIdx(count - 1);
    });
    effect(onCleanup => {
      if (typeof window === 'undefined') return;
      const interval = setInterval(() => {
        const now = new Date();
        if (getDailySeed(now) !== getDailySeed(this.date())) this.date.set(now);
      }, 30_000);
      const refresh = () => this.date.set(new Date());
      window.addEventListener('focus', refresh);
      onCleanup(() => {
        clearInterval(interval);
        window.removeEventListener('focus', refresh);
      });
    });
    effect(() => {
      if (this.localeService.locale() !== 'en') return;
      const activeId = this._activeCategory();
      if (activeId) {
        untracked(() => this.englishContent.ensureCategory(activeId));
      }
    });
    effect(() => {
      if (this.localeService.locale() !== 'en') return;
      const needsAll =
        this.isSearching() ||
        this.showDailyChallenge() ||
        this.showBookmarksOnly() ||
        this.showGuidedStudy();
      if (!needsAll) return;
      const ids = this.questions.categoryTree().map(cat => cat.id);
      if (ids.length) {
        untracked(() => this.englishContent.ensureAll(ids));
      }
    });
  }
}
