import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminContentService, type CategoryRow } from '../data/admin-content.service';
import { AdminBrowserPage } from './admin-browser.page';

const categories: CategoryRow[] = [
  {id: 'a', title: 'Example A', color: '', description: '', sort_order: 0},
  {id: 'b', title: 'Example B', color: '', description: '', sort_order: 1},
];

describe('AdminBrowserPage reorder safety', () => {
  const reorder = vi.fn();
  const reordering = signal(false);
  let page: AdminBrowserPage;

  beforeEach(async () => {
    reorder.mockReset();
    reordering.set(false);
    await TestBed.configureTestingModule({
      imports: [AdminBrowserPage],
      providers: [
        provideRouter([]),
        {provide: AdminContentService, useValue: {
          loaded: signal(true), categories: signal(categories), sections: signal([]), questions: signal([]),
          expandedCategories: signal(new Set()), expandedSections: signal(new Set()), reordering, reorder,
        }},
      ],
    }).overrideComponent(AdminBrowserPage, {set: {template: '', imports: []}}).compileComponents();
    page = TestBed.createComponent(AdminBrowserPage).componentInstance;
  });

  it('does not reorder a filtered list using visible indexes', () => {
    page.searchQuery.set('Example B');
    page.moveCategory('b', -1);
    expect(reorder).not.toHaveBeenCalled();
  });

  it('submits stable full sibling IDs and prevents concurrent or impossible moves', () => {
    page.moveCategory('b', -1);
    expect(reorder).toHaveBeenCalledExactlyOnceWith('categories', null, ['a', 'b'], ['b', 'a']);
    reordering.set(true);
    page.moveCategory('b', -1);
    reordering.set(false);
    page.moveCategory('a', -1);
    expect(reorder).toHaveBeenCalledOnce();
  });
});
