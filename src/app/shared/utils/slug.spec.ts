import { questionPathSegments, questionRoutePath, questionUrlPath, slugifyQuestion } from './slug';

describe('question URL slug helpers', () => {
  it('normalizes French diacritics, ligatures, elisions, and punctuation into clean ASCII slugs', () => {
    expect(
      slugifyQuestion('Comment choisir entre une base relationnelle (SQL) et une base NoSQL ?'),
    ).toBe('comment-choisir-entre-base-relationnelle-sql-base-nosql');

    expect(
      slugifyQuestion('Qu’est-ce que l’œuvre d’un Garbage Collector en Java ?'),
    ).toBe('oeuvre-garbage-collector-java');
  });

  it('caps slug length cleanly on word boundaries without trailing dashes', () => {
    const slug = slugifyQuestion(
      'Comment concevoir une architecture distribuée résiliente haute disponibilité avec réplication asynchrone et tolérance aux pannes réseau ?',
    );
    expect(slug.length).toBeLessThanOrEqual(68);
    expect(slug).not.toMatch(/-$/);
    expect(slug).toMatch(/^[a-z0-9-]+$/);
  });

  it('builds consistent router segments, route paths, and absolute URL paths with safe fallback', () => {
    expect(questionPathSegments('db-1', 'SQL vs NoSQL ?')).toEqual(['/question', 'db-1', 'sql-vs-nosql']);
    expect(questionRoutePath('db-1', 'SQL vs NoSQL ?')).toBe('question/db-1/sql-vs-nosql');
    expect(questionUrlPath('db-1', 'SQL vs NoSQL ?')).toBe('/question/db-1/sql-vs-nosql');

    expect(questionPathSegments('db-1', '???')).toEqual(['/question', 'db-1']);
    expect(questionUrlPath('db-1')).toBe('/question/db-1');
  });
});
