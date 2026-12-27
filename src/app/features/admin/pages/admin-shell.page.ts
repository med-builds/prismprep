import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '@core/services/auth.service';
import { ThemeService } from '@core/services/theme.service';

@Component({
  selector: 'app-admin-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterOutlet, MatButtonModule, MatIconModule, MatToolbarModule, MatTooltipModule],
  template: `
    <mat-toolbar class="shell-nav" role="banner">
      <div class="nav-inner">
        <a matButton="text" routerLink="/" class="back-link" aria-label="Back to Prism">
          <mat-icon aria-hidden="true">arrow_back</mat-icon>
          <span>Prism</span>
        </a>
        <span class="nav-sep" aria-hidden="true"></span>
        <span class="nav-label">Admin</span>

        <div class="nav-right">
          @if (auth.user()?.email; as email) {
            <span class="nav-email" aria-label="Logged in as">{{ email }}</span>
          }
          <button
            matIconButton
            type="button"
            (click)="theme.toggle()"
            [matTooltip]="theme.isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
            aria-label="Toggle theme"
          >
            <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>
        </div>
      </div>
    </mat-toolbar>

    <main class="shell-main" id="main-content">
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
    }

    .shell-nav {
      position: sticky;
      top: 0;
      z-index: 50;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      padding: 0;
      height: 64px;
    }

    .nav-inner {
      width: 100%;
      max-width: 60rem;
      margin: 0 auto;
      padding: 0 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      box-sizing: border-box;
    }

    .back-link {
      margin-left: -0.5rem;
    }

    .nav-sep {
      width: 1px;
      height: 1.25rem;
      background: var(--mat-sys-outline-variant);
    }

    .nav-label {
      font-family: var(--prism-font-display);
      font-weight: 700;
      font-size: 1.0625rem;
      color: var(--mat-sys-on-surface);
    }

    .nav-right {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .nav-email {
      font-family: var(--prism-font-mono);
      font-size: 0.75rem;
      color: var(--mat-sys-on-surface-variant);
    }

    @media (max-width: 639px) {
      .nav-email {
        display: none;
      }

      .nav-inner {
        padding: 0 1rem;
      }
    }

    .shell-main {
      max-width: 60rem;
      margin: 0 auto;
      padding: 1.5rem 1.5rem 4rem;
    }

    @media (max-width: 639px) {
      .shell-main {
        padding: 1.25rem 1rem 3rem;
      }
    }
  `,
})
export class AdminShellPage {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
}
