import { AuthService } from '@core/services/auth.service';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SearchResultsComponent, searchExcerpt } from './search-results.component';

const category = { title: 'Java', color: '' };
const items = [
  { category, question: { id: 'q1', question: 'Types primitifs ?', answer: 'Les types primitifs sont connus.', deepDive: '## Explications\nType primitif.' } },
  { category, question: { id: 'q2', question: 'Deuxième question ?', answer: 'Une autre réponse.' } },
];

describe('compact search results', () => {
  it('shows meaningful match context for long answers', () => {
    const text = 'un '.repeat(100) + 'important concept ' + 'autre '.repeat(60);
    expect(searchExcerpt(text, 'concept')).toContain('concept');
    expect(searchExcerpt(text, 'concept').length).toBeLessThanOrEqual(142);
    expect(searchExcerpt('Une courte réponse.', 'une')).toBe('Une courte réponse.');
  });

  it('creates only the chosen full answer and preserves the original question actions', async () => {
    TestBed.configureTestingModule({ imports: [SearchResultsComponent], providers: [provideRouter([]), { provide: AuthService, useValue: { loading: () => false, locale: () => null, uid: null } }] });
    const fixture = TestBed.createComponent(SearchResultsComponent);
    fixture.componentRef.setInput('items', items);
    fixture.componentRef.setInput('query', 'types');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const buttons = el.querySelectorAll<HTMLButtonElement>('.result-trigger');
    expect(buttons.length).toBe(2);
    expect(el.querySelectorAll('app-question-card').length).toBe(0);
    buttons[0]!.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-card').length).toBe(1);
    expect(buttons[0]!.getAttribute('aria-expanded')).toBe('true');
    const emit = vi.spyOn(fixture.componentInstance.toggleBookmark, 'emit');
    el.querySelector<HTMLButtonElement>('app-question-card .bookmark-btn')!.click();
    expect(emit).toHaveBeenCalledWith('q1');
    buttons[1]!.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('app-question-card').length).toBe(1);
    expect(el.querySelector('app-question-card')!.getAttribute('data-question-id')).toBe('q2');
    expect(buttons[0]!.getAttribute('aria-expanded')).toBe('false');
  });

  it('never reveals an answer preview in hidden flashcard mode', () => {
    TestBed.configureTestingModule({ imports: [SearchResultsComponent], providers: [provideRouter([]), { provide: AuthService, useValue: { loading: () => false, locale: () => null, uid: null } }] });
    const fixture = TestBed.createComponent(SearchResultsComponent);
    fixture.componentRef.setInput('items', items);
    fixture.componentRef.setInput('flashcardMode', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.result-excerpt').length).toBe(0);
  });
});
