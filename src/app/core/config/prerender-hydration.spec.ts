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
    expect(canHydratePrerender(doc, { ...root, pathname: '/java' }, localStorage)).toBe(true);
    // Theme is presentational; the same public tree is still used.
    localStorage.setItem('theme', 'dark');
    expect(canHydratePrerender(doc, { ...root, pathname: '/java' }, localStorage)).toBe(true);
  });

  it('keeps the normal client startup for a changed or missing static tree', () => {
    expect(canHydratePrerender(doc, { ...root, search: '?q=java' }, localStorage)).toBe(false);
    expect(canHydratePrerender(doc, { ...root, hash: '#recovery' }, localStorage)).toBe(false);
    expect(canHydratePrerender(doc, { ...root, pathname: '/question/example' }, localStorage)).toBe(false);
    expect(canHydratePrerender(doc, { ...root, pathname: '/unknown' }, localStorage)).toBe(false);
    doc.querySelector('app-root')!.removeAttribute('ngh');
    expect(canHydratePrerender(doc, root, localStorage)).toBe(false);
  });

  it('does not claim personalized or authenticated DOM from a public snapshot', () => {
    for (const key of ['prism-local-stack', 'prism-last-category', 'shuffled-ids', 'prism.study.v1.guest', 'sb-project-auth-token']) {
      localStorage.setItem(key, 'saved');
      expect(canHydratePrerender(doc, root, localStorage)).toBe(false);
      localStorage.clear();
    }
  });
});
