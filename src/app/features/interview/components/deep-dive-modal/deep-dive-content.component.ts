import { ChangeDetectionStrategy, Component, computed, input, injectAsync, resource } from '@angular/core';

@Component({
  selector: 'app-deep-dive-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `:host { display: block; }`,
  template: `
    @if (markdown.hasValue()) {
      <div class="deep-dive-body" [innerHTML]="rendered()"></div>
    } @else if (markdown.error()) {
      <p role="alert">Impossible de charger le Deep Dive. Actualisez la page.</p>
    } @else {
      <p role="status">Chargement du Deep Dive…</p>
    }
  `,
})
export class DeepDiveContentComponent {
  private readonly loadMarkdown = injectAsync(() => import('@shared/services/markdown.service').then(m => m.MarkdownService));
  readonly markdown = resource({ loader: this.loadMarkdown });
  readonly content = input.required<string>();
  readonly searchQuery = input<string>('');
  readonly rendered = computed(() => this.markdown.hasValue() ? this.markdown.value().render(this.content(), this.searchQuery()) : '');
}
