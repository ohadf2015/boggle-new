import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MpNextModeChip } from '../MpNextModeCard';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }) }));

const t = (k: string) => k;

describe('MpNextModeChip', () => {
  it('Given the host, When they tap the small chip, Then a picker opens with exactly the four next modes', () => {
    const onOpenChange = vi.fn();
    render(<MpNextModeChip mode="classic" onChange={vi.fn()} onOpenChange={onOpenChange} t={t} />);
    const chip = screen.getByTestId('mp-next-mode');
    expect(chip.getAttribute('data-mode')).toBe('classic');
    expect(screen.queryByTestId('mp-next-mode-picker')).toBeNull();
    fireEvent.click(within(chip).getByRole('button'));
    const picker = screen.getByTestId('mp-next-mode-picker');
    expect(within(picker).getAllByRole('radio').map((r) => r.getAttribute('data-testid'))).toEqual([
      'mp-next-mode-option-classic',
      'mp-next-mode-option-word-hunt',
      'mp-next-mode-option-wheel-rush',
      'mp-next-mode-option-blast',
    ]);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it('Given the open picker, When the host picks a mode, Then it is chosen and the picker closes', () => {
    const onChange = vi.fn();
    const onOpenChange = vi.fn();
    render(<MpNextModeChip mode="classic" onChange={onChange} onOpenChange={onOpenChange} t={t} />);
    fireEvent.click(within(screen.getByTestId('mp-next-mode')).getByRole('button'));
    fireEvent.click(screen.getByTestId('mp-next-mode-option-blast'));
    expect(onChange).toHaveBeenCalledWith('blast');
    expect(screen.queryByTestId('mp-next-mode-picker')).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('Given a joiner, Then the chip only shows the pick (no picker) and says the host is picking before it lands', () => {
    render(<MpNextModeChip mode={null} t={t} />);
    const chip = screen.getByTestId('mp-next-mode');
    expect(within(chip).queryByRole('button')).toBeNull();
    expect(chip.textContent).toContain('mpUi.results.hostPicking');
  });
});
