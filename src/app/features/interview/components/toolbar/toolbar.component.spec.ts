import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { providePrismIcons } from '@core/config/icons';
import { ToolbarComponent } from './toolbar.component';

describe('Study options', () => {
  it('exposes existing actions in one menu and describes the current filter action', async () => {
    TestBed.configureTestingModule({ providers: [providePrismIcons()] });
    const fixture = TestBed.createComponent(ToolbarComponent);
    fixture.componentRef.setInput('showBookmarksOnly', true);
    const change = vi.spyOn(fixture.componentInstance.bookmarksOnlyChange, 'emit');
    fixture.detectChanges();
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
    await menu.open();
    expect((await menu.getItems({ text: 'Toutes les questions' })).length).toBe(1);
    await menu.clickItem({ text: 'Toutes les questions' });
    expect(change).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('retains the explicit exit action while hiding controls that do not operate on a running simulation', async () => {
    TestBed.configureTestingModule({ providers: [providePrismIcons()] });
    const fixture = TestBed.createComponent(ToolbarComponent);
    fixture.componentRef.setInput('showMockInterview', true);
    fixture.detectChanges();
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
    await menu.open();
    expect((await menu.getItems({ text: 'Quitter la simulation' })).length).toBe(1);
    expect((await menu.getItems({ text: 'Favoris uniquement' })).length).toBe(0);
  });
});
