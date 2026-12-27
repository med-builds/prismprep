import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-section-header',
  imports: [LucideDynamicIcon],
  styles: `
    .icon-wrap { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: var(--mat-sys-corner-medium); background: var(--mat-sys-secondary-container); color: var(--mat-sys-on-secondary-container); flex-shrink: 0; }
    .title { font: var(--mat-sys-headline-small); font-weight: 600; color: var(--mat-sys-on-surface); }
    .subtitle { font: var(--mat-sys-body-small); color: var(--mat-sys-on-surface-variant); margin-top: 4px; }
  `,
  template: `
    <div class="flex items-center gap-3 mb-3">
      <div class="icon-wrap">
        <svg [lucideIcon]="iconName()" class="h-5 w-5"></svg>
      </div>
      <div>
        <h2 class="title">{{ title() }}</h2>
        @if (subtitle()) {
          <p class="subtitle">{{ subtitle() }}</p>
        }
      </div>
    </div>
  `,
})
export class SectionHeaderComponent {
  title = input.required<string>();
  subtitle = input<string>('');
  iconName = input<string>('calendar');
}