import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-section-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  styles: `
    .section-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: var(--mat-sys-corner-large);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      flex-shrink: 0;
    }

    .title {
      margin: 0;
      font-family: var(--prism-font-display);
      font-size: 1.5rem;
      font-weight: 600;
      letter-spacing: -0.015em;
      line-height: 1.25;
      color: var(--mat-sys-on-surface);
    }

    .subtitle {
      margin: 0.25rem 0 0;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }
  `,
  template: `
    <div class="section-header">
      <div class="icon-wrap" aria-hidden="true">
        <mat-icon>{{ iconName() }}</mat-icon>
      </div>
      <div>
        @if (headingLevel() === 1) {
          <h1 class="title">{{ title() }}</h1>
        } @else {
          <h2 class="title">{{ title() }}</h2>
        }
        @if (subtitle()) {
          <p class="subtitle">{{ subtitle() }}</p>
        }
      </div>
    </div>
  `,
})
export class SectionHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly iconName = input<string>('today');
  readonly headingLevel = input<1 | 2>(1);
}
