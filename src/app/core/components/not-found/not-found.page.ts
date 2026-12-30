import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { SeoService } from '@core/services/seo.service';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main id="main-content">
      <h1>Page introuvable</h1>
      <p>Cette page n’existe pas ou a été déplacée.</p>
      <a matButton="filled" routerLink="/">Revenir aux questions</a>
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
  constructor() {
    const route = inject(ActivatedRoute).snapshot.url.map(segment => encodeURIComponent(segment.path)).join('/');
    inject(SeoService).updatePage({ title: 'Page introuvable', description: 'Cette page est introuvable sur Prism.', route, noindex: true });
  }
}
