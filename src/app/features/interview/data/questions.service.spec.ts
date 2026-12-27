import { TestBed } from '@angular/core/testing';
import { SupabaseClientService } from '@core/services/supabase-client.service';
import { buildCategoryTree, fetchCatalogPages, QuestionsService, type QuestionRow } from './questions.service';

const category = { id: 'c', title: 'C', description: '', color: '', sort_order: 0 };
const section = { id: 's', title: 'S', category_id: 'c', sort_order: 0 };
const question: QuestionRow = {
  id: 'q', category_id: 'c', section_id: 's', question: 'Question',
  answer: 'Answer', code: null, example: null, deep_dive: null, language: null, sort_order: 0,
};

describe('catalog', () => {
  it('reads beyond 1000 rows even with a lower server cap', async () => {
    const source = Array.from({ length: 1051 }, (_, i) => i);
    const result = await fetchCatalogPages(async (from, to) => ({
      data: source.slice(from, Math.min(from + 37, to + 1)), error: null, count: source.length,
    }));
    expect(result).toEqual(source);
  });

  it('does not treat a failed page as a successful partial catalog', async () => {
    await expect(fetchCatalogPages(async from =>
      from === 0 ? { data: [1], error: null, count: 2 } :
      { data: null, error: { message: 'Offline' }, count: null }
    )).rejects.toThrow('Offline');
  });

  it('builds the category tree and rejects missing sections', () => {
    const tree = buildCategoryTree({ categories: [category], sections: [section], questions: [question] });
    expect(tree[0]?.sections[0]?.questions[0]?.answer).toBe('Answer');
    expect(() => buildCategoryTree({ categories: [category], sections: [], questions: [question] })).toThrow('Orphaned');
  });

  it('preserves the last good catalog when one table fails', async () => {
    const records: Record<string, unknown[]> = { categories: [category], sections: [section], questions: [question] };
    let fail = false;
    const client = {
      from: (table: string) => ({
        select: () => ({
          order: () => ({
            order: () => ({
              range: async () => fail && table === 'sections'
                ? { data: null, count: null, error: { message: 'offline' } }
                : { data: records[table], count: records[table]?.length, error: null },
            }),
          }),
        }),
      }),
    };
    TestBed.configureTestingModule({ providers: [QuestionsService, { provide: SupabaseClientService, useValue: { client } }] });
    const service = TestBed.inject(QuestionsService);
    expect(service.loaded()).toBe(false);
    await service.load();
    expect(service.loaded()).toBe(true);
    expect(service.categoryTree()[0]?.sections[0]?.questions.length).toBe(1);
    fail = true;
    await service.load();
    expect(service.error()).toBeTruthy();
    expect(service.loading()).toBe(false);
    expect(service.categoryTree()[0]?.sections[0]?.questions.length).toBe(1);
  });
});
