import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationSkipped,
  NavigationStart,
  Router,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { LocaleService } from '@core/services/locale.service';

@Component({
  selector: 'app-router-progress-bar',
  imports: [MatProgressBarModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (navigating()) {
      <mat-progress-bar
        class="router-progress"
        mode="indeterminate"
        [attr.aria-label]="i18n.t('app.navigating')"
      />
    }
  `,
  styles: `
    .router-progress {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 10001;
      pointer-events: none;
    }
  `,
})
export class RouterProgressBarComponent {
  private readonly router = inject(Router);
  protected readonly i18n = inject(LocaleService);

  readonly navigating = toSignal(
    this.router.events.pipe(
      filter(
        event =>
          event instanceof NavigationStart ||
          event instanceof NavigationEnd ||
          event instanceof NavigationCancel ||
          event instanceof NavigationError ||
          event instanceof NavigationSkipped,
      ),
      map(event => event instanceof NavigationStart),
    ),
    { initialValue: false },
  );
}
