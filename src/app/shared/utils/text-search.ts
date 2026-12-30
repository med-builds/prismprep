import { esc } from './tokenizer';

const DIACRITICS_RE = /[\u0300-\u036f]/g;

/** Lowercase and strip combining diacritics so "memoire" matches "mémoire". */
export function normalizeForSearch(text: string): string {
  return text.normalize('NFD').replace(DIACRITICS_RE, '').toLowerCase();
}

/** Accent-insensitive substring check. */
export function matchesNormalizedQuery(haystack: string, query: string): boolean {
  const q = normalizeForSearch(query).trim();
  if (!q) return false;
  return normalizeForSearch(haystack).includes(q);
}

/**
 * Prevent French punctuation orphans ("?", "!", ":", ";", "»") from wrapping onto a new line.
 * Preserves inline code spans delimited by backticks untouched.
 */
export function applyFrenchTypography(text: string): string {
  if (!text) return text;
  const parts = text.split(/(`[^`]+`)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // inline code span
      return part
        .replace(/ ([?!:;»])/g, '\u00A0$1')
        .replace(/« /g, '«\u00A0');
    })
    .join('');
}

interface MatchRange {
  start: number;
  end: number;
}

/**
 * Find character index ranges in `text` matching `query` without sensitivity to case or accents.
 */
export function findAccentInsensitiveRanges(text: string, query: string): MatchRange[] {
  const needle = normalizeForSearch(query).trim();
  if (!needle) return [];

  let norm = '';
  const origIdx: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const piece = text[i]!.normalize('NFD').replace(DIACRITICS_RE, '').toLowerCase();
    for (const ch of piece) {
      norm += ch;
      origIdx.push(i);
    }
  }

  const ranges: MatchRange[] = [];
  let pos = 0;
  while ((pos = norm.indexOf(needle, pos)) !== -1) {
    const startOrig = origIdx[pos]!;
    const endNorm = pos + needle.length - 1;
    const endOrig = (origIdx[endNorm] ?? startOrig) + 1;
    ranges.push({ start: startOrig, end: endOrig });
    pos += needle.length;
  }
  return ranges;
}

export function countAccentInsensitiveMatches(text: string, query: string): number {
  return findAccentInsensitiveRanges(text, query).length;
}

/** Escape plain text and wrap accent-insensitive query matches in <mark class="search-match">. */
export function highlightAccentInsensitive(text: string, query: string): string {
  const ranges = findAccentInsensitiveRanges(text, query);
  if (ranges.length === 0) return esc(text);

  let out = '';
  let cursor = 0;
  for (const r of ranges) {
    if (r.start < cursor) continue;
    out += esc(text.slice(cursor, r.start));
    out += '<mark class="search-match">' + esc(text.slice(r.start, r.end)) + '</mark>';
    cursor = r.end;
  }
  return out + esc(text.slice(cursor));
}
