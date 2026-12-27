import { signal, type WritableSignal } from '@angular/core';

export function readLocalStorage<T>(key: string, fallback: T, parse: (value: unknown) => T): T {
  try {
    const item = globalThis.localStorage?.getItem(key);
    return item == null ? fallback : parse(JSON.parse(item));
  } catch {
    return fallback;
  }
}

export function setLocalStorage<T>(key: string, value: T): boolean {
  try {
    if (!globalThis.localStorage) return false;
    globalThis.localStorage.setItem(key, JSON.stringify(value instanceof Set ? [...value] : value));
    return true;
  } catch {
    return false;
  }
}

/** Simple persisted signal for non-sensitive, device-wide preferences. */
export function localStorageSignal<T>(key: string, initial: T): WritableSignal<T> {
  const value = signal(readLocalStorage(key, initial, (parsed) => {
    if (initial instanceof Set) {
      return Array.isArray(parsed) ? new Set(parsed) as T : initial;
    }
    if (Array.isArray(initial)) return Array.isArray(parsed) ? parsed as T : initial;
    if (parsed === null || typeof parsed !== typeof initial) return initial;
    return parsed as T;
  }));
  const set = value.set.bind(value);
  value.set = next => {
    set(next);
    setLocalStorage(key, next);
  };
  value.update = update => value.set(update(value()));
  return value;
}
