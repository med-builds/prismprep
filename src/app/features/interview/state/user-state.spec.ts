import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { UserState } from './user-state';
import { AuthService } from '@core/services/auth.service';
import { SupabaseClientService } from '@core/services/supabase-client.service';

interface Row {
  question_id: string;
  note?: string;
  updated_at?: string;
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

describe('UserState isolation and persistence', () => {
  const uid = signal<string | null>(null);
  const loading = signal(false);
  const select = vi.fn<(table: string, user: string) => Promise<{ data: Row[]; error: unknown }>>();
  const upsert = vi.fn<(table: string, row: unknown) => Promise<{ error: unknown }>>();
  const remove = vi.fn<(table: string, user: string, question: string) => Promise<{ error: unknown }>>();

  const client = {
    from: (table: string) => ({
      select: () => ({
        eq: (_column: string, user: string) => ({
          order: () => ({
            range: () => ({
              abortSignal: () => select(table, user),
            }),
          }),
        }),
      }),
      upsert: (row: unknown) => upsert(table, row),
      delete: () => ({
        eq: (_column: string, user: string) => ({
          eq: (_field: string, question: string) => remove(table, user, question),
        }),
      }),
    }),
  };
  function makeState(hydrating = signal(false)): UserState {
    TestBed.configureTestingModule({
      providers: [
        UserState,
      { provide: PRERENDER_HYDRATION, useValue: hydrating },
        { provide: AuthService, useValue: { get uid() { return uid(); }, loading } },
        { provide: SupabaseClientService, useValue: { client } },
      ],
    });
    const state = TestBed.inject(UserState);
    TestBed.tick();
    return state;
  }
  async function settle(): Promise<void> {
    TestBed.tick();
    await vi.dynamicImportSettled();
    for (let i = 0; i < 12; i++) await Promise.resolve();
    TestBed.tick();
  }

  beforeEach(() => {
    localStorage.clear();
    uid.set(null);
    loading.set(false);
    select.mockReset();
    select.mockResolvedValue({ data: [], error: null });
    upsert.mockReset();
    upsert.mockResolvedValue({ error: null });
    remove.mockReset();
    remove.mockResolvedValue({ error: null });
    vi.useFakeTimers();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  it('claims public markup without clearing returning learner progress', () => {
    const saved = { bookmarks: ['q1'], notes: { q1: { text: 'saved note', updatedAt: '2026-12-30T00:00:00Z' } },
      revealed: ['q1'], viewed: ['q2'], pending: [] };
    localStorage.setItem('prism.study.v1.guest', JSON.stringify(saved));
    const hydrating = signal(true);
    const state = makeState(hydrating);
    expect(state.bookmarks().size).toBe(0);
    expect(state.notes()).toEqual({});
    expect(state.viewed().size).toBe(0);
    expect(localStorage.getItem('prism.study.v1.guest')).toBe(JSON.stringify(saved));
    hydrating.set(false);
    expect(state.bookmarks()).toEqual(new Set(['q1']));
    expect(state.notes()['q1']).toBe('saved note');
    expect(state.revealed()).toEqual(new Set(['q1']));
    expect(state.viewed()).toEqual(new Set(['q2']));
  });

  it('persists guest data across service recreation without contacting the backend', () => {
    let state = makeState();
    state.toggleBookmark('q1');
    state.updateNote('q1', 'guest draft');
    state.markViewed('q1');
    state.toggleRevealed('q1');
    TestBed.resetTestingModule();
    state = makeState();
    expect(state.bookmarks()).toEqual(new Set(['q1']));
    expect(state.notes()['q1']).toBe('guest draft');
    expect(state.viewed()).toEqual(new Set(['q1']));
    expect(state.revealed()).toEqual(new Set(['q1']));
    expect(select).not.toHaveBeenCalled();
    expect(upsert).not.toHaveBeenCalled();
  });

  it('never exposes another identity or a legacy unscoped note', async () => {
    localStorage.setItem('notes', JSON.stringify({ q1: 'legacy private note' }));
    const state = makeState();
    expect(state.notes()).toEqual({});
    state.updateNote('q1', 'guest draft');
    uid.set('A');
    expect(state.notes()).toEqual({});
    select.mockImplementation(async (table, user) => ({
      data: table === 'user_notes' && user === 'A'
        ? [{ question_id: 'q1', note: 'private A', updated_at: '2026-01-01T00:00:00Z' }] : [],
      error: null,
    }));
    await settle();
    expect(state.notes()['q1']).toBe('private A');
    uid.set('B');
    expect(state.notes()).toEqual({});
    await settle();
    expect(state.notes()).toEqual({});
    uid.set(null);
    expect(state.notes()['q1']).toBe('guest draft');
    expect(upsert).not.toHaveBeenCalled();
  });

  it('discards delayed fetch results when an account changes', async () => {
    const state = makeState();
    const slow = deferred<{ data: Row[]; error: unknown }>();
    select.mockImplementation(async (table, user) =>
      user === 'A' && table === 'user_notes' ? slow.promise : { data: [], error: null },
    );
    uid.set('A');
    await settle();
    uid.set('B');
    await settle();
    slow.resolve({ data: [{ question_id: 'old', note: 'private', updated_at: '2026-01-01T00:00:00Z' }], error: null });
    await settle();
    expect(state.notes()).toEqual({});
  });

  it('does not fetch progress for an identity replaced during lazy startup', async () => {
    const state = makeState();
    uid.set('A');
    TestBed.tick();
    uid.set('B');
    await settle();
    expect(select.mock.calls.every(([, user]) => user === 'B')).toBe(true);
    expect(select).toHaveBeenCalledTimes(4);
    expect(state.notes()).toEqual({});
  });

  it('coalesces rapid bookmark and note edits, and deduplicates viewed events', async () => {
    uid.set('A');
    const state = makeState();
    await settle();
    state.toggleBookmark('q1');
    state.toggleBookmark('q1');
    state.toggleBookmark('q1');
    state.updateNote('q1', 'a');
    state.updateNote('q1', 'ab');
    state.updateNote('q1', 'abc');
    state.markViewed('q1');
    state.markViewed('q1');
    await vi.advanceTimersByTimeAsync(600);
    await settle();
    expect(upsert.mock.calls.filter(([table]) => table === 'user_bookmarks')).toEqual([
      ['user_bookmarks', { user_id: 'A', question_id: 'q1' }],
    ]);
    expect(upsert.mock.calls.filter(([table]) => table === 'user_notes')).toEqual([
      ['user_notes', expect.objectContaining({ user_id: 'A', question_id: 'q1', note: 'abc' })],
    ]);
    expect(upsert.mock.calls.filter(([table]) => table === 'user_viewed')).toHaveLength(1);
    expect(state.syncing()).toBe(false);
    expect(remove).not.toHaveBeenCalled();
  });

  it('retains failed mutations and retries the intended state', async () => {
    uid.set('A');
    const state = makeState();
    await settle();
    upsert.mockResolvedValueOnce({ error: { message: 'offline' } });
    state.updateNote('q1', 'saved locally');
    await vi.advanceTimersByTimeAsync(600);
    expect(state.syncError()).toBeTruthy();
    expect(state.notes()['q1']).toBe('saved locally');
    state.retrySync();
    await settle();
    expect(state.syncError()).toBeNull();
    expect(state.syncing()).toBe(false);
    expect(upsert).toHaveBeenCalledTimes(2);
  });

  it('changes bookmarked server state by desired intent rather than toggling from a read', async () => {
    uid.set('A');
    select.mockImplementation(async table => ({
      data: table === 'user_bookmarks' ? [{ question_id: 'q1' }] : [], error: null,
    }));
    const state = makeState();
    await settle();
    state.toggleBookmark('q1');
    await vi.advanceTimersByTimeAsync(600);
    expect(remove).toHaveBeenCalledWith('user_bookmarks', 'A', 'q1');
    expect(upsert).not.toHaveBeenCalled();
    expect(state.bookmarks()).toEqual(new Set());
  });

  it('batches multiple rapid upserts for the same table into a single Supabase write', async () => {
    uid.set('A');
    const state = makeState();
    await settle();
    state.markViewed('q1');
    state.markViewed('q2');
    state.markViewed('q3');
    await vi.advanceTimersByTimeAsync(600);
    await settle();
    const viewedCalls = upsert.mock.calls.filter(([table]) => table === 'user_viewed');
    expect(viewedCalls).toHaveLength(1);
    expect(viewedCalls[0]?.[1]).toEqual([
      { user_id: 'A', question_id: 'q1' },
      { user_id: 'A', question_id: 'q2' },
      { user_id: 'A', question_id: 'q3' },
    ]);
    expect(state.syncing()).toBe(false);
  });
});
