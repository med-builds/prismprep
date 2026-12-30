import { buildCategoryTree, isCatalogRevision, type PrerenderCatalog } from './catalog';

/** Read only the same-origin, public snapshot advertised by a prerendered document. */
export async function fetchPrerenderCatalog(document: Document): Promise<PrerenderCatalog | null> {
  const href = document.head.querySelector('link[rel="preload"][as="fetch"][href^="/catalog-snapshots/"]')?.getAttribute('href');
  if (!href || !/^\/catalog-snapshots\/[a-f0-9]{64}\.json$/.test(href)) return null;
  try {
    const response = await fetch(href, { signal: AbortSignal.timeout(3500) });
    if (!response.ok) return null;
    const catalog = await response.json() as PrerenderCatalog;
    if (!catalog.categories.length || !catalog.sections.length || !catalog.questions.length) return null;
    if (catalog.revision !== undefined && !isCatalogRevision(catalog.revision)) return null;
    buildCategoryTree(catalog); // reject an invalid snapshot; the live API remains the fallback
    return catalog;
  } catch {
    return null;
  }
}
