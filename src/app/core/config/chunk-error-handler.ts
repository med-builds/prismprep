import {
  DOCUMENT,
  ErrorHandler,
  Injectable,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
  type EnvironmentProviders,
} from '@angular/core';

const RELOAD_GUARD_KEY = 'prism:chunk-reload-ts';
const WINDOW_NAME_PREFIX = 'prism-chunk-reload:';
const RELOAD_COOLDOWN_MS = 10_000;
const CHUNK_ERROR_RE =
  /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|ChunkLoadError|Loading chunk \S+ failed/i;

function readLastReload(win: Window): number {
  try {
    const stored = win.sessionStorage.getItem(RELOAD_GUARD_KEY);
    if (stored) return Number(stored) || 0;
  } catch {
    // Safari blocks sessionStorage in cross-origin iframes; fall back to window.name.
  }
  try {
    if (win.name.startsWith(WINDOW_NAME_PREFIX)) {
      return Number(win.name.slice(WINDOW_NAME_PREFIX.length)) || 0;
    }
  } catch {
    // Ignore restricted window.name access.
  }
  return 0;
}

function writeLastReload(win: Window, timestamp: number): void {
  try {
    win.sessionStorage.setItem(RELOAD_GUARD_KEY, String(timestamp));
  } catch {
    // Fall back to window.name when sessionStorage is unavailable.
  }
  try {
    win.name = `${WINDOW_NAME_PREFIX}${timestamp}`;
  } catch {
    // Ignore restricted window.name access.
  }
}

export function isStaleChunkError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'rejection' in error
        ? String((error as { rejection: unknown }).rejection)
        : String(error);
  return CHUNK_ERROR_RE.test(message);
}

export function trySafeChunkReload(win: Window | null): boolean {
  if (!win) return false;
  const now = Date.now();
  const last = readLastReload(win);
  if (now - last < RELOAD_COOLDOWN_MS) return false;
  writeLastReload(win, now);
  win.location.reload();
  return true;
}

/**
 * Recovers once from stale lazy-chunk module errors (e.g. after a deployment or
 * dev-server rebuild invalidates cached chunk hashes) without risking a reload loop.
 */
@Injectable()
export class ChunkErrorHandler extends ErrorHandler {
  private readonly doc = inject(DOCUMENT);

  override handleError(error: unknown): void {
    if (isStaleChunkError(error) && trySafeChunkReload(this.doc.defaultView)) {
      return;
    }
    super.handleError(error);
  }
}

/**
 * Registers both the Angular ErrorHandler and browser-level vite:preloadError /
 * unhandledrejection listeners so stale dynamic imports reload silently in all
 * browsers (including Safari inside cross-origin iframes).
 */
export function provideChunkErrorRecovery(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ErrorHandler, useClass: ChunkErrorHandler },
    provideEnvironmentInitializer(() => {
      const win = inject(DOCUMENT).defaultView;
      if (!win) return;

      win.addEventListener('vite:preloadError', (event: Event) => {
        if (trySafeChunkReload(win)) {
          event.preventDefault();
        }
      });

      win.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
        if (isStaleChunkError(event.reason) && trySafeChunkReload(win)) {
          event.preventDefault();
        }
      });
    }),
  ]);
}
