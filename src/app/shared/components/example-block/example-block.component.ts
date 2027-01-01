import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { InlineTextPipe } from '../../pipes/inline-text.pipe';

@Component({
  selector: 'app-example-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, InlineTextPipe],
  styles: `
    .example-callout {
      margin-top: 1rem;
      padding: 0.875rem 1.125rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
    }

    .example-header {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      margin-bottom: 0.375rem;
    }

    .example-icon {
      font-size: 1.125rem;
      width: 1.125rem;
      height: 1.125rem;
      color: var(--mat-sys-on-tertiary-container);
    }

    .example-label {
      font: var(--mat-sys-label-medium);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--mat-sys-on-tertiary-container);
    }

    .example-text {
      margin: 0;
      font: var(--mat-sys-body-medium);
      line-height: 1.65;
      color: var(--mat-sys-on-tertiary-container);
    }
  `,
  template: `
    <div class="example-callout">
      <div class="example-header">
        <mat-icon class="example-icon" aria-hidden="true">lightbulb</mat-icon>
        <span class="example-label">{{ label() }}</span>
      </div>
      <p class="example-text">
        <span [innerHTML]="example() | inlineText"></span>
      </p>
    </div>
  `,
})
export class ExampleBlockComponent {
  readonly example = input.required<string>();
  readonly label = input('Exemple');
}
