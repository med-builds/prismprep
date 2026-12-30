import { buildCategoryTree, isCatalogRevision, type PrerenderCatalog } from './catalog';

const PUBLIC_SNAPSHOT = /^\/catalog-snapshots\/[a-f0-9]{64}\.json$/;

/** Fetch only a same-origin, versioned, public article. */
export async function fetchPrerenderArticle(href: string, signal: AbortSignal): Promise<string> {
  if (!PUBLIC_SNAPSHOT.test(href)) throw new Error('Invalid article URL');
  const response = await fetch(href, { signal });
  if (!response.ok) throw new Error('Article unavailable');
  const body: unknown = await response.json();
  if (typeof body !== 'string' || !body.trim()) throw new Error('Invalid article');
  return body;
}

/** Read only the same-origin, public snapshot advertised by a prerendered document. */
export async function fetchPrerenderCatalog(document: Document): Promise<PrerenderCatalog | null> {
  const href = document.head.querySelector('link[rel="preload"][as="fetch"][href^="/catalog-snapshots/"]')?.getAttribute('href');
  if (!href || !PUBLIC_SNAPSHOT.test(href)) return null;
  try {
    const response = await fetch(href, { signal: AbortSignal.timeout(3500) });
    if (!response.ok) return null;
    const catalog = await response.json() as PrerenderCatalog;
    if (!catalog.categories.length || !catalog.sections.length || !catalog.questions.length) return null;
    if (catalog.revision !== undefined && !isCatalogRevision(catalog.revision)) return null;
    // Keep a directly linked article visible across bootstrap. Other article bodies
    // remain on demand, and a failed read can be retried from the reader.
    const questionId = new URL(document.URL).pathname.match(/^\/question\/([a-z0-9-]+)$/)?.[1];
    const article = catalog.questions.find(question => question.id === questionId);
    if (article?.deepDiveHref) {
      try { article.deep_dive = await fetchPrerenderArticle(article.deepDiveHref, AbortSignal.timeout(3500)); }
      catch { /* reader shows retry */ }
    }
    buildCategoryTree(catalog); // reject an invalid snapshot; the live API remains the fallback
    return catalog;
  } catch {
    return null;
  }
}
