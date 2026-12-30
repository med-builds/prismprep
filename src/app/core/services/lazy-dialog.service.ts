import { Service, injectAsync } from '@angular/core';
import type { MatDialog } from '@angular/material/dialog';

/** Material dialogs are loaded only when an action needs one. */
@Service()
export class LazyDialog {
  private readonly load = injectAsync(() => import('@angular/material/dialog').then(m => m.MatDialog));
  private instance?: MatDialog;

  async get(): Promise<MatDialog> {
    return this.instance ??= await this.load();
  }

  /** Keep keyboard shortcuts synchronous without loading the dialog module. */
  get hasOpenDialogs(): boolean {
    return (this.instance?.openDialogs.length ?? 0) > 0;
  }
}
