import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  computed,
  inject,
} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MarkdownService } from '@shared/services/markdown.service';

@Component({
  selector: 'app-markdown-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatTabsModule],
  template: `
    <div class="md-editor">
      <div class="editor-header">
        <mat-tab-group
          animationDuration="150ms"
          mat-stretch-tabs="false"
          [attr.aria-label]="ariaLabel() + ' view'"
        >
          <mat-tab label="Edit">
            <textarea
              class="md-textarea"
              [class.md-textarea--mono]="monospace()"
              [value]="value()"
              (input)="onInput($any($event.target).value)"
              [placeholder]="placeholder()"
              [attr.aria-label]="ariaLabel()"
              [rows]="rows()"
            ></textarea>
          </mat-tab>

          <mat-tab label="Preview">
            @if (rendered()) {
              <div
                class="deep-dive-body md-preview"
                [innerHTML]="rendered()"
                [attr.aria-label]="ariaLabel() + ' preview'"
                role="region"
              ></div>
            } @else {
              <div class="empty-preview">{{ emptyPreviewText() }}</div>
            }
          </mat-tab>

          <mat-tab label="Split">
            <div class="split-view">
              <div class="split-left">
                <textarea
                  class="md-textarea"
                  [class.md-textarea--mono]="monospace()"
                  [value]="value()"
                  (input)="onInput($any($event.target).value)"
                  [placeholder]="placeholder()"
                  [attr.aria-label]="ariaLabel()"
                  [rows]="splitRows()"
                ></textarea>
              </div>
              @if (rendered()) {
                <div
                  class="deep-dive-body md-preview split-right"
                  [innerHTML]="rendered()"
                  [attr.aria-label]="ariaLabel() + ' preview'"
                  role="region"
                ></div>
              } @else {
                <div class="empty-preview split-right">{{ emptyPreviewText() }}</div>
              }
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }

    .md-editor {
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-lowest);
      overflow: hidden;
    }

    .md-textarea {
      display: block;
      width: 100%;
      box-sizing: border-box;
      padding: 1rem;
      border: none;
      background: var(--mat-sys-surface-container-lowest);
      color: var(--mat-sys-on-surface);
      font-family: var(--prism-font-sans);
      font-size: 0.9375rem;
      line-height: 1.75;
      resize: vertical;
    }

    .md-textarea--mono {
      font-family: var(--prism-font-mono);
      font-size: 0.8125rem;
      line-height: 1.7;
    }

    .md-textarea::placeholder {
      color: var(--mat-sys-on-surface-variant);
      opacity: 0.7;
    }

    .md-textarea:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: -2px;
    }

    .md-preview {
      padding: 1.25rem;
      min-height: 160px;
      max-height: 540px;
      overflow-y: auto;
    }

    .empty-preview {
      padding: 1.25rem;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
      font-style: italic;
    }

    .split-view {
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    .split-left {
      border-right: 1px solid var(--mat-sys-outline-variant);
    }

    .split-right {
      min-height: 280px;
      max-height: 540px;
      overflow-y: auto;
    }

    @media (max-width: 720px) {
      .split-view {
        grid-template-columns: 1fr;
      }

      .split-left {
        border-right: none;
        border-bottom: 1px solid var(--mat-sys-outline-variant);
      }
    }
  `,
})
export class MarkdownEditorComponent {
  private readonly md = inject(MarkdownService);

  readonly value = input<string>('');
  readonly placeholder = input<string>('## Deep Dive\n\nExplain the topic in depth…');
  readonly rows = input<number>(16);
  readonly ariaLabel = input<string>('Markdown content editor');
  readonly emptyPreviewText = input<string>('Nothing to preview yet.');
  readonly monospace = input<boolean>(true);
  readonly valueChange = output<string>();

  readonly splitRows = computed(() => Math.max(this.rows(), 12));

  readonly rendered = computed(() => {
    const text = this.value();
    if (!text?.trim()) return '';
    return this.md.render(text);
  });

  onInput(value: string): void {
    this.valueChange.emit(value);
  }
}
