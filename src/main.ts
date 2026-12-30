import { bootstrapApplication, provideClientHydration, withNoHttpTransferCache } from '@angular/platform-browser';
import { mergeApplicationConfig, signal } from '@angular/core';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { PRERENDER_HYDRATION, canHydratePrerender } from './app/core/config/prerender-hydration';
import { PRERENDER_CATALOG } from './app/features/interview/data/questions.service';
import { fetchPrerenderCatalog } from './app/features/interview/data/prerender-catalog';

declare global {
  interface Window { prismStartHydrationEvents?: () => void }
}

async function start(): Promise<void> {
  // Leave the static reading surface intact while its matching public data loads.
  // CSR/admin/development documents have no snapshot preload and start normally.
  const [catalog] = await Promise.all([
    fetchPrerenderCatalog(document),
    // A direct article navigation needs Markdown immediately. Keep its static
    // article visible until the lazy renderer is downloaded, unlike study lists.
    location.pathname.startsWith('/question/')
      ? Promise.all([
          import('./app/shared/services/markdown.service'),
          import('./app/features/interview/components/deep-dive-pane/deep-dive-pane.component'),
        ]).catch(() => undefined)
      : Promise.resolve(),
  ]);
  let hydrate = false;
  try { hydrate = Boolean(catalog && canHydratePrerender(document, location)); } catch { /* storage disabled */ }
  const config = catalog ? mergeApplicationConfig(appConfig, {
    providers: [
      { provide: PRERENDER_CATALOG, useValue: catalog },
      ...(hydrate ? [
        { provide: PRERENDER_HYDRATION, useValue: signal(true) },
        provideClientHydration(withNoHttpTransferCache()),
      ] : []),
    ],
  }) : appConfig;
  // Only matching static documents use Angular incremental hydration.
  if (hydrate) window.prismStartHydrationEvents?.();
  delete window.prismStartHydrationEvents;
  await bootstrapApplication(App, config);
}

void start().catch(err => console.error(err));
