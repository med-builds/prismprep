import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { InlineTextPipe } from '../../pipes/inline-text.pipe';

@Component({
  selector: 'app-example-block',
  imports: [LucideDynamicIcon, InlineTextPipe],
  styles: `
    .example-card {
      margin-top: 1rem;
      padding: 1rem 1.25rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
    }
    .example-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.625rem;
    }
    .example-label {
      font-size: 0.6875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--mat-sys-on-tertiary-container);
    }
    .example-text {
      font-size: 0.875rem;
      line-height: 1.65;
      color: var(--mat-sys-on-tertiary-container);
    }
  `,
  template: `
    <div class="example-card">
      <div class="example-header">
        <svg lucideIcon="lightbulb" class="h-3.5 w-3.5" style="color: var(--mat-sys-on-tertiary-container)"></svg>
        <span class="example-label">Exemple</span>
      </div>
      <p class="example-text">
        <span [innerHTML]="example() | inlineText"></span>
      </p>
    </div>
  `,
})
export class ExampleBlockComponent {
  example = input.required<string>();
}