import { Directive, DestroyRef, TemplateRef, afterNextRender, effect, inject, input, output, signal } from '@angular/core';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

/**
 * Opens existing conditionally-rendered dialog content in Material's overlay,
 * keeping its inputs, outputs and form lifecycle intact.
 */
@Directive({ selector: 'ng-template[appMaterialDialog]' })
export class MaterialDialogDirective {
  readonly appMaterialDialog = input.required<MatDialogConfig>();
  readonly appDialogBusy = input(false);
  readonly appDialogDismissed = output<void>();

  private readonly dialog = inject(MatDialog);
  private readonly template = inject(TemplateRef<unknown>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ref = signal<MatDialogRef<unknown> | null>(null);

  constructor() {
    afterNextRender(() => {
      const ref = this.dialog.open(this.template, {
        maxWidth: 'calc(100vw - 32px)',
        maxHeight: 'calc(100dvh - 32px)',
        restoreFocus: true,
        ariaModal: true,
        ...this.appMaterialDialog(),
        disableClose: this.appDialogBusy(),
      });
      this.ref.set(ref);
      ref.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
        this.appDialogDismissed.emit();
      });
    });
    effect(() => {
      const busy = this.appDialogBusy();
      const ref = this.ref();
      if (ref) ref.disableClose = busy;
    });
    this.destroyRef.onDestroy(() => this.ref()?.close());
  }
}
