import { Service, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/core';
import { Router } from '@angular/router';

export interface SeoPageData {
  title: string;
  description: string;
  route?: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown> | null;
}

@Service()
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private router = inject(Router);
  private document = inject(DOCUMENT);

  private readonly siteName = 'Prism';
  private readonly defaultDescription =
    'Entraînez-vous aux entretiens techniques avec des questions Java, Spring, Angular, SQL, System Design et plus.';
  private readonly baseUrl = 'https://prismprep.dev/';

  updatePage(data: SeoPageData): void {
    const fullTitle = data.title
      ? `${data.title} | ${this.siteName}`
      : `${this.siteName} — Préparez vos entretiens techniques`;
    const description = data.description || this.defaultDescription;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: data.noindex ? 'noindex, follow' : 'index, follow' });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });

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

    this.updateStructuredData(data.structuredData ?? null);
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
    script.textContent = JSON.stringify(schema);
  }
}