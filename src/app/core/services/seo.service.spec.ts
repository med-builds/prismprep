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
    expect(title.getTitle()).toBe('Prism — Préparez vos entretiens techniques Java, Angular et SQL');
    expect(doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe('https://prismprep.dev/');
    expect(meta.getTag('name="robots"')?.content).toBe('index, follow');
  });

  it('escapes markup in server-rendered JSON-LD without losing the original text', () => {
    const text = '</script><script>alert(1)</script>';
    seo.updatePage({ title: 'Test', description: 'Desc', route: 'test', structuredData: { name: text } });
    const value = doc.querySelector('script[data-prism-route-ld="true"]')?.textContent ?? '';
    expect(value).not.toContain('</script>');
    expect(JSON.parse(value).name).toBe(text);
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

  it('populates Open Graph and Twitter image alt metadata', () => {
    seo.updatePage({
      title: 'Java',
      description: 'Questions Java',
      route: 'java',
      imageAlt: 'Questions d’entretien Java sur Prism',
    });
    expect(meta.getTag('property="og:image:alt"')?.content).toBe('Questions d’entretien Java sur Prism');
    expect(meta.getTag('name="twitter:image:alt"')?.content).toBe('Questions d’entretien Java sur Prism');
  });
});

describe('Search metadata', () => {
  it('uses concise French intent titles and trims answer descriptions without splitting words', async () => {
    const { categorySearchTitle, answerSnippet, prismOrganizationSchema, prismWebsiteSchema } = await import('./seo.service');
    expect(categorySearchTitle('databases', 'Bases')).toContain('SQL et PostgreSQL');
    expect(categorySearchTitle('other', 'Autre')).toBe('Questions d’entretien Autre');
    const answer = 'Une réponse pratique '.repeat(10);
    const snippet = answerSnippet(answer);
    expect(snippet.length).toBeLessThanOrEqual(160);
    expect(snippet).toMatch(/…$/);
    expect(answer.startsWith(snippet.slice(0, -1))).toBe(true);
    expect(answer[snippet.length - 1]).toBe(' ');
    expect(prismOrganizationSchema()['@type']).toBe('Organization');
    const website = prismWebsiteSchema('java');
    expect(website['@type']).toBe('WebSite');
    expect((website['potentialAction'] as Record<string, unknown>)['@type']).toBe('SearchAction');
  });
});
