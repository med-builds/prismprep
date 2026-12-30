import type { InterviewCategory } from '@core/models/interview.models';

export type ExpressiveIconShape = 'squircle' | 'leaf' | 'pill' | 'clover';

export interface CategoryTone {
  container: string;
  onContainer: string;
  shape: ExpressiveIconShape;
}

export interface ExpressCard {
  id: string;
  categoryId: string;
  categoryTitle: string;
  question: string;
  answerSummary: string;
}

const DEFAULT_TONE: CategoryTone = {
  container: 'var(--mat-sys-primary-container)',
  onContainer: 'var(--mat-sys-on-primary-container)',
  shape: 'squircle',
};

/** Use paired M3 containers for a cohesive palette; icons and shapes identify domains. */
function tone(role: 'primary' | 'secondary' | 'tertiary', shape: ExpressiveIconShape): CategoryTone {
  return {
    container: `var(--mat-sys-${role}-container)`,
    onContainer: `var(--mat-sys-on-${role}-container)`,
    shape,
  };
}

const CATEGORY_TONES = new Map<string, CategoryTone>([
  ['java', tone('tertiary', 'squircle')],
  ['git', tone('tertiary', 'leaf')],
  ['databases', tone('secondary', 'pill')],
  ['rest-api', tone('primary', 'squircle')],
  ['security', tone('secondary', 'clover')],
  ['spring', tone('primary', 'leaf')],
  ['angular', tone('primary', 'squircle')],
  ['architecture', tone('secondary', 'clover')],
  ['system-design', tone('primary', 'pill')],
  ['devops', tone('secondary', 'squircle')],
  ['ai', tone('primary', 'clover')],
  ['behavioral', tone('tertiary', 'leaf')],
]);

export function categoryTone(id: string): CategoryTone {
  return CATEGORY_TONES.get(id) ?? DEFAULT_TONE;
}

/**
 * Strips markdown formatting into a clean, readable plain-text flashcard summary.
 */
export function summarizeAnswer(markdown: string, maxLength = 170): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/[*_~>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (plain.length <= maxLength) {
    return plain;
  }

  const sliced = plain.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const cutoff = lastSpace > maxLength * 0.6 ? lastSpace : sliced.length;
  return `${sliced.slice(0, cutoff).replace(/[,;:\s]+$/, '')}…`;
}

/**
 * Selects one crisp, representative question per category for the landing "Question express" deck.
 * Deterministic ordering ensures SSR and client hydration render the exact same initial card.
 */
export function buildExpressDeck(categories: readonly InterviewCategory[]): ExpressCard[] {
  const deck: ExpressCard[] = [];

  for (const cat of categories) {
    const questions = cat.sections.flatMap(section => section.questions);
    if (questions.length === 0) continue;

    const preferred =
      questions.find(q => q.question.length >= 24 && q.question.length <= 105 && q.answer.trim().length > 20) ??
      questions.find(q => q.answer.trim().length > 0) ??
      questions[0]!;

    deck.push({
      id: preferred.id,
      categoryId: cat.id,
      categoryTitle: cat.title,
      question: preferred.question.trim(),
      answerSummary: summarizeAnswer(preferred.answer),
    });
  }

  return deck;
}
