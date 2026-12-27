import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonModule } from '@angular/material/button';
import { Component, input, output, computed } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import type { AiSuggestion } from '@shared/ai/ai.types';
import { diffLines, type DiffLine } from '@shared/utils/diff.utils';

@Component({
  selector: 'app-ai-banner',
  imports: [MatButtonModule, MatProgressBarModule, LucideDynamicIcon],
  template: `
    <div class="banner" role="status" aria-live="polite">
      <div class="banner-header">
        <svg lucideIcon="sparkles" class="banner-icon" aria-hidden="true" />
        <span class="banner-label">{{ actionLabel() }} by AI</span>
      </div>

      @if (loading()) {
        <mat-progress-bar mode="indeterminate" aria-label="Loading AI suggestion" />
      } @else {
        <div class="diff-view" aria-label="AI suggestion diff">
          @for (line of suggestionLines(); track $index) {
            <div class="diff-line" [class.diff-line--unchanged]="line.type === 'unchanged'"
              [class.diff-line--added]="line.type === 'added'"
              [class.diff-line--removed]="line.type === 'removed'">
              <span class="diff-marker">{{ marker(line.type) }}</span>
              <span class="diff-text">{{ line.text }}</span>
            </div>
          }
        </div>
      }

      <div class="banner-actions">
        <button type="button" matButton="text" [disabled]="loading()"
          (click)="dismissed.emit()" aria-label="Dismiss suggestion">
          <svg matButtonIcon lucideIcon="x" class="btn-icon" aria-hidden="true" /> Dismiss
        </button>
        <button type="button" matButton="filled" [disabled]="loading()"
          (click)="accepted.emit()" aria-label="Accept suggestion">
          <svg matButtonIcon lucideIcon="check" class="btn-icon" aria-hidden="true" /> Accept
        </button>
      </div>
    </div>
  `,
  styles: `
    .banner {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 0.75rem;
      background: var(--mat-sys-surface-container-low);
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-medium);
    }

    .banner-header { display: flex; align-items: center; gap: 0.5rem; }
    .banner-icon { width: 0.875rem; height: 0.875rem; color: var(--mat-sys-primary); flex-shrink: 0; }

    .banner-label {
      font-size: 0.6875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--mat-sys-primary);
    }

    .diff-view {
      flex: 1;
      overflow: auto;
      max-height: 200px;
      font-family: var(--font-mono);
      font-size: 0.75rem;
      line-height: 1.6;
      border: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface);
    }

    .diff-line { display: flex; padding: 0.125rem 0.375rem; }
    .diff-line--unchanged { color: var(--mat-sys-on-surface-variant); }
    .diff-line--added { background: var(--color-success-soft); color: var(--color-success); }
    .diff-line--removed { background: var(--mat-sys-error-container); color: var(--mat-sys-error); text-decoration: line-through; }
    .diff-marker { width: 1.25rem; flex-shrink: 0; user-select: none; }
    .diff-text { white-space: pre-wrap; word-break: break-all; }

    .banner-actions { display: flex; justify-content: flex-end; gap: 0.5rem; }

    .btn-icon { width: 1rem; height: 1rem; }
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
