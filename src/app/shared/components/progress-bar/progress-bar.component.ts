import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Component, input, computed } from '@angular/core';

@Component({
  imports: [MatProgressBarModule],
  selector: 'app-progress-bar',
  template: `
    <mat-progress-bar mode="determinate" [value]="percent()" [attr.aria-label]="label()" />
  `,
})
export class ProgressBarComponent {
  value = input(0);
  max = input(100);
  label = input("Progression");

  readonly percent = computed(() => {
    const m = this.max();
    return m > 0 ? Math.max(0, Math.min(100, (this.value() / m) * 100)) : 0;
  });
}