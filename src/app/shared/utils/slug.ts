import type { Locale } from '@shared/i18n/translations';

const MAX_SLUG_LENGTH = 68;

const FRENCH_STOP_WORDS = new Set([
  'a', 'au', 'aux', 'ce', 'ces', 'dans', 'de', 'des', 'du', 'en', 'est',
  'et', 'il', 'ils', 'la', 'le', 'les', 'leur', 'leurs', 'mais', 'ne',
  'on', 'ou', 'par', 'pas', 'pour', 'que', 'quel', 'quelle', 'quelles',
  'quels', 'qui', 'sa', 'se', 'ses', 'son', 'sont', 'sur', 'un', 'une',
  'vos', 'votre', 'vous',
]);

const ENGLISH_STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'do', 'does',
  'for', 'from', 'how', 'in', 'into', 'is', 'it', 'its', 'of', 'on',
  'or', 'should', 'that', 'the', 'their', 'this', 'to', 'we', 'what',
  'when', 'where', 'which', 'why', 'with', 'you', 'your',
]);

/**
 * Generates a deterministic, ASCII, keyword-focused URL slug from a question title.
 * Trims on whole-word boundaries so URLs remain concise and human-readable.
 */
export function slugifyQuestion(text: string, locale: Locale = 'fr'): string {
  let normalized = text
    .replace(/[œŒ]/g, 'oe')
    .replace(/[æÆ]/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (locale === 'fr') {
    normalized = normalized.replace(/\b(?:d|l|c|s|n|j|qu|jusqu|lorsqu|puisqu)['’]/g, ' ');
  } else {
    normalized = normalized.replace(/['’]s\b/g, ' ');
  }

  normalized = normalized.replace(/[^a-z0-9]+/g, ' ').trim();

  if (!normalized) return '';

  const stopWords = locale === 'en' ? ENGLISH_STOP_WORDS : FRENCH_STOP_WORDS;
  const allTokens = normalized.split(/\s+/).filter(Boolean);
  const filtered = allTokens.filter(token => !stopWords.has(token));
  const tokens = filtered.length >= 3 ? filtered : allTokens;

  const kept: string[] = [];
  let length = 0;
  for (const token of tokens) {
    const nextLength = length === 0 ? token.length : length + 1 + token.length;
    if (nextLength > MAX_SLUG_LENGTH && kept.length > 0) break;
    kept.push(token);
    length = nextLength;
  }

  return kept.join('-').slice(0, MAX_SLUG_LENGTH).replace(/-+$/g, '');
}

/** True when a router URL targets the English `/en` URL tree. */
export function isEnglishUrl(url: string): boolean {
  const path = url.split(/[?#]/, 1)[0] ?? '';
  return path === '/en' || path.startsWith('/en/');
}

/** Canonical home route path without leading slash (`''` for FR, `'en'` for EN). */
export function homeRoutePath(locale: Locale = 'fr'): string {
  return locale === 'en' ? 'en' : '';
}

/** RouterLink segments for the home page. */
export function homePathSegments(locale: Locale = 'fr'): string[] {
  return locale === 'en' ? ['/en'] : ['/'];
}

/** Canonical methodology/about route path without leading slash. */
export function aboutRoutePath(locale: Locale = 'fr'): string {
  return locale === 'en' ? 'en/about' : 'a-propos';
}

/** RouterLink segments for the methodology/about page. */
export function aboutPathSegments(locale: Locale = 'fr'): string[] {
  return locale === 'en' ? ['/en', 'about'] : ['/a-propos'];
}

/** Canonical category route path without leading slash. */
export function categoryRoutePath(categoryId: string, locale: Locale = 'fr'): string {
  const encodedId = encodeURIComponent(categoryId);
  return locale === 'en' ? `en/${encodedId}` : encodedId;
}

/** RouterLink segments for a category page. */
export function categoryPathSegments(categoryId: string, locale: Locale = 'fr'): string[] {
  return locale === 'en' ? ['/en', categoryId] : ['/', categoryId];
}

/** RouterLink segments for a question page (`/question/:id/:slug` or `/en/question/:id/:slug`). */
export function questionPathSegments(id: string, question?: string, locale: Locale = 'fr'): string[] {
  const slug = question ? slugifyQuestion(question, locale) : '';
  const prefix = locale === 'en' ? ['/en', 'question', id] : ['/question', id];
  return slug ? [...prefix, slug] : prefix;
}

/** Canonical route path without leading slash (used by SeoService). */
export function questionRoutePath(id: string, question?: string, locale: Locale = 'fr'): string {
  const slug = question ? slugifyQuestion(question, locale) : '';
  const encodedId = encodeURIComponent(id);
  const base = locale === 'en' ? `en/question/${encodedId}` : `question/${encodedId}`;
  return slug ? `${base}/${slug}` : base;
}

/** Full absolute path with leading slash (used by prerender routes, sitemap, and redirects). */
export function questionUrlPath(id: string, question?: string, locale: Locale = 'fr'): string {
  return '/' + questionRoutePath(id, question, locale);
}

/**
 * Translates an application URL between the French root tree and the English `/en` tree
 * while preserving query strings and hashes. Returns `null` for non-localized admin routes.
 */
export function localizeRouterUrl(currentUrl: string, targetLocale: Locale): string | null {
  const match = /^([^?#]*)(.*)$/.exec(currentUrl);
  const rawPath = match?.[1] ?? '/';
  const suffix = match?.[2] ?? '';
  const normalized = rawPath.replace(/\/+$/, '') || '/';

  if (normalized === '/admin' || normalized.startsWith('/admin/')) {
    return null;
  }

  const stripped = normalized === '/en'
    ? '/'
    : normalized.startsWith('/en/')
      ? normalized.slice(3)
      : normalized;

  if (targetLocale === 'en') {
    if (stripped === '/') return `/en${suffix}`;
    if (stripped === '/a-propos' || stripped === '/about') return `/en/about${suffix}`;
    const qMatch = /^\/question\/([^/]+)(?:\/[^/]+)?$/.exec(stripped);
    if (qMatch) return `/en/question/${qMatch[1]}${suffix}`;
    return `/en${stripped}${suffix}`;
  }

  if (stripped === '/') return `/${suffix}`;
  if (stripped === '/about' || stripped === '/a-propos') return `/a-propos${suffix}`;
  const qMatch = /^\/question\/([^/]+)(?:\/[^/]+)?$/.exec(stripped);
  if (qMatch) return `/question/${qMatch[1]}${suffix}`;
  return `${stripped}${suffix}`;
}
