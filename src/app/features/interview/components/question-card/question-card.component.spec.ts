import { AuthService } from '@core/services/auth.service';
import { TestBed } from '@angular/core/testing';
import { QuestionCardComponent } from './question-card.component';

describe('actual question progress', () => {
  let callback: IntersectionObserverCallback | undefined;
  const disconnect = vi.fn();

  beforeEach(async () => {
    callback = undefined;
    vi.useFakeTimers();
    class Observer {
      constructor(cb: IntersectionObserverCallback) { callback = cb; }
      observe = vi.fn();
      disconnect = disconnect;
    }
    vi.stubGlobal('IntersectionObserver', Observer);
    await TestBed.configureTestingModule({ imports: [QuestionCardComponent], providers: [{ provide: AuthService, useValue: { loading: () => false, locale: () => null, uid: null } }] })
      .overrideComponent(QuestionCardComponent, {
        set: { template: '@if (showAnswer()) { <div #visibleAnswer>Answer</div> }' },
      })
      .compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    disconnect.mockClear();
  });

  function render(hidden = false) {
    const fixture = TestBed.createComponent(QuestionCardComponent);
    fixture.componentRef.setInput('question', { id: 'q', question: 'Question', answer: 'Answer' });
    fixture.componentRef.setInput('flashcardMode', hidden);
    const emit = vi.spyOn(fixture.componentInstance.markViewed, 'emit');
    fixture.detectChanges();
    return { fixture, emit };
  }

  function intersect(isIntersecting: boolean) {
    callback?.([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
  }

  it('does not count mounted/offscreen cards and requires deliberate reading time in view', () => {
    const { emit } = render();
    expect(emit).not.toHaveBeenCalled();
    expect(callback).toBeDefined();
    intersect(true);
    vi.advanceTimersByTime(400);
    intersect(false);
    vi.advanceTimersByTime(1000);
    expect(emit).not.toHaveBeenCalled();
    intersect(true);
    vi.advanceTimersByTime(750);
    expect(emit).toHaveBeenCalledExactlyOnceWith('q');
    intersect(true);
    vi.advanceTimersByTime(1500);
    expect(emit).toHaveBeenCalledTimes(1);
  });

  it('counts an intentional flashcard reveal', () => {
    const { fixture, emit } = render(true);
    expect(callback).toBeUndefined();
    expect(emit).not.toHaveBeenCalled();
    fixture.componentInstance.onReveal();
    expect(emit).toHaveBeenCalledExactlyOnceWith('q');
  });
});
