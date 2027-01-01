import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { Clipboard } from '@angular/cdk/clipboard';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { tokenize } from '@shared/utils/tokenizer';

@Component({
  selector: 'app-code-block',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ViewEncapsulation.None is intentional: <pre> and token spans are inserted via [innerHTML].
  // All rules are scoped under .code-block to avoid style bleed.
  encapsulation: ViewEncapsulation.None,
  styles: `
    .code-block {
      margin-top: 1rem;
      border-radius: var(--mat-sys-corner-medium);
      border: 1px solid var(--prism-code-border);
      overflow: hidden;
      background: var(--prism-code-bg);
    }

    .code-block .code-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.25rem 0.5rem 0.25rem 0.875rem;
      border-bottom: 1px solid var(--prism-code-border);
    }

    .code-block .code-lang {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font: var(--mat-sys-label-small);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--mat-sys-on-surface-variant);
    }

    .code-block .code-lang mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
    }

    .code-block .copy-btn {
      font: var(--mat-sys-label-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .code-block .copy-btn-copied {
      color: var(--prism-success);
    }

    .code-block pre {
      margin: 0;
      padding: 1rem 1.25rem;
      overflow-x: auto;
      font-size: 0.8125rem;
      line-height: 1.75;
      font-family: var(--prism-font-mono);
      background: transparent;
      tab-size: 2;
    }

    .code-block pre code {
      display: block;
      background: transparent;
    }

    .code-block .ck  { color: var(--prism-token-keyword); }
    .code-block .cs  { color: var(--prism-token-string); }
    .code-block .co  { color: var(--prism-token-comment); font-style: italic; }
    .code-block .co2 { color: var(--prism-token-operator); }
    .code-block .cp  { color: var(--prism-token-punctuation); }
    .code-block .ct  { color: var(--prism-token-type); }
    .code-block .cf  { color: var(--prism-token-function); }
  `,
  template: `
    @let lang = language() ?? 'code';

    <div class="code-block">
      <div class="code-header">
        <div class="code-lang">
          <mat-icon aria-hidden="true">code</mat-icon>
          <span>{{ lang }}</span>
        </div>
        <button
          matButton="text"
          type="button"
          class="copy-btn"
          [class.copy-btn-copied]="copied()"
          [attr.aria-label]="copied() ? copiedAriaLabel() : copyAriaLabel()"
          (click)="copyCode()"
        >
          <mat-icon aria-hidden="true">{{ copied() ? 'check' : 'content_copy' }}</mat-icon>
          <span>{{ copied() ? copiedLabel() : copyLabel() }}</span>
        </button>
      </div>
      <pre><code [innerHTML]="highlightedHtml()"></code></pre>
    </div>
  `,
})
export class CodeBlockComponent {
  readonly code = input.required<string>();
  readonly language = input<string>();
  readonly copyLabel = input('Copier');
  readonly copiedLabel = input('Copié !');
  readonly copyAriaLabel = input('Copier le code');
  readonly copiedAriaLabel = input('Code copié');

  protected readonly copied = signal(false);

  private readonly clipboard = inject(Clipboard);
  private readonly destroyRef = inject(DestroyRef);
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  // Remote catalog code is untrusted. Keep Angular's normal HTML sanitization enabled.
  protected readonly highlightedHtml = computed(() =>
    tokenize(this.code(), this.language() ?? 'ts')
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.copyTimer !== null) clearTimeout(this.copyTimer);
    });
  }

  copyCode(): void {
    if (!this.clipboard.copy(this.code())) return;
    if (this.copyTimer !== null) clearTimeout(this.copyTimer);
    this.copied.set(true);
    this.copyTimer = setTimeout(() => this.copied.set(false), 2000);
  }
}
