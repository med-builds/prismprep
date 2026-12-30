import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/services/auth.service';
import { ThemeService } from '@core/services/theme.service';
import { QuestionsService } from '../data/questions.service';
import { UserState } from './user-state';
import { getDailySeed, Interview, seededRandom, shuffle } from './interview';
import type { InterviewCategory } from '@core/models/interview.models';

describe('interview selection and timer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('preserves last category, pinned stack and shuffled order through hydration', () => {
    const hydrating = signal(true);
    const catalog: InterviewCategory[] = [
      { id: 'java', title: 'Java', color: '', description: '', sections: [{ id: 'j', title: 'Java', questions: [{ id: 'j1', question: 'J', answer: 'J' }] }] },
      { id: 'git', title: 'Git', color: '', description: '', sections: [{ id: 'g', title: 'Git', questions: [{ id: 'g1', question: 'G1', answer: 'G1' }, { id: 'g2', question: 'G2', answer: 'G2' }] }] },
    ];
    localStorage.setItem('prism-last-category', JSON.stringify('git'));
    localStorage.setItem('prism-local-stack', JSON.stringify(['git']));
    localStorage.setItem('shuffled-ids', JSON.stringify(['g2','g1']));
    TestBed.configureTestingModule({ providers: [
      Interview,
      { provide: PRERENDER_HYDRATION, useValue: hydrating },
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: { viewed: signal(new Set()), bookmarks: signal(new Set()), notes: signal({}), revealed: signal(new Set()) } },
      { provide: AuthService, useValue: { stack: signal([]) } },
      { provide: ThemeService, useValue: {} },
    ] });
    const svc = TestBed.inject(Interview);
    expect(svc.activeCategory()).toBe('java');
    expect(svc.pinnedStack()).toEqual([]);
    svc.setCategory('git'); // route application before hydration must not overwrite storage
    expect(localStorage.getItem('shuffled-ids')).toBe(JSON.stringify(['g2','g1']));
    svc.finishHydration('git');
    expect(svc.activeCategory()).toBe('git');
    expect(svc.pinnedStack()).toEqual(['git']);
    expect(svc.getOrderedQuestions(catalog[1]!.sections[0]!).map(q => q.id)).toEqual(['g2','g1']);
    expect(localStorage.getItem('prism-last-category')).toBe(JSON.stringify('git'));
  });

  it('shuffles reproducibly without mutating or dropping IDs', () => {
    const source = [1, 2, 3, 4, 5, 6, 7, 8];
    const result = shuffle(source, seededRandom('today'));
    expect(result).toEqual(shuffle(source, seededRandom('today')));
    expect(result).not.toEqual(source);
    expect([...result].sort()).toEqual(source);
  });

  it('uses local calendar dates for daily challenges', () => {
    expect(getDailySeed(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    expect(getDailySeed(new Date(2027, 0, 1, 0, 0))).toBe('2027-1-1');
  });

  it('preserves elapsed time on pause, clamps indexes, and clears the timer on mode switch', () => {
    const catalog: InterviewCategory[] = [{
      id: 'rh', title: 'RH', color: '', description: '',
      sections: [{ id: 's', title: 'S', questions: [
        { id: 'a', question: 'A', answer: 'A' }, { id: 'b', question: 'B', answer: 'B' },
      ] }],
    }];
    TestBed.configureTestingModule({ providers: [
      Interview,
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: {
        viewed: signal(new Set()), bookmarks: signal(new Set()), notes: signal({}),
        revealed: signal(new Set()), resetRevealed: vi.fn(),
      } },
      { provide: AuthService, useValue: { stack: signal([]) } },
      { provide: ThemeService, useValue: {} },
    ] });
    const svc = TestBed.inject(Interview);
    const clock = vi.spyOn(performance, 'now');
    try {
      svc.setShowMockInterview(true);
      svc.setMockInterviewIdx(100);
      expect(svc.mockInterviewIdx()).toBe(1);
      clock.mockReturnValue(0);
      svc.startTimer();
      clock.mockReturnValue(2400);
      svc.stopTimer();
      expect(svc.mockTimer()).toBe(2);
      expect(svc.mockRunning()).toBe(false);
      clock.mockReturnValue(5000);
      svc.startTimer();
      clock.mockReturnValue(6100);
      svc.stopTimer();
      expect(svc.mockTimer()).toBe(3);
      svc.toggleDailyChallenge();
      expect(svc.mockRunning()).toBe(false);
      expect(svc.mockTimer()).toBe(0);
      expect(svc.showMockInterview()).toBe(false);
      expect(svc.showDailyChallenge()).toBe(true);
    } finally {
      clock.mockRestore();
    }
  });

  it('searches across question titles, answer text, and category names, and computes cross-category favorites and stats', () => {
    const catalog: InterviewCategory[] = [
      {
        id: 'sql', title: 'SQL', color: '', description: '',
        sections: [{ id: 's1', title: 'Basics', questions: [
          { id: 'sql-1', question: 'Les jointures', answer: 'LEFT JOIN conserve la table gauche.' },
          { id: 'sql-2', question: 'Les index', answer: 'B-Tree accelere les lectures.' },
        ] }],
      },
      {
        id: 'rh', title: 'Entretien RH', color: '', description: '',
        sections: [{ id: 's2', title: 'Avant', questions: [
          { id: 'rh-1', question: 'Stress', answer: 'Preparation et respiration.' },
        ] }],
      },
    ];
    TestBed.configureTestingModule({ providers: [
      Interview,
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: {
        viewed: signal(new Set(['sql-1'])),
        bookmarks: signal(new Set(['sql-2', 'rh-1'])),
        notes: signal({}),
        revealed: signal(new Set()),
        resetRevealed: vi.fn(),
      } },
      { provide: AuthService, useValue: { stack: signal([]) } },
      { provide: ThemeService, useValue: {} },
    ] });
    const svc = TestBed.inject(Interview);

    svc.setSearchQuery('B-Tree');
    expect(svc.searchResults()?.map(r => r.question.id)).toEqual(['sql-2']);

    svc.setSearchQuery('Entretien');
    expect(svc.searchResults()?.map(r => r.question.id)).toEqual(['rh-1']);

    expect(svc.savedQuestions().map(q => q.question.id)).toEqual(['sql-2', 'rh-1']);
    expect(svc.categoryStats()['sql']).toEqual({ viewed: 1, total: 2, percent: 50 });

    expect(svc.togglePinnedCategory('sql')).toBe(true);
    expect(svc.pinnedCategories().map(c => c.id)).toEqual(['sql']);
    expect(svc.activeCategories()[0]?.id).toBe('sql');
  });

  it('filters study questions by unviewed and deep-dive, surfaces matching categories, and recommends next topic', () => {
    const catalog: InterviewCategory[] = [
      {
        id: 'sql', title: 'SQL', color: '', description: '',
        sections: [{ id: 's1', title: 'Basics', questions: [
          { id: 'sql-1', question: 'Q1', answer: 'A1', deepDive: '## Details' },
          { id: 'sql-2', question: 'Q2', answer: 'A2' },
        ] }],
      },
      {
        id: 'angular', title: 'Angular', color: '', description: '',
        sections: [{ id: 's2', title: 'Core', questions: [
          { id: 'ng-1', question: 'Signals', answer: 'Reactivity' },
        ] }],
      },
    ];
    TestBed.configureTestingModule({ providers: [
      Interview,
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: {
        viewed: signal(new Set(['sql-1'])),
        bookmarks: signal(new Set()),
        notes: signal({}),
        revealed: signal(new Set()),
        resetRevealed: vi.fn(),
        toggleRevealed: vi.fn(),
      } },
      { provide: AuthService, useValue: { stack: signal([]) } },
      { provide: ThemeService, useValue: {} },
    ] });
    const svc = TestBed.inject(Interview);
    svc.setCategory('sql');

    expect(svc.categoryFilterCounts()).toEqual({ all: 2, unviewed: 1, deepDive: 1 });
    expect(svc.nextRecommendedCategory()?.id).toBe('angular');

    svc.setStudyFilter('unviewed');
    expect(svc.getStudyQuestions(svc.category().sections[0]!).map(q => q.id)).toEqual(['sql-2']);

    svc.setStudyFilter('deep-dive');
    expect(svc.getStudyQuestions(svc.category().sections[0]!).map(q => q.id)).toEqual(['sql-1']);

    svc.setSearchQuery('ang');
    expect(svc.matchingCategories().map(c => c.id)).toEqual(['angular']);
  });

  it('keeps unread answers on screen until the learner refreshes the filter', () => {
    const catalog: InterviewCategory[] = [{ id: 'java', title: 'Java', color: '', description: '', sections: [
      { id: 's1', title: 'Basics', questions: [{ id: 'q1', question: 'Q1', answer: 'A1' }, { id: 'q2', question: 'Q2', answer: 'A2' }] },
    ] }];
    const viewed = signal(new Set(['q1']));
    const uid = signal<string | null>(null);
    TestBed.configureTestingModule({ providers: [
      Interview,
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: { viewed, bookmarks: signal(new Set()), notes: signal({}), revealed: signal(new Set()) } },
      { provide: AuthService, useValue: { stack: signal([]), get uid() { return uid(); } } },
      { provide: ThemeService, useValue: {} },
    ] });
    const svc = TestBed.inject(Interview);
    const section = catalog[0]!.sections[0]!;
    svc.setStudyFilter('unviewed');
    expect(svc.getStudyQuestions(section).map(q => q.id)).toEqual(['q2']);
    viewed.set(new Set(['q1', 'q2']));
    expect(svc.getStudyQuestions(section).map(q => q.id)).toEqual(['q2']);
    expect(svc.categoryProgress().viewed).toBe(2);
    svc.setStudyFilter('unviewed');
    expect(svc.getStudyQuestions(section)).toEqual([]);
    uid.set('new-account'); viewed.set(new Set());
    expect(svc.getStudyQuestions(section).map(q => q.id)).toEqual(['q1', 'q2']);
  });

  it('does not redirect a completed catalogue to another completed category', () => {
    const catalog: InterviewCategory[] = ['java', 'angular'].map(id => ({ id, title: id, color: '', description: '', sections: [{ id: id + '-s', title: 'Section', questions: [{ id: id + '-q', question: 'Q', answer: 'A' }] }] }));
    const viewed = signal(new Set(['java-q']));
    TestBed.configureTestingModule({ providers: [
      Interview,
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: { viewed, bookmarks: signal(new Set()), notes: signal({}), revealed: signal(new Set()) } },
      { provide: AuthService, useValue: { stack: signal([]) } },
      { provide: ThemeService, useValue: {} },
    ] });
    const svc = TestBed.inject(Interview);
    expect(svc.nextRecommendedCategory()?.id).toBe('angular');
    viewed.set(new Set(['java-q', 'angular-q']));
    expect(svc.nextRecommendedCategory()).toBeNull();
  });
});
