import { ChangeDetectionStrategy, Component, computed, input, inject } from '@angular/core';
import { MarkdownService } from '@shared/services/markdown.service';

@Component({
  selector: 'app-deep-dive-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `:host { display: block; }`,
  template: `<div class="deep-dive-body" [innerHTML]="rendered()"></div>`,
})
export class DeepDiveContentComponent {
  private readonly md = inject(MarkdownService);
  readonly content = input.required<string>();
  readonly searchQuery = input<string>('');
  readonly rendered = computed(() => this.md.render(this.content(), this.searchQuery()));
}
