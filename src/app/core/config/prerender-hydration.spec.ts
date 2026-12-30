import { canHydratePrerender } from './prerender-hydration';

describe('public hydration eligibility', () => {
  const root = { pathname: '/', search: '', hash: '' };
  let doc: Document;
  beforeEach(() => {
    localStorage.clear();
    doc = document.implementation.createHTMLDocument();
    doc.body.innerHTML = '<app-root ngh="1"></app-root>';
    doc.head.innerHTML = '<link rel="canonical" href="https://prismprep.dev/">';
  });
  afterEach(() => localStorage.clear());

  it('hydrates a matching public category with no personalization', () => {
    doc.head.querySelector('link')!.href = 'https://prismprep.dev/java';
    expect(canHydratePrerender(doc, { ...root, pathname: '/java' })).toBe(true);
    // Theme is presentational; the same public tree is still used.
    localStorage.setItem('theme', 'dark');
    expect(canHydratePrerender(doc, { ...root, pathname: '/java' })).toBe(true);
  });

  it('keeps the normal client startup for a changed or missing static tree', () => {
    expect(canHydratePrerender(doc, { ...root, search: '?q=java' })).toBe(false);
    expect(canHydratePrerender(doc, { ...root, hash: '#recovery' })).toBe(false);
    expect(canHydratePrerender(doc, { ...root, pathname: '/question/example' })).toBe(false);
    expect(canHydratePrerender(doc, { ...root, pathname: '/unknown' })).toBe(false);
    doc.querySelector('app-root')!.removeAttribute('ngh');
    expect(canHydratePrerender(doc, root)).toBe(false);
  });

  it('hydrates matching public DOM without inspecting private learner storage', () => {
    for (const key of ['prism-local-stack', 'prism-last-category', 'shuffled-ids', 'prism.study.v1.guest', 'sb-project-auth-token']) {
      localStorage.setItem(key, 'saved');
      expect(canHydratePrerender(doc, root)).toBe(true);
      localStorage.clear();
    }
  });
});
