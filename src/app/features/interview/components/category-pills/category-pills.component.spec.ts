import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CategoryPillsComponent } from './category-pills.component';
import { Interview } from '../../state/interview';

describe('Responsive category selection', () => {
  it('keeps the native picker synchronized with the route and emits deliberate selections', async () => {
    TestBed.configureTestingModule({
      imports: [CategoryPillsComponent],
      providers: [{
        provide: Interview,
        useValue: { activeCategories: signal([{ id: 'java', title: 'Java', sections: [] }, { id: 'sql', title: 'SQL', sections: [] }]) },
      }],
    });
    const fixture = TestBed.createComponent(CategoryPillsComponent);
    fixture.componentRef.setInput('activeCategory', 'java');
    const selected = vi.spyOn(fixture.componentInstance.categoryChange, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();
    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    expect(select.value).toBe('java');
    select.value = 'sql';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(selected).toHaveBeenCalledExactlyOnceWith('sql');
    fixture.componentRef.setInput('activeCategory', 'sql');
    fixture.detectChanges();
    expect(select.value).toBe('sql');
    expect(selected).toHaveBeenCalledOnce();
  });
});
