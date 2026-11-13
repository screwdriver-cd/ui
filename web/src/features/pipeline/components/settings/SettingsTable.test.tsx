import { renderWithProviders } from '~/test/render';
import { SettingsTable } from './SettingsTable';

const rows = Array.from({ length: 15 }, (_, i) => ({ id: i + 1, name: `job-${i + 1}` }));
const columns = [{ key: 'name', header: 'Name', render: (r: { name: string }) => r.name }];

describe('SettingsTable selection', () => {
  it('drops selected rows that are not on the visible page', () => {
    const onSelect = vi.fn();

    renderWithProviders(
      <SettingsTable
        id="t"
        rows={rows}
        columns={columns}
        selected={new Set([3, 15])}
        onSelect={onSelect}
        rowLabel={r => r.name}
        emptyText="none"
      />
    );
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect([...(onSelect.mock.calls[0]?.[0] as Set<number>)]).toEqual([3]);
  });
});
