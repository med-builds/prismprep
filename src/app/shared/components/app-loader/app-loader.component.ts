import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Component, input } from '@angular/core';

@Component({
  imports: [MatProgressSpinnerModule],
  selector: 'app-loader',
  template: `
    <div
      class="loader-overlay"
      [attr.aria-hidden]="!visible()"
      [class.hidden]="!visible()"
    >
      <svg viewBox="0 0 32 32" fill="none" class="prism-logo" aria-hidden="true">
        <polygon points="16,2 30,28 16,22 2,28" fill="var(--color-accent)" />
        <polygon points="16,2 22,14 16,11 10,14" fill="var(--color-accent-text)" opacity="0.9" />
        <polygon points="16,22 22,14 16,17 10,14" fill="var(--color-accent-text)" opacity="0.5" />
      </svg>
      <mat-progress-spinner mode="indeterminate" [diameter]="32" [attr.aria-label]="label()" />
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
      background: var(--color-bg, #0f172a);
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

    .prism-logo { width: 48px; height: 48px; }
    .loader-message {
      color: var(--color-text-secondary, #94a3b8);
      font-size: 0.875rem;
      font-family: var(--font-sans);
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
