import { afterNextRender, ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { LanguageSwitcherComponent } from '@core/components/language-switcher/language-switcher.component';
import { LocaleService } from '@core/services/locale.service';
import { SITE_BASE_URL, SeoService, buildHreflangLinks, prismOrganizationSchema } from '@core/services/seo.service';
import { ThemeService } from '@core/services/theme.service';
import { aboutRoutePath, homeRoutePath } from '@shared/utils/slug';
import { ABOUT_FAQS, ABOUT_PRINCIPLES, ABOUT_SOURCES } from './about-content';
import { Interview } from '../state/interview';

@Component({
  selector: 'app-about-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LanguageSwitcherComponent, RouterLink, MatButtonModule, MatIconModule],
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
    }

    .about-shell {
      max-width: 56rem;
      margin: 0 auto;
      padding:
        env(safe-area-inset-top, 0px)
        clamp(1rem, 3vw, 2rem)
        max(3rem, env(safe-area-inset-bottom, 0px));
      box-sizing: border-box;
    }

    .about-header {
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }

    .brand-link {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      text-decoration: none;
      color: var(--mat-sys-on-surface);
      border-radius: var(--mat-sys-corner-medium);
      padding: 0.375rem 0.5rem 0.375rem 0.25rem;
    }

    .brand-link:hover {
      background: var(--mat-sys-surface-container);
    }

    .brand-wordmark {
      font-family: var(--prism-font-display);
      font-weight: 700;
      font-size: 1.375rem;
      letter-spacing: -0.02em;
      line-height: 1;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .study-link-compact {
      display: none;
    }

    @media (max-width: 419.98px) {
      .about-header { gap: 0.25rem; }
      .header-actions { gap: 0; }
      .study-link-wide { display: none; }
      .study-link-compact { display: inline-flex; }
    }

    @media (max-width: 359.98px) {
      .about-header .brand-wordmark { display: none; }
    }

    .about-main {
      padding-top: clamp(1.75rem, 4vw, 2.75rem);
      display: grid;
      gap: 2.25rem;
    }

    .about-breadcrumb {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
      margin-bottom: 0.75rem;
    }

    .about-breadcrumb a {
      color: var(--mat-sys-primary);
      text-decoration: none;
    }

    .about-breadcrumb a:hover {
      text-decoration: underline;
    }

    .about-title {
      margin: 0;
      font-family: var(--prism-font-display);
      font-size: clamp(1.875rem, 4vw, 2.625rem);
      font-weight: 600;
      line-height: 1.12;
      letter-spacing: -0.025em;
      color: var(--mat-sys-on-surface);
      text-wrap: balance;
    }

    .about-lead {
      margin: 0.875rem 0 0;
      max-width: 62ch;
      font: var(--mat-sys-body-large);
      line-height: 1.6;
      color: var(--mat-sys-on-surface-variant);
    }

    .about-section {
      display: grid;
      gap: 1rem;
    }

    .about-section h2 {
      margin: 0;
      font-family: var(--prism-font-display);
      font-size: 1.375rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      color: var(--mat-sys-on-surface);
    }

    .about-section p {
      margin: 0;
      font: var(--mat-sys-body-medium);
      line-height: 1.6;
      color: var(--mat-sys-on-surface-variant);
    }

    .principles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1rem;
    }

    .principle-card {
      padding: 1.25rem;
      border-radius: var(--mat-sys-corner-large);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
      display: grid;
      gap: 0.5rem;
      align-content: start;
    }

    .principle-icon {
      width: 36px;
      height: 36px;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .principle-card h3 {
      margin: 0.25rem 0 0;
      font: var(--mat-sys-title-medium);
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .sources-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.5rem;
    }

    .sources-list li {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.25rem 1rem;
      padding: 0.75rem 1rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
      font: var(--mat-sys-body-medium);
    }

    .source-name {
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .source-scope {
      color: var(--mat-sys-on-surface-variant);
    }

    .domains-grid {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 0.625rem;
    }

    .domain-link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.75rem 0.875rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
      color: var(--mat-sys-on-surface);
      text-decoration: none;
      font: var(--mat-sys-title-small);
      transition: border-color 150ms var(--prism-motion-standard), background-color 150ms var(--prism-motion-standard);
    }

    .domain-link:hover {
      border-color: var(--mat-sys-primary);
      background: var(--mat-sys-surface-container);
    }

    .domain-count {
      font: var(--mat-sys-label-medium);
      color: var(--mat-sys-on-surface-variant);
      font-variant-numeric: tabular-nums;
    }

    .faq-list {
      margin: 0;
      display: grid;
      gap: 0.75rem;
    }

    .faq-item {
      padding: 1rem 1.125rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
    }

    .faq-item dt {
      font: var(--mat-sys-title-small);
      font-weight: 600;
      color: var(--mat-sys-on-surface);
      margin: 0 0 0.375rem;
    }

    .faq-item dd {
      margin: 0;
      font: var(--mat-sys-body-medium);
      line-height: 1.55;
      color: var(--mat-sys-on-surface-variant);
    }

    .about-footer {
      margin-top: 2.5rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--mat-sys-outline-variant);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem 1.25rem;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }

    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 1.25rem;
    }

    .footer-links a {
      color: var(--mat-sys-primary);
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
  `,
  template: `
    <div class="about-shell">
      <header class="about-header">
        <a [routerLink]="i18n.homeLink()" class="brand-link" [attr.aria-label]="i18n.t('nav.brandHome')">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <polygon points="16,2 30,28 16,22 2,28" fill="var(--mat-sys-primary)" />
            <polygon points="16,2 22,14 16,11 10,14" fill="var(--mat-sys-on-primary)" opacity="0.9" />
            <polygon points="16,22 22,14 16,17 10,14" fill="var(--mat-sys-on-primary)" opacity="0.5" />
          </svg>
          <span class="brand-wordmark">Prism</span>
        </a>

        <nav class="header-actions" [attr.aria-label]="i18n.t('nav.navigation')">
          <a matButton="tonal" class="study-link-wide" [routerLink]="i18n.categoryLink(firstCategoryId())">
            <mat-icon aria-hidden="true">menu_book</mat-icon>
            <span>{{ i18n.t('nav.study') }}</span>
          </a>
          <a matIconButton class="study-link-compact" [routerLink]="i18n.categoryLink(firstCategoryId())" [attr.aria-label]="i18n.t('nav.study')">
            <mat-icon aria-hidden="true">menu_book</mat-icon>
          </a>
          <app-language-switcher />
          <button
            matIconButton
            type="button"
            (click)="svc.toggleTheme()"
            [attr.aria-label]="isDark() ? i18n.t('theme.switchToLight') : i18n.t('theme.switchToDark')"
          >
            <mat-icon>{{ isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>
        </nav>
      </header>

      <main id="main-content" class="about-main">
        <section aria-labelledby="about-heading">
          <nav class="about-breadcrumb" [attr.aria-label]="i18n.t('deepDive.breadcrumbAria')">
            <a [routerLink]="i18n.homeLink()">{{ i18n.t('deepDive.home') }}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{{ i18n.t('about.breadcrumb') }}</span>
          </nav>

          <h1 id="about-heading" class="about-title">{{ i18n.t('about.title') }}</h1>
          <p class="about-lead">
            {{ i18n.t('about.lead') }}
          </p>
        </section>

        <section class="about-section" aria-labelledby="principles-heading">
          <h2 id="principles-heading">{{ i18n.t('about.principlesHeading') }}</h2>
          <div class="principles-grid">
            @for (item of principles(); track item.title) {
              <article class="principle-card">
                <div class="principle-icon" aria-hidden="true">
                  <mat-icon>{{ item.icon }}</mat-icon>
                </div>
                <h3>{{ item.title }}</h3>
                <p>{{ item.body }}</p>
              </article>
            }
          </div>
        </section>

        <section class="about-section" aria-labelledby="sources-heading">
          <h2 id="sources-heading">{{ i18n.t('about.sourcesHeading') }}</h2>
          <p>
            {{ i18n.t('about.sourcesIntro') }}
          </p>
          <ul class="sources-list">
            @for (source of sources(); track source.name) {
              <li>
                <span class="source-name">{{ source.name }}</span>
                <span class="source-scope">{{ source.scope }}</span>
              </li>
            }
          </ul>
        </section>

        @if (categories().length > 0) {
          <section class="about-section" aria-labelledby="domains-heading">
            <h2 id="domains-heading">
              {{ i18n.t('about.domainsHeading', { questions: svc.totalQuestions(), categories: categories().length }) }}
            </h2>
            <ul class="domains-grid">
              @for (cat of categories(); track cat.id) {
                <li>
                  <a class="domain-link" [routerLink]="i18n.categoryLink(cat.id)">
                    <span>{{ cat.title }}</span>
                    <span class="domain-count">{{ questionCount(cat.id) }}</span>
                  </a>
                </li>
              }
            </ul>
          </section>
        }

        <section class="about-section" aria-labelledby="faq-heading">
          <h2 id="faq-heading">{{ i18n.t('about.faqHeading') }}</h2>
          <dl class="faq-list">
            @for (faq of faqs(); track faq.question) {
              <div class="faq-item">
                <dt>{{ faq.question }}</dt>
                <dd>{{ faq.answer }}</dd>
              </div>
            }
          </dl>
        </section>
      </main>

      <footer class="about-footer">
        <span>{{ i18n.t('about.footerBrand') }}</span>
        <nav class="footer-links" [attr.aria-label]="i18n.t('about.footerLinksAria')">
          <a [routerLink]="i18n.homeLink()">{{ i18n.t('deepDive.home') }}</a>
          <a href="/legal/privacy.html">{{ i18n.t('home.privacy') }}</a>
          <a href="/legal/terms.html">{{ i18n.t('home.terms') }}</a>
        </nav>
      </footer>
    </div>
  `,
})
export class AboutPage {
  readonly svc = inject(Interview);
  protected readonly i18n = inject(LocaleService);
  private readonly themeService = inject(ThemeService);
  private readonly seo = inject(SeoService);
  private readonly hydrating = inject(PRERENDER_HYDRATION);

  readonly isDark = this.themeService.isDark;
  readonly categories = computed(() => this.svc.categoryTree());
  readonly firstCategoryId = computed(() => this.categories()[0]?.id ?? 'java');

  readonly principles = computed(() => ABOUT_PRINCIPLES[this.i18n.locale()]);
  readonly sources = computed(() => ABOUT_SOURCES[this.i18n.locale()]);
  readonly faqs = computed(() => ABOUT_FAQS[this.i18n.locale()]);

  constructor() {
    if (this.hydrating()) {
      afterNextRender(() => this.svc.finishHydration(undefined));
    }

    effect(() => {
      const total = this.svc.totalQuestions();
      const catCount = this.categories().length;
      const locale = this.i18n.locale();
      const faqs = this.faqs();
      const description =
        total > 0 && catCount > 0
          ? this.i18n.t('about.seoDescLoaded', { total, categories: catCount })
          : this.i18n.t('about.seoDescFallback');

      const route = aboutRoutePath(locale);
      const pageUrl = SITE_BASE_URL + route;
      const homeUrl = SITE_BASE_URL + homeRoutePath(locale);

      this.seo.updatePage({
        title: this.i18n.t('about.seoTitle'),
        description,
        route,
        imageAlt: this.i18n.t('about.seoImageAlt'),
        locale,
        alternates: buildHreflangLinks('a-propos', 'en/about'),
        structuredData: {
          '@context': 'https://schema.org',
          '@graph': [
            prismOrganizationSchema(),
            {
              '@type': 'AboutPage',
              name: `${this.i18n.t('about.seoTitle')} — Prism`,
              description,
              url: pageUrl,
              inLanguage: locale,
              mainEntity: { '@id': SITE_BASE_URL + '#organization' },
            },
            {
              '@type': 'FAQPage',
              inLanguage: locale,
              mainEntity: faqs.map(faq => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: faq.answer,
                },
              })),
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: this.i18n.t('deepDive.home'), item: homeUrl },
                { '@type': 'ListItem', position: 2, name: this.i18n.t('about.seoTitle'), item: pageUrl },
              ],
            },
          ],
        },
      });
    });
  }

  questionCount(categoryId: string): number {
    return this.svc.categoryStats()[categoryId]?.total ?? 0;
  }
}
