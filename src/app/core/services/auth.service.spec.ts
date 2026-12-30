import { TestBed } from '@angular/core/testing';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { signal } from '@angular/core';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { SUPABASE_URL, supabaseAuthStorageKey } from '@core/config/supabase.config';
import { AuthService } from './auth.service';
import { SupabaseClientService } from './supabase-client.service';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}
const user = (id: string) => ({ id, user_metadata: {} }) as User;
const session = (id: string) => ({ user: user(id) }) as Session;
const testUrl = 'https://test.supabase.co';
const storageKey = supabaseAuthStorageKey(testUrl);

describe('AuthService session lifecycle', () => {
  let listener: (event: AuthChangeEvent, session: Session | null) => void;
  const getSession = vi.fn<() => Promise<{ data: { session: Session | null }; error: unknown }>>();
  const unsubscribe = vi.fn();
  const onAuthStateChange = vi.fn((callback: typeof listener) => {
    listener = callback;
    return { data: { subscription: { unsubscribe } } };
  });
  const signOut = vi.fn<() => Promise<{ error: { message: string } | null }>>();
  const signInWithPassword = vi.fn<(credentials: { email: string; password: string }) => Promise<{ error: null }>>().mockResolvedValue({ error: null });
  const signInWithOAuth = vi.fn<
    (params: { provider: string; options?: Record<string, unknown> }) =>
      Promise<{ data: { provider: string; url: string | null }; error: { message: string } | null }>
  >();
  const exchangeCodeForSession = vi.fn<(code: string) => Promise<{ error: { message: string } | null }>>();
  const setSession = vi.fn<(tokens: { access_token: string; refresh_token: string }) => Promise<{ error: { message: string } | null }>>();
  function setup(hydrating = signal(false)): AuthService {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: SUPABASE_URL, useValue: testUrl },
        { provide: PRERENDER_HYDRATION, useValue: hydrating },
        { provide: SupabaseClientService, useValue: {
          client: {
            auth: {
              getSession,
              onAuthStateChange,
              signOut,
              signInWithPassword,
              signInWithOAuth,
              exchangeCodeForSession,
              setSession,
            },
            from: () => ({
              select: () => ({
                eq: () => ({
                  abortSignal: () => ({
                    single: async () => ({ data: { role: 'user' }, error: null }),
                  }),
                }),
              }),
            }),
          },
        } },
      ],
    });
    return TestBed.inject(AuthService);
  }

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    history.replaceState({}, '', '/');
    signInWithPassword.mockClear();
    signInWithOAuth.mockReset().mockResolvedValue({
      data: { provider: 'google', url: `${testUrl}/auth/v1/authorize?provider=google` },
      error: null,
    });
    exchangeCodeForSession.mockReset().mockResolvedValue({ error: null });
    setSession.mockReset().mockResolvedValue({ error: null });
    getSession.mockReset();
    getSession.mockResolvedValue({ data: { session: null }, error: null });
    subscribeReset();
    signOut.mockReset();
    signOut.mockResolvedValue({ error: null });
  });
  function subscribeReset(): void {
    onAuthStateChange.mockClear();
    unsubscribe.mockClear();
  }
  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.removeItem(storageKey);
    history.replaceState({}, '', '/');
  });

  it('does not initialize the SDK for a fresh anonymous visit', async () => {
    const auth = setup();
    auth.initOnStartup();
    expect(auth.loading()).toBe(false);
    expect(auth.ready()).toBe(true);
    expect(auth.uid).toBeNull();
    expect(getSession).not.toHaveBeenCalled();
    expect(onAuthStateChange).not.toHaveBeenCalled();

    expect(await auth.signIn('reader@example.test', 'test-password')).toEqual({ error: null });
    expect(onAuthStateChange).toHaveBeenCalledOnce();
    expect(signInWithPassword).toHaveBeenCalledOnce();
    listener('SIGNED_IN', session('reader'));
    expect(auth.uid).toBe('reader');
  });

  it('loads the SDK for an existing persisted session during startup', async () => {
    localStorage.setItem(storageKey, '{}');
    getSession.mockResolvedValueOnce({ data: { session: session('A') }, error: null });
    const auth = setup();
    auth.initOnStartup();
    await auth.init();
    expect(auth.uid).toBe('A');
    expect(getSession).toHaveBeenCalledOnce();
  });

  it.each(['/?code=recovery', '/#access_token=callback'])('initializes auth for a callback at %s', async (path) => {
    history.replaceState({}, '', path);
    const auth = setup();
    auth.initOnStartup();
    await auth.init();
    expect(onAuthStateChange).toHaveBeenCalledOnce();
    expect(getSession).toHaveBeenCalledOnce();
  });

  it('observes a session created in another tab without an initial SDK import', async () => {
    const auth = setup();
    auth.initOnStartup();
    expect(getSession).not.toHaveBeenCalled();
    localStorage.setItem(storageKey, '{}');
    getSession.mockResolvedValueOnce({ data: { session: session('B') }, error: null });
    globalThis.dispatchEvent(new StorageEvent('storage', { key: storageKey, newValue: '{}' }));
    await vi.waitFor(() => expect(auth.uid).toBe('B'));
    expect(onAuthStateChange).toHaveBeenCalledOnce();
  });

  it('verifies a returning session without publishing private identity until public hydration finishes', async () => {
    const hydrating = signal(true);
    getSession.mockResolvedValueOnce({ data: { session: session('A') }, error: null });
    const auth = setup(hydrating);
    await auth.init();
    expect(auth.uid).toBeNull();
    expect(auth.user()).toBeNull();
    expect(auth.loading()).toBe(true);
    hydrating.set(false);
    expect(auth.uid).toBe('A');
    expect(auth.loading()).toBe(false);
    expect(getSession).toHaveBeenCalledTimes(1);
  });

  it('gets ready when the initial session request rejects and initializes once', async () => {
    const auth = setup();
    getSession.mockRejectedValueOnce(new Error('offline'));
    await Promise.all([auth.init(), auth.init()]);
    expect(auth.loading()).toBe(false);
    expect(auth.error()).toBeTruthy();
    expect(auth.uid).toBeNull();
    expect(onAuthStateChange).toHaveBeenCalledTimes(1);
    TestBed.resetTestingModule();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('does not attach an auth listener if destroyed during lazy startup', async () => {
    const auth = setup();
    const pending = auth.init();
    TestBed.resetTestingModule();
    await pending;
    expect(onAuthStateChange).not.toHaveBeenCalled();
  });

  it('ignores an old initial session response after a newer authentication event', async () => {
    const initial = deferred<{ data: { session: Session | null }; error: unknown }>();
    getSession.mockReturnValueOnce(initial.promise);
    const auth = setup();
    const ready = auth.init();
    await vi.waitFor(() => expect(onAuthStateChange).toHaveBeenCalledOnce());
    listener('SIGNED_IN', session('B'));
    initial.resolve({ data: { session: session('A') }, error: null });
    await ready;
    expect(auth.uid).toBe('B');
    expect(auth.loading()).toBe(false);
  });

  it('preserves signed-in state and reports failed sign-out', async () => {
    const auth = setup();
    await auth.init();
    listener('SIGNED_IN', session('A'));
    signOut.mockResolvedValueOnce({ error: { message: 'offline' } });
    expect((await auth.signOut()).error).toBe('offline');
    expect(auth.uid).toBe('A');
    expect(auth.error()).toBeTruthy();
    await auth.signOut();
    expect(auth.uid).toBeNull();
  });

  it('starts Google OAuth redirect in standalone mode with select_account prompt', async () => {
    const auth = setup();
    const result = await auth.signInWithGoogle();

    expect(result).toEqual({ error: null, redirecting: true });
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: {
        redirectTo: `${globalThis.location.origin}/`,
        skipBrowserRedirect: false,
        queryParams: { prompt: 'select_account' },
      },
    });
  });

  it('exchanges PKCE code via popup postMessage in embedded iframes and ignores untrusted origins', async () => {
    const auth = setup();
    vi.spyOn(auth as unknown as { isEmbeddedFrame: () => boolean }, 'isEmbeddedFrame').mockReturnValue(true);
    const fakePopup = { closed: false } as unknown as Window;
    const openSpy = vi.spyOn(globalThis, 'open').mockReturnValue(fakePopup);

    const pending = auth.signInWithGoogle();
    await vi.waitFor(() => expect(openSpy).toHaveBeenCalledOnce());
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: {
        redirectTo: `${globalThis.location.origin}/auth-callback.html`,
        skipBrowserRedirect: true,
        queryParams: { prompt: 'select_account' },
      },
    });

    // Spoofed origin must be ignored
    globalThis.dispatchEvent(new MessageEvent('message', {
      origin: 'https://evil.example',
      source: fakePopup,
      data: { type: 'PRISM_SUPABASE_OAUTH_CODE', code: 'spoofed' },
    }));
    expect(exchangeCodeForSession).not.toHaveBeenCalled();

    // Exact same-origin message from the opened popup succeeds
    globalThis.dispatchEvent(new MessageEvent('message', {
      origin: globalThis.location.origin,
      source: fakePopup,
      data: { type: 'PRISM_SUPABASE_OAUTH_CODE', code: 'valid-pkce-code' },
    }));

    expect(await pending).toEqual({ error: null });
    expect(exchangeCodeForSession).toHaveBeenCalledWith('valid-pkce-code');
    openSpy.mockRestore();
  });

  it('surfaces a clear message when embedded Google OAuth popup is blocked', async () => {
    const auth = setup();
    vi.spyOn(auth as unknown as { isEmbeddedFrame: () => boolean }, 'isEmbeddedFrame').mockReturnValue(true);
    const openSpy = vi.spyOn(globalThis, 'open').mockReturnValue(null);

    const result = await auth.signInWithGoogle();
    expect(result.error).toContain('fenêtres contextuelles');
    openSpy.mockRestore();
  });
});
