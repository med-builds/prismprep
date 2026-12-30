import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { LazyDialog } from './lazy-dialog.service';

describe('LazyDialog', () => {
  it('checks the open state without resolving Material until needed', async () => {
    const material = { openDialogs: [{}] };
    TestBed.configureTestingModule({ providers: [{ provide: MatDialog, useValue: material }] });
    const lazy = TestBed.inject(LazyDialog);

    expect(lazy.hasOpenDialogs).toBe(false);
    expect(await lazy.get()).toBe(material);
    expect(lazy.hasOpenDialogs).toBe(true);

    material.openDialogs.length = 0;
    expect(lazy.hasOpenDialogs).toBe(false);
    expect(await lazy.get()).toBe(material);
  });
});
