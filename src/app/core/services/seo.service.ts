import { Service, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/core';
import { Router } from '@angular/router';
import { translate, type Locale } from '@shared/i18n/translations';
import { localizeRouterUrl } from '@shared/utils/slug';

export const SITE_BASE_URL = 'https://prismprep.dev/';
export const SITE_OG_IMAGE = 'https://prismprep.dev/og-image.png';

const CATEGORY_OG_IDS = new Set([
  'ai',
  'angular',
  'architecture',
  'behavioral',
  'databases',
  'devops',
  'git',
  'java',
  'rest-api',
  'security',
  'spring',
  'system-design',
]);

export function categoryOgImage(categoryId: string): string {
  return CATEGORY_OG_IDS.has(categoryId)
    ? `${SITE_BASE_URL}og/${encodeURIComponent(categoryId)}.png`
    : SITE_OG_IMAGE;
}

export interface SeoAlternateLink {
  hreflang: string;
  href: string;
}

export interface SeoPageData {
  title: string;
  description: string;
  route?: string;
  locale?: Locale;
  noindex?: boolean;
  kind?: 'website' | 'article';
  articleSection?: string;
  image?: string;
  imageAlt?: string;
  alternates?: readonly SeoAlternateLink[];
  structuredData?: Record<string, unknown> | null;
}

/** Builds reciprocal French, English, and x-default hreflang links for an indexable page. */
export function buildHreflangLinks(frRoute: string, enRoute: string): readonly SeoAlternateLink[] {
  const frHref = SITE_BASE_URL + frRoute.replace(/^\/+/, '');
  const enHref = SITE_BASE_URL + enRoute.replace(/^\/+/, '');
  return [
    { hreflang: 'fr', href: frHref },
    { hreflang: 'en', href: enHref },
    { hreflang: 'x-default', href: frHref },
  ];
}

export function prismOrganizationSchema(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': SITE_BASE_URL + '#organization',
    name: 'Prism',
    url: SITE_BASE_URL,
    logo: {
      '@type': 'ImageObject',
      url: SITE_OG_IMAGE,
      width: 1200,
      height: 630,
    },
  };
}

export function prismWebsiteSchema(searchCategoryId = 'java', locale: Locale = 'fr'): Record<string, unknown> {
  const isEn = locale === 'en';
  const siteUrl = isEn ? `${SITE_BASE_URL}en` : SITE_BASE_URL;
  const searchPrefix = isEn ? `${SITE_BASE_URL}en/` : SITE_BASE_URL;
  return {
    '@type': 'WebSite',
    '@id': siteUrl + '#website',
    name: 'Prism',
    url: siteUrl,
    inLanguage: locale,
    availableLanguage: ['fr', 'en'],
    publisher: { '@id': SITE_BASE_URL + '#organization' },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${searchPrefix}${encodeURIComponent(searchCategoryId)}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

@Service()
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private router = inject(Router);
  private document = inject(DOCUMENT);

  private readonly siteName = 'Prism';
  private readonly baseUrl = SITE_BASE_URL;

  updatePage(data: SeoPageData): void {
    const locale = data.locale ?? 'fr';
    const fullTitle = data.title
      ? `${data.title} | ${this.siteName}`
      : translate(locale, 'seo.defaultTitle');
    const description = data.description || translate(locale, 'seo.defaultDesc');
    const image = data.image ?? SITE_OG_IMAGE;
    const imageAlt = data.imageAlt ?? fullTitle;

    if (this.document.documentElement) {
      this.document.documentElement.lang = locale;
    }

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: data.noindex ? 'noindex, follow' : 'index, follow' });
    this.meta.updateTag({ property: 'og:type', content: data.kind ?? 'website' });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:image:alt', content: imageAlt });
    this.meta.updateTag({ property: 'og:locale', content: locale === 'en' ? 'en_US' : 'fr_FR' });
    this.meta.updateTag({ property: 'og:locale:alternate', content: locale === 'en' ? 'fr_FR' : 'en_US' });

    const routePath = (data.route ?? this.router.url.split('?')[0]!.slice(1)).replace(/^\/+/, '');
    const canonical = this.baseUrl + routePath;
    this.meta.updateTag({ property: 'og:url', content: canonical });

    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = canonical;

    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    this.meta.updateTag({ name: 'twitter:image:alt', content: imageAlt });

    if (data.kind === 'article' && data.articleSection) {
      this.meta.updateTag({ property: 'article:section', content: data.articleSection });
    } else {
      this.meta.removeTag('property="article:section"');
    }

    this.updateAlternates(routePath, Boolean(data.noindex), data.alternates);
    this.updateStructuredData(data.structuredData ?? null);
  }

  private updateAlternates(
    routePath: string,
    noindex: boolean,
    custom?: readonly SeoAlternateLink[],
  ): void {
    const existing = this.document.querySelectorAll('link[rel="alternate"][data-prism-hreflang="true"]');
    existing.forEach(node => node.remove());
    if (noindex) return;

    let links: readonly SeoAlternateLink[];
    if (custom?.length) {
      links = custom;
    } else {
      const currentPath = '/' + routePath;
      const frPath = localizeRouterUrl(currentPath, 'fr') ?? currentPath;
      const enPath = localizeRouterUrl(currentPath, 'en') ?? currentPath;
      links = buildHreflangLinks(frPath, enPath);
    }

    for (const entry of links) {
      const el = this.document.createElement('link');
      el.rel = 'alternate';
      el.hreflang = entry.hreflang;
      el.href = entry.href;
      el.setAttribute('data-prism-hreflang', 'true');
      this.document.head.appendChild(el);
    }
  }

  private updateStructuredData(schema: Record<string, unknown> | null): void {
    const selector = 'script[type="application/ld+json"][data-prism-route-ld="true"]';
    const existing = this.document.querySelector<HTMLScriptElement>(selector);
    if (!schema) {
      existing?.remove();
      return;
    }
    const script = existing ?? this.document.createElement('script');
    if (!existing) {
      script.type = 'application/ld+json';
      script.setAttribute('data-prism-route-ld', 'true');
      this.document.head.appendChild(script);
    }
    // Escape HTML delimiters: server-rendered script text must not close its own tag.
    script.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
  }
}

