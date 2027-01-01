import { computed, DestroyRef, effect, inject, injectAsync, linkedSignal, Service, untracked } from '@angular/core';
import { readLocalStorage, setLocalStorage } from '@core/services/local-storage.service';
import { PRERENDER_HYDRATION } from '@core/config/prerender-hydration';
import { AuthService } from '@core/services/auth.service';
import { getActiveLocale, translate } from '@shared/i18n/translations';

type SetKind = 'bookmarks' | 'revealed' | 'viewed';
interface Note { text: string; updatedAt: string }
type Mutation =
  | { kind: SetKind; id: string; present: boolean }
  | { kind: 'notes'; id: string; note: Note };
interface StudyData {
  bookmarks: string[];
  notes: Record<string, Note>;
  revealed: string[];
  viewed: string[];
  pending: Mutation[];
}
interface AccountScope {
  uid: string | null;
  epoch: object;
  data: StudyData;
  loading: boolean;
  loaded: boolean;
  error: string | null;
  cacheError: boolean;
}

const STORAGE_PREFIX = 'prism.study.v1.';
const TABLES = {
  bookmarks: 'user_bookmarks',
  revealed: 'user_revealed',
  viewed: 'user_viewed',
} as const;
const empty = (): StudyData => ({ bookmarks: [], notes: {}, revealed: [], viewed: [], pending: [] });
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === 'string'))] : [];
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isNote = (value: unknown): value is Note =>
  record(value) && typeof value['text'] === 'string' && typeof value['updatedAt'] === 'string' &&
  Number.isFinite(Date.parse(value['updatedAt']));

function isMutation(value: unknown): value is Mutation {
  if (!record(value) || typeof value['id'] !== 'string') return false;
  return value['kind'] === 'notes' ? isNote(value['note']) :
    (value['kind'] === 'bookmarks' || value['kind'] === 'revealed' || value['kind'] === 'viewed') &&
    typeof value['present'] === 'boolean';
}

function parseStudyData(value: unknown): StudyData {
  if (!record(value)) return empty();
  return {
    bookmarks: strings(value['bookmarks']),
    revealed: strings(value['revealed']),
    viewed: strings(value['viewed']),
    notes: record(value['notes'])
      ? Object.fromEntries(Object.entries(value['notes']).filter((entry): entry is [string, Note] => isNote(entry[1])))
      : {},
    pending: Array.isArray(value['pending']) ? value['pending'].filter(isMutation) : [],
  };
}

function cacheKey(uid: string | null): string {
  return STORAGE_PREFIX + (uid === null ? 'guest' : `account.${uid}`);
}

function applyMutation(data: StudyData, mutation: Mutation): StudyData {
  if (mutation.kind === 'notes') {
    return { ...data, notes: { ...data.notes, [mutation.id]: mutation.note } };
  }
  const items = data[mutation.kind];
  return {
    ...data,
    [mutation.kind]: mutation.present
      ? items.includes(mutation.id) ? items : [...items, mutation.id]
      : items.filter(id => id !== mutation.id),
  };
}

function sameKey(a: Mutation, b: Mutation): boolean {
  return a.kind === b.kind && a.id === b.id;
}

