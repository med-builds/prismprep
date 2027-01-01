import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { InterviewCategory, InterviewSection } from '@core/models/interview.models';
import { LocaleService } from '@core/services/locale.service';
import { questionPathSegments } from '@shared/utils/slug';

@Component({
  selector: 'app-interview-study-footer',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (showStudyContext()) {
      @if (editorial(); as text) {
        <section class="study-domain-context" [attr.aria-label]="i18n.t('footer.domainContextAria')">
          <p class="study-editorial">{{ text }}</p>
          @if (complementaryCategories().length > 0) {
            <nav class="study-related-domains" [attr.aria-label]="i18n.t('footer.relatedAria')">
              <span class="study-related-label">{{ i18n.t('footer.relatedLabel') }}</span>
              @for (rel of complementaryCategories(); track rel.id) {
                <a [routerLink]="i18n.categoryLink(rel.id)" (click)="categoryLinkClick.emit({ event: $event, id: rel.id })">
                  {{ rel.title }}
                </a>
              }
            </nav>
          }
        </section>
      }

      <details class="study-outline">
        <summary>{{ i18n.t('footer.outlineSummary', { count: totalCategoryQuestions() }) }}</summary>
        <nav [attr.aria-label]="i18n.t('footer.outlineNavAria')">
          @for (section of sections(); track section.id) {
            <h3>{{ section.title }}</h3>
            <ul>
              @for (question of section.questions; track question.id) {
                <li>
                  <a
                    [routerLink]="questionLink(question.id, question.question)"
                    (click)="questionLinkClick.emit({ event: $event, id: question.id })"
                  >
                    {{ question.question }}
                  </a>
                </li>
              }
            </ul>
          }
        </nav>
      </details>
    }

    @if (isPrerender() && loaded()) {
      <nav class="prerender-categories" [attr.aria-label]="i18n.t('nav.allCategories')">
        <a [routerLink]="i18n.homeLink()">{{ i18n.t('nav.brandHome') }}</a>
        <a [routerLink]="i18n.aboutLink()">{{ i18n.t('about.breadcrumb') }}</a>
        @for (category of categoryTree(); track category.id) {
          <a [routerLink]="i18n.categoryLink(category.id)">{{ category.title }}</a>
        }
      </nav>
    }

    @if (loaded()) {
      <footer class="shell-footer">
        <div class="footer-inner">
          <span>{{ i18n.t('footer.stats', { questions: totalQuestions(), categories: categoryCount() }) }}</span>
          <div class="footer-meta">
            @if (showPercent()) {
              <span>{{ i18n.t('footer.completedPercent', { percent: categoryPercent() }) }}</span>
            }
            <a [routerLink]="i18n.aboutLink()" class="footer-link">{{ i18n.t('home.methodology') }}</a>
          </div>
        </div>
      </footer>
    }
  `,
  styles: `
    :host {
      display: contents;
    }

    .study-outline,
    .study-domain-context {
      width: min(48rem, 100%);
      box-sizing: border-box;
      color: var(--mat-sys-on-surface-variant);
    }

    .study-outline {
      margin: 0 auto 1rem;
      padding: 0 1rem;
      font: var(--mat-sys-body-medium);
    }

    .study-outline summary {
      cursor: pointer;
      padding-block: 0.75rem;
      font: var(--mat-sys-title-small);
      color: var(--mat-sys-primary);
    }

    .study-outline h3 {
      font: var(--mat-sys-title-small);
      margin: 0.75rem 0 0.25rem;
    }

    .study-outline ul {
      padding-inline-start: 1.25rem;
    }

    .study-outline li {
      margin-block: 0.5rem;
      overflow-wrap: anywhere;
    }

    .study-domain-context {
      margin: 0 auto 0.5rem;
      padding: 1rem 1.25rem;
      border-top: 1px solid var(--mat-sys-outline-variant);
      font: var(--mat-sys-body-small);
    }

    .study-editorial {
      margin: 0 0 0.625rem;
      line-height: 1.55;
    }

    .study-related-domains {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.375rem 0.75rem;
    }

    .study-related-label {
      font-weight: 600;
      color: var(--mat-sys-on-surface);
    }

    .shell-footer {
      border-top: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-low);
      margin-top: auto;
    }

    .footer-inner {
      max-width: 48rem;
      margin: 0 auto;
      padding: 1rem 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 0.375rem;
      font: var(--mat-sys-body-small);
      color: var(--mat-sys-on-surface-variant);
    }

    @media (min-width: 640px) {
      .footer-inner {
        flex-direction: row;
      }
    }

    .footer-meta {
      display: inline-flex;
      align-items: center;
      gap: 0.875rem;
    }

    .footer-link,
    .study-outline a,
    .prerender-categories a,
    .study-related-domains a {
      color: var(--mat-sys-primary);
      text-decoration: underline;
      text-underline-offset: 2px;
    }
  `,
})
export class InterviewStudyFooterComponent {
  protected readonly i18n = inject(LocaleService);

  readonly loaded = input(false);
  readonly isPrerender = input(false);
  readonly showStudyContext = input(false);
  readonly editorial = input<string | null>(null);
  readonly complementaryCategories = input<readonly InterviewCategory[]>([]);
  readonly totalCategoryQuestions = input(0);
  readonly sections = input<readonly InterviewSection[]>([]);
  readonly categoryTree = input<readonly InterviewCategory[]>([]);
  readonly totalQuestions = input(0);
  readonly categoryCount = input(0);
  readonly showPercent = input(false);
  readonly categoryPercent = input(0);

  readonly categoryLinkClick = output<{ event: MouseEvent; id: string }>();
  readonly questionLinkClick = output<{ event: MouseEvent; id: string }>();

  questionLink(id: string, text: string): string[] {
    return questionPathSegments(id, text, this.i18n.locale());
  }
}
