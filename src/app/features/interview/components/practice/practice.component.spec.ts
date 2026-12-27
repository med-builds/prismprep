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
  function setup(mode: PracticeMode, options: { viewed?: string[]; saved?: boolean; loading?: boolean } = {}) {
    const revealed = signal(new Set<string>());
    const viewed = signal(new Set(options.viewed ?? []));
    const bookmarks = signal(new Set(options.saved ? ['a'] : []));
    const notes = signal<Record<string, string>>(options.saved ? { b: 'My note' } : {});
    const loading = signal(Boolean(options.loading));
    const uid = signal<string | null>(null);
    TestBed.configureTestingModule({ providers: [
      provideRouter([]), providePrismIcons(), Interview,
      { provide: QuestionsService, useValue: { categoryTree: signal(catalog), loaded: signal(true) } },
      { provide: UserState, useValue: {
        viewed, bookmarks, notes, revealed, loading,
        resetRevealed: () => revealed.set(new Set()),
        toggleRevealed: (id: string) => revealed.update(ids => new Set([...ids, id])),
        markViewed: vi.fn(),
      } },
      { provide: AuthService, useValue: { stack: signal([]), get uid() { return uid(); } } },
      { provide: ThemeService, useValue: {} },
    ] });
    const fixture = TestBed.createComponent(PracticeComponent);
    fixture.componentRef.setInput('mode', mode);
    fixture.componentRef.setInput('topic', 'rh');
    fixture.componentRef.setInput('fromLibrary', Boolean(options.saved));
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance, svc: TestBed.inject(Interview), bookmarks, notes, loading, uid };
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


  it('continues the first unread card while retaining earlier cards', () => {
    const { component } = setup('flashcards', { viewed: ['a'] });
    expect(component.current()?.question.id).toBe('b');
    expect(component.index()).toBe(1);
    component.move(-1);
    expect(component.current()?.question.id).toBe('a');
  });

  it('reviews the saved union, freezes the deck, and resets on account change', () => {
    const { fixture, component, bookmarks, notes, uid } = setup('flashcards', { saved: true, viewed: ['a'] });
    expect(component.deck().map(item => item.question.id)).toEqual(['a', 'b']);
    expect(component.current()?.question.id).toBe('a');
    expect(component.deck().some(item => 'note' in item)).toBe(false);
    bookmarks.set(new Set());
    notes.set({});
    fixture.detectChanges();
    expect(component.deck().length).toBe(2);
    uid.set('different-account');
    fixture.detectChanges();
    expect(component.deck()).toEqual([]);
  });

  it('waits for saved collections and honors the selected filter', () => {
    const { fixture, component, loading } = setup('flashcards', { saved: true, loading: true });
    expect(component.deck()).toEqual([]);
    fixture.componentRef.setInput('savedFilter', 'notes');
    loading.set(false);
    fixture.detectChanges();
    expect(component.deck().map(item => item.question.id)).toEqual(['b']);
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
