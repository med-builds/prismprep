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
    doc.querySelectorAll('link[rel="alternate"][data-prism-hreflang="true"]').forEach(el => el.remove());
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

  it('populates Open Graph, Twitter image alt, and hreflang links on indexable routes', () => {
    seo.updatePage({
      title: 'Java',
      description: 'Questions Java',
      route: 'java',
      imageAlt: 'Questions d’entretien Java sur Prism',
    });
    expect(meta.getTag('property="og:image:alt"')?.content).toBe('Questions d’entretien Java sur Prism');
    expect(meta.getTag('name="twitter:image:alt"')?.content).toBe('Questions d’entretien Java sur Prism');
    const alternates = [...doc.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][data-prism-hreflang="true"]')];
    expect(alternates.map(el => [el.hreflang, el.href])).toEqual([
      ['fr', 'https://prismprep.dev/java'],
      ['en', 'https://prismprep.dev/en/java'],
      ['x-default', 'https://prismprep.dev/java'],
    ]);

    seo.updatePage({
      title: 'Introuvable',
      description: 'Introuvable',
      route: 'missing',
      noindex: true,
    });
    expect(doc.querySelectorAll('link[rel="alternate"][data-prism-hreflang="true"]').length).toBe(0);
  });

  it('sets article:section on article routes and removes it on website routes', () => {
    seo.updatePage({
      title: 'JVM',
      description: 'Explication JVM',
      route: 'question/java-1/jvm',
      kind: 'article',
      articleSection: 'Java',
    });
    expect(meta.getTag('property="article:section"')?.content).toBe('Java');

    seo.updatePage({
      title: 'Java',
      description: 'Questions Java',
      route: 'java',
      kind: 'website',
    });
    expect(meta.getTag('property="article:section"')).toBeNull();
  });

  it('sets English og:locale, og:locale:alternate, html lang, and reciprocal hreflang on /en routes', () => {
    seo.updatePage({
      title: 'Java Interview Questions: Answers & Examples',
      description: '36 interview questions with answers, code examples, and Deep Dives.',
      route: 'en/java',
      locale: 'en',
    });
    expect(doc.documentElement.lang).toBe('en');
    expect(meta.getTag('property="og:locale"')?.content).toBe('en_US');
    expect(meta.getTag('property="og:locale:alternate"')?.content).toBe('fr_FR');
    expect(doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe('https://prismprep.dev/en/java');
    const alternates = [...doc.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][data-prism-hreflang="true"]')];
    expect(alternates.map(el => [el.hreflang, el.href])).toEqual([
      ['fr', 'https://prismprep.dev/java'],
      ['en', 'https://prismprep.dev/en/java'],
      ['x-default', 'https://prismprep.dev/java'],
    ]);
  });
});

describe('Search metadata', () => {
  it('uses concise French intent titles and trims question titles and descriptions on word boundaries', async () => {
    const {
      categorySearchTitle,
      questionSearchTitle,
      answerSnippet,
      prismOrganizationSchema,
      prismWebsiteSchema,
      categoryOgImage,
      SITE_OG_IMAGE,
    } = await import('./seo.service');
    expect(categorySearchTitle('databases', 'Bases')).toContain('SQL et PostgreSQL');
    expect(categorySearchTitle('other', 'Autre')).toBe('Questions d’entretien Autre');
    expect(questionSearchTitle('Question courte ?')).toBe('Question courte ?');
    const longQ = 'Comment fonctionne Spring AOP et pourquoi un appel interne contourne-t-il @Transactional ?';
    const trimmed = questionSearchTitle(longQ);
    expect(trimmed.length).toBeLessThanOrEqual(58);
    expect(trimmed).toMatch(/…$/);
    expect(longQ.startsWith(trimmed.slice(0, -1))).toBe(true);
    expect(categoryOgImage('java')).toBe('https://prismprep.dev/og/java.png');
    expect(categoryOgImage('future-topic')).toBe(SITE_OG_IMAGE);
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
