/**
 * LessonPicker `compact`: a dialog picker must fit without an inner scroll, so the list is paged, not scrolled.
 */
import { render, screen, fireEvent, within } from '@testing-library/react';
import { LessonPicker } from '../LessonPicker';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, a?: unknown) => (typeof a === 'string' ? a : k), language: 'en', dir: 'ltr' }),
}));

const lesson = (n: number) =>
  ({ id: `l${n}`, name: `List ${n}`, description: `About ${n}`, language: 'en', words: [{ word: 'cat' }] }) as never;
const many = Array.from({ length: 14 }, (_, i) => lesson(i + 1));

describe('LessonPicker (compact, paged)', () => {
  it('Given more lists than a page, Then only one page of cards shows, with a page indicator', () => {
    render(<LessonPicker mode="multi" compact lessons={many} selectedIds={[]} onChange={vi.fn()} />);
    expect(screen.getAllByRole('checkbox')).toHaveLength(6);
    expect(screen.getByTestId('lesson-picker-pager')).toHaveTextContent('1');
  });

  it('When next is pressed, Then the next page of lists shows', () => {
    render(<LessonPicker mode="multi" compact lessons={many} selectedIds={[]} onChange={vi.fn()} />);
    fireEvent.click(screen.getByTestId('lesson-picker-next'));
    expect(screen.getByRole('checkbox', { name: /List 7/ })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: /List 1\b/ })).toBeNull();
  });

  it('Given a compact card, Then the description is not shown (one dense line per list)', () => {
    render(<LessonPicker mode="multi" compact lessons={many.slice(0, 3)} selectedIds={[]} onChange={vi.fn()} />);
    expect(screen.queryByText('About 1')).toBeNull();
  });

  it('Given few lists, Then there is no pager', () => {
    render(<LessonPicker mode="multi" compact lessons={many.slice(0, 4)} selectedIds={[]} onChange={vi.fn()} />);
    expect(screen.queryByTestId('lesson-picker-pager')).toBeNull();
  });

  it('When the search changes, Then paging restarts from the first page', () => {
    render(<LessonPicker mode="multi" compact lessons={many} selectedIds={[]} onChange={vi.fn()} />);
    fireEvent.click(screen.getByTestId('lesson-picker-next'));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'List 1' } });
    const boxes = within(screen.getByRole('group')).getAllByRole('checkbox');
    expect(boxes[0]).toHaveAccessibleName(/List 1/);
  });

  it('Given the default (non-compact) picker, Then every list shows with no pager', () => {
    render(<LessonPicker mode="multi" lessons={many} selectedIds={[]} onChange={vi.fn()} />);
    expect(screen.getAllByRole('checkbox')).toHaveLength(14);
    expect(screen.queryByTestId('lesson-picker-pager')).toBeNull();
  });
});
