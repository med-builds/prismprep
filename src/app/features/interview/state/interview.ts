import { Service, signal, computed, effect, inject, linkedSignal } from '@angular/core';
import type { InterviewCategory, InterviewQuestion, InterviewSection } from '@core/models/interview.models';
import { localStorageSignal } from '@core/services/local-storage.service';
import { QuestionsService } from '../data/questions.service';
import { UserState } from './user-state';
import { AuthService } from '@core/services/auth.service';
import { ThemeService } from '@core/services/theme.service';

export type SavedFilter = 'all' | 'favorites' | 'notes';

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

@Service()
export class Interview {
  readonly questions = inject(QuestionsService);
  readonly userState = inject(UserState);
  private auth = inject(AuthService);
  private theme = inject(ThemeService);

  readonly categoryTree = computed(() => this.questions.categoryTree());

  /** Sorts categories: user's selected stack first (high priority), then all others. Never hides anything. */
  readonly activeCategories = computed(() => {
    const cats = this.categoryTree();
    const userStack = this.auth.stack();
    if (!userStack.length) return cats;
    const selected = cats.filter(c => userStack.includes(c.id));
    const rest = cats.filter(c => !userStack.includes(c.id));
    return [...selected, ...rest];
  });

  /** linkedSignal — auto-resets to first category when tree loads, preserves selection if still valid */
  private readonly _activeCategory = linkedSignal({
    source: () => this.categoryTree(),
    computation: (cats: InterviewCategory[], previous: { value: string } | undefined) => {
      const prev = previous?.value ?? 'rh';
      return cats.find(c => c.id === prev)?.id ?? cats[0]?.id ?? prev;
    },
  });

  private readonly _searchQuery = signal('');
  private readonly _flashcardMode = signal(false);
  private readonly _showBookmarksOnly = signal(false);
  private readonly mode = signal<'browse' | 'daily' | 'mock'>('browse');
  private readonly _mockInterviewIdx = signal(0);
  private readonly _mockTimer = signal(0);
  private readonly _mockRunning = signal(false);
  private readonly _shuffledIds = localStorageSignal<string[]>('shuffled-ids', []);
  private readonly shuffleRanks = computed(() => new Map(this._shuffledIds().map((id, i) => [id, i])));
  private readonly date = signal(new Date());
  private timerStartedAt: number | null = null;
  private elapsed = 0;

  readonly activeCategory = this._activeCategory.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly flashcardMode = this._flashcardMode.asReadonly();
  readonly showBookmarksOnly = this._showBookmarksOnly.asReadonly();
  readonly showDailyChallenge = computed(() => this.mode() === 'daily');
  readonly showMockInterview = computed(() => this.mode() === 'mock');
  readonly todayDate = computed(() => this.date().toLocaleDateString('fr-FR'));
  readonly mockInterviewIdx = this._mockInterviewIdx.asReadonly();
  readonly mockTimer = this._mockTimer.asReadonly();
  readonly mockRunning = this._mockRunning.asReadonly();
  readonly formatTime = formatTime;
  readonly loaded = this.questions.loaded;

  readonly bookmarks = this.userState.bookmarks;
  readonly notes = this.userState.notes;
  readonly revealedCards = this.userState.revealed;
  readonly viewedQuestions = this.userState.viewed;
  readonly bookmarkCount = computed(() => this.userState.bookmarks().size);

  readonly category = computed(() => {
    const cats = this.activeCategories();
    return cats.find(c => c.id === this._activeCategory()) ?? cats[0] ?? { id: 'rh', title: 'Entretien RH', color: '', description: '', sections: [] };
  });

  readonly allQuestionsFlat = computed<{ category: InterviewCategory; question: InterviewQuestion }[]>(() => {
    const result: { category: InterviewCategory; question: InterviewQuestion }[] = [];
    for (const cat of this.activeCategories()) for (const sec of cat.sections) for (const q of sec.questions) result.push({ category: cat, question: q });
    return result;
  });

  readonly accountId = computed(() => this.auth.uid ?? null);
  readonly savedQuestions = computed(() => {
    const bookmarks = this.bookmarks();
    const notes = this.notes();
    return this.allQuestionsFlat()
      .map(item => ({ ...item, bookmarked: bookmarks.has(item.question.id), note: notes[item.question.id]?.trim() ?? '' }))
      .filter(item => item.bookmarked || item.note);
  });

  getSavedQuestions(filter: SavedFilter = 'all', topic: string | null = null) {
    return this.savedQuestions().filter(item => (!topic || item.category.id === topic) &&
      (filter === 'all' || (filter === 'favorites' ? item.bookmarked : Boolean(item.note))));
  }

  readonly searchResults = computed(() => {
    const q = this._searchQuery().toLowerCase().trim();
    if (!q || q.length < 2) return null;
    return this.allQuestionsFlat().filter(({ question }) =>
      question.question.toLowerCase().includes(q));
  });

