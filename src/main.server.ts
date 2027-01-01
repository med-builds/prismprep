import { bootstrapApplication, provideClientHydration, withNoHttpTransferCache, type BootstrapContext } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';
import { inject, mergeApplicationConfig, provideAppInitializer } from '@angular/core';
import { provideServerRendering } from '@angular/ssr';
import catalogJson from '../.prism-prerender/catalog.json';
import catalogFile from '../.prism-prerender/catalog-file.json';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { SUPABASE_URL } from './app/core/config/supabase.config';
import { PRERENDER_CATALOG } from './app/features/interview/data/questions.service';
import type { PrerenderCatalog } from './app/features/interview/data/catalog';
import { EN } from './app/shared/i18n/en';
import { registerEnglishDictionary } from './app/shared/i18n/translations';

registerEnglishDictionary(EN);

const catalog = catalogJson as PrerenderCatalog;

// This entry point runs only during Angular's static prerender build.
export default (context: BootstrapContext) => bootstrapApplication(App, mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(),
    provideClientHydration(withNoHttpTransferCache()),
    { provide: PRERENDER_CATALOG, useValue: catalog },
    provideAppInitializer(() => {
      const document = inject(DOCUMENT);
      const connection = document.createElement('link');
      connection.rel = 'preconnect';
      connection.href = new URL(inject(SUPABASE_URL)).origin;
      connection.crossOrigin = 'anonymous';
      document.head.appendChild(connection);
      const preload = document.createElement('link');
      preload.rel = 'preload';
      preload.setAttribute('as', 'fetch');
      preload.href = catalogFile.href;
      preload.crossOrigin = 'anonymous';
      document.head.appendChild(preload);
    }),
  ],
}), context);
