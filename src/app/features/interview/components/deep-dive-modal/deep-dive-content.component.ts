import { ChangeDetectionStrategy, Component, computed, inject, input, injectAsync, resource } from '@angular/core';
import { LocaleService } from '@core/services/locale.service';

@Component({
  selector: 'app-deep-dive-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `:host { display: block; }`,
  template: `
    @if (markdown.hasValue()) {
      <div class="deep-dive-body" [innerHTML]="rendered()"></div>
    } @else if (markdown.error()) {
      <p role="alert">{{ i18n.t('deepDive.loadErrorRefresh') }}</p>
    } @else {
      <p role="status">{{ i18n.t('deepDive.loadingText') }}</p>
    }
  `,
})
export class DeepDiveContentComponent {
  protected readonly i18n = inject(LocaleService);
  private readonly loadMarkdown = injectAsync(() => import('@shared/services/markdown.service').then(m => m.MarkdownService));
  readonly markdown = resource({ loader: this.loadMarkdown });
  readonly content = input.required<string>();
  readonly searchQuery = input<string>('');
  readonly rendered = computed(() => this.markdown.hasValue() ? this.markdown.value().render(this.content(), this.searchQuery()) : '');
}
