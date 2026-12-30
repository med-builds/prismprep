import { buildCategoryTree, type Catalog } from './catalog';

/** Read only the same-origin, public snapshot advertised by a prerendered document. */
export async function fetchPrerenderCatalog(document: Document): Promise<Catalog | null> {
  if (!document.head.querySelector('link[rel="preload"][as="fetch"][href="/catalog.json"]')) return null;
  try {
    const response = await fetch('/catalog.json', { signal: AbortSignal.timeout(3500) });
    if (!response.ok) return null;
    const catalog = await response.json() as Catalog;
    if (!catalog.categories.length || !catalog.sections.length || !catalog.questions.length) return null;
    buildCategoryTree(catalog); // reject an invalid snapshot; the live API remains the fallback
    return catalog;
  } catch {
    return null;
  }
}
