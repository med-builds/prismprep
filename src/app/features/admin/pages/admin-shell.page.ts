import { MatButtonModule } from '@angular/material/button';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-admin-shell',
  imports: [MatButtonModule, RouterLink, RouterOutlet, LucideDynamicIcon],
  template: `
    <nav class="shell-nav" role="banner">
      <a matButton="text" routerLink="/" class="back-link" aria-label="Back to Prism">
        <svg matButtonIcon lucideIcon="arrow-left" class="w-4 h-4" aria-hidden="true" />
        <span>Prism</span>
      </a>
      <span class="nav-label">Admin</span>
      <span class="nav-email" aria-label="Logged in as">{{ auth.user()?.email }}</span>
    </nav>
    <main class="shell-main" role="main" id="main-content">
      <router-outlet />
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: var(--mat-sys-surface); color: var(--mat-sys-on-surface); }
    .shell-nav { position: sticky; top: 0; z-index: 50; display: flex; align-items: center; gap: 8px; min-height: 64px; padding: 8px 16px; background: var(--mat-sys-surface); border-bottom: 1px solid var(--mat-sys-outline-variant); }
    .nav-label { font: var(--mat-sys-title-large); color: var(--mat-sys-on-surface); }
    .nav-email { margin-inline-start: auto; font: var(--mat-sys-body-small); color: var(--mat-sys-on-surface-variant); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .shell-main { max-width: 1100px; margin: auto; padding: 24px 16px 48px; }
    @media (max-width: 480px) { .shell-main { padding: 16px 8px 32px; } .nav-email { max-width: 105px; } }
  `,
})
export class AdminShellPage {
  readonly auth = inject(AuthService);
}