export function categorySearchTitle(id: string, title: string, locale: Locale = 'fr'): string {
  if (locale === 'en') {
    const enTitles: Readonly<Record<string, string>> = {
      java: 'Java Interview Questions: Answers & Examples',
      spring: 'Spring Boot Interview Questions: IoC, JPA & Transactions',
      angular: 'Angular Interview Questions: Signals, TypeScript & RxJS',
      databases: 'SQL & PostgreSQL Interview Questions with Answers',
      git: 'Git Interview Questions: Branches, Rebase & Recovery',
      'rest-api': 'REST API & HTTP Interview Questions',
      security: 'Application Security Interview Questions',
      architecture: 'SOLID, DDD & Design Patterns Interview Questions',
      'system-design': 'System Design Interview Questions & Trade-offs',
      devops: 'DevOps, Docker & Kubernetes Interview Questions',
      ai: 'AI, LLM & RAG Interview Questions',
      behavioral: 'Behavioral Interview Questions & STAR Method',
    };
    return enTitles[id] ?? `${title} Interview Questions`;
  }
  const titles: Readonly<Record<string, string>> = {
    java: 'Questions d’entretien Java : réponses et exemples',
    spring: 'Questions d’entretien Spring Boot : IoC, JPA et transactions',
    angular: 'Questions d’entretien Angular : Signals, TypeScript et RxJS',
    databases: 'Questions d’entretien SQL et PostgreSQL : exercices corrigés',
    git: 'Questions d’entretien Git : branches, rebase et récupération',
    'rest-api': 'Questions d’entretien API REST et HTTP',
    security: 'Questions d’entretien en sécurité applicative',
    architecture: 'Questions d’entretien sur SOLID, DDD et Design Patterns',
    'system-design': 'Questions d’entretien System Design en français',
    devops: 'Questions d’entretien DevOps, Docker et Kubernetes',
    ai: 'Questions d’entretien IA, LLM et RAG',
    behavioral: 'Questions d’entretien comportemental et méthode STAR',
  };
  return titles[id] ?? `Questions d’entretien ${title}`;
}

export function questionSearchTitle(question: string, maxLength = 58): string {
  const clean = question.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean
    .slice(0, maxLength - 1)
    .replace(/\s+\S*$/, '')
    .replace(/[,:;(\-–—]+$/, '')
    .trimEnd();
  return (cut || clean.slice(0, maxLength - 1).trimEnd()) + '…';
}

export function answerSnippet(answer: string): string {
  const plain = answer.replace(/[*#`_\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (plain.length <= 160) return plain;
  return plain.slice(0, 157).replace(/\s+\S*$/, '').trimEnd() + '…';
}
