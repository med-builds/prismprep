import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import type { InterviewCategory } from '@core/models/interview.models';
import { Interview } from '../../state/interview';
import { localStudyDay } from '../../state/learning-path';
import { GuidedStudyComponent } from './guided-study.component';

const catalog: InterviewCategory[] = [{ id: 'java', title: 'Java', color: '', description: '', sections: [{ id: 'java-jvm', title: 'Java', questions: [{ id: 'q1', question: 'Première question', answer: 'Première réponse' }, { id: 'q2', question: 'Deuxième question', answer: 'Deuxième réponse' }] }] }, { id: 'angular', title: 'Angular', color: '', description: '', sections: [{ id: 'ng-reactivity', title: 'Angular', questions: [{ id: 'ng', question: 'Question Angular', answer: 'Réponse Angular' }] }] }];

describe('Guided practice workflow', () => {
  const uid = signal<string | null>(null);
  const loading = signal(false);
  const markViewed = vi.fn();
  const toggleRevealedCard = vi.fn();
  beforeEach(() => {
    localStorage.clear(); uid.set(null); loading.set(false); markViewed.mockClear(); toggleRevealedCard.mockClear();
    TestBed.configureTestingModule({ imports: [GuidedStudyComponent], providers: [provideRouter([]),
      { provide: AuthService, useValue: { get uid() { return uid(); }, loading, locale: signal(null) } },
      { provide: Interview, useValue: { categoryTree: signal(catalog), bookmarks: signal(new Set()), notes: signal({}), viewedQuestions: signal(new Set(['q1'])), markViewed, toggleRevealedCard } },
    ] });
  });
  it('does not equate opening an answer with mastery, rates only the revealed current question, and resumes across remounts', async () => {
    const fixture = TestBed.createComponent(GuidedStudyComponent); await fixture.whenStable();
    const svc = fixture.componentInstance;
    expect(svc.item()?.question.id).toBe('q1');
    expect(svc.assessed()).toBe(0);
    svc.rate('q1', 'again'); expect(svc.assessed()).toBe(0);
    svc.reveal('q2'); expect(svc.revealed().size).toBe(0);
    svc.reveal('q1'); expect(toggleRevealedCard).toHaveBeenCalledWith('q1');
    svc.rate('q1', 'again'); await fixture.whenStable();
    expect(svc.assessed()).toBe(1);
    expect(svc.progress().reviews['q1']?.dueDay).toBe(localStudyDay() + 1);
    expect(svc.item()?.question.id).toBe('q2'); expect(svc.revealed().size).toBe(0);
    fixture.destroy();
    const remount = TestBed.createComponent(GuidedStudyComponent); await remount.whenStable();
    expect(remount.componentInstance.item()?.question.id).toBe('q2');
  });
  it('uses the same review history when switching to and from Java practice', async () => {
    const fixture = TestBed.createComponent(GuidedStudyComponent);
    await fixture.whenStable();
    const svc = fixture.componentInstance;
    svc.reveal('q1');
    svc.rate('q1', 'good');
    svc.selectTrack('java');
    await fixture.whenStable();
    expect(svc.total()).toBe(2);
    expect(svc.assessed()).toBe(1);
    expect(svc.item()?.question.id).toBe('q2');
    svc.reveal('q2');
    svc.rate('q2', 'hard');
    svc.selectTrack('backend');
    await fixture.whenStable();
    expect(svc.assessed()).toBe(2);
    expect(svc.progress().reviews['q2']?.rating).toBe('hard');
  });
  it('keeps guest and signed-in review records and role choices isolated', async () => {
    const fixture = TestBed.createComponent(GuidedStudyComponent); await fixture.whenStable();
    const svc = fixture.componentInstance;
    svc.selectTrack('frontend'); svc.reveal('ng'); svc.rate('ng', 'good');
    uid.set('account-a'); await fixture.whenStable();
    expect(svc.progress().track).toBe('fullstack'); expect(svc.assessed()).toBe(0);
    svc.reveal('q1'); svc.rate('q1', 'hard');
    uid.set('account-b'); await fixture.whenStable(); expect(svc.assessed()).toBe(0);
    uid.set(null); await fixture.whenStable(); expect(svc.progress().track).toBe('frontend'); expect(svc.assessed()).toBe(1);
    expect(svc.item()).toBeUndefined();
  });
});
