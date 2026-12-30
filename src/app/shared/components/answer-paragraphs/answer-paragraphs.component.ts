import { ChangeDetectionStrategy, Component, input, computed } from '@angular/core';
import { InlineTextPipe } from '../../pipes/inline-text.pipe';

@Component({
  selector: 'app-answer-paragraphs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [InlineTextPipe],
  styles: `
    .paragraphs {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
    }

    .para-first {
      margin: 0;
      font: var(--mat-sys-body-large);
      line-height: 1.75;
      color: var(--mat-sys-on-surface);
    }

    .para-rest {
      margin: 0;
      font: var(--mat-sys-body-large);
      line-height: 1.75;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
  template: `
    <div class="paragraphs">
      @for (para of paragraphs(); track $index) {
        <p [class]="$first ? 'para-first' : 'para-rest'">
          <span [innerHTML]="para | inlineText:highlightQuery()"></span>
        </p>
      }
    </div>
  `,
})
export class AnswerParagraphsComponent {
  readonly answer = input.required<string>();
  readonly highlightQuery = input('');

  readonly paragraphs = computed(() =>
    this.answer().split(/\n\n|\n/).filter(p => p.trim().length > 0)
  );
}
