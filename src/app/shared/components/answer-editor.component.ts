import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import {
  Component,
  input,
  output,
  signal,
  computed,
  inject,
} from '@angular/core';
import { MarkdownService } from '@shared/services/markdown.service';

@Component({
  imports: [MatButtonToggleModule, MatFormFieldModule, MatInputModule],
  selector: 'app-answer-editor',
  template: `
    <div class="answer-editor">
      <div class="tab-bar">
        <mat-button-toggle-group [value]="activeTab()" (change)="activeTab.set($event.value)" aria-label="Answer editor view">
          <mat-button-toggle value="edit">Edit</mat-button-toggle>
          <mat-button-toggle value="preview">Preview</mat-button-toggle>
          <mat-button-toggle value="split">Split</mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      @if (activeTab() === 'edit') {
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="editor-field">
            <textarea matInput
          class="answer-textarea"
          [value]="value()"
          (input)="onInput($any($event.target).value)"
          [placeholder]="placeholder()"
          aria-label="Answer content"
          [rows]="rows()"
        ></textarea>
          </mat-form-field>
      }

      @if (activeTab() === 'preview') {
        @if (rendered()) {
          <div class="deep-dive-body md-preview" [innerHTML]="rendered()" aria-label="Answer preview" role="region"></div>
        } @else {
          <div class="empty-preview">No answer yet.</div>
        }
      }

      @if (activeTab() === 'split') {
        <div class="split-view">
          <div class="split-left">
            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="editor-field">
            <textarea matInput
              class="answer-textarea"
              [value]="value()"
              (input)="onInput($any($event.target).value)"
              [placeholder]="placeholder()"
              aria-label="Answer content"
              rows="20"
            ></textarea>
          </mat-form-field>
          </div>
          <div class="deep-dive-body split-right" [innerHTML]="rendered()" aria-label="Answer preview" role="region"></div>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; }

    .answer-editor { border: 1.5px solid var(--mat-sys-outline-variant); background: var(--mat-sys-surface-container-lowest); }

    .tab-bar { display: flex; align-items: center; padding: 8px; }
    .editor-field { width: 100%; }
    .answer-textarea { font-family: var(--mat-sys-body-large-font); resize: vertical; }
    .answer-textarea::placeholder { color: var(--mat-sys-on-surface-variant); }

    .md-preview {
      padding: 1.25rem;
      min-height: 120px; max-height: 400px; overflow-y: auto;
    }

    .empty-preview {
      padding: 1.25rem;
      font-family: var(--mat-sys-body-large-font); font-size: 0.875rem;
      color: var(--mat-sys-on-surface-variant); font-style: italic;
    }

    .split-view { display: grid; grid-template-columns: 1fr 1fr; min-height: 240px; }
    .split-left {
      border-right: 1.5px solid var(--mat-sys-outline-variant);
    }
    .split-left .answer-textarea { border: none; }
    .split-right {
      min-height: 240px; max-height: 400px; overflow-y: auto;
    }

    @media (max-width: 720px) {
      .split-view { grid-template-columns: 1fr; }
      .split-left { border-right: none; border-bottom: 1.5px solid var(--mat-sys-outline-variant); }
    }
  `,
})
export class AnswerEditorComponent {
  private readonly md = inject(MarkdownService);

  readonly value = input<string>('');
  readonly placeholder = input<string>('Write the answer here — markdown supported…');
  readonly rows = input<number>(6);
  readonly valueChange = output<string>();

  readonly activeTab = signal<'edit' | 'preview' | 'split'>('edit');

  readonly rendered = computed(() => {
    const text = this.value();
    if (!text?.trim()) return '';
    return this.md.render(text);
  });

  onInput(value: string): void {
    this.valueChange.emit(value);
  }
}
