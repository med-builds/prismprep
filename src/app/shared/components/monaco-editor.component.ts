import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import type { IDisposable, editor } from 'monaco-editor';
import { loadMonaco, normalizeEditorLanguage, SUPPORTED_LANGUAGES } from './monaco-editor/monaco-loader';

@Component({
  selector: 'app-monaco-editor',
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule, LucideDynamicIcon],
  template: `
    <div class="code-editor-wrap">
      <div class="editor-toolbar">
        <div class="lang-select-wrap">
          <mat-form-field appearance="outline" subscriptSizing="dynamic"><mat-label>Language</mat-label>
            <select matNativeControl
              [value]="editorLanguage()"
              (change)="onLanguageChange($event)"
              aria-label="Select programming language"
            >
              @for (lang of languages; track lang.value) {
                <option [value]="lang.value">{{ lang.label }}</option>
              }
            </select>
          </mat-form-field>
        </div>
        <button
          matIconButton type="button"
          (click)="toggleTheme()"
          [attr.aria-label]="isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
          [title]="isDark() ? 'Light theme' : 'Dark theme'"
        >
          @if (isDark()) {
            <svg lucideIcon="sun" class="w-3.5 h-3.5" aria-hidden="true" />
          } @else {
            <svg lucideIcon="moon" class="w-3.5 h-3.5" aria-hidden="true" />
          }
        </button>
      </div>

      <div #editorHost class="monaco-instance" [hidden]="!ready()"></div>
      @if (!ready()) {
        <textarea
          #fallback
          class="editor-fallback"
          [value]="value()"
          (input)="onFallbackInput($event)"
          aria-label="Code example"
          spellcheck="false"
        ></textarea>
        @if (loadFailed()) {
          <p role="status" class="editor-status">Advanced editor is unavailable. You can still edit and save your code.</p>
          <button matButton="text" type="button" class="retry-editor" (click)="initialize()">Retry advanced editor</button>
        }
      }
    </div>
  `,
  styles: `
    :host { display: block; }

    .code-editor-wrap {
      border: 1.5px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container);
      overflow: hidden;
    }

    .editor-toolbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0.375rem 0.625rem;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      background: var(--mat-sys-surface-container-low);
    }

    .lang-select-wrap { display: flex; align-items: center; gap: 0.5rem; }
    .lang-select-wrap { min-width: 0; }
    .monaco-instance { height: 280px; width: 100%; }
    .monaco-instance[hidden] { display: none; }
    .editor-fallback {
      box-sizing: border-box;
      display: block;
      width: 100%;
      min-height: 200px;
      padding: 0.75rem;
      resize: vertical;
      border: 0;
      background: var(--mat-sys-surface-container);
      color: var(--mat-sys-on-surface);
      font-family: var(--font-mono);
      font-size: 0.8125rem;
    }
    .editor-status, .retry-editor { margin: 0.5rem 0.75rem; font-size: 0.75rem; }
    .retry-editor { color: var(--mat-sys-primary); }
  `,
})
export class MonacoEditorComponent {
  readonly value = input<string>('');
  readonly language = input<string>('typescript');
  readonly valueChange = output<string>();
  readonly languageChange = output<string>();

  readonly languages = SUPPORTED_LANGUAGES;
  readonly editorLanguage = computed(() => normalizeEditorLanguage(this.language()));
  readonly isDark = signal(globalThis.document?.documentElement.classList.contains('dark') ?? false);
  readonly ready = signal(false);
  readonly loadFailed = signal(false);

  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('editorHost');
  private readonly fallback = viewChild<ElementRef<HTMLTextAreaElement>>('fallback');
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private monaco: Awaited<ReturnType<typeof loadMonaco>> | undefined;
  private model: editor.ITextModel | undefined;
  private editorInstance: editor.IStandaloneCodeEditor | undefined;
  private contentSubscription: IDisposable | undefined;
  private loading = false;
  private applyingInput = false;

  constructor() {
    afterNextRender(() => { void this.initialize(); });

    effect(() => {
      const value = this.value();
      if (this.model && this.model.getValue() !== value) {
        this.applyingInput = true;
        try {
          this.model.setValue(value);
        } finally {
          this.applyingInput = false;
        }
      }
    });

    effect(() => {
      const language = this.editorLanguage();
      if (this.monaco && this.model && this.model.getLanguageId() !== language) {
        this.monaco.editor.setModelLanguage(this.model, language);
      }
    });

    effect(() => {
      const theme = this.isDark() ? 'prism-dark' : 'prism-light';
      this.monaco?.editor.setTheme(theme);
    });

    this.destroyRef.onDestroy(() => this.disposeEditor());
  }

  async initialize(): Promise<void> {
    if (this.loading || this.ready() || this.destroyRef.destroyed) return;
    this.loading = true;
    this.loadFailed.set(false);

    try {
      const monaco = await loadMonaco();
      if (this.destroyRef.destroyed) return;
      this.monaco = monaco;
      this.model = monaco.editor.createModel(this.value(), this.editorLanguage());
      this.editorInstance = monaco.editor.create(this.host().nativeElement, {
        model: this.model,
        theme: this.isDark() ? 'prism-dark' : 'prism-light',
        ariaLabel: 'Code example',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        fontSize: 13,
        fontFamily: "'JetBrains Mono Variable', 'Fira Code', monospace",
        fontLigatures: true,
        renderLineHighlight: 'line',
        padding: { top: 12, bottom: 12 },
        automaticLayout: true,
        wordWrap: 'on',
        scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
      });
      this.contentSubscription = this.model.onDidChangeContent(() => {
        if (!this.applyingInput && this.model) this.valueChange.emit(this.model.getValue());
      });
      const fallback = this.fallback()?.nativeElement;
      const transferFocus = fallback !== undefined && document.activeElement === fallback;
      const start = fallback?.selectionStart ?? 0;
      const end = fallback?.selectionEnd ?? 0;
      this.ready.set(true);
      afterNextRender(() => {
        if (!this.editorInstance || !this.model) return;
        this.editorInstance.layout();
        if (transferFocus) {
          const from = this.model.getPositionAt(start);
          const to = this.model.getPositionAt(end);
          this.editorInstance.setSelection(new monaco.Selection(
            from.lineNumber, from.column, to.lineNumber, to.column,
          ));
          this.editorInstance.focus();
        }
      }, { injector: this.injector });
    } catch {
      this.disposeEditor();
      if (!this.destroyRef.destroyed) this.loadFailed.set(true);
    } finally {
      this.loading = false;
    }
  }

  onFallbackInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLTextAreaElement).value);
  }

  onLanguageChange(event: Event): void {
    this.languageChange.emit((event.target as HTMLSelectElement).value);
  }

  toggleTheme(): void {
    this.isDark.update(value => !value);
  }

  private disposeEditor(): void {
    this.contentSubscription?.dispose();
    this.editorInstance?.dispose();
    this.model?.dispose();
    this.contentSubscription = undefined;
    this.editorInstance = undefined;
    this.model = undefined;
    this.monaco = undefined;
  }
}
