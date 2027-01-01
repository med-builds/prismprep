import { signal } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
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
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [{ provide: AuthService, useValue: auth }],
    });
  });

  afterEach(() => {
    localStorage.removeItem('prism-locale');
    localStorage.removeItem('prism.locale.test-user');
    document.documentElement.lang = 'fr';
  });

  it('offers a native select with both language names and switches in place', async () => {
    const fixture = TestBed.createComponent(LanguageSwitcherComponent);
    fixture.detectChanges();
    await (await fixture.getDeferBlocks())[0]!.render(DeferBlockState.Complete);
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select[matNativeControl]');
    expect(select.tagName).toBe('SELECT');
    expect(select.getAttribute('aria-label')).toBe('Langue');
    expect([...select.options].map(option => [option.textContent?.trim(), option.lang, option.selected])).toEqual([
      ['Français', 'fr', true],
      ['English', 'en', false],
    ]);

    select.value = 'en';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('prism-locale')).toBe('en');
    expect(select.getAttribute('aria-label')).toBe('Language');
    expect(select.value).toBe('en');
    expect(auth.updateLocale).not.toHaveBeenCalled();
  });

  it('uses the saved locale and does not rewrite it when reselected', async () => {
    localStorage.setItem('prism-locale', 'en');
    auth.uid = 'test-user';
    auth.locale.set('en');
    const fixture = TestBed.createComponent(LanguageSwitcherComponent);
    fixture.detectChanges();
    await (await fixture.getDeferBlocks())[0]!.render(DeferBlockState.Complete);
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select[matNativeControl]');
    expect(select.value).toBe('en');
    select.dispatchEvent(new Event('change'));
    expect(auth.updateLocale).not.toHaveBeenCalled();
    select.value = 'fr';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(auth.updateLocale).toHaveBeenCalledExactlyOnceWith('fr');
    expect(localStorage.getItem('prism.locale.test-user')).toBe('fr');
  });
});
