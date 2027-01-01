import { AuthService } from '@core/services/auth.service';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DeepDivePaneComponent } from './deep-dive-pane.component';

describe('Deep Dive reader', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AuthService, useValue: { loading: () => false, locale: () => null, uid: null } }] });
  });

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
    expect(el.querySelectorAll('h1').length).toBe(1);
    const heading = el.querySelector('.pane-body h1');
    expect(heading?.textContent).toContain('Pourquoi utiliser Git ?');
    expect(fixture.componentInstance.headings().map(h => h.label)).toEqual(['Première section', 'Deuxième section']);
    expect([...el.querySelectorAll('.pane-body h2')].map(h => h.textContent)).toEqual(['Première section', 'Deuxième section']);
    const close = vi.spyOn(fixture.componentInstance.closed, 'emit');
    el.querySelector<HTMLButtonElement>('.pane-back')?.click();
    expect(close).toHaveBeenCalledOnce();
  });

  it('renders crawlable prev, next, related, and category links without colliding with article h2 outline', async () => {
    const fixture = await render();
    fixture.componentRef.setInput('category', { id: 'git', label: 'Git' });
    fixture.componentRef.setInput('prevQuestion', { id: 'git-1', label: 'Merge vs rebase', slug: 'merge-vs-rebase' });
    fixture.componentRef.setInput('nextQuestion', { id: 'git-3', label: 'Cherry-pick', slug: 'cherry-pick' });
    fixture.componentRef.setInput('relatedQuestions', [{ id: 'git-4', label: 'Reflog', slug: 'reflog' }]);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const breadcrumbHrefs = [...el.querySelectorAll<HTMLAnchorElement>('.pane-breadcrumb a')].map(a => a.getAttribute('href'));
    expect(breadcrumbHrefs).toEqual(['/', '/git']);
    const hrefs = [...el.querySelectorAll<HTMLAnchorElement>('.pane-related a')].map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(['/question/git-1/merge-vs-rebase', '/question/git-3/cherry-pick', '/question/git-4/reflog', '/git']);
    expect([...el.querySelectorAll('.pane-body h2')].map(h => h.textContent)).toEqual(['Première section', 'Deuxième section']);
  });


  it('loads a versioned article only when the reader opens and allows retry', async () => {
    const href = '/catalog-snapshots/' + 'a'.repeat(64) + '.json';
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify('## Article complet\n\nUn exemple.')));
    try {
      const fixture = TestBed.createComponent(DeepDivePaneComponent);
      fixture.componentRef.setInput('question', 'Question');
      fixture.componentRef.setInput('deepDive', '');
      fixture.componentRef.setInput('deepDiveHref', href);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Impossible de charger');
      fixture.componentInstance.article.reload();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Un exemple.');
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(fetchMock.mock.calls[0]?.[0]).toBe(href);
    } finally { fetchMock.mockRestore(); }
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
