import { Component, input, computed } from '@angular/core';
import { InlineTextPipe } from '../../pipes/inline-text.pipe';

@Component({
  selector: 'app-answer-paragraphs',
  imports: [InlineTextPipe],
  styles: `
    .para-first {
      font: var(--mat-sys-body-large);
      line-height: 1.6;
      color: var(--mat-sys-on-surface);
    }
    .para-rest {
      font: var(--mat-sys-body-large);
      line-height: 1.6;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
  template: `
    <div class="space-y-3">
      @for (para of paragraphs(); track $index) {
        <p [class]="$first ? 'para-first' : 'para-rest'">
          <span [innerHTML]="para | inlineText"></span>
        </p>
      }
    </div>
  `,
})
export class AnswerParagraphsComponent {
  answer = input.required<string>();

  paragraphs = computed(() =>
    this.answer().split(/\n\n|\n/).filter(p => p.trim().length > 0)
  );
}