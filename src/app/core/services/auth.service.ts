import { Service, signal, computed, inject, injectAsync, resource, DestroyRef, Injector } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom } from 'rxjs';
import type { User } from '@supabase/supabase-js';
import { SUPABASE_URL, supabaseAuthStorageKey } from '@core/config/supabase.config';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { formatAuthError, PASSWORD_MIN_LENGTH } from './auth-error';
import { getActiveLocale, translate, type Locale } from '@shared/i18n/translations';

interface AuthResult { error: string | null }
export interface OAuthResult {
  error: string | null;
  cancelled?: boolean;
  redirecting?: boolean;
}
const authFailure = () => translate(getActiveLocale(), 'auth.genericFailure');
const popupBlockedMsg = () => translate(getActiveLocale(), 'error.popupBlocked');

@Service()
export class AuthService {
  private readonly hydrating = inject(PRERENDER_HYDRATION);
  private readonly supabase = injectAsync(() => import('./supabase-client.service').then(m => m.SupabaseClientService));
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private async client() { return (await this.supabase()).client; }

  private readonly _user = signal<User | null>(null);
  private readonly _loading = signal(true);
  private readonly _error = signal<string | null>(null);
  private readonly _passwordRecovery = signal(false);
  private readonly storageKey = supabaseAuthStorageKey(inject(SUPABASE_URL));
  private initialization: Promise<void> | undefined;
  private watchingGuest = false;
  private readonly onGuestStorage = (event: StorageEvent) => {
    if (event.key === this.storageKey && event.newValue !== null) void this.init();
  };
  private readonly supabaseUrl = inject(SUPABASE_URL);
  private destroyed = false;

  // Verify sessions concurrently, but do not publish personalized state into
  // the public prerendered tree until Angular has claimed it.
  readonly user = computed(() => this.hydrating() ? null : this._user());
  readonly loading = computed(() => this.hydrating() || this._loading());
  readonly error = computed(() => this.hydrating() ? null : this._error());
  readonly passwordRecovery = this._passwordRecovery.asReadonly();
  readonly isAuthenticated = computed(() => this.user() !== null);
  private readonly uidSignal = computed(() => this.user()?.id ?? null);

  /** Role lives in the profiles table, never in client-writable user_metadata. */
  private readonly profile = resource({
    params: () => this._user()?.id,
    loader: async ({ params: userId, abortSignal }) => {
      const { data, error } = await (await this.client()).from('profiles')
        .select('role').eq('id', userId).abortSignal(abortSignal).single();
      if (error) throw error;
      return { id: userId, role: data?.role };
    },
  });

  readonly isAdmin = computed(() => !this._passwordRecovery() && this.profile.hasValue() &&
    this.profile.value()?.id === this.uid && this.profile.value()?.role === 'admin');

  readonly ready = computed(() => {
    if (this.loading()) return false;
    if (!this.user()) return true;
    const status = this.profile.status();
    return status === 'resolved' || status === 'error' || status === 'local';
  });

  async untilReady(): Promise<void> {
    if (this.ready()) return;
    await firstValueFrom(toObservable(this.ready, { injector: this.injector }).pipe(filter(Boolean)));
  }

  readonly stack = computed(() => {
    const value: unknown = this.user()?.user_metadata?.['stack'];
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  });

  readonly theme = computed(() => {
    const value: unknown = this.user()?.user_metadata?.['theme'];
    return value === 'light' || value === 'dark' || value === 'system' ? value : null;
  });

  readonly locale = computed<Locale | null>(() => {
    const value: unknown = this.user()?.user_metadata?.['locale'];
    return value === 'fr' || value === 'en' ? value : null;
  });

