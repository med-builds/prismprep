import { Component, inject, effect, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { Interview } from '@features/interview/state/interview';
import { AppLoaderComponent } from '@shared/components/app-loader/app-loader.component';
import { RouterProgressBarComponent } from '@core/components/router-progress-bar.component';
import { AuthModalComponent } from '@core/components/auth-modal/auth-modal.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppLoaderComponent, RouterProgressBarComponent, AuthModalComponent],
  template: `
    <app-router-progress-bar />
    <a href="#main-content" class="skip-link">Passer au contenu principal</a>

    @if (showLoader()) {
      <app-loader
        [visible]="auth.loading()"
        label="Vérification de votre session…"
        message="Préparez-vous à briller en entretien"
      />
    } @else {
      <router-outlet />
      @defer (when auth.passwordRecovery()) {
        @if (auth.passwordRecovery()) {
          <app-auth-modal (dismissed)="auth.signOut()" />
        }
      }
      @if (auth.error(); as error) {
        <div class="status-banner" role="alert">
          <span>{{ error }}</span>
          <button type="button" (click)="auth.dismissError()">Fermer</button>
        </div>
      }
      @if (study.syncError(); as error) {
        <div class="status-banner" role="status">
          <span>{{ error }}</span>
          <button type="button" (click)="study.retrySync()">Réessayer</button>
        </div>
      } @else if (study.cacheError()) {
        <div class="status-banner" role="status">Stockage local indisponible.</div>
      } @else if (study.syncing()) {
        <p class="sync-status" role="status">Synchronisation de la progression…</p>
      }
    }
  `,
  styles: `
    .status-banner, .sync-status {
      position: fixed; bottom: 1rem; right: 1rem; left: auto;
      max-width: calc(100% - 2rem); z-index: 45; padding: .75rem 1rem;
      border: 1px solid var(--mat-sys-outline-variant); border-radius: 1rem;
      background: var(--mat-sys-surface-container-lowest); color: var(--mat-sys-on-surface);
      display: flex; gap: .8rem; align-items: center;
      font-size: .875rem;
    }
    .status-banner button { color: var(--mat-sys-primary); text-decoration: underline; min-height: 2rem; }
    .sync-status { opacity: .85; }
    .skip-link {
      position: absolute;
      top: -40px;
      left: 0;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      padding: 0.5rem 1rem;
      z-index: 9999;
      border-radius: 0 0 var(--mat-sys-corner-small) 0;
      font-size: 0.875rem;
      font-weight: 600;
      text-decoration: none;
      transition: top 200ms ease;
    }
    .skip-link:focus {
      top: 0;
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 2px;
    }
  `,
})
export class App {
  readonly auth = inject(AuthService);
  private interview = inject(Interview);
  readonly study = this.interview.userState;

  /** Holds the loader in DOM for 300ms after auth resolves so the fade-out plays */
  readonly showLoader = signal(true);

  constructor() {
    this.auth.init();
    this.interview.init();

    if (window.location.search.includes('ng.')) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    effect(onCleanup => {
      if (!this.auth.loading()) {
        const timer = setTimeout(() => this.showLoader.set(false), 300);
        onCleanup(() => clearTimeout(timer));
      }
    });
  }
}
