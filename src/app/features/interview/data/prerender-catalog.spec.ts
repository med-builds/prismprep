import { fetchPrerenderCatalog } from './prerender-catalog';

describe('prerender catalog', () => {
  const snapshot = {
    categories: [{ id: 'java' }],
    sections: [{ id: 'section', category_id: 'java' }],
    questions: [{ id: 'question', section_id: 'section' }],
  };
  let doc: Document;
  beforeEach(() => { doc = document.implementation.createHTMLDocument(); });
  afterEach(() => vi.restoreAllMocks());

  function advertise(): void {
    const link = doc.createElement('link');
    link.rel = 'preload';
    link.setAttribute('as', 'fetch');
    link.href = '/catalog.json';
    doc.head.append(link);
  }

  it('does not fetch a snapshot from ordinary CSR documents', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    expect(await fetchPrerenderCatalog(doc)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('uses the public initial snapshot for prerendered pages', async () => {
    advertise();
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(snapshot)));
    expect(await fetchPrerenderCatalog(doc)).toEqual(snapshot);
    expect(fetch).toHaveBeenCalledWith('/catalog.json', expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  it('falls back to the live API when the snapshot is invalid or unavailable', async () => {
    advertise();
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('not JSON'));
    expect(await fetchPrerenderCatalog(doc)).toBeNull();
    fetch.mockResolvedValue(new Response(JSON.stringify({ ...snapshot, sections: [{ id: 'section', category_id: 'missing' }] })));
    expect(await fetchPrerenderCatalog(doc)).toBeNull();
    fetch.mockRejectedValue(new Error('offline'));
    expect(await fetchPrerenderCatalog(doc)).toBeNull();
  });
});
