import { ChangeDetectionStrategy, Component, input, output, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import type { AiSuggestion } from '@shared/ai/ai.types';
import { diffLines, type DiffLine } from '@shared/utils/diff.utils';

@Component({
  selector: 'app-ai-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule],
  template: `
    <div class="banner" role="status" aria-live="polite">
      <div class="banner-header">
        <mat-icon class="banner-icon" aria-hidden="true">auto_awesome</mat-icon>
        <span class="banner-label">{{ actionLabel() }} by AI</span>
      </div>

      @if (loading()) {
        <mat-progress-bar mode="indeterminate" aria-label="Loading AI suggestion…" />
      } @else {
        <div class="diff-view" aria-label="AI suggestion diff">
          @for (line of suggestionLines(); track $index) {
            <div
              class="diff-line"
              [class.diff-line--unchanged]="line.type === 'unchanged'"
              [class.diff-line--added]="line.type === 'added'"
              [class.diff-line--removed]="line.type === 'removed'"
            >
              <span class="diff-marker">{{ marker(line.type) }}</span>
              <span class="diff-text">{{ line.text }}</span>
            </div>
          }
        </div>
      }

      <div class="banner-actions">
        <button
          matButton="outlined"
          type="button"
          [disabled]="loading()"
          (click)="dismissed.emit()"
          aria-label="Dismiss suggestion"
        >
          <mat-icon aria-hidden="true">close</mat-icon>
          <span>Dismiss</span>
        </button>
        <button
          matButton="filled"
          type="button"
          [disabled]="loading()"
          (click)="accepted.emit()"
          aria-label="Accept suggestion"
        >
          <mat-icon aria-hidden="true">check</mat-icon>
          <span>Accept</span>
        </button>
      </div>
    </div>
  `,
  styles: `
    .banner {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-primary);
    }

    .banner-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .banner-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      color: var(--mat-sys-primary);
      flex-shrink: 0;
    }

    .banner-label {
      font: var(--mat-sys-label-medium);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--mat-sys-primary);
    }

    .diff-view {
      flex: 1;
      overflow: auto;
      max-height: 220px;
      font-family: var(--prism-font-mono);
      font-size: 0.75rem;
      line-height: 1.6;
      border-radius: var(--mat-sys-corner-small);
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface);
    }

    .diff-line {
      display: flex;
      padding: 0.125rem 0.5rem;
    }

    .diff-line--unchanged {
      color: var(--mat-sys-on-surface-variant);
    }

    .diff-line--added {
      background: var(--prism-success-container);
      color: var(--prism-on-success-container);
    }

    .diff-line--removed {
      background: var(--mat-sys-error-container);
      color: var(--mat-sys-on-error-container);
      text-decoration: line-through;
    }

    .diff-marker {
      width: 1.25rem;
      flex-shrink: 0;
      user-select: none;
    }

    .diff-text {
      white-space: pre-wrap;
      word-break: break-word;
    }

    .banner-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }
  `,
})
export class AiBannerComponent {
  readonly suggestion = input.required<AiSuggestion>();
  readonly loading = input(false);

  readonly accepted = output<void>();
  readonly dismissed = output<void>();

  readonly actionLabel = computed(() => this.suggestion().action.toUpperCase());
  readonly suggestionLines = computed(() => diffLines(this.suggestion().original, this.suggestion().result));

  marker(type: DiffLine['type']): string {
    return type === 'added' ? '+' : type === 'removed' ? '-' : ' ';
  }
}
