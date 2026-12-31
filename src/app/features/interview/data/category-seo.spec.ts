import type { InterviewCategory } from '@core/models/interview.models';
import { buildDeepDiveNavigation, categoryEditorialIntro, relatedCategories } from './category-seo';

const sampleCategory: InterviewCategory = {
  id: 'java',
  title: 'Java',
  color: '#244BC5',
  description: 'JVM, concurrence et collections',
  sections: [
    {
      id: 'jvm',
      title: 'JVM',
      questions: [
        { id: 'java-1', question: 'Comment fonctionne le GC ?', answer: 'Réponse 1' },
        { id: 'java-2', question: 'Qu’est-ce que le JIT ?', answer: 'Réponse 2' },
        { id: 'java-3', question: 'Heap vs Stack ?', answer: 'Réponse 3' },
        { id: 'java-4', question: 'ClassLoader en Java ?', answer: 'Réponse 4' },
      ],
    },
    {
      id: 'conc',
      title: 'Concurrence',
      questions: [
        { id: 'java-5', question: 'Virtual Threads ?', answer: 'Réponse 5' },
        { id: 'java-6', question: 'volatile vs synchronized ?', answer: 'Réponse 6' },
      ],
    },
  ],
};

describe('category-seo helpers', () => {
  it('returns domain-specific French editorial intros and a clean fallback for unknown domains', () => {
    const javaIntro = categoryEditorialIntro('java', 'Java', 24, 4);
    expect(javaIntro).toContain('JVM');
    expect(javaIntro).toContain('4 thèmes');
    expect(javaIntro).toContain('24 questions corrigées');

    const fallback = categoryEditorialIntro('rust', 'Rust', 8, 1);
    expect(fallback).toContain('Rust');
    expect(fallback).toContain('1 thème');
    expect(fallback).toContain('8 questions corrigées');
  });

  it('builds prev, next, and up to 3 deduplicated related links prioritizing the same section', () => {
    const nav = buildDeepDiveNavigation(sampleCategory, 'java-2');
    expect(nav.category).toEqual({ id: 'java', label: 'Java' });
    expect(nav.prev).toEqual({ id: 'java-1', label: 'Comment fonctionne le GC ?', slug: 'comment-fonctionne-gc' });
    expect(nav.next).toEqual({ id: 'java-3', label: 'Heap vs Stack ?', slug: 'heap-vs-stack' });
    expect(nav.related.map(item => item.id)).toEqual(['java-4', 'java-5', 'java-6']);
    expect(nav.related.every(item => Boolean(item.slug))).toBe(true);
  });

  it('handles the first and last question boundaries cleanly', () => {
    const first = buildDeepDiveNavigation(sampleCategory, 'java-1');
    expect(first.prev).toBeNull();
    expect(first.next?.id).toBe('java-2');
    expect(first.related.map(item => item.id)).toEqual(['java-3', 'java-4', 'java-5']);

    const last = buildDeepDiveNavigation(sampleCategory, 'java-6');
    expect(last.prev?.id).toBe('java-5');
    expect(last.next).toBeNull();
    expect(last.related).toHaveLength(3);
  });

  it('returns semantically complementary domains without duplicating the active domain', () => {
    const mk = (id: string, title: string): InterviewCategory => ({
      id,
      title,
      color: '#244BC5',
      description: title,
      sections: [],
    });
    const all = [
      mk('java', 'Java'),
      mk('spring', 'Spring Boot'),
      mk('architecture', 'Architecture'),
      mk('databases', 'SQL'),
      mk('system-design', 'System Design'),
      mk('git', 'Git'),
    ];
    expect(relatedCategories('java', all, 4).map(c => c.id)).toEqual([
      'spring',
      'architecture',
      'databases',
      'system-design',
    ]);
    expect(relatedCategories('unknown', all, 3).map(c => c.id)).toEqual(['java', 'spring', 'architecture']);
  });
});
