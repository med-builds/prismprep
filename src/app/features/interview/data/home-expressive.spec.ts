import type { InterviewCategory } from '@core/models/interview.models';
import { buildExpressDeck, categoryTone, summarizeAnswer } from './home-expressive';

describe('categoryTone', () => {
  it('returns distinct M3 tonal tokens and expressive shapes for known domains and a safe fallback', () => {
    const javaTone = categoryTone('java');
    const securityTone = categoryTone('security');
    const fallback = categoryTone('unknown-domain');

    expect(javaTone.shape).toBe('squircle');
    expect(securityTone.shape).toBe('clover');
    expect(javaTone.container).not.toBe(securityTone.container);
    expect(fallback.container).toBe('var(--mat-sys-primary-container)');
  });
});

describe('summarizeAnswer', () => {
  it('strips markdown formatting and trims cleanly on a word boundary', () => {
    const md = '**HashMap** utilise `hashCode()` puis `equals()`.\n```java\nmap.get(k);\n```\n- Retourne la valeur en O(1) moyen.';
    expect(summarizeAnswer(md, 160)).toBe('HashMap utilise hashCode() puis equals(). Retourne la valeur en O(1) moyen.');

    const truncated = summarizeAnswer('Une réponse très détaillée sur la gestion mémoire de la JVM, le garbage collector G1 et les générations jeunes et anciennes.', 64);
    expect(truncated.endsWith('…')).toBe(true);
    expect(truncated.length).toBeLessThanOrEqual(64);
  });
});

describe('buildExpressDeck', () => {
  it('picks one concise representative question per non-empty category deterministically', () => {
    const cats: InterviewCategory[] = [
      {
        id: 'java',
        title: 'Java',
        color: '',
        description: 'JVM',
        sections: [
          {
            id: 's1',
            title: 'Base',
            questions: [
              { id: 'q-short', question: 'JVM ?', answer: 'Short' },
              {
                id: 'q-ideal',
                question: 'Pourquoi redéfinir equals() et hashCode() ensemble ?',
                answer: 'Deux objets égaux selon `equals()` doivent avoir le même `hashCode()` pour les collections basées sur le hachage.',
              },
            ],
          },
        ],
      },
      {
        id: 'empty',
        title: 'Vide',
        color: '',
        description: '',
        sections: [],
      },
    ];

    const deck = buildExpressDeck(cats);
    expect(deck).toHaveLength(1);
    expect(deck[0]).toEqual({
      id: 'q-ideal',
      categoryId: 'java',
      categoryTitle: 'Java',
      question: 'Pourquoi redéfinir equals() et hashCode() ensemble ?',
      answerSummary: 'Deux objets égaux selon equals() doivent avoir le même hashCode() pour les collections basées sur le hachage.',
    });
  });
});
