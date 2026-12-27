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
  selector: 'app-markdown-editor',
  template: `
    <div class="md-editor">
      <div class="tab-bar">
        <mat-button-toggle-group [value]="activeTab()" (change)="activeTab.set($event.value)" aria-label="Markdown editor view">
          <mat-button-toggle value="edit">Edit</mat-button-toggle>
          <mat-button-toggle value="preview">Preview</mat-button-toggle>
          <mat-button-toggle value="split">Split</mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <div class="editor-body">
        @if (activeTab() === 'edit') {
          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="editor-field">
            <textarea matInput
            class="md-textarea"
            [value]="value()"
            (input)="onInput($any($event.target).value)"
            placeholder="## Deep Dive&#10;&#10;Explain the topic in depth…"
            aria-label="Markdown content editor"
            rows="20"
          ></textarea>
          </mat-form-field>
        }

        @if (activeTab() === 'preview') {
          <div class="deep-dive-body md-preview" [innerHTML]="rendered()" aria-label="Markdown preview" role="region"></div>
        }

        @if (activeTab() === 'split') {
          <div class="split-view">
            <div class="split-left">
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="editor-field">
            <textarea matInput
                class="md-textarea"
                [value]="value()"
                (input)="onInput($any($event.target).value)"
                placeholder="## Deep Dive&#10;&#10;Markdown content…"
                aria-label="Markdown content editor"
                rows="20"
              ></textarea>
          </mat-form-field>
            </div>
            <div class="deep-dive-body md-preview split-right" [innerHTML]="rendered()" aria-label="Markdown preview" role="region"></div>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }

    .md-editor { border: 1.5px solid var(--mat-sys-outline-variant); background: var(--mat-sys-surface-container-lowest); }

    .tab-bar { display: flex; align-items: center; padding: 8px; }

    .editor-field { width: 100%; }
    .md-textarea { font-family: var(--font-mono); resize: vertical; }
    .md-textarea::placeholder { color: var(--mat-sys-on-surface-variant); }

    .md-preview {
      padding: 1.25rem;
      min-height: 200px; max-height: 600px; overflow-y: auto;
    }

    .split-view { display: grid; grid-template-columns: 1fr 1fr; }
    .split-left { border-right: 1.5px solid var(--mat-sys-outline-variant); }
    .split-right { min-height: 400px; max-height: 600px; overflow-y: auto; }

    @media (max-width: 720px) {
      .split-view { grid-template-columns: 1fr; }
      .split-left { border-right: none; border-bottom: 1.5px solid var(--mat-sys-outline-variant); }
    }
  `,
})
export class MarkdownEditorComponent {
  private readonly md = inject(MarkdownService);

  readonly value = input<string>('');
  readonly valueChange = output<string>();

  readonly activeTab = signal<'edit' | 'preview' | 'split'>('edit');

  readonly rendered = computed(() => this.md.render(this.value()));

  onInput(value: string): void {
    this.valueChange.emit(value);
  }
}
