import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { LocaleService } from '@core/services/locale.service';
import { SeoService } from '@core/services/seo.service';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main id="main-content">
      <h1>{{ i18n.t('notFound.title') }}</h1>
      <p>{{ i18n.t('notFound.desc') }}</p>
      <a matButton="filled" [routerLink]="i18n.homeLink()">{{ i18n.t('notFound.cta') }}</a>
    </main>
  `,
  styles: `
    main {
      max-width: 40rem;
      margin: 0 auto;
      padding: 3rem 1rem;
      color: var(--mat-sys-on-surface);
    }
    h1 { font: var(--mat-sys-headline-medium); margin-block: 0 1rem; }
    p { font: var(--mat-sys-body-large); color: var(--mat-sys-on-surface-variant); }
  `,
})
export class NotFoundPage {
  protected readonly i18n = inject(LocaleService);

  constructor() {
    const route = inject(ActivatedRoute).snapshot.url.map(segment => encodeURIComponent(segment.path)).join('/');
    const seo = inject(SeoService);
    effect(() => {
      seo.updatePage({
        title: this.i18n.t('notFound.title'),
        description: this.i18n.t('notFound.seoDesc'),
        route,
        noindex: true,
        locale: this.i18n.locale(),
      });
    });
  }
}
