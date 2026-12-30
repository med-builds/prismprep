import { TestBed } from '@angular/core/testing';
import { localizeCategory } from '@core/models/interview.models';
import { SupabaseClientService } from '@core/services/supabase-client.service';
import { buildCategoryTree, fetchCatalogPages, PRERENDER_CATALOG, QuestionsService, type QuestionRow } from './questions.service';

const category = {
  id: 'c',
  title: 'Bases de données',
  description: 'Modélisation et SQL',
  color: '',
  i18n: { en: { title: 'Databases', description: 'Modeling & SQL' } },
  sort_order: 0,
};
const section = {
  id: 's',
  title: 'Requêtes',
  category_id: 'c',
  i18n: { en: { title: 'Querying' } },
  sort_order: 0,
};
const question: QuestionRow = {
  id: 'q', category_id: 'c', section_id: 's', question: 'Question FR ?',
  answer: 'Réponse FR', code: null, example: null, deep_dive: null, language: null,
  i18n: { en: { question: 'Question EN?' } },
  sort_order: 0,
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

  it('builds the category tree with i18n localization and rejects missing sections', () => {
    const tree = buildCategoryTree({ categories: [category], sections: [section], questions: [question] });
    expect(tree[0]?.sections[0]?.questions[0]?.answer).toBe('Réponse FR');
    const en = localizeCategory(tree[0]!, 'en');
    expect(en.title).toBe('Databases');
    expect(en.sections[0]?.title).toBe('Querying');
    expect(en.sections[0]?.questions[0]?.question).toBe('Question EN?');
    expect(en.sections[0]?.questions[0]?.answer).toBe('Réponse FR');
    expect(() => buildCategoryTree({ categories: [category], sections: [], questions: [question] })).toThrow('Orphaned');
  });

  it('keeps the prerendered tree when authoritative rows have not changed', async () => {
    const snapshot = { categories: [category], sections: [section], questions: [question] };
    const client = {
      from: (table: keyof typeof snapshot) => ({
        select: () => ({
          order: () => ({
            order: () => ({
              range: async () => ({ data: snapshot[table], count: snapshot[table].length, error: null }),
            }),
          }),
        }),
      }),
    };
    TestBed.configureTestingModule({ providers: [
      QuestionsService,
      { provide: PRERENDER_CATALOG, useValue: snapshot },
      { provide: SupabaseClientService, useValue: { client } },
    ] });
    const service = TestBed.inject(QuestionsService);
    const original = service.categoryTree();
    expect(service.loaded()).toBe(true);
    await service.load();
    expect(service.categoryTree()).toBe(original);
  });

  it('skips catalogue downloads when the public snapshot revision matches', async () => {
    const revision = 'a'.repeat(64);
    const snapshot = { categories: [category], sections: [section], questions: [question], revision };
    const from = vi.fn();
    const rpc = vi.fn(async () => ({ data: revision, error: null }));
    TestBed.configureTestingModule({ providers: [
      QuestionsService,
      { provide: PRERENDER_CATALOG, useValue: snapshot },
      { provide: SupabaseClientService, useValue: { client: { from, rpc } } },
    ] });
    const service = TestBed.inject(QuestionsService);
    const original = service.categoryTree();
    await service.load();
    expect(rpc).toHaveBeenCalledWith('catalog_revision');
    expect(from).not.toHaveBeenCalled();
    expect(service.categoryTree()).toBe(original);
    expect(service.error()).toBeNull();
  });

  it.each(['changed', 'unavailable'])('refreshes the full catalogue when the revision is %s', async (condition) => {
    const snapshot = { categories: [category], sections: [section], questions: [question], revision: 'a'.repeat(64) };
    const records: Record<string, unknown[]> = {
      categories: [category], sections: [section], questions: [{ ...question, answer: 'Nouvelle réponse' }],
    };
    const rpc = vi.fn(async () => condition === 'changed'
      ? { data: 'b'.repeat(64), error: null }
      : { data: null, error: { message: 'revision unavailable' } });
    const from = vi.fn((table: string) => ({
      select: () => ({
        order: () => ({
          order: () => ({
            range: async () => ({ data: records[table], count: records[table]?.length, error: null }),
          }),
        }),
      }),
    }));
    TestBed.configureTestingModule({ providers: [
      QuestionsService,
      { provide: PRERENDER_CATALOG, useValue: snapshot },
      { provide: SupabaseClientService, useValue: { client: { from, rpc } } },
    ] });
    const service = TestBed.inject(QuestionsService);
    await service.load();
    expect(from).toHaveBeenCalledTimes(3);
    expect(service.categoryTree()[0]?.sections[0]?.questions[0]?.answer).toBe('Nouvelle réponse');
    expect(service.error()).toBeNull();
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
    const firstTree = service.categoryTree();
    await service.load();
    expect(service.categoryTree()).toBe(firstTree);
    records['questions'] = [{ ...question, answer: 'Réponse actualisée' }];
    await service.load();
    expect(service.categoryTree()[0]?.sections[0]?.questions[0]?.answer).toBe('Réponse actualisée');
    fail = true;
    await service.load();
    expect(service.error()).toBeTruthy();
    expect(service.loading()).toBe(false);
    expect(service.categoryTree()[0]?.sections[0]?.questions.length).toBe(1);
  });
});
