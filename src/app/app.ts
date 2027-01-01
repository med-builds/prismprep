import { ChangeDetectionStrategy, Component, inject, effect, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import type { MatDialogRef } from '@angular/material/dialog';
import { LazyDialog } from '@core/services/lazy-dialog.service';
import { AuthService } from '@core/services/auth.service';
import { LocaleService } from '@core/services/locale.service';
import { Interview } from '@features/interview/state/interview';
import { RouterProgressBarComponent } from '@core/components/router-progress-bar.component';
import type { AuthModalComponent } from '@core/components/auth-modal/auth-modal.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterProgressBarComponent, MatButtonModule],
  template: `
    <app-router-progress-bar />
    <a href="#main-content" class="skip-link">{{ i18n.t('app.skipToMain') }}</a>

    <router-outlet />

    @if (auth.error(); as error) {
      <div class="status-banner status-banner--error" role="alert">
        <span>{{ error }}</span>
        <button matButton="text" type="button" (click)="auth.dismissError()">{{ i18n.t('app.close') }}</button>
      </div>
    }
    @if (study.syncError(); as error) {
      <div class="status-banner" role="status">
        <span>{{ error }}</span>
        <button matButton="text" type="button" (click)="study.retrySync()">{{ i18n.t('app.retry') }}</button>
      </div>
    } @else if (study.cacheError()) {
      <div class="status-banner" role="status">{{ i18n.t('app.localStorageUnavailable') }}</div>
    } @else if (study.syncing()) {
      <p class="sync-status" role="status">{{ i18n.t('app.syncingProgress') }}</p>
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
  protected readonly i18n = inject(LocaleService);
  private readonly interview = inject(Interview);
  private readonly dialog = inject(LazyDialog);
  readonly study = this.interview.userState;

  private recoveryDialogRef: MatDialogRef<AuthModalComponent> | null = null;
  private openingRecovery = false;

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    if (browser) this.auth.initOnStartup();
    this.interview.init();

    if (browser && window.location.search.includes('ng.')) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    effect(() => {
      const recovering = this.auth.passwordRecovery();
      const ready = !this.auth.loading();
      if (recovering && ready && !this.recoveryDialogRef && !this.openingRecovery) {
        void this.openRecoveryDialog();
      } else if (!recovering && this.recoveryDialogRef) {
        this.recoveryDialogRef.close();
        this.recoveryDialogRef = null;
      }
    });
  }

  private async openRecoveryDialog(): Promise<void> {
    if (!this.auth.passwordRecovery() || this.recoveryDialogRef || this.openingRecovery) return;
    this.openingRecovery = true;
    try {
      const [{ AuthModalComponent }, dialog] = await Promise.all([
        import('@core/components/auth-modal/auth-modal.component'),
        this.dialog.get(),
      ]);
      if (!this.auth.passwordRecovery() || this.recoveryDialogRef) return;
      const ref = dialog.open(AuthModalComponent, {
        width: '420px',
        maxWidth: '94vw',
        panelClass: ['prism-dialog-panel', 'prism-sheet-panel'],
        ariaDescribedBy: 'auth-dialog-subtitle',
        autoFocus: false,
        restoreFocus: true,
      });
      this.recoveryDialogRef = ref;
      ref.afterClosed().subscribe(() => {
        this.recoveryDialogRef = null;
        if (this.auth.passwordRecovery()) {
          void this.auth.signOut();
        }
      });
    } finally {
      this.openingRecovery = false;
    }
  }
}
