import { TestBed } from '@angular/core/testing';
import { DeepDivePaneComponent } from './deep-dive-pane.component';

describe('Deep Dive reader', () => {
  async function render() {
    const fixture = TestBed.createComponent(DeepDivePaneComponent);
    fixture.componentRef.setInput('question', 'Pourquoi utiliser Git ?');
    fixture.componentRef.setInput('deepDive', '## Première section\n\nLe chemin /api est utile.\n\n## Deuxième section\n\nLe chemin /api est documenté.');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('keeps the question in the reading body and maps the outline to article headings', async () => {
    const fixture = await render();
    const el: HTMLElement = fixture.nativeElement;
    const heading = el.querySelector('.pane-body h1');
    expect(heading?.textContent).toContain('Pourquoi utiliser Git ?');
    expect(fixture.componentInstance.headings().map(h => h.label)).toEqual(['Première section', 'Deuxième section']);
    expect([...el.querySelectorAll('.pane-body h2')].map(h => h.textContent)).toEqual(['Première section', 'Deuxième section']);
    const close = vi.spyOn(fixture.componentInstance.closed, 'emit');
    el.querySelector<HTMLButtonElement>('.pane-back')?.click();
    expect(close).toHaveBeenCalledOnce();
  });

  it('allows slashes in search and clears search without closing the reader', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    component.toggleSearch();
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '/api';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.searchResults()).toBe(2);
    const slash = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
    input.dispatchEvent(slash);
    expect(slash.defaultPrevented).toBe(false);
    const close = vi.spyOn(component.closed, 'emit');
    component.clearSearch();
    fixture.detectChanges();
    expect(component.showSearch()).toBe(false);
    expect(component.searchQuery()).toBe('');
    expect(close).not.toHaveBeenCalled();
  });
});
