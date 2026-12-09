/**
 * A practice tile has to read as a *control* before it reads as a picture.
 *
 * The contrast rule for this module (design addendum, 2026-09-11) is that a
 * tappable thing must differ from the surface around it by its own fill or by
 * a >=3:1 border — not by its contents. The first cut of this tile painted the
 * button itself `bg-neo-navy` on a navy grid and let a child span carry the
 * accent colour, which meant an automated audit measured navy-on-navy (1.2:1)
 * and flagged all fourteen tiles even though a human could see the art.
 *
 * These tests pin the fix at the level the audit measures it: the *button's
 * own* class carries the accent, and a locked tile that keeps the navy fill
 * carries a light border instead.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import toast from 'react-hot-toast';
import PracticePickerTile from './PracticePickerTile';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { useExperiment } from '@/hooks/useExperiment';
import type { PracticeTile } from '@/lib/education/practicePicker';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key}(${Object.values(params).join(',')})` : key,
    language: 'en',
    dir: 'ltr',
  }),
}));

vi.mock('react-hot-toast', () => ({ default: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/hooks/useExperiment', () => ({ useExperiment: vi.fn(() => ({ variant: 'control', trackExposure: vi.fn() })) }));

const tile = (over: Partial<PracticeTile> = {}): PracticeTile =>
  ({
    id: 'matching',
    mode: 'matching',
    titleKey: 'education.practicePicker.modes.matching',
    skillKey: 'education.practicePicker.skills.matching',
    ready: true,
    count: 12,
    countKind: 'words',
    sessions: 0,
    ...over,
  }) as PracticeTile;

describe('PracticePickerTile contrast', () => {
  it('reads as a control against the navy grid without borrowing the accent', () => {
    render(<PracticePickerTile tile={tile()} onSelect={vi.fn()} />);
    const button = screen.getByTestId('practice-tile-matching');
    // ONE card style for every tile: navy-light fill, 3px cream edge. The hero
    // owns the screen's accent fill, so four posters never put four accents up.
    expect(button.className).toContain('bg-edu-surface');
    expect(button.className).toContain('border-edu-line');
    expect(button.className).toContain('border-[3px]');
  });

  it('keeps the mode colour as a rail so the tiles stay colour-coded', () => {
    render(<PracticePickerTile tile={tile()} onSelect={vi.fn()} />);
    const rail = screen.getByTestId('practice-tile-matching').querySelector('[data-tile-rail]');
    expect(rail?.className).toContain('bg-neo-lime');
  });

  it('shows the whole sticker above the name band, sized by the card, not a fixed chip', () => {
    render(<PracticePickerTile tile={tile({ id: 'blitz', mode: 'blitz' })} onSelect={vi.fn()} />);
    const art = screen.getByTestId('practice-tile-art-blitz');
    expect(art).toHaveAttribute('src', '/mascot/teacher/practice/blitz.webp');
    expect(art.className).toContain('object-contain');
    const frame = art.closest('[data-art-frame]')!;
    expect(frame.className).toContain('flex-1');
    expect(frame.className).not.toContain('absolute');
  });

  it('washes the art plate in the mode colour so the poster is not an empty cream box', () => {
    render(<PracticePickerTile tile={tile()} onSelect={vi.fn()} />);
    const tint = screen.getByTestId('practice-tile-matching').querySelector('[data-art-tint]');
    expect(tint?.className).toContain('bg-neo-lime');
  });

  it('lays out as a row from lg up so the desktop side column is dense, not a stack of tall cards', () => {
    render(<PracticePickerTile tile={tile()} onSelect={vi.fn()} />);
    expect(screen.getByTestId('practice-tile-matching').className).toContain('lg:flex-row');
  });

  it('gives a locked tile no colour wash', () => {
    vi.mocked(useExperiment).mockReturnValue({ variant: 'control', trackExposure: vi.fn() });
    render(<PracticePickerTile tile={tile({ ready: false })} onSelect={vi.fn()} />);
    expect(screen.getByTestId('practice-tile-matching').querySelector('[data-art-tint]')).toBeNull();
  });

  it('keeps a locked tile bordered so it still reads as a control', () => {
    vi.mocked(useExperiment).mockReturnValue({ variant: 'control', trackExposure: vi.fn() });
    render(
      <PracticePickerTile
        tile={tile({ id: 'vocab_focus:synonym', mode: 'vocab_focus', ready: false })}
        onSelect={vi.fn()}
      />
    );
    const button = screen.getByTestId('practice-tile-vocab_focus:synonym');
    // Cream on navy measures 16.8:1; the black edge the tile used to carry
    // measures 1.23:1 and reads as no edge at all.
    expect(button.className).toContain('border-edu-line');
    expect(button.className).not.toContain('opacity-');
    expect(button.className).toContain('border-[3px]');
  });
});

describe('PracticePickerTile locked-tile feedback experiment (exp-edu-locked-tile-feedback-v1)', () => {
  const lockedTile = tile({ id: 'vocab_focus:synonym', mode: 'vocab_focus', ready: false });

  it('control: a locked tile stays natively disabled, no toast', () => {
    vi.mocked(useExperiment).mockReturnValue({ variant: 'control', trackExposure: vi.fn() });
    const onSelect = vi.fn();
    render(<PracticePickerTile tile={lockedTile} onSelect={onSelect} />);
    const button = screen.getByTestId('practice-tile-vocab_focus:synonym');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(toast).not.toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('feedback: tapping a locked tile toasts the unlock reason and reports it, never opens the mode', () => {
    vi.mocked(useExperiment).mockReturnValue({ variant: 'feedback', trackExposure: vi.fn() });
    const onSelect = vi.fn();
    render(<PracticePickerTile tile={lockedTile} onSelect={onSelect} />);
    const button = screen.getByTestId('practice-tile-vocab_focus:synonym');
    expect(button).not.toBeDisabled();
    fireEvent.click(button);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
    expect(trackGrowthEvent).toHaveBeenCalledWith(
      'practice_tile_locked_tapped',
      expect.objectContaining({ tileId: 'vocab_focus:synonym', mode: 'vocab_focus' })
    );
  });

  it('feedback: a ready tile still opens the mode normally, no toast', () => {
    vi.mocked(useExperiment).mockReturnValue({ variant: 'feedback', trackExposure: vi.fn() });
    const onSelect = vi.fn();
    const readyTile = tile();
    render(<PracticePickerTile tile={readyTile} onSelect={onSelect} />);
    fireEvent.click(screen.getByTestId('practice-tile-matching'));
    expect(onSelect).toHaveBeenCalledWith(readyTile);
    expect(toast).not.toHaveBeenCalled();
  });
});
