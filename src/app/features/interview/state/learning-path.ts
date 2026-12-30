import type { InterviewCategory, InterviewQuestion } from '@core/models/interview.models';

export const TRACKS = [
  { id: 'fullstack', label: 'Full-stack', ariaLabel: 'Full-stack Java et Angular' },
  { id: 'backend', label: 'Backend', ariaLabel: 'Backend Java' },
  { id: 'frontend', label: 'Frontend', ariaLabel: 'Frontend Angular' },
  { id: 'java', label: 'Java', ariaLabel: 'Java uniquement' },
] as const;
export type Track = typeof TRACKS[number]['id'];
export type Rating = 'again' | 'hard' | 'good';
export interface Review { rating: Rating; dueDay: number }
export interface LearningProgress { track: Track; reviews: Record<string, Review> }
export interface LearningItem { category: InterviewCategory; question: InterviewQuestion; phase: string }
export interface LearningPhase { title: string; items: LearningItem[] }

// The catalogue remains a single source of questions; paths only arrange its existing sections.
const PHASES = [
  { title: 'Fondamentaux', sections: [
    'java-jvm', 'java-collections', 'java-modern',
    'git-workflow', 'git-collaboration', 'git-recovery',
    'db-modeling-ops', 'db-sql-queries', 'api-http-rest',
    'ng-reactivity', 'ng-signals', 'arch-oop-solid',
  ] },
  { title: 'Construire une application', sections: [
    'git-practices', 'db-transactions', 'db-perf-transactions',
    'api-design-evolution', 'sp-core', 'sp-web', 'sp-web-data',
    'ng-templates-routing', 'ng-di-rxjs-perf',
    'sec-auth-crypto', 'sec-identity', 'sec-web', 'sp-security',
  ] },
  { title: 'Préparer la production', sections: [
    'db-reliability', 'api-reliability', 'api-comms', 'sec-assurance',
    'java-concurrency', 'java-runtime', 'java-practical', 'sp-prod', 'ng-quality',
    'dv-linux', 'dv-containers-k8s', 'dv-kubernetes', 'dv-delivery', 'dv-cloud-iac-obs',
  ] },
  { title: 'Architecture & systèmes', sections: [
    'arch-patterns-gof', 'arch-macro', 'arch-evolution',
    'sd-foundations', 'sd-distributed-resilience', 'sd-messaging', 'sd-cases',
  ] },
  { title: 'Spécialisation IA', sections: ['ai-foundations', 'ai-architecture', 'ai-production', 'ai-dev-workflows'] },
  { title: 'Préparer l’entretien', sections: ['beh-structure-pitch', 'beh-scenarios', 'beh-delivery', 'beh-career'] },
] as const;

// Frontend candidates start with web and Angular, not relational database internals.
const FRONTEND_FOUNDATIONS = [
  'ng-reactivity', 'ng-signals', 'api-http-rest',
  'git-workflow', 'git-collaboration', 'git-recovery',
  'db-modeling-ops', 'db-sql-queries', 'arch-oop-solid',
] as const;

function includesCategory(track: Track, categoryId: string): boolean {
  return track === 'fullstack' || (track === 'backend' ? categoryId !== 'angular' : !['java', 'spring'].includes(categoryId));
}

export function buildLearningPath(categories: readonly InterviewCategory[], track: Track): LearningPhase[] {
  // For a single-language track, the ordered catalogue sections are the phases.
  // Question IDs and review state stay shared with the broader role tracks.
  if (track === 'java') {
    const category = categories.find(item => item.id === 'java');
    return category?.sections.filter(section => section.questions.length > 0).map(section => ({
      title: section.title,
      items: section.questions.map(question => ({ category, question, phase: section.title })),
    })) ?? [];
  }
  const sections = new Map(categories.filter(c => includesCategory(track, c.id))
    .flatMap(category => category.sections.map(section => [section.id, { category, section }] as const)));
  const phases = PHASES.map(({title, sections: ids}): LearningPhase => ({
    title,
    items: (track === 'frontend' && title === PHASES[0].title ? FRONTEND_FOUNDATIONS : ids).flatMap(id => {
      const entry = sections.get(id);
      if (!entry) return [];
      sections.delete(id);
      return entry.section.questions.map(question => ({ category: entry.category, question, phase: title }));
    }),
  }));
  // New sections shouldn't silently disappear from a path before the next editorial update.
  const additional: LearningPhase = { title: 'Autres sujets', items: [] };
  for (const { category, section } of sections.values()) {
    additional.items.push(...section.questions.map(question => ({ category, question, phase: additional.title })));
  }
  return [...phases, additional].filter(phase => phase.items.length > 0);
}

export function localStudyDay(date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

export const REVIEW_DAYS: Record<Rating, number> = { again: 1, hard: 3, good: 7 };
const priority: Record<Rating, number> = { again: 0, hard: 1, good: 2 };

export function nextLearningItem(phases: readonly LearningPhase[], reviews: Readonly<Record<string, Review>>, day: number): LearningItem | undefined {
  const items = phases.flatMap(phase => phase.items);
  // Prioritize due retrieval practice; otherwise take the next unevaluated item in prerequisite order.
  let due: LearningItem | undefined;
  for (const item of items) {
    const review = reviews[item.question.id];
    if (!review || review.dueDay > day) continue;
    const current = due && reviews[due.question.id];
    if (!current || priority[review.rating] < priority[current.rating] ||
      (review.rating === current.rating && review.dueDay < current.dueDay)) due = item;
  }
  return due ?? items.find(item => !Object.hasOwn(reviews, item.question.id));
}

export function parseLearningProgress(value: unknown): LearningProgress {
  const empty: LearningProgress = { track: 'fullstack', reviews: {} };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return empty;
  const data = value as Partial<LearningProgress>;
  const track = TRACKS.find(t => t.id === data.track)?.id ?? empty.track;
  if (!data.reviews || typeof data.reviews !== 'object' || Array.isArray(data.reviews)) return { ...empty, track };
  const valid = Object.entries(data.reviews).filter(([, review]) => review !== null && typeof review === 'object' &&
    ['again', 'hard', 'good'].includes(review.rating) && Number.isSafeInteger(review.dueDay) && review.dueDay >= 0);
  return { track, reviews: Object.fromEntries(valid) };
}