async function fetchPages<T>(
  request: (start: number, end: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  active: () => boolean,
): Promise<T[]> {
  const result: T[] = [];
  const limit = 500;
  while (active()) {
    const response = await request(result.length, result.length + limit - 1);
    if (response.error || !response.data) throw new Error('Study data fetch failed');
    result.push(...response.data);
    if (response.data.length < limit) return result;
  }
  return result;
}

@Service()
export class UserState {
  private readonly supabase = injectAsync(() => import('@core/services/supabase-client.service').then(m => m.SupabaseClientService));
  private readonly auth = inject(AuthService);
  private readonly hydrating = inject(PRERENDER_HYDRATION);
  private readonly destroyRef = inject(DestroyRef);

  // A reactive identity boundary: reads and writes immediately resolve against the current
  // account, even before an authentication effect runs. Never import legacy unscoped keys.
  private readonly scope = linkedSignal({
    source: () => this.auth.uid,
    computation: (uid): AccountScope => ({
      uid,
      epoch: {},
      data: readLocalStorage(cacheKey(uid), empty(), parseStudyData),
      loading: uid !== null,
      loaded: uid === null,
      error: null,
      cacheError: false,
    }),
  });

  private readonly practiceRevealed = linkedSignal({
    source: () => this.auth.uid,
    computation: (): Set<string> | null => null,
  });
  readonly bookmarks = computed(() => new Set(this.hydrating() ? [] : this.scope().data.bookmarks));
  readonly notes = computed(() => Object.fromEntries(
    Object.entries(this.hydrating() ? {} : this.scope().data.notes).map(([id, note]) => [id, note.text]),
  ));
  readonly revealed = computed(() => this.hydrating() ? new Set<string>() : this.practiceRevealed() ?? new Set(this.scope().data.revealed));
  readonly viewed = computed(() => new Set(this.hydrating() ? [] : this.scope().data.viewed));
  readonly syncError = computed(() => this.hydrating() ? null : this.scope().error);
  readonly cacheError = computed(() => !this.hydrating() && this.scope().cacheError);
  readonly syncing = computed(() => !this.hydrating() && this.scope().uid !== null && (this.scope().loading || this.scope().data.pending.length > 0));

  private readonly inFlight = new Map<string, Promise<void>>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private remoteController: AbortController | undefined;

  constructor() {
    effect(() => {
      const uid = this.auth.uid;
      const loading = this.auth.loading();
      if (loading) return;
      untracked(() => {
        this.clearTimer();
        this.remoteController?.abort();
        if (uid !== null) void this.loadRemote();
      });
    });
    const retry = () => this.retrySync();
    globalThis.addEventListener?.('online', retry);
    this.destroyRef.onDestroy(() => {
      this.clearTimer();
      this.remoteController?.abort();
      globalThis.removeEventListener?.('online', retry);
    });
  }

  toggleBookmark(id: string): void {
    this.mutate({ kind: 'bookmarks', id, present: !this.scope().data.bookmarks.includes(id) });
  }

  toggleRevealed(id: string): void {
    const active = this.practiceRevealed();
    if (active !== null && !active.has(id)) this.practiceRevealed.set(new Set([...active, id]));
    if (!this.scope().data.revealed.includes(id)) this.mutate({ kind: 'revealed', id, present: true });
  }

  /** Restart flashcard practice without deleting recorded study progress. */
  resetRevealed(): void { this.practiceRevealed.set(new Set()); }

  updateNote(id: string, note: string): void {
    if ((this.scope().data.notes[id]?.text ?? '') === note) return;
    this.mutate({ kind: 'notes', id, note: { text: note, updatedAt: new Date().toISOString() } });
  }

  markViewed(id: string): void {
    if (this.scope().data.viewed.includes(id)) return;
    this.mutate({ kind: 'viewed', id, present: true });
  }

  unmarkViewed(id: string): void {
    if (!this.viewed().has(id)) return;
    this.mutate({ kind: 'viewed', id, present: false });
  }

  toggleViewed(id: string): boolean {
    const next = !this.viewed().has(id);
    this.mutate({ kind: 'viewed', id, present: next });
    return next;
  }

  bookmarkMany(ids: readonly string[]): number {
    let added = 0;
    const current = this.bookmarks();
    for (const id of ids) {
      if (!current.has(id)) {
        this.mutate({ kind: 'bookmarks', id, present: true });
        added++;
      }
    }
    return added;
  }

  private mutate(mutation: Mutation): void {
    const state = this.scope();
    let data = applyMutation(state.data, mutation);
    if (state.uid !== null) {
      data = { ...data, pending: [...data.pending.filter(old => !sameKey(old, mutation)), mutation] };
    }
    this.save(state, data);
    if (state.uid !== null && state.loaded && !state.error) this.schedule();
  }

  private save(state: AccountScope, data: StudyData): void {
    if (this.scope().epoch !== state.epoch) return;
    const cached = setLocalStorage(cacheKey(state.uid), data);
    this.scope.update(current => ({ ...current, data, cacheError: !cached }));
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private schedule(): void {
    this.clearTimer();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.flush();
    }, 500);
  }

  retrySync(): void {
    const state = this.scope();
    if (state.uid === null || state.loading) return;
    if (state.loaded) {
      this.scope.update(current => ({ ...current, error: null }));
      this.clearTimer();
      void this.flush();
    } else {
      void this.loadRemote();
    }
  }

  /** Reload data once for every authenticated identity. Pending local edits are reapplied
   * to the authoritative snapshot and retried, never confused with another user's cache. */
  async loadRemote(): Promise<void> {
    const state = this.scope();
    const uid = state.uid;
    if (uid === null) return;
    this.remoteController?.abort();
    const controller = new AbortController();
    this.remoteController = controller;
    const active = () => !controller.signal.aborted && this.scope().epoch === state.epoch;
    this.scope.update(current => ({ ...current, loading: true, loaded: false, error: null }));
    try {
      await this.inFlight.get(uid);
      if (!active()) return;
      const client = (await this.supabase()).client;
      if (!active()) return;
      const requestIds = (table: typeof TABLES[SetKind]) => fetchPages((start, end) =>
        client.from(table).select('question_id').eq('user_id', uid).order('question_id')
          .range(start, end).abortSignal(controller.signal), active);
      const [bookmarks, notes, revealed, viewed] = await Promise.all([
        requestIds('user_bookmarks'),
        fetchPages((start, end) => client.from('user_notes').select('question_id,note,updated_at')
          .eq('user_id', uid).order('question_id').range(start, end).abortSignal(controller.signal), active),
        requestIds('user_revealed'),
        requestIds('user_viewed'),
      ]);
      if (!active()) return;
      const remoteNotes = Object.fromEntries(notes.map(row => [
        row.question_id, { text: row.note, updatedAt: row.updated_at },
      ]));
      // Remote deletions are authoritative, except for unacknowledged local operations.
      const pending = this.scope().data.pending.filter(mutation =>
        mutation.kind !== 'notes' ||
        mutation.note.updatedAt >= (Object.hasOwn(remoteNotes, mutation.id) ? remoteNotes[mutation.id]?.updatedAt ?? '' : ''),
      );
      let data: StudyData = {
        bookmarks: bookmarks.map(row => row.question_id),
        notes: remoteNotes,
        revealed: revealed.map(row => row.question_id),
        viewed: viewed.map(row => row.question_id),
        pending,
      };
      for (const mutation of pending) data = applyMutation(data, mutation);
      this.save(state, data);
      this.scope.update(current => ({ ...current, loading: false, loaded: true }));
      if (pending.length > 0) this.schedule();
    } catch {
      if (active()) {
        this.scope.update(current => ({
          ...current, loading: false, error: translate(getActiveLocale(), 'error.loadProgress'),
        }));
      }
    } finally {
      if (this.remoteController === controller) this.remoteController = undefined;
    }
  }

  private async flush(): Promise<void> {
    const scope = this.scope();
    if (scope.uid === null || !scope.loaded || scope.error || this.inFlight.has(scope.uid)) return;
    const uid = scope.uid;
    const work = this.drain(uid, scope.epoch);
    this.inFlight.set(uid, work);
    try {
      await work;
    } finally {
      this.inFlight.delete(uid);
      if (this.scope().uid === uid && this.scope().loaded && !this.scope().error &&
          this.scope().data.pending.length > 0) this.schedule();
    }
  }

  private async drain(uid: string, epoch: object): Promise<void> {
    const snapshot = this.scope().data.pending;
    if (snapshot.length === 0) return;

    const noteMutations: Extract<Mutation, { kind: 'notes' }>[] = [];
    const setUpserts: Record<SetKind, Extract<Mutation, { kind: SetKind }>[]> = {
      bookmarks: [],
      revealed: [],
      viewed: [],
    };
    const setDeletes: Extract<Mutation, { kind: SetKind }>[] = [];

    for (const mutation of snapshot) {
      if (mutation.kind === 'notes') {
        noteMutations.push(mutation);
      } else if (mutation.present) {
        setUpserts[mutation.kind].push(mutation);
      } else {
        setDeletes.push(mutation);
      }
    }

    const acknowledge = (acknowledged: Mutation[]): void => {
      if (this.scope().epoch !== epoch) return;
      const done = new Set<Mutation>(acknowledged);
      const current = this.scope();
      // A newer intent may have replaced a pending mutation during its request.
      this.save(current, { ...current.data, pending: current.data.pending.filter(item => !done.has(item)) });
    };

    const fail = (): void => {
      if (this.scope().epoch === epoch) {
        this.scope.update(current => ({ ...current, error: translate(getActiveLocale(), 'error.syncProgress') }));
      }
    };

    let client;
    try {
      client = (await this.supabase()).client;
      if (this.scope().epoch !== epoch || !this.scope().loaded) return;
    } catch {
      fail();
      return;
    }

    if (noteMutations.length > 0) {
      if (this.scope().epoch !== epoch || !this.scope().loaded) return;
      const active = noteMutations.filter(m => this.scope().data.pending.includes(m));
      if (active.length > 0) {
        try {
          const rows = active.map(m => ({
            user_id: uid,
            question_id: m.id,
            note: m.note.text,
            updated_at: m.note.updatedAt,
          }));
          const { error } = await client.from('user_notes').upsert(rows.length === 1 ? rows[0]! : rows);
          if (error) throw error;
          acknowledge(active);
        } catch {
          fail();
          return;
        }
      }
    }

    for (const kind of ['bookmarks', 'revealed', 'viewed'] as const) {
      const group = setUpserts[kind];
      if (group.length === 0) continue;
      if (this.scope().epoch !== epoch || !this.scope().loaded) return;
      const active = group.filter(m => this.scope().data.pending.includes(m));
      if (active.length === 0) continue;
      try {
        const rows = active.map(m => ({ user_id: uid, question_id: m.id }));
        const { error } = await client.from(TABLES[kind]).upsert(
          rows.length === 1 ? rows[0]! : rows,
          { onConflict: 'user_id,question_id', ignoreDuplicates: true },
        );
        if (error) throw error;
        acknowledge(active);
      } catch {
        fail();
        return;
      }
    }

    for (const mutation of setDeletes) {
      if (this.scope().epoch !== epoch || !this.scope().loaded) return;
      if (!this.scope().data.pending.includes(mutation)) continue;
      try {
        const { error } = await client
          .from(TABLES[mutation.kind])
          .delete()
          .eq('user_id', uid)
          .eq('question_id', mutation.id);
        if (error) throw error;
        acknowledge([mutation]);
      } catch {
        fail();
        return;
      }
    }
  }
}
