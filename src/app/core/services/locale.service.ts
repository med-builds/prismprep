import { Service, signal, computed, effect, inject, PLATFORM_ID, DestroyRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import {
  hasEnglishDictionary,
  registerEnglishDictionary,
  translate,
  type Locale,
  type TranslationKey,
} from '@shared/i18n/translations';
import {
  aboutPathSegments,
  categoryPathSegments,
  homePathSegments,
  isEnglishUrl,
  localizeRouterUrl,
  questionPathSegments,
} from '@shared/utils/slug';
import { AuthService } from './auth.service';

const ANON_KEY = 'prism-locale';

function parseLocale(value: string | null | undefined): Locale | null {
  return value === 'en' || value === 'fr' ? value : null;
}

function readStoredLocale(key: string): Locale | null {
  try {
    return parseLocale(globalThis.localStorage?.getItem(key));
  } catch {
    return null;
  }
}

function writeStoredLocale(key: string, locale: Locale): void {
  try {
    globalThis.localStorage?.setItem(key, locale);
  } catch {
    /* storage disabled */
  }
}

@Service()
export class LocaleService {
  private readonly auth = inject(AuthService);
  private readonly hydrating = inject(PRERENDER_HYDRATION);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly router = inject(Router, { optional: true });
  private readonly destroyRef = inject(DestroyRef);

  private readonly routeUrl = signal<string>(
    this.router?.url && this.router.url !== '/'
      ? this.router.url
      : (this.browser ? globalThis.location?.pathname || '/' : this.router?.url || '/'),
  );
  private readonly _locale = signal<Locale>('fr');
  private readonly _enReady = signal(hasEnglishDictionary());
  private enLoadPromise: Promise<void> | null = null;

  /** True when the active route lives under the crawlable English `/en` URL tree. */
  readonly isEnglishRoute = computed(() => isEnglishUrl(this.routeUrl()));

  /**
   * `/en` routes are always English (including during SSR/prerender hydration).
   * French root routes stay `'fr'` during SSR/prerender hydration so prerendered HTML stays deterministic.
   */
  readonly locale = computed<Locale>(() => {
    if (this.isEnglishRoute()) return 'en';
    return !this.browser || this.hydrating() ? 'fr' : this._locale();
  });
  readonly isEn = computed(() => this.locale() === 'en');
  readonly dateLocale = computed(() => (this.locale() === 'en' ? 'en-US' : 'fr-FR'));

  constructor() {
    if (this.router) {
      const sub = this.router.events
        .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
        .subscribe((event) => {
          this.routeUrl.set(event.urlAfterRedirects || event.url);
        });
      this.destroyRef.onDestroy(() => sub.unsubscribe());
    }

    if (this.isEnglishRoute()) {
      void this.ensureEnglishLoaded();
      this._locale.set('en');
    } else if (this.browser && !this.hydrating()) {
      const saved = readStoredLocale(ANON_KEY);
      if (saved) {
        if (saved === 'en') void this.ensureEnglishLoaded();
        this._locale.set(saved);
      }
    }

    effect(() => {
      if (!this.browser || this.hydrating() || this.auth.loading()) return;
      if (this.isEnglishRoute()) {
        void this.ensureEnglishLoaded();
        return;
      }
      const uid = this.auth.uid;
      const remote = this.auth.locale();
      const resolved = uid
        ? remote ?? readStoredLocale(`prism.locale.${uid}`) ?? readStoredLocale(ANON_KEY) ?? 'fr'
        : readStoredLocale(ANON_KEY) ?? 'fr';
      if (resolved === 'en') void this.ensureEnglishLoaded();
      this._locale.set(resolved);
    });

    effect(() => {
      const current = this.locale();
      if (!this.browser) return;
      if (current === 'en') void this.ensureEnglishLoaded();
      const root = globalThis.document?.documentElement;
      if (root && root.lang !== current) {
        root.lang = current;
      }
    });
  }

  ensureEnglishLoaded(): Promise<void> {
    if (this._enReady()) return Promise.resolve();
    this.enLoadPromise ??= import('@shared/i18n/en')
      .then(({ EN }) => {
        registerEnglishDictionary(EN);
        this._enReady.set(true);
      })
      .catch(() => {
        this.enLoadPromise = null;
      });
    return this.enLoadPromise;
  }

  setLocale(locale: Locale, options?: { navigate?: boolean }): void {
    if (locale === 'en') void this.ensureEnglishLoaded();
    this._locale.set(locale);
    const uid = this.auth.uid;
    writeStoredLocale(ANON_KEY, locale);
    if (uid) {
      writeStoredLocale(`prism.locale.${uid}`, locale);
      void this.auth.updateLocale(locale);
    }
    if (options?.navigate && this.browser && this.router) {
      const targetUrl = localizeRouterUrl(this.router.url, locale);
      if (targetUrl && targetUrl !== this.router.url) {
        void this.router.navigateByUrl(targetUrl);
      }
    }
  }

  homeLink(): string[] {
    return homePathSegments(this.locale());
  }

  aboutLink(): string[] {
    return aboutPathSegments(this.locale());
  }

  categoryLink(categoryId: string): string[] {
    return categoryPathSegments(categoryId, this.locale());
  }

  questionLink(id: string, question?: string): string[] {
    return questionPathSegments(id, question, this.locale());
  }

  t(key: TranslationKey, params?: Readonly<Record<string, string | number>>): string {
    const current = this.locale();
    if (current === 'en') {
      // Subscribe to lazy dictionary load so every bound template updates once ready.
      this._enReady();
    }
    return translate(current, key, params);
  }
}
