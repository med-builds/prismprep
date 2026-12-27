import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { providePrismIcons } from '@core/config/icons';
import { Interview, type SavedFilter } from '../../state/interview';
import { LibraryComponent } from './library.component';

describe('LibraryComponent', () => {
  const category = { id: 'java', title: 'Java', description: '', color: '', sections: [] };
  const other = { ...category, id: 'rh', title: 'RH' };
  const items = [
    { category, question: { id: 'a', question: 'Interfaces', answer: 'A' } },
    { category, question: { id: 'b', question: 'Classes', answer: 'B' } },
    { category: other, question: { id: 'c', question: 'Entretien', answer: 'C' } },
    { category: other, question: { id: 'd', question: 'Non enregistré', answer: 'D' } },
  ];
  function setup() {
    const bookmarks = signal(new Set(['a', 'b']));
    const notes = signal<Record<string, string>>({ a: 'Réviser demain', c: 'Mon exemple', d: '  ' });
    const savedQuestions = computed(() => items.map(item => ({ ...item, bookmarked: bookmarks().has(item.question.id), note: notes()[item.question.id]?.trim() ?? '' }))
      .filter(item => item.bookmarked || item.note));
    const getSavedQuestions = (filter: SavedFilter, topic: string | null) => savedQuestions().filter(item =>
      (!topic || item.category.id === topic) && (filter === 'all' || (filter === 'favorites' ? item.bookmarked : Boolean(item.note))));
    TestBed.configureTestingModule({ providers: [
      provideRouter([]), providePrismIcons(),
      { provide: Interview, useValue: { allQuestionsFlat: signal(items), categoryTree: signal([category, other]),
        bookmarks, notes, savedQuestions, getSavedQuestions, userState: { syncing: signal(false) }, toggleBookmark: vi.fn(),
        markViewed: vi.fn(), updateNote: vi.fn(),
      } },
    ] });
    const fixture = TestBed.createComponent(LibraryComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance, bookmarks, notes };
  }
  it('deduplicates favorites and notes and never counts whitespace-only notes', () => {
    const { component } = setup();
    expect(component.saved().map(item => item.question.id)).toEqual(['a', 'b', 'c']);
  });
  it('filters both kinds, category, and private note text locally', () => {
    const { fixture, component } = setup();
    fixture.componentRef.setInput('filter', 'notes');
    expect(component.filtered().map(item => item.question.id)).toEqual(['a', 'c']);
    component.query.set('demain');
    expect(component.filtered().map(item => item.question.id)).toEqual(['a']);
    fixture.componentRef.setInput('topic', 'rh');
    expect(component.filtered()).toEqual([]);
    component.query.set('');
    expect(component.filtered().map(item => item.question.id)).toEqual(['c']);
  });
  it('preserves the open reader when a user removes the last saved state', () => {
    const { fixture, component, bookmarks, notes } = setup();
    fixture.componentRef.setInput('selectedId', 'a');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('textarea')).not.toBeNull();
    bookmarks.set(new Set(['b']));
    notes.set({ c: 'Mon exemple' });
    expect(component.saved().map(item => item.question.id)).toEqual(['b', 'c']);
    expect(component.selected()?.question.id).toBe('a');
  });
});
