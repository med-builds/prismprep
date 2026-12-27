import { Component, input, inject } from '@angular/core';
import { MarkdownService } from '@shared/services/markdown.service';

@Component({
  selector: 'app-deep-dive-content',
  template: `<div class="deep-dive-body" [innerHTML]="md.render(content(), searchQuery())"></div>`,
})
export class DeepDiveContentComponent {
  readonly md = inject(MarkdownService);
  content = input.required<string>();
  searchQuery = input<string>('');
}