import { ChangeDetectionStrategy, Component, inject, effect, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AuthService } from '@core/services/auth.service';
import { Interview } from '@features/interview/state/interview';
import { AppLoaderComponent } from '@shared/components/app-loader/app-loader.component';
import { RouterProgressBarComponent } from '@core/components/router-progress-bar.component';
import { AuthModalComponent } from '@core/components/auth-modal/auth-modal.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, AppLoaderComponent, RouterProgressBarComponent, MatButtonModule],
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

      @if (auth.error(); as error) {
        <div class="status-banner status-banner--error" role="alert">
          <span>{{ error }}</span>
          <button matButton="text" type="button" (click)="auth.dismissError()">Fermer</button>
        </div>
      }
      @if (study.syncError(); as error) {
        <div class="status-banner" role="status">
          <span>{{ error }}</span>
          <button matButton="text" type="button" (click)="study.retrySync()">Réessayer</button>
        </div>
      } @else if (study.cacheError()) {
        <div class="status-banner" role="status">Stockage local indisponible.</div>
      } @else if (study.syncing()) {
        <p class="sync-status" role="status">Synchronisation de la progression…</p>
      }
    }
  `,
  styles: `
    .status-banner,
    .sync-status {
      position: fixed;
      bottom: 1rem;
      right: 1rem;
      max-width: calc(100% - 2rem);
      z-index: 45;
      padding: 0.5rem 0.75rem 0.5rem 1rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-inverse-surface);
      color: var(--mat-sys-inverse-on-surface);
      box-shadow: var(--mat-sys-level3);
      display: flex;
      gap: 0.75rem;
      align-items: center;
      font: var(--mat-sys-body-medium);
      margin: 0;
    }

    .status-banner button {
      --mat-button-text-label-text-color: var(--mat-sys-inverse-primary);
    }

    .status-banner--error {
      background: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
    }

    .status-banner--error button {
      --mat-button-text-label-text-color: var(--mat-sys-on-error-container);
    }

    .sync-status {
      padding: 0.625rem 1rem;
    }

    .skip-link {
      position: fixed;
      top: -48px;
      left: 0.75rem;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      padding: 0.5rem 1rem;
      z-index: 9999;
      border-radius: 0 0 var(--mat-sys-corner-medium) var(--mat-sys-corner-medium);
      font: var(--mat-sys-label-large);
      text-decoration: none;
      transition: top 180ms ease;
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
  private readonly interview = inject(Interview);
  private readonly dialog = inject(MatDialog);
  readonly study = this.interview.userState;

  /** Holds the loader in DOM for 300ms after auth resolves so the fade-out plays */
  readonly showLoader = signal(true);

  private recoveryDialogRef: MatDialogRef<AuthModalComponent> | null = null;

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

    effect(() => {
      const recovering = this.auth.passwordRecovery();
      const ready = !this.showLoader();
      if (recovering && ready && !this.recoveryDialogRef) {
        this.openRecoveryDialog();
      } else if (!recovering && this.recoveryDialogRef) {
        this.recoveryDialogRef.close();
        this.recoveryDialogRef = null;
      }
    });
  }

  private openRecoveryDialog(): void {
    if (!this.auth.passwordRecovery() || this.recoveryDialogRef) return;
    const ref = this.dialog.open(AuthModalComponent, {
      width: '420px',
      maxWidth: '94vw',
      panelClass: 'prism-dialog-panel',
    });
    this.recoveryDialogRef = ref;
    ref.afterClosed().subscribe(() => {
      this.recoveryDialogRef = null;
      if (this.auth.passwordRecovery()) {
        void this.auth.signOut();
      }
    });
  }
}
