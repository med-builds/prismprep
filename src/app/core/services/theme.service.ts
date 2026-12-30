import { Service, signal, effect, inject, DestroyRef } from '@angular/core';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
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
  private readonly hydrating = inject(PRERENDER_HYDRATION);
  private readonly media = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
  readonly theme = signal<ThemeOption>(preferredTheme('theme-preference'));
  readonly isDark = signal(false);
  readonly cycleMap: Record<ThemeOption, ThemeOption> = { light: 'dark', dark: 'system', system: 'light' };

  constructor() {
    if (this.hydrating()) {
      // theme-init has already painted the saved resolved theme, including an
      // account preference. Avoid a flash of the anonymous theme.
      this.isDark.set(globalThis.document?.documentElement.classList.contains('dark') ?? false);
    } else {
      this.applyTheme(this.theme());
    }
    const onChange = () => {
      if (!this.hydrating() && !this.auth.loading() && this.theme() === 'system') this.applyTheme('system');
    };
    this.media?.addEventListener?.('change', onChange);
    inject(DestroyRef).onDestroy(() => this.media?.removeEventListener?.('change', onChange));

    effect(() => {
      if (this.hydrating() || this.auth.loading()) return;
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

  toggle(): void { this.setTheme(this.isDark() ? 'light' : 'dark'); }

  private applyTheme(option: ThemeOption): void {
    const dark = option === 'dark' || (option === 'system' && !!this.media?.matches);
    this.isDark.set(dark);
    const root = globalThis.document?.documentElement;
    if (root) {
      root.classList.toggle('dark', dark);
      root.style.colorScheme = dark ? 'dark' : 'light';
    }
    store('theme', dark ? 'dark' : 'light');
  }
}
