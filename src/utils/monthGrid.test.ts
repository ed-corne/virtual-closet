import { buildMonthGrid } from './monthGrid';

describe('buildMonthGrid', () => {
  it('starts the week on Monday', () => {
    const weeks = buildMonthGrid(2026, 11);
    expect(weeks[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
    expect(weeks.at(-1)).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', null, null, null]);
  });

  it('includes the leap day', () => {
    expect(buildMonthGrid(2028, 1).flat()).toContain('2028-02-29');
  });
});
