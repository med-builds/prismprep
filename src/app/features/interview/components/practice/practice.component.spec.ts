import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { providePrismIcons } from '@core/config/icons';
import { AuthService } from '@core/services/auth.service';
import { ThemeService } from '@core/services/theme.service';
import { QuestionsService } from '../../data/questions.service';
import { UserState } from '../../state/user-state';
import { Interview } from '../../state/interview';
import { PracticeComponent, type PracticeMode } from './practice.component';

describe('PracticeComponent', () => {
  const catalog = [{
    id: 'rh', title: 'RH', color: '', description: '',
    sections: [{ id: 's', title: 'S', questions: [
      { id: 'a', question: 'Question A', answer: 'Réponse A' },
      { id: 'b', question: 'Question B', answer: 'Réponse B' },
    ] }],
  }];
  function setup(mode: PracticeMode) {
    const revealed = signal(new Set<string>());
    TestBed.configureTestingModule({ providers: [
      provideRouter([]), providePrismIcons(), Interview,
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: {
        viewed: signal(new Set()), bookmarks: signal(new Set()), notes: signal({}), revealed,
        resetRevealed: () => revealed.set(new Set()),
        toggleRevealed: (id: string) => revealed.update(ids => new Set([...ids, id])),
        markViewed: vi.fn(),
      } },
      { provide: AuthService, useValue: { stack: signal([]) } },
      { provide: ThemeService, useValue: {} },
    ] });
    const fixture = TestBed.createComponent(PracticeComponent);
    fixture.componentRef.setInput('mode', mode);
    fixture.componentRef.setInput('topic', 'rh');
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance, svc: TestBed.inject(Interview) };
  }

  it('shows one card, supports skips and reports only explicitly revealed answers', () => {
    const { fixture, component } = setup('flashcards');
    expect(component.deck().length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('app-question-card')).toHaveLength(1);
    component.move(1);
    component.reveal('b');
    component.move(-1);
    component.finish();
    expect(component.finished()?.reviewed).toBe(1);
  });

  it('uses the existing daily selection and does not mark cards as viewed on mount', () => {
    const { component, svc } = setup('daily');
    expect(component.deck()).toEqual(svc.dailyQuestions());
    expect(svc.viewedQuestions().size).toBe(0);
    expect(component.revealed()).toBe(false);
  });

  it('keeps simulation manual, advances without resetting elapsed time and stops on finish', () => {
    const { component, svc } = setup('simulation');
    const clock = vi.spyOn(performance, 'now').mockReturnValue(10);
    try {
      expect(svc.mockRunning()).toBe(false);
      component.toggleTimer();
      clock.mockReturnValue(3010);
      component.move(1);
      expect(svc.mockRunning()).toBe(true);
      component.finish();
      expect(component.finished()?.elapsed).toBe(3);
      expect(svc.mockRunning()).toBe(false);
    } finally { clock.mockRestore(); }
  });
});
