import { bootstrapApplication, type BootstrapContext } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';
import { inject, mergeApplicationConfig, provideAppInitializer } from '@angular/core';
import { provideServerRendering } from '@angular/ssr';
import catalogJson from '../.prism-prerender/catalog.json';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { PRERENDER_CATALOG } from './app/features/interview/data/questions.service';
import type { Catalog } from './app/features/interview/data/catalog';

const catalog = catalogJson as Catalog;

// This entry point runs only during Angular's static prerender build.
export default (context: BootstrapContext) => bootstrapApplication(App, mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(),
    { provide: PRERENDER_CATALOG, useValue: catalog },
    provideAppInitializer(() => {
      const document = inject(DOCUMENT);
      const preload = document.createElement('link');
      preload.rel = 'preload';
      preload.setAttribute('as', 'fetch');
      preload.href = '/catalog.json';
      preload.crossOrigin = 'anonymous';
      document.head.appendChild(preload);
    }),
  ],
}), context);
