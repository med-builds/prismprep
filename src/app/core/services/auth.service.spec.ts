import { TestBed } from '@angular/core/testing';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { signal } from '@angular/core';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { AuthService } from './auth.service';
import { SupabaseClientService } from './supabase-client.service';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}
const user = (id: string) => ({ id, user_metadata: {} }) as User;
const session = (id: string) => ({ user: user(id) }) as Session;

describe('AuthService session lifecycle', () => {
  let listener: (event: AuthChangeEvent, session: Session | null) => void;
  const getSession = vi.fn<() => Promise<{ data: { session: Session | null }; error: unknown }>>();
  const unsubscribe = vi.fn();
  const onAuthStateChange = vi.fn((callback: typeof listener) => {
    listener = callback;
    return { data: { subscription: { unsubscribe } } };
  });
  const signOut = vi.fn<() => Promise<{ error: { message: string } | null }>>();
  function setup(hydrating = signal(false)): AuthService {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: PRERENDER_HYDRATION, useValue: hydrating },
        { provide: SupabaseClientService, useValue: {
          client: {
            auth: { getSession, onAuthStateChange, signOut },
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
  afterEach(() => TestBed.resetTestingModule());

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
});
