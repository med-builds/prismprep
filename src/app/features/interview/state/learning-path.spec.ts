import type { InterviewCategory } from '@core/models/interview.models';
import { buildLearningPath, localStudyDay, nextLearningItem, parseLearningProgress, REVIEW_DAYS, type Track } from './learning-path';

const category = (id: string, section: string, questions: string[]): InterviewCategory => ({
  id, title: id, color: '', description: '', sections: [{ id: section, title: section, questions: questions.map(id => ({ id, question: id, answer: id })) }],
});
const catalog = [category('spring', 'sp-core', ['spring1']), category('angular', 'ng-reactivity', ['ng1']), category('java', 'java-jvm', ['java1', 'java2']), category('git', 'git-workflow', ['git1']), category('behavioral', 'beh-scenarios', ['beh1']), category('ai', 'new-section', ['extra'])];
const ids = (track: Track) => buildLearningPath(catalog, track).flatMap(p => p.items.map(i => i.question.id));

describe('Guided learning paths', () => {
  it('orders prerequisites regardless of catalog/pin order and keeps all IDs in full-stack', () => {
    expect(ids('fullstack')).toEqual(['java1', 'java2', 'git1', 'ng1', 'spring1', 'beh1', 'extra']);
    expect(ids('backend')).toEqual(['java1', 'java2', 'git1', 'spring1', 'beh1', 'extra']);
    expect(ids('frontend')).toEqual(['ng1', 'git1', 'beh1', 'extra']);
    expect(ids('java')).toEqual(['java1', 'java2']);
  });
  it('uses the six ordered Java sections without leaking other role topics or putting Java in the AI phase', () => {
    const sections = ['java-jvm', 'java-collections', 'java-modern', 'java-concurrency', 'java-runtime', 'java-practical']
      .map(id => ({ id, title: id, questions: [{ id: id + '-q', question: id, answer: id }] }));
    const java = { ...catalog.find(c => c.id === 'java')!, sections };
    const source = [catalog[0]!, java, catalog[1]!, catalog[5]!];
    const expected = sections.map(section => section.questions[0]!.id);
    const javaPath = buildLearningPath(source, 'java');
    expect(javaPath.map(p => p.title)).toEqual(sections.map(s => s.title));
    expect(javaPath.flatMap(p => p.items.map(i => i.question.id))).toEqual(expected);
    for (const track of ['fullstack', 'backend'] as const) {
      const role = buildLearningPath(source, track);
      expect(role.flatMap(p => p.items.filter(i => i.category.id === 'java').map(i => i.question.id))).toEqual(expected);
      expect(role.at(-1)?.items.every(i => i.category.id !== 'java')).toBe(true);
    }
    expect(buildLearningPath(source, 'frontend').flatMap(p => p.items).some(i => i.category.id === 'java')).toBe(false);
    expect(buildLearningPath([], 'java')).toEqual([]);
  });
  it('keeps Git fundamentals, collaboration, recovery and delivery in prerequisite order for each role', () => {
    const sections = ['git-recovery', 'git-practices', 'git-workflow', 'git-collaboration']
      .map(id => ({ id, title: id, questions: [{ id: id + '-q', question: id, answer: id }] }));
    const git = { ...catalog.find(c => c.id === 'git')!, sections };
    const source = [catalog[0]!, catalog[1]!, catalog[2]!, git];
    for (const track of ['fullstack', 'backend', 'frontend'] as const) {
      const role = buildLearningPath(source, track);
      expect(role.flatMap(p => p.items.filter(i => i.category.id === 'git').map(i => i.question.id)))
        .toEqual(['git-workflow-q', 'git-collaboration-q', 'git-recovery-q', 'git-practices-q']);
      expect(role.find(p => p.title === 'Fondamentaux')?.items.some(i => i.question.id === 'git-recovery-q')).toBe(true);
    }
    expect(buildLearningPath(source, 'java').flatMap(p => p.items).some(i => i.category.id === 'git')).toBe(false);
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
    expect(parseLearningProgress({ track: 'java', reviews: {} }).track).toBe('java');
    expect(localStudyDay(new Date(2026, 11, 31, 23, 59)) + 1).toBe(localStudyDay(new Date(2027, 0, 1, 0, 0)));
    expect(REVIEW_DAYS.again).toBeLessThan(REVIEW_DAYS.hard);
    expect(REVIEW_DAYS.hard).toBeLessThan(REVIEW_DAYS.good);
  });
});
