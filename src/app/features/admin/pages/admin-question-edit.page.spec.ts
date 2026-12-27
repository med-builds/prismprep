import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { AiService } from '@core/ai/ai-provider.service';
import { ThemeService } from '@core/services/theme.service';
import type { AiResult } from '@shared/ai/ai.types';
import { AdminContentService, type QuestionRow } from '../data/admin-content.service';
import { AdminQuestionEditPage } from './admin-question-edit.page';

const question = (id: string): QuestionRow => ({
  id, question: 'Question ' + id, answer: 'Original answer ' + id, category_id: 'cat',
  section_id: 'sec', sort_order: 0, code: null, deep_dive: null, example: null, language: 'typescript',
});

describe('AdminQuestionEditPage stale suggestion safety', () => {
  const params = new BehaviorSubject(convertToParamMap({id: 'first'}));
  const queries = new BehaviorSubject(convertToParamMap({}));
  const questions = signal([question('first'), question('second')]);
  const ai = { available: signal(true), checkAvailability: vi.fn(), actAnswer: vi.fn(), actDeepDive: vi.fn() };
  let page: AdminQuestionEditPage;

  beforeEach(async () => {
    params.next(convertToParamMap({id: 'first'}));
    questions.set([question('first'), question('second')]);
    vi.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [AdminQuestionEditPage],
      providers: [
        provideRouter([]),
        {provide: ActivatedRoute, useValue: {paramMap: params, queryParamMap: queries, snapshot: {paramMap: params.value, queryParamMap: queries.value}}},
        {provide: AdminContentService, useValue: {questions, loaded: signal(true), sections: signal([]), categories: signal([])}},
        {provide: AiService, useValue: ai},
        {provide: ThemeService, useValue: {isDark: signal(false)}},
      ],
    }).overrideComponent(AdminQuestionEditPage, {set: {template: '', imports: []}}).compileComponents();
    const fixture = TestBed.createComponent(AdminQuestionEditPage);
    fixture.detectChanges();
    page = fixture.componentInstance;
  });

  it('ignores a response generated for a previous route', async () => {
    let resolve!: (value: AiResult) => void;
    ai.actAnswer.mockReturnValue(new Promise<AiResult>(r => resolve = r));
    const pending = page.onAiAction('answer', 'rewrite');
    params.next(convertToParamMap({id: 'second'}));
    resolve({suggestion: {original: 'Original answer first', result: 'AI first', action: 'rewrite', timestamp: 0}});
    await pending;
    expect(page.model().answer).toBe('Original answer second');
    expect(page.aiSuggestion()).toBeNull();
  });

  it('does not overwrite a newer draft with an already-generated suggestion', async () => {
    ai.actAnswer.mockResolvedValue({suggestion: {original: 'Original answer first', result: 'AI answer', action: 'rewrite', timestamp: 0}});
    await page.onAiAction('answer', 'rewrite');
    page.model.update(m => ({...m, answer: 'Human edits'}));
    page.acceptAiSuggestion();
    expect(page.model().answer).toBe('Human edits');
    expect(page.aiError()).toContain('changed');
  });

  it('requires permission to discard a dirty draft', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    page.model.update(m => ({...m, question: 'Human edits'}));
    expect(page.canLeave()).toBe(false);
    expect(confirm).toHaveBeenCalledOnce();
    confirm.mockRestore();
  });
});
