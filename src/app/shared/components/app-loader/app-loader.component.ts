import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatProgressSpinnerModule],
  template: `
    <div
      class="loader-overlay"
      [attr.aria-hidden]="!visible()"
      [class.hidden]="!visible()"
    >
      <svg viewBox="0 0 32 32" fill="none" class="prism-logo" aria-hidden="true">
        <polygon points="16,2 30,28 16,22 2,28" fill="var(--mat-sys-primary)" />
        <polygon points="16,2 22,14 16,11 10,14" fill="var(--mat-sys-on-primary)" opacity="0.9" />
        <polygon points="16,22 22,14 16,17 10,14" fill="var(--mat-sys-on-primary)" opacity="0.5" />
      </svg>
      <mat-spinner diameter="36" [attr.aria-label]="label()" />
      @if (message()) {
        <p class="loader-message">{{ message() }}</p>
      }
    </div>
  `,
  styles: `
    .loader-overlay {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: var(--mat-sys-surface);
      gap: 1.5rem;
      transition: opacity 300ms ease, visibility 300ms ease;
      opacity: 1;
      visibility: visible;
    }

    .loader-overlay.hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .prism-logo {
      width: 48px;
      height: 48px;
    }

    .loader-message {
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-body-medium);
      margin: 0;
      text-align: center;
      max-width: 280px;
    }
  `,
})
export class AppLoaderComponent {
  readonly visible = input(true);
  readonly label = input('Chargement en cours…');
  readonly message = input('');
}
