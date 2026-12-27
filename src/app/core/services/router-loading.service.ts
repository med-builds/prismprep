import { Service, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, NavigationEnd, NavigationCancel, NavigationError, Router, NavigationSkipped } from '@angular/router';

@Service()
export class RouterLoadingService {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly active = signal(false);
  readonly progress = signal(0);

  private trickleHandle: ReturnType<typeof setInterval> | undefined;
  private completionHandle: ReturnType<typeof setTimeout> | undefined;
  private navigationId: number | undefined;

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimers());
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      if (event instanceof NavigationStart) {
        this.start(event.id);
      } else if (
        event instanceof NavigationEnd || event instanceof NavigationCancel ||
        event instanceof NavigationError || event instanceof NavigationSkipped
      ) {
        if (event.id === this.navigationId) this.complete();
      }
    });
  }

  private clearTimers(): void {
    clearInterval(this.trickleHandle);
    clearTimeout(this.completionHandle);
    this.trickleHandle = this.completionHandle = undefined;
  }

  private start(id: number): void {
    this.clearTimers();
    this.navigationId = id;
    this.active.set(true);
    this.progress.set(0);
    this.trickleHandle = setInterval(() => {
      this.progress.update(p => Math.min(90, p + Math.max(1, (90 - p) * 0.15)));
    }, 300);
  }

  private complete(): void {
    this.clearTimers();
    this.progress.set(100);
    this.completionHandle = setTimeout(() => {
      this.active.set(false);
      this.progress.set(0);
    }, 400);
  }
}
