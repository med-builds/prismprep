import { Service, signal, computed, inject, injectAsync, resource, DestroyRef, Injector } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom } from 'rxjs';
import type { User } from '@supabase/supabase-js';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';

interface AuthResult { error: string | null }
const failure = 'Connexion impossible. Réessayez.';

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
  private initialized = false;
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

  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    let authEventReceived = false;
    const timeout = setTimeout(() => {
      if (!this.destroyed && this._loading()) {
        this._error.set('La vérification de votre session prend trop de temps.');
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
        this._error.set(failure);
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
      this._error.set('Impossible de suivre votre session.');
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
        this._error.set(failure);
      }
    } finally {
      clearTimeout(timeout);
      if (!this.destroyed) this._loading.set(false);
    }
  }

  async signIn(email: string, password: string): Promise<AuthResult> {
    try {
      const { error } = await (await this.client()).auth.signInWithPassword({ email, password });
      this.cleanQueryParams();
      return { error: error?.message ?? null };
    } catch { return { error: failure }; }
  }

  async signUp(email: string, password: string, name: string): Promise<AuthResult> {
    if (password.length < 12) return { error: '12 caractères minimum.' };
    try {
      const { error } = await (await this.client()).auth.signUp({ email, password, options: { data: { name } } });
      this.cleanQueryParams();
      return { error: error?.message ?? null };
    } catch { return { error: failure }; }
  }

  async requestPasswordReset(email: string): Promise<AuthResult> {
    try {
      const { error } = await (await this.client()).auth.resetPasswordForEmail(email, {
        redirectTo: globalThis.location.origin + '/',
      });
      return { error: error?.message ?? null };
    } catch { return { error: failure }; }
  }

  async updateRecoveredPassword(password: string): Promise<AuthResult> {
    if (!this._passwordRecovery()) return { error: 'Session de récupération non valide.' };
    if (password.length < 12) return { error: '12 caractères minimum.' };
    try {
      const { error } = await (await this.client()).auth.updateUser({ password });
      if (!error) this._passwordRecovery.set(false);
      return { error: error?.message ?? null };
    } catch { return { error: failure }; }
  }

  private cleanQueryParams(): void {
    if (globalThis.location?.search.includes('ng.')) {
      globalThis.history.replaceState({}, '', globalThis.location.pathname);
    }
  }

  async updateProfile(name: string, stack: string[] = []): Promise<AuthResult> {
    try {
      const { error } = await (await this.client()).auth.updateUser({ data: { name, stack } });
      return { error: error?.message ?? null };
    } catch { return { error: failure }; }
  }

  async updateTheme(theme: string): Promise<AuthResult> {
    if (!this.uid) return { error: null };
    try {
      const { error } = await (await this.client()).auth.updateUser({ data: { theme } });
      if (error) this._error.set('Le thème est enregistré sur cet appareil uniquement.');
      return { error: error?.message ?? null };
    } catch {
      this._error.set('Le thème est enregistré sur cet appareil uniquement.');
      return { error: failure };
    }
  }

  async signOut(): Promise<AuthResult> {
    try {
      const { error } = await (await this.client()).auth.signOut();
      if (error) {
        this._error.set('Impossible de vous déconnecter. Réessayez.');
        return { error: error.message };
      }
      this._user.set(null);
      this._passwordRecovery.set(false);
      this._error.set(null);
      return { error: null };
    } catch {
      this._error.set('Impossible de vous déconnecter. Réessayez.');
      return { error: failure };
    }
  }

  dismissError(): void { this._error.set(null); }
  get uid(): string | null { return this.uidSignal(); }
}
