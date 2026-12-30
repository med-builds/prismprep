import {
  applyFrenchTypography,
  countAccentInsensitiveMatches,
  highlightAccentInsensitive,
  matchesNormalizedQuery,
  normalizeForSearch,
} from './text-search';

describe('text-search utilities', () => {
  it('strips French diacritics and lowercases consistently', () => {
    expect(normalizeForSearch('Mémoire JVM & Sécurité (À revoir)')).toBe('memoire jvm & securite (a revoir)');
    expect(normalizeForSearch('Événement asynchronisé')).toBe('evenement asynchronise');
  });

  it('matches accented French text using unaccented search queries', () => {
    expect(matchesNormalizedQuery('Gestion mémoire de la JVM ?', 'memoire')).toBe(true);
    expect(matchesNormalizedQuery('Quelle différence entre == et equals() ?', 'difference')).toBe(true);
    expect(matchesNormalizedQuery('Évaluation paresseuse des Streams', 'evaluation')).toBe(true);
    expect(matchesNormalizedQuery('Spring Boot Auto-Configuration', 'kubernetes')).toBe(false);
  });

  it('inserts French non-breaking spaces before punctuation while preserving inline code', () => {
    expect(applyFrenchTypography('Quelle différence ? Voici : un test !')).toBe(
      'Quelle différence\u00A0? Voici\u00A0: un test\u00A0!'
    );
    expect(applyFrenchTypography('Utiliser `a ? b : c` en Java ?')).toBe(
      'Utiliser `a ? b : c` en Java\u00A0?'
    );
    expect(applyFrenchTypography('Voir https://example.com : détails ; suite')).toBe(
      'Voir https://example.com\u00A0: détails\u00A0; suite'
    );
  });

  it('highlights accented matches while preserving original characters and escaping HTML', () => {
    expect(highlightAccentInsensitive('Mémoire & <script> mémoire', 'memoire')).toBe(
      '<mark class="search-match">Mémoire</mark> &amp; &lt;script&gt; <mark class="search-match">mémoire</mark>'
    );
    expect(countAccentInsensitiveMatches('Mémoire vive et mémoire morte', 'memoire')).toBe(2);
    expect(countAccentInsensitiveMatches('Mémoire vive', '')).toBe(0);
  });
});