  /** A known anonymous visit needs no auth SDK. A session, callback URL or
   * unavailable storage uses the normal SDK initialization path. */
  initOnStartup(): void {
    if (this.initialization || this.watchingGuest || this.destroyed) return;
    try {
      if (!globalThis.localStorage || globalThis.localStorage.getItem(this.storageKey) !== null ||
          globalThis.location.search || globalThis.location.hash) {
        void this.init();
        return;
      }
    } catch {
      void this.init();
      return;
    }

    this.watchingGuest = true;
    globalThis.addEventListener('storage', this.onGuestStorage);
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      globalThis.removeEventListener('storage', this.onGuestStorage);
    });
    this._loading.set(false);
  }

  init(): Promise<void> {
    return this.initialization ??= this.initializeSession();
  }

  private async initializeSession(): Promise<void> {
    if (this.destroyed) return;
    this.watchingGuest = false;
    globalThis.removeEventListener('storage', this.onGuestStorage);
    this._loading.set(true);
    let authEventReceived = false;
    const timeout = setTimeout(() => {
      if (!this.destroyed && this._loading()) {
        this._error.set(translate(getActiveLocale(), 'error.sessionTimeout'));
        this._loading.set(false);
      }
    }, 10_000);
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      clearTimeout(timeout);
    });
    let client;
    try {
      client = await this.client();
      if (this.destroyed) return;
    } catch {
      clearTimeout(timeout);
      if (!this.destroyed) {
        this._error.set(authFailure());
        this._loading.set(false);
      }
      return;
    }
    try {
      const { data } = client.auth.onAuthStateChange((event, session) => {
        if (this.destroyed) return;
        authEventReceived = true;
        clearTimeout(timeout);
        this._user.set(session?.user ?? null);
        this._loading.set(false);
        this._error.set(null);
        if (event === 'PASSWORD_RECOVERY') this._passwordRecovery.set(true);
        if (!session) this._passwordRecovery.set(false);
      });
      this.destroyRef.onDestroy(() => {
        data.subscription.unsubscribe();
      });
    } catch {
      this._error.set(translate(getActiveLocale(), 'error.sessionWatch'));
    }
    try {
      const { data, error } = await client.auth.getSession();
      if (!this.destroyed && !authEventReceived) {
        if (error) throw error;
        this._user.set(data.session?.user ?? null);
      }
    } catch {
      if (!this.destroyed && !authEventReceived) {
        this._user.set(null);
        this._error.set(authFailure());
      }
    } finally {
      clearTimeout(timeout);
      if (!this.destroyed) {
        this.consumeOAuthCallbackError();
        this._loading.set(false);
      }
    }
  }

  /** Pre-warms the Supabase client when the auth modal opens so OAuth popup launches stay inside the click gesture. */
  prepareOAuth(): void {
    if (!this.destroyed) void this.init();
  }

  async signInWithGoogle(): Promise<OAuthResult> {
    if (typeof globalThis.location === 'undefined') return { error: authFailure() };
    try {
      await this.init();
      const client = await this.client();
      const embedded = this.isEmbeddedFrame();
      const origin = globalThis.location.origin;
      const redirectTo = embedded ? `${origin}/auth-callback.html` : `${origin}/`;

      const { data, error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: embedded,
          queryParams: { prompt: 'select_account' },
        },
      });

      if (error) return { error: formatAuthError(error.message, getActiveLocale()) };
      if (!embedded) return { error: null, redirecting: true };
      if (!data?.url || !this.isTrustedSupabaseAuthorizeUrl(data.url)) {
        return { error: authFailure() };
      }

      return await this.completeOAuthInPopup(data.url, client);
    } catch {
      return { error: authFailure() };
    }
  }

  private isEmbeddedFrame(): boolean {
    try {
      return typeof globalThis.self !== 'undefined' && globalThis.self !== globalThis.top;
    } catch {
      return true;
    }
  }

  private isTrustedSupabaseAuthorizeUrl(rawUrl: string): boolean {
    try {
      const parsed = new URL(rawUrl);
      const expected = new URL(this.supabaseUrl);
      return parsed.protocol === 'https:' && parsed.origin === expected.origin;
    } catch {
      return false;
    }
  }

  private completeOAuthInPopup(
    authorizeUrl: string,
    client: Awaited<ReturnType<AuthService['client']>>,
  ): Promise<OAuthResult> {
    const width = 520;
    const height = 680;
    const left = Math.max(0, Math.round((globalThis.screenX ?? 0) + ((globalThis.outerWidth ?? width) - width) / 2));
    const top = Math.max(0, Math.round((globalThis.screenY ?? 0) + ((globalThis.outerHeight ?? height) - height) / 2));
    const popup = globalThis.open?.(
      authorizeUrl,
      'prism_google_oauth',
      `popup=yes,width=${width},height=${height},left=${left},top=${top}`,
    );

    if (!popup) return Promise.resolve({ error: popupBlockedMsg() });

    return new Promise<OAuthResult>((resolve) => {
      let settled = false;
      const expectedOrigin = globalThis.location.origin;

      const finish = (result: OAuthResult) => {
        if (settled) return;
        settled = true;
        globalThis.removeEventListener('message', onMessage);
        clearInterval(pollId);
        resolve(result);
      };

      const onMessage = (event: MessageEvent) => {
        if (event.origin !== expectedOrigin || event.source !== popup) return;
        const payload = event.data as Record<string, unknown> | null;
        if (!payload || typeof payload !== 'object' || typeof payload['type'] !== 'string') return;

        if (payload['type'] === 'PRISM_SUPABASE_OAUTH_ERROR') {
          const msg = typeof payload['error'] === 'string' ? payload['error'] : 'access_denied';
          const cancelled = msg.toLowerCase().includes('access_denied');
          finish(cancelled ? { error: null, cancelled: true } : { error: formatAuthError(msg, getActiveLocale()) });
          return;
        }

        if (payload['type'] === 'PRISM_SUPABASE_OAUTH_CODE' && typeof payload['code'] === 'string') {
          void client.auth.exchangeCodeForSession(payload['code']).then(
            ({ error }) => finish({ error: formatAuthError(error?.message, getActiveLocale()) }),
            () => finish({ error: authFailure() }),
          );
          return;
        }

        if (
          payload['type'] === 'PRISM_SUPABASE_OAUTH_TOKENS' &&
          typeof payload['access_token'] === 'string' &&
          typeof payload['refresh_token'] === 'string'
        ) {
          void client.auth.setSession({
            access_token: payload['access_token'],
            refresh_token: payload['refresh_token'],
          }).then(
            ({ error }) => finish({ error: formatAuthError(error?.message, getActiveLocale()) }),
            () => finish({ error: authFailure() }),
          );
        }
      };

      globalThis.addEventListener('message', onMessage);
      const pollId = setInterval(() => {
        if (this.destroyed) {
          finish({ error: null, cancelled: true });
          return;
        }
        if (!popup.closed) return;
        void client.auth.getSession().then(
          ({ data }) => {
            if (data.session) {
              this._user.set(data.session.user);
              finish({ error: null });
            } else {
              finish({ error: null, cancelled: true });
            }
          },
          () => finish({ error: null, cancelled: true }),
        );
      }, 400);
    });
  }

  private consumeOAuthCallbackError(): void {
    if (typeof globalThis.location === 'undefined') return;
    const search = new URLSearchParams(globalThis.location.search);
    const rawHash = globalThis.location.hash ? globalThis.location.hash.replace(/^#/, '') : '';
    const hash = new URLSearchParams(rawHash);
    const rawError =
      search.get('error_description') ||
      search.get('error') ||
      hash.get('error_description') ||
      hash.get('error');
    if (!rawError) return;
    const translated = formatAuthError(rawError, getActiveLocale());
    if (translated) this._error.set(translated);
    globalThis.history?.replaceState?.({}, '', globalThis.location.pathname);
  }

  async signIn(email: string, password: string): Promise<AuthResult> {
    try {
      await this.init();
      const { error } = await (await this.client()).auth.signInWithPassword({ email: email.trim(), password });
      this.cleanQueryParams();
      return { error: formatAuthError(error?.message, getActiveLocale()) };
    } catch { return { error: authFailure() }; }
  }

  async signUp(email: string, password: string, name: string): Promise<AuthResult> {
    const loc = getActiveLocale();
    if (password.length < PASSWORD_MIN_LENGTH) return { error: translate(loc, 'auth.errMinLength', { min: PASSWORD_MIN_LENGTH }) + '.' };
    try {
      await this.init();
      const { error } = await (await this.client()).auth.signUp({
        email: email.trim(),
        password,
        options: { data: { name: name.trim() } },
      });
      this.cleanQueryParams();
      return { error: formatAuthError(error?.message, loc) };
    } catch { return { error: authFailure() }; }
  }

  async requestPasswordReset(email: string): Promise<AuthResult> {
    try {
      await this.init();
      const { error } = await (await this.client()).auth.resetPasswordForEmail(email.trim(), {
        redirectTo: globalThis.location.origin + '/',
      });
      return { error: formatAuthError(error?.message, getActiveLocale()) };
    } catch { return { error: authFailure() }; }
  }

  async updateRecoveredPassword(password: string): Promise<AuthResult> {
    const loc = getActiveLocale();
    if (!this._passwordRecovery()) return { error: translate(loc, 'error.invalidRecovery') };
    if (password.length < PASSWORD_MIN_LENGTH) return { error: translate(loc, 'auth.errMinLength', { min: PASSWORD_MIN_LENGTH }) + '.' };
    try {
      const { error } = await (await this.client()).auth.updateUser({ password });
      if (!error) this._passwordRecovery.set(false);
      return { error: formatAuthError(error?.message, loc) };
    } catch { return { error: authFailure() }; }
  }

  private cleanQueryParams(): void {
    if (globalThis.location?.search.includes('ng.')) {
      globalThis.history.replaceState({}, '', globalThis.location.pathname);
    }
  }

  async updateProfile(name: string, stack: string[] = []): Promise<AuthResult> {
    try {
      const { error } = await (await this.client()).auth.updateUser({ data: { name: name.trim(), stack } });
      return { error: formatAuthError(error?.message, getActiveLocale()) };
    } catch { return { error: authFailure() }; }
  }

  async updateTheme(theme: string): Promise<AuthResult> {
    if (!this.uid) return { error: null };
    try {
      const { error } = await (await this.client()).auth.updateUser({ data: { theme } });
      if (error) this._error.set(translate(getActiveLocale(), 'error.themeLocalOnly'));
      return { error: error?.message ?? null };
    } catch {
      this._error.set(translate(getActiveLocale(), 'error.themeLocalOnly'));
      return { error: authFailure() };
    }
  }

  async updateLocale(locale: Locale): Promise<AuthResult> {
    if (!this.uid) return { error: null };
    try {
      const { error } = await (await this.client()).auth.updateUser({ data: { locale } });
      if (error) this._error.set(translate(locale, 'error.localeLocalOnly'));
      return { error: error?.message ?? null };
    } catch {
      this._error.set(translate(locale, 'error.localeLocalOnly'));
      return { error: authFailure() };
    }
  }

  async signOut(): Promise<AuthResult> {
    try {
      const { error } = await (await this.client()).auth.signOut();
      if (error) {
        this._error.set(translate(getActiveLocale(), 'error.signOutFailed'));
        return { error: error.message };
      }
      this._user.set(null);
      this._passwordRecovery.set(false);
      this._error.set(null);
      return { error: null };
    } catch {
      this._error.set(translate(getActiveLocale(), 'error.signOutFailed'));
      return { error: authFailure() };
    }
  }

  dismissError(): void { this._error.set(null); }
  get uid(): string | null { return this.uidSignal(); }
}
