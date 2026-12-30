import type { InterviewCategory } from '@core/models/interview.models';
import { buildLearningPath, localStudyDay, nextLearningItem, parseLearningProgress, REVIEW_DAYS } from './learning-path';

const category = (id: string, section: string, questions: string[]): InterviewCategory => ({
  id, title: id, color: '', description: '', sections: [{ id: section, title: section, questions: questions.map(id => ({ id, question: id, answer: id })) }],
});
const catalog = [category('spring', 'sp-core', ['spring1']), category('angular', 'ng-reactivity', ['ng1']), category('java', 'java-jvm', ['java1', 'java2']), category('git', 'git-workflow', ['git1']), category('behavioral', 'beh-scenarios', ['beh1']), category('ai', 'new-section', ['extra'])];
const ids = (track: 'fullstack' | 'backend' | 'frontend') => buildLearningPath(catalog, track).flatMap(p => p.items.map(i => i.question.id));

describe('Guided learning paths', () => {
  it('orders prerequisites regardless of catalog/pin order and keeps all IDs in full-stack', () => {
    expect(ids('fullstack')).toEqual(['java1', 'java2', 'git1', 'ng1', 'spring1', 'beh1', 'extra']);
    expect(ids('backend')).toEqual(['java1', 'java2', 'git1', 'spring1', 'beh1', 'extra']);
    expect(ids('frontend')).toEqual(['ng1', 'git1', 'beh1', 'extra']);
  });
  it('prioritizes due weak topics, then unassessed concepts, then stops until review is due', () => {
    const phases = buildLearningPath(catalog, 'backend');
    expect(nextLearningItem(phases, {}, 10)?.question.id).toBe('java1');
    const reviews = { git1: { rating: 'good' as const, dueDay: 15 }, java1: { rating: 'hard' as const, dueDay: 10 }, java2: { rating: 'again' as const, dueDay: 10 } };
    expect(nextLearningItem(phases, reviews, 10)?.question.id).toBe('java2');
    expect(nextLearningItem(phases, { ...reviews, java1: { rating: 'good', dueDay: 20 }, java2: { rating: 'good', dueDay: 20 } }, 10)?.question.id).toBe('spring1');
    const allReviewed = Object.fromEntries(ids('backend').map(id => [id, { rating: 'good' as const, dueDay: 20 }]));
    expect(nextLearningItem(phases, allReviewed, 10)).toBeUndefined();
  });
  it('validates persisted choices and ratings and uses local calendar days', () => {
    expect(parseLearningProgress({ track: 'invalid', reviews: { malformed: null, bad: { rating: 'bad', dueDay: 1 }, valid: { rating: 'good', dueDay: 10 } } })).toEqual({ track: 'fullstack', reviews: { valid: { rating: 'good', dueDay: 10 } } });
    expect(localStudyDay(new Date(2026, 11, 31, 23, 59)) + 1).toBe(localStudyDay(new Date(2027, 0, 1, 0, 0)));
    expect(REVIEW_DAYS.again).toBeLessThan(REVIEW_DAYS.hard);
    expect(REVIEW_DAYS.hard).toBeLessThan(REVIEW_DAYS.good);
  });
});
