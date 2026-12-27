import { Service, signal, effect, inject, DestroyRef } from '@angular/core';
import { AuthService } from './auth.service';

export type ThemeOption = 'light' | 'dark' | 'system';

function preferredTheme(key: string): ThemeOption {
  try {
    const value = globalThis.localStorage?.getItem(key);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch { return 'system'; }
}

function store(key: string, value: string): void {
  try { globalThis.localStorage?.setItem(key, value); } catch { /* storage disabled */ }
}

@Service()
export class ThemeService {
  private readonly auth = inject(AuthService);
  private readonly media = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
  readonly theme = signal<ThemeOption>(preferredTheme('theme-preference'));
  readonly isDark = signal(false);
  readonly cycleMap: Record<ThemeOption, ThemeOption> = { light: 'dark', dark: 'system', system: 'light' };

  constructor() {
    this.applyTheme(this.theme());
    const onChange = () => {
      if (this.theme() === 'system') this.applyTheme('system');
    };
    this.media?.addEventListener?.('change', onChange);
    inject(DestroyRef).onDestroy(() => this.media?.removeEventListener?.('change', onChange));

    effect(() => {
      const uid = this.auth.uid;
      const preference = this.auth.theme();
      const option = uid ? preference ?? preferredTheme(`prism.theme.${uid}`) : preferredTheme('theme-preference');
      this.theme.set(option);
      this.applyTheme(option);
    });
  }

  setTheme(option: ThemeOption): void {
    this.theme.set(option);
    const uid = this.auth.uid;
    store(uid ? `prism.theme.${uid}` : 'theme-preference', option);
    this.applyTheme(option);
    if (uid) void this.auth.updateTheme(option);
  }

  toggle(): void { this.setTheme(this.cycleMap[this.theme()]); }

  private applyTheme(option: ThemeOption): void {
    const dark = option === 'dark' || (option === 'system' && !!this.media?.matches);
    this.isDark.set(dark);
    globalThis.document?.documentElement.classList.toggle('dark', dark);
    store('theme', dark ? 'dark' : 'light');
  }
}