  // Canonical ID order makes daily selection independent of the user's category preferences.
  private readonly canonicalQuestions = computed(() => [...this.allQuestionsFlat()].sort((a, b) => a.question.id < b.question.id ? -1 : a.question.id > b.question.id ? 1 : 0));
  readonly dailyQuestions = computed(() => shuffle(this.canonicalQuestions(), seededRandom(getDailySeed(this.date()))).slice(0, 5));
  readonly mockQuestions = computed(() => shuffle(this.canonicalQuestions().filter(({ category: c }) => c.id === this._activeCategory()), seededRandom('mock-' + this._activeCategory())));

  readonly categoryProgress = computed(() => {
    const cat = this.category();
    const total = cat.sections.reduce((a, s) => a + s.questions.length, 0);
    const viewed = cat.sections.reduce((a, s) => a + s.questions.filter(q => this.userState.viewed().has(q.id)).length, 0);
    return { total, viewed, percent: total > 0 ? Math.round((viewed / total) * 100) : 0 };
  });

  /** A deterministic recommendation based on actual reading history, not an inferred skill score. */
  readonly todayRecommendation = computed(() => {
    const viewed = this.viewedQuestions();
    const preferred = this.auth.stack();
    const topics = this.activeCategories().map(category => {
      const questions = category.sections.flatMap(section => section.questions);
      const seen = questions.filter(question => viewed.has(question.id)).length;
      return { category, questions, seen, total: questions.length };
    }).filter(topic => topic.total > 0);

    const incomplete = (item: typeof topics[number]) => item.seen > 0 && item.seen < item.total;
    const topic = topics.find(item => item.category.id === this.activeCategory() && incomplete(item))
      ?? topics.find(item => preferred.includes(item.category.id) && incomplete(item))
      ?? topics.find(incomplete)
      ?? topics.find(item => preferred.includes(item.category.id) && item.seen < item.total)
      ?? topics.find(item => item.category.id === this.activeCategory() && item.seen < item.total)
      ?? topics.find(item => item.seen < item.total)
      ?? topics.find(item => item.category.id === this.activeCategory())
      ?? topics[0];

    if (!topic) return null;

    const next = topic.questions.find(question => !viewed.has(question.id));
    return {
      category: topic.category,
      question: next ?? topic.questions[0]!,
      viewed: topic.seen,
      total: topic.total,
      action: next ? (topic.seen ? 'resume' : 'start') : 'review',
    } as const;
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

  getFilteredQuestions(section: InterviewSection): InterviewQuestion[] {
    const questions = this.getOrderedQuestions(section);
    return this._showBookmarksOnly() ? questions.filter(q => this.userState.bookmarks().has(q.id)) : questions;
  }

  toQuestionList(questions: InterviewQuestion[]) {
    return questions.map(q => ({ category: this.category(), question: q }));
  }

  onFlashcardModeChange(v: boolean): void { this.setFlashcardMode(v); }
  prevMock(): void { this.setMockInterviewIdx(Math.max(0, this._mockInterviewIdx() - 1)); this.resetRevealedCards(); }
  nextMock(): void { this.setMockInterviewIdx(this._mockInterviewIdx() + 1); this.resetRevealedCards(); }
  finishMock(): void { this.setShowMockInterview(false); }

  init(): void {
    this.questions.init();
  }

  setCategory(id: string): void {
    if (id === this._activeCategory()) return;
    this._activeCategory.set(id);
    this._shuffledIds.set([]);
    this.setMockInterviewIdx(0);
    this.resetTimer();
  }
  setSearchQuery(q: string): void {
    this._searchQuery.set(q);
    if (q.trim() && this.showMockInterview()) this.setShowMockInterview(false);
  }
  setFlashcardMode(v: boolean): void { this._flashcardMode.set(v); if (v) this.userState.resetRevealed(); }
  setShowBookmarksOnly(v: boolean): void { this._showBookmarksOnly.set(v); }
  setShowDailyChallenge(v: boolean): void {
    this.mode.set(v ? 'daily' : 'browse');
    this.resetTimer();
  }
  setShowMockInterview(v: boolean): void {
    this.mode.set(v ? 'mock' : 'browse');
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
  toggleRevealedCard(id: string): void { this.userState.toggleRevealed(id); }
  resetRevealedCards(): void { this.userState.resetRevealed(); }
  updateNote(id: string, note: string): void { this.userState.updateNote(id, note); }
  markViewed(id: string): void { this.userState.markViewed(id); }

  shuffleCurrentCategory(): void {
    const ids = this.category().sections.flatMap(s => s.questions.map(q => q.id));
    this._shuffledIds.set(shuffle(ids));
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
  }
}
