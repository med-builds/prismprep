import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Component, inject } from '@angular/core';
import { RouterLoadingService } from '../services/router-loading.service';

@Component({
  imports: [MatProgressBarModule],
  selector: 'app-router-progress-bar',
  template: `
    @if (service.active()) {
      <mat-progress-bar class="progress-bar" mode="determinate" aria-label="Navigation en cours" [value]="service.progress()" />
    }
  `,
  styles: `
    .progress-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 10001;
      height: 3px;
      background: transparent;
      pointer-events: none;
    }

  `,
})
export class RouterProgressBarComponent {
  readonly service = inject(RouterLoadingService);
}
