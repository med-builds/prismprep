import { bootstrapApplication, type BootstrapContext } from '@angular/platform-browser';
import { mergeApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/ssr';
import catalogJson from '../.prism-prerender/catalog.json';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { PRERENDER_CATALOG } from './app/features/interview/data/questions.service';
import type { Catalog } from './app/features/interview/data/catalog';

const catalog = catalogJson as Catalog;

// This entry point runs only during Angular's static prerender build.
export default (context: BootstrapContext) => bootstrapApplication(App, mergeApplicationConfig(appConfig, {
  providers: [provideServerRendering(), { provide: PRERENDER_CATALOG, useValue: catalog }],
}), context);
