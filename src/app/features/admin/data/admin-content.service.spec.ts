import { TestBed } from '@angular/core/testing';
import { SupabaseClientService } from '@core/services/supabase-client.service';
import { AdminContentService, type CategoryRow } from './admin-content.service';

const rows: CategoryRow[] = [
  { id: 'alpha', title: 'A', color: '', description: '', sort_order: 0 },
  { id: 'beta', title: 'B', color: '', description: '', sort_order: 1 },
];
const impact = { sections: 1, questions: 2, bookmarks: 0, notes: 1, revealed: 0, viewed: 0, revision: 'revision-one' };

describe('AdminContentService', () => {
  let service: AdminContentService;
  const rpc = vi.fn();
  const range = vi.fn();
  const from = vi.fn((table: string) => ({
    select: () => ({
      order: () => ({ order: () => ({ range: (start: number, end: number) => range(table, start, end) }) }),
    }),
  }));

  beforeEach(async () => {
    vi.resetAllMocks();
    range.mockImplementation(async (table: string) => ({ data: table === 'categories' ? rows : [], error: null }));
    TestBed.configureTestingModule({
      providers: [AdminContentService, { provide: SupabaseClientService, useValue: {client: {rpc, from}} }],
    });
    service = TestBed.inject(AdminContentService);
    await service.load();
  });

  it('sends exactly one transactional reorder with expected and desired sibling IDs', async () => {
    rpc.mockResolvedValue({error: null});
    expect(await service.reorder('categories', null, ['alpha', 'beta'], ['beta', 'alpha'])).toBeNull();
    expect(rpc).toHaveBeenCalledExactlyOnceWith('admin_reorder', {
      p_table: 'categories', p_parent_id: null, p_expected_ids: ['alpha', 'beta'], p_ordered_ids: ['beta', 'alpha'],
    });
    expect(service.categories().map(row => [row.id, row.sort_order])).toEqual([['beta', 0], ['alpha', 1]]);
  });

  it('keeps previous order and reports conflict when the reorder is rejected', async () => {
    rpc.mockResolvedValue({error: {code: '40001', message: 'Content order changed'}});
    const error = await service.reorder('categories', null, ['alpha', 'beta'], ['beta', 'alpha']);
    expect(error?.kind).toBe('conflict');
    expect(service.categories().map(row => row.id)).toEqual(['alpha', 'beta']);
  });

  it('fails closed when preview fails or returns malformed counts', async () => {
    rpc.mockResolvedValueOnce({data: null, error: {message: 'denied'}});
    await expect(service.countDependents('category', 'alpha')).rejects.toThrow('denied');
    rpc.mockResolvedValueOnce({data: { sections: 0 }, error: null});
    await expect(service.countDependents('category', 'alpha')).rejects.toThrow();
  });

  it('uses server preview revision and does not delete locally after rejected checked delete', async () => {
    rpc.mockResolvedValueOnce({data: impact, error: null});
    const preview = await service.countDependents('category', 'alpha');
    expect(preview).toEqual(impact);
    rpc.mockResolvedValueOnce({error: {code: '40001', message: 'Impact changed'}});
    const error = await service.deleteChecked('category', 'alpha', preview.revision);
    expect(error?.kind).toBe('conflict');
    expect(rpc).toHaveBeenLastCalledWith('admin_delete_checked', {
      p_kind: 'category', p_id: 'alpha', p_revision: 'revision-one',
    });
    expect(service.categories().map(row => row.id)).toEqual(['alpha', 'beta']);
  });

  it('only changes local content after successful checked deletion', async () => {
    rpc.mockResolvedValue({error: null});
    expect(await service.deleteChecked('category', 'alpha', 'revision-one')).toBeNull();
    expect(service.categories().map(row => row.id)).toEqual(['beta']);
  });
});
