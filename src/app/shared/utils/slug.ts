const MAX_SLUG_LENGTH = 68;

const FRENCH_STOP_WORDS = new Set([
  'a', 'au', 'aux', 'ce', 'ces', 'dans', 'de', 'des', 'du', 'en', 'est',
  'et', 'il', 'ils', 'la', 'le', 'les', 'leur', 'leurs', 'mais', 'ne',
  'on', 'ou', 'par', 'pas', 'pour', 'que', 'quel', 'quelle', 'quelles',
  'quels', 'qui', 'sa', 'se', 'ses', 'son', 'sont', 'sur', 'un', 'une',
  'vos', 'votre', 'vous',
]);

/**
 * Generates a deterministic, ASCII, keyword-focused URL slug from a French question title.
 * Trims on whole-word boundaries so URLs remain concise and human-readable.
 */
export function slugifyQuestion(text: string): string {
  const normalized = text
    .replace(/[œŒ]/g, 'oe')
    .replace(/[æÆ]/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(?:d|l|c|s|n|j|qu|jusqu|lorsqu|puisqu)['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  if (!normalized) return '';

  const allTokens = normalized.split(/\s+/).filter(Boolean);
  const filtered = allTokens.filter(token => !FRENCH_STOP_WORDS.has(token));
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

/** RouterLink segments for a question page (`/question/:id/:slug`). */
export function questionPathSegments(id: string, question?: string): string[] {
  const slug = question ? slugifyQuestion(question) : '';
  return slug ? ['/question', id, slug] : ['/question', id];
}

/** Canonical route path without leading slash (used by SeoService). */
export function questionRoutePath(id: string, question?: string): string {
  const slug = question ? slugifyQuestion(question) : '';
  const encodedId = encodeURIComponent(id);
  return slug ? `question/${encodedId}/${slug}` : `question/${encodedId}`;
}

/** Full absolute path with leading slash (used by prerender routes, sitemap, and redirects). */
export function questionUrlPath(id: string, question?: string): string {
  return '/' + questionRoutePath(id, question);
}
