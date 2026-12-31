import { afterNextRender, ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { SITE_BASE_URL, SeoService, prismOrganizationSchema } from '@core/services/seo.service';
import { ThemeService } from '@core/services/theme.service';
import { Interview } from '../state/interview';

interface EditorialPrinciple {
  icon: string;
  title: string;
  body: string;
}

interface TechnicalSource {
  name: string;
  scope: string;
}

interface AboutFaqItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-about-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, MatIconModule],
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
        <a routerLink="/" class="brand-link" aria-label="Prism — Accueil">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <polygon points="16,2 30,28 16,22 2,28" fill="var(--mat-sys-primary)" />
            <polygon points="16,2 22,14 16,11 10,14" fill="var(--mat-sys-on-primary)" opacity="0.9" />
            <polygon points="16,22 22,14 16,17 10,14" fill="var(--mat-sys-on-primary)" opacity="0.5" />
          </svg>
          <span class="brand-wordmark">Prism</span>
        </a>

        <nav class="header-actions" aria-label="Navigation">
          <a matButton="tonal" [routerLink]="['/', firstCategoryId()]">
            <mat-icon aria-hidden="true">menu_book</mat-icon>
            <span>Étudier</span>
          </a>
          <button
            matIconButton
            type="button"
            (click)="svc.toggleTheme()"
            [attr.aria-label]="isDark() ? 'Passer en mode clair' : 'Passer en mode sombre'"
          >
            <mat-icon>{{ isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>
        </nav>
      </header>

      <main id="main-content" class="about-main">
        <section aria-labelledby="about-heading">
          <nav class="about-breadcrumb" aria-label="Fil d’Ariane">
            <a routerLink="/">Accueil</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Méthodologie &amp; À propos</span>
          </nav>

          <h1 id="about-heading" class="about-title">Méthodologie &amp; approche éditoriale</h1>
          <p class="about-lead">
            Prism est une plateforme francophone de préparation aux entretiens techniques logiciels.
            Chaque fiche est conçue pour aller à l’essentiel en entretien — réponse claire, exemple concret
            et analyse approfondie — sans nécessiter de compte pour commencer à réviser.
          </p>
        </section>

        <section class="about-section" aria-labelledby="principles-heading">
          <h2 id="principles-heading">Comment sont conçues les fiches</h2>
          <div class="principles-grid">
            @for (item of principles; track item.title) {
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
          <h2 id="sources-heading">Sources et références techniques</h2>
          <p>
            Les réponses et fiches Deep Dive s’appuient sur la documentation officielle des langages,
            frameworks et standards de l’industrie afin d’éviter les idées reçues et les informations obsolètes.
          </p>
          <ul class="sources-list">
            @for (source of sources; track source.name) {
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
              Domaines couverts ({{ svc.totalQuestions() }} questions sur {{ categories().length }} thèmes)
            </h2>
            <ul class="domains-grid">
              @for (cat of categories(); track cat.id) {
                <li>
                  <a class="domain-link" [routerLink]="['/', cat.id]">
                    <span>{{ cat.title }}</span>
                    <span class="domain-count">{{ questionCount(cat.id) }}</span>
                  </a>
                </li>
              }
            </ul>
          </section>
        }

        <section class="about-section" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Questions fréquentes</h2>
          <dl class="faq-list">
            @for (faq of faqs; track faq.question) {
              <div class="faq-item">
                <dt>{{ faq.question }}</dt>
                <dd>{{ faq.answer }}</dd>
              </div>
            }
          </dl>
        </section>
      </main>

      <footer class="about-footer">
        <span>Prism — Préparation aux entretiens techniques</span>
        <nav class="footer-links" aria-label="Liens utiles">
          <a routerLink="/">Accueil</a>
          <a href="/legal/privacy.html">Confidentialité</a>
          <a href="/legal/terms.html">Conditions d’utilisation</a>
        </nav>
      </footer>
    </div>
  `,
})
export class AboutPage {
  readonly svc = inject(Interview);
  private readonly themeService = inject(ThemeService);
  private readonly seo = inject(SeoService);
  private readonly hydrating = inject(PRERENDER_HYDRATION);

  readonly isDark = this.themeService.isDark;
  readonly categories = computed(() => this.svc.categoryTree());
  readonly firstCategoryId = computed(() => this.categories()[0]?.id ?? 'java');

  readonly principles: readonly EditorialPrinciple[] = [
    {
      icon: 'check_circle',
      title: 'Réponses orientées entretien',
      body: 'Chaque question commence par une synthèse structurée et directement formulable à l’oral, complétée par des exemples concrets et du code vérifié.',
    },
    {
      icon: 'school',
      title: 'Fiches Deep Dive approfondies',
      body: 'Pour les questions à fort enjeu, un article détaillé explore le fonctionnement interne, les pièges classiques et les arbitrages de production.',
    },
    {
      icon: 'psychology',
      title: 'Mémorisation active',
      body: 'Le mode Flashcard, les simulations chronométrées et la révision espacée favorisent le rappel actif plutôt que la relecture passive.',
    },
  ];

  readonly sources: readonly TechnicalSource[] = [
    { name: 'OpenJDK & Java Language Specification', scope: 'JVM, mémoire, concurrence et évolutions Java' },
    { name: 'Spring Framework & Spring Boot Reference', scope: 'IoC, transactions, JPA/Hibernate et sécurité' },
    { name: 'Angular Documentation', scope: 'Signals, zoneless, formulaires réactifs et SSR' },
    { name: 'PostgreSQL Documentation', scope: 'MVCC, indexation, requêtes et plans d’exécution' },
    { name: 'RFC HTTP (9110/9457) & OWASP ASVS', scope: 'API REST, OAuth 2.1, OpenID Connect et sécurité' },
    { name: 'Docker & Kubernetes Documentation', scope: 'Conteneurs, orchestration et livraison continue' },
  ];

  readonly faqs: readonly AboutFaqItem[] = [
    {
      question: 'Faut-il créer un compte pour réviser sur Prism ?',
      answer: 'Non. Toutes les questions corrigées, les exemples de code, les fiches Deep Dive et le mode Flashcard sont accessibles librement sans inscription. La création d’un compte sert uniquement à synchroniser votre progression, vos favoris et vos notes entre appareils.',
    },
    {
      question: 'Comment préparer efficacement un entretien technique avec Prism ?',
      answer: 'Commencez par un domaine ciblé (Java, Spring Boot, Angular, SQL ou System Design), activez le mode Flashcard pour pratiquer le rappel actif, approfondissez les sujets sensibles via les fiches Deep Dive, puis validez vos acquis avec le parcours guidé ou une simulation chronométrée.',
    },
    {
      question: 'Quelle est la différence entre une réponse courte et une fiche Deep Dive ?',
      answer: 'La réponse courte fournit une formulation claire et structurée directement utilisable à l’oral en entretien, accompagnée d’un exemple concret. La fiche Deep Dive détaille les mécanismes internes, les cas limites et les arbitrages d’architecture attendus aux niveaux confirmé et senior.',
    },
    {
      question: 'À quel niveau d’expérience s’adressent les questions ?',
      answer: 'Le catalogue couvre les fondamentaux attendus en entretien développeur junior et confirmé jusqu’aux compromis d’architecture, de performance et de sécurité évalués pour des postes senior et tech lead.',
    },
  ];

  constructor() {
    if (this.hydrating()) {
      afterNextRender(() => this.svc.finishHydration(undefined));
    }

    effect(() => {
      const total = this.svc.totalQuestions();
      const catCount = this.categories().length;
      const description =
        total > 0 && catCount > 0
          ? `Méthodologie éditoriale de Prism : ${total} questions d’entretien sur ${catCount} domaines, documentations officielles et révision active.`
          : 'Découvrez la méthodologie éditoriale de Prism : fiches d’entretien technique vérifiées, exemples de code et révision active.';

      this.seo.updatePage({
        title: 'Méthodologie & À propos',
        description,
        route: 'a-propos',
        imageAlt: 'Méthodologie éditoriale de Prism pour les entretiens techniques',
        structuredData: {
          '@context': 'https://schema.org',
          '@graph': [
            prismOrganizationSchema(),
            {
              '@type': 'AboutPage',
              name: 'Méthodologie & À propos — Prism',
              description,
              url: SITE_BASE_URL + 'a-propos',
              inLanguage: 'fr',
              mainEntity: { '@id': SITE_BASE_URL + '#organization' },
            },
            {
              '@type': 'FAQPage',
              mainEntity: this.faqs.map(faq => ({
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
                { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_BASE_URL },
                { '@type': 'ListItem', position: 2, name: 'Méthodologie & À propos', item: SITE_BASE_URL + 'a-propos' },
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
