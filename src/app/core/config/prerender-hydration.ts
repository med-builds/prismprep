import { InjectionToken, signal, type WritableSignal } from '@angular/core';

/** A static guest layout is claimed before adapting it to the real viewport. */
export const PRERENDER_HYDRATION = new InjectionToken<WritableSignal<boolean>>('prism.prerender.hydration', {
  factory: () => signal(false),
});

/** Only public, unpersonalized static documents have matching initial DOM. */
export function canHydratePrerender(document: Document, location: Pick<Location, 'pathname' | 'search' | 'hash'>, storage: Storage): boolean {
  if (!document.querySelector('app-root[ngh]') || location.search || location.hash || location.pathname.startsWith('/question/')) return false;
  try {
    // A hosting fallback can return the homepage HTML for an unknown URL.
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    if (!canonical || new URL(canonical).pathname !== location.pathname) return false;
    // Saved progress, ordering, resume or an account can change the initial tree.
    for (const key of ['prism-local-stack', 'prism-last-category', 'shuffled-ids', 'prism.study.v1.guest']) {
      if (storage.getItem(key) !== null) return false;
    }
    for (let i = 0; i < storage.length; i++) {
      if (storage.key(i)?.startsWith('sb-')) return false;
    }
    return true;
  } catch {
    return false;
  }
}
