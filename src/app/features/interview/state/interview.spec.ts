import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/services/auth.service';
import { ThemeService } from '@core/services/theme.service';
import { QuestionsService } from '../data/questions.service';
import { UserState } from './user-state';
import { getDailySeed, Interview, seededRandom, shuffle } from './interview';
import type { InterviewCategory } from '@core/models/interview.models';

describe('interview selection and timer', () => {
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

  it('recommends the next unread question without changing the catalog or daily challenge', () => {
    const catalog: InterviewCategory[] = [
      { id: 'rh', title: 'RH', color: '', description: '', sections: [{ id: 'r', title: 'RH', questions: [{ id: 'r1', question: 'RH', answer: 'A' }] }] },
      { id: 'java', title: 'Java', color: '', description: '', sections: [{ id: 'j', title: 'Java', questions: [{ id: 'j1', question: 'Java 1', answer: 'A' }, { id: 'j2', question: 'Java 2', answer: 'B' }] }] },
    ];
    const viewed = signal(new Set<string>());
    const stack = signal<string[]>(['java']);
    TestBed.configureTestingModule({ providers: [
      Interview,
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: {
        viewed, bookmarks: signal(new Set()), notes: signal({}),
        revealed: signal(new Set()), resetRevealed: vi.fn(),
      } },
      { provide: AuthService, useValue: { stack } },
      { provide: ThemeService, useValue: {} },
    ] });
    const svc = TestBed.inject(Interview);
    const daily = svc.dailyQuestions().map(item => item.question.id);
    expect(svc.todayRecommendation()?.question.id).toBe('j1');
    expect(svc.todayRecommendation()?.action).toBe('start');
    viewed.set(new Set(['j1']));
    expect(svc.todayRecommendation()?.question.id).toBe('j2');
    expect(svc.todayRecommendation()?.action).toBe('resume');
    expect(svc.todayRecommendation()?.viewed).toBe(1);
    viewed.set(new Set(['j1', 'j2']));
    expect(svc.todayRecommendation()?.question.id).toBe('r1');
    viewed.set(new Set(['j1', 'j2', 'r1']));
    expect(svc.todayRecommendation()?.action).toBe('review');
    expect(svc.dailyQuestions().map(item => item.question.id)).toEqual(daily);
  });
});
