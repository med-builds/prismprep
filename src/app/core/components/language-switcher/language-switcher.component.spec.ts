import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { AuthService } from '@core/services/auth.service';
import type { Locale } from '@shared/i18n/translations';
import { LanguageSwitcherComponent } from './language-switcher.component';

describe('LanguageSwitcherComponent', () => {
  const auth = {
    loading: signal(false),
    uid: null as string | null,
    locale: signal<Locale | null>(null),
    updateLocale: vi.fn(),
  };

  beforeEach(() => {
    localStorage.removeItem('prism-locale');
    localStorage.removeItem('prism.locale.test-user');
    auth.uid = null;
    auth.locale.set(null);
    auth.updateLocale.mockReset();
    TestBed.configureTestingModule({
      imports: [LanguageSwitcherComponent],
      providers: [{ provide: AuthService, useValue: auth }],
    });
  });

  afterEach(() => {
    localStorage.removeItem('prism-locale');
    localStorage.removeItem('prism.locale.test-user');
    document.documentElement.lang = 'fr';
  });

  it('offers both languages by their own names and switches in place', async () => {
    const fixture = TestBed.createComponent(LanguageSwitcherComponent);
    fixture.detectChanges();
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
    await menu.open();
    const items = await menu.getItems();
    expect((await Promise.all(items.map(item => item.getText()))).map(text => text.trim())).toEqual([expect.stringContaining('Français'), expect.stringContaining('English')]);
    const options = [...document.querySelectorAll('[role="menuitemradio"]')];
    expect(options.map(option => [option.getAttribute('lang'), option.getAttribute('aria-checked')])).toEqual([
      ['fr', 'true'],
      ['en', 'false'],
    ]);

    await items[1]!.click();
    fixture.detectChanges();
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('prism-locale')).toBe('en');
    expect(fixture.nativeElement.querySelector('button').getAttribute('aria-label')).toContain('English');
    expect(auth.updateLocale).not.toHaveBeenCalled();
  });

  it('uses the saved locale and does not rewrite it when reselected', async () => {
    localStorage.setItem('prism-locale', 'en');
    auth.uid = 'test-user';
    auth.locale.set('en');
    const fixture = TestBed.createComponent(LanguageSwitcherComponent);
    fixture.detectChanges();
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
    await menu.open();
    expect(document.querySelector('[role="menuitemradio"][aria-checked="true"]')?.getAttribute('lang')).toBe('en');
    const items = await menu.getItems();
    await items[1]!.click();
    expect(auth.updateLocale).not.toHaveBeenCalled();
    await menu.open();
    await (await menu.getItems())[0]!.click();
    expect(auth.updateLocale).toHaveBeenCalledExactlyOnceWith('fr');
    expect(localStorage.getItem('prism.locale.test-user')).toBe('fr');
  });
});
