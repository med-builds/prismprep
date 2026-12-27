import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { MaterialDialogDirective } from './material-dialog.directive';

@Component({
  imports: [MaterialDialogDirective],
  template: `@if (visible()) {
    <ng-template [appMaterialDialog]="{ ariaLabel: 'Test dialog' }" [appDialogBusy]="busy()"
      (appDialogDismissed)="dismiss()">
      <p>Dialog content</p>
    </ng-template>
  }`,
})
class DialogHost {
  readonly visible = signal(true);
  readonly busy = signal(false);
  readonly dismiss = vi.fn(() => this.visible.set(false));
}

describe('MaterialDialogDirective', () => {
  let closed: Subject<void>;
  let ref: { disableClose: boolean; afterClosed: () => Subject<void>; close: ReturnType<typeof vi.fn> };
  let open: ReturnType<typeof vi.fn<(template: unknown, config: unknown) => typeof ref>>;

  beforeEach(() => {
    closed = new Subject<void>();
    ref = { disableClose: false, afterClosed: () => closed, close: vi.fn() };
    open = vi.fn<(template: unknown, config: unknown) => typeof ref>().mockReturnValue(ref);
    TestBed.configureTestingModule({
      imports: [DialogHost],
      providers: [{ provide: MatDialog, useValue: { open } }],
    });
  });

  it('delegates modal creation and restores caller focus through Material', async () => {
    const fixture = TestBed.createComponent(DialogHost);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(open).toHaveBeenCalledOnce();
    expect(open.mock.calls[0]?.[1]).toMatchObject({
      ariaLabel: 'Test dialog', restoreFocus: true, disableClose: false,
    });
    fixture.componentInstance.busy.set(true);
    fixture.detectChanges();
    expect(ref.disableClose).toBe(true);
    fixture.componentInstance.busy.set(false);
    fixture.detectChanges();
    expect(ref.disableClose).toBe(false);
    closed.next();
    expect(fixture.componentInstance.dismiss).toHaveBeenCalledOnce();
    fixture.detectChanges();
    expect(ref.close).toHaveBeenCalledOnce();
  });

  it('closes the overlay when the caller is removed without emitting dismissal again', async () => {
    const fixture = TestBed.createComponent(DialogHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.visible.set(false);
    fixture.detectChanges();
    expect(ref.close).toHaveBeenCalledOnce();
    closed.next();
    expect(fixture.componentInstance.dismiss).not.toHaveBeenCalled();
  });
});
