import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { ThemeService, type ThemeOption } from './theme.service';

describe('ThemeService Material color scheme', () => {
  const preference = signal<ThemeOption | null>(null);
  const updateTheme = vi.fn();
  let notifySystemChange: (() => void) | undefined;
  let systemDark = false;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    preference.set(null);
    systemDark = false;
    notifySystemChange = undefined;
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      get matches() { return systemDark; },
      addEventListener: (_event: string, listener: () => void) => { notifySystemChange = listener; },
      removeEventListener: () => { notifySystemChange = undefined; },
    })));
    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        { provide: AuthService, useValue: { uid: null, theme: preference, updateTheme } },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('sets the root class and persists explicit theme selections', () => {
    const theme = TestBed.inject(ThemeService);
    TestBed.tick();
    theme.setTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(theme.isDark()).toBe(true);
    expect(localStorage.getItem('theme-preference')).toBe('dark');
    theme.setTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('follows system appearance only while system is selected', () => {
    const theme = TestBed.inject(ThemeService);
    TestBed.tick();
    theme.setTheme('system');
    systemDark = true;
    notifySystemChange?.();
    expect(theme.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    theme.setTheme('light');
    systemDark = true;
    notifySystemChange?.();
    expect(theme.isDark()).toBe(false);
  });

  it('restores the saved guest preference on startup', () => {
    localStorage.setItem('theme-preference', 'dark');
    const theme = TestBed.inject(ThemeService);
    TestBed.tick();
    expect(theme.theme()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
