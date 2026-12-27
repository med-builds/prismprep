import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/core';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let seo: SeoService;
  let title: Title;
  let meta: Meta;
  let doc: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), SeoService],
    });
    seo = TestBed.inject(SeoService);
    title = TestBed.inject(Title);
    meta = TestBed.inject(Meta);
    doc = TestBed.inject(DOCUMENT);
  });

  afterEach(() => {
    doc.querySelector('script[type="application/ld+json"][data-prism-route-ld="true"]')?.remove();
    doc.querySelector('link[rel="canonical"]')?.remove();
    TestBed.resetTestingModule();
  });

  it('sets homepage title without duplicating brand name', () => {
    seo.updatePage({ title: '', description: 'Desc', route: '' });
    expect(title.getTitle()).toBe('Prism — Préparez vos entretiens techniques');
    expect(doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe('https://prismprep.dev/');
    expect(meta.getTag('name="robots"')?.content).toBe('index, follow');
  });

  it('sets noindex and removes route JSON-LD for missing routes', () => {
    seo.updatePage({
      title: 'Java',
      description: 'Questions Java',
      route: 'java',
      structuredData: { '@context': 'https://schema.org', '@type': 'CollectionPage' },
    });
    expect(doc.querySelector('script[data-prism-route-ld="true"]')?.textContent).toContain('CollectionPage');

    seo.updatePage({
      title: 'Page introuvable',
      description: 'Introuvable',
      route: 'unknown-slug',
      noindex: true,
      structuredData: null,
    });
    expect(title.getTitle()).toBe('Page introuvable | Prism');
    expect(meta.getTag('name="robots"')?.content).toBe('noindex, follow');
    expect(doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe('https://prismprep.dev/unknown-slug');
    expect(doc.querySelector('script[data-prism-route-ld="true"]')).toBeNull();
  });
});
