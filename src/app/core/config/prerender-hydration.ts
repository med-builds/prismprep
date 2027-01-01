import { InjectionToken, signal, type WritableSignal } from '@angular/core';

/** Claim the public DOM before applying viewport, progress and preferences. */
export const PRERENDER_HYDRATION = new InjectionToken<WritableSignal<boolean>>('prism.prerender.hydration', {
  factory: () => signal(false),
});

/** Matching public study documents can hydrate even with saved learner state. */
export function canHydratePrerender(document: Document, location: Pick<Location, 'pathname' | 'search' | 'hash'>): boolean {
  if (
    !document.querySelector('app-root[ngh]') ||
    location.search ||
    location.hash ||
    location.pathname.startsWith('/question/') ||
    location.pathname.startsWith('/en/question/')
  ) return false;
  try {
    // A hosting fallback can return homepage HTML for an unknown URL.
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    return Boolean(canonical && new URL(canonical).pathname === location.pathname);
  } catch {
    return false;
  }
}
