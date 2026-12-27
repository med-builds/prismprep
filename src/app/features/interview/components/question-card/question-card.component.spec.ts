import { TestBed } from '@angular/core/testing';
import { providePrismIcons } from '@core/config/icons';
import { QuestionCardComponent } from './question-card.component';

describe('actual question progress', () => {
  let callback: IntersectionObserverCallback | undefined;
  const disconnect = vi.fn();

  beforeEach(() => {
    callback = undefined;
    vi.useFakeTimers();
    class Observer {
      constructor(cb: IntersectionObserverCallback) { callback = cb; }
      observe = vi.fn();
      disconnect = disconnect;
    }
    vi.stubGlobal('IntersectionObserver', Observer);
    TestBed.configureTestingModule({ imports: [QuestionCardComponent] })
      .overrideComponent(QuestionCardComponent, {
        set: { template: '@if (showAnswer()) { <div #visibleAnswer>Answer</div> }' },
      });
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

  it('does not count mounted/offscreen cards and requires time in view', () => {
    const { emit } = render();
    expect(emit).not.toHaveBeenCalled();
    expect(callback).toBeDefined();
    intersect(true);
    vi.advanceTimersByTime(500);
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

  it('counts an intentional flashcard reveal, but not its initial hidden render', () => {
    const { fixture, emit } = render(true);
    expect(callback).toBeUndefined();
    expect(emit).not.toHaveBeenCalled();
    fixture.componentInstance.onReveal();
    expect(emit).toHaveBeenCalledExactlyOnceWith('q');
  });
});

describe('question examples', () => {
  it('shows code and its expected result together only after the answer is visible', () => {
    TestBed.configureTestingModule({
      imports: [QuestionCardComponent],
      providers: [providePrismIcons()],
    });
    const fixture = TestBed.createComponent(QuestionCardComponent);
    fixture.componentRef.setInput('question', {
      id: 'sql-test', question: 'How?', answer: 'Answer', code: 'SELECT 1;',
      language: 'sql', example: 'Résultat : 1.',
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-code-block')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.example-note')?.textContent).toContain('Résultat : 1.');
    fixture.componentRef.setInput('flashcardMode', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-code-block')).toBeNull();
    expect(fixture.nativeElement.querySelector('.example-note')).toBeNull();
    fixture.componentRef.setInput('revealedCards', new Set(['sql-test']));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.example-note')?.textContent).toContain('Résultat : 1.');
  });
});
