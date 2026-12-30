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

/**
 * Harmonious Material Design 3 tonal container pairs + expressive icon shapes per domain.
 * Tuned for WCAG 2.2 AA icon contrast on warm parchment (light) and warm charcoal (dark).
 */
const CATEGORY_TONES = new Map<string, CategoryTone>([
  [
    'java',
    {
      container: 'light-dark(#fdecd2, #402c14)',
      onContainer: 'light-dark(#8a4b00, #ffb969)',
      shape: 'squircle',
    },
  ],
  [
    'git',
    {
      container: 'light-dark(#fbe4dd, #42241c)',
      onContainer: 'light-dark(#9a3412, #ffab91)',
      shape: 'leaf',
    },
  ],
  [
    'databases',
    {
      container: 'light-dark(#d8f1ee, #163633)',
      onContainer: 'light-dark(#0f625c, #7fe0d6)',
      shape: 'pill',
    },
  ],
  [
    'rest-api',
    {
      container: 'light-dark(#dcebfb, #172f45)',
      onContainer: 'light-dark(#15589c, #90caf9)',
      shape: 'squircle',
    },
  ],
  [
    'security',
    {
      container: 'light-dark(#fbe1e6, #421e28)',
      onContainer: 'light-dark(#9f1d3f, #ff9fb3)',
      shape: 'clover',
    },
  ],
  [
    'spring',
    {
      container: 'light-dark(#dcf2e3, #173723)',
      onContainer: 'light-dark(#176b37, #84dfa2)',
      shape: 'leaf',
    },
  ],
  [
    'angular',
    {
      container: 'light-dark(#fce1e8, #431c29)',
      onContainer: 'light-dark(#a61b48, #ff9cb8)',
      shape: 'squircle',
    },
  ],
  [
    'architecture',
    {
      container: 'light-dark(#e4e4fc, #242447)',
      onContainer: 'light-dark(#3b38a0, #b8b6ff)',
      shape: 'clover',
    },
  ],
  [
    'system-design',
    {
      container: 'light-dark(#d9eef8, #143240)',
      onContainer: 'light-dark(#0c5d83, #82d4f5)',
      shape: 'pill',
    },
  ],
  [
    'devops',
    {
      container: 'light-dark(#e2ece6, #203028)',
      onContainer: 'light-dark(#2e5943, #9bd3b5)',
      shape: 'squircle',
    },
  ],
  [
    'ai',
    {
      container: 'light-dark(#ede0ff, #311d4a)',
      onContainer: 'light-dark(#5f1ec2, #dab8ff)',
      shape: 'clover',
    },
  ],
  [
    'behavioral',
    {
      container: 'light-dark(#f8ecd0, #3b2e14)',
      onContainer: 'light-dark(#7d5700, #f5cd79)',
      shape: 'leaf',
    },
  ],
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
