import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ParentShareLink } from '../ParentShareLink';

const trackResultsAction = vi.hoisted(() => vi.fn());
vi.mock('../trackResultsAction', () => ({ trackResultsAction }));

describe('<ParentShareLink>', () => {
  it('Given a Pro teacher, Then it opens the parent reports in a new tab, so the live room stays up', () => {
    render(<ParentShareLink language="en" label="Share with parents" />);
    const link = screen.getByTestId('edu-results-parent-share');
    expect(link).toHaveAttribute('href', '/en/teacher/reports');
    expect(link).toHaveAttribute('target', '_blank');
    link.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(link);
    expect(trackResultsAction).toHaveBeenCalledWith('share_parents', 'projector');
  });
});
