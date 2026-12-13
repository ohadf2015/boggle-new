import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

let mockPro: { hasPro: boolean; loading: boolean; accessTrialExpires?: string | null } = { hasPro: false, loading: false };
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
}));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => mockPro }));
vi.mock('../useBossTry', () => ({ useBossTry: () => ({ tries: { status: 'ready', usedAt: null }, retry: vi.fn() }) }));
vi.mock('../BossPreviewSheet', () => ({
  BossPreviewSheet: ({ bossId, classroomName, onTry }: { bossId: string; classroomName?: string; onTry: (id: string) => void }) => (
    <div data-testid="boss-preview" data-boss={bossId} data-class={classroomName}>
      <button type="button" data-testid="boss-preview-try" onClick={() => onTry(bossId)} />
    </div>
  ),
}));

import { ClassroomBossPicker } from '../ClassroomBossPicker';

describe('ClassroomBossPicker', () => {
  beforeEach(() => {
    mockPro = { hasPro: false, loading: false };
  });

  it('given a free teacher, then only the Lexicon Dragon is pickable and the other nine show a lock with an upgrade link', () => {
    const onChange = vi.fn();
    render(<ClassroomBossPicker value="lexiconDragon" onChange={onChange} />);
    expect(screen.getAllByRole('radio')).toHaveLength(10);
    expect(screen.getByTestId('boss-option-lexiconDragon')).not.toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByTestId('boss-option-msGrammar')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByTestId('boss-picker-pro')).toHaveAttribute('href', '/en/teacher/upgrade');
  });

  it('given a free teacher taps a locked boss, then its preview opens for her class instead of nothing happening', () => {
    const onChange = vi.fn();
    render(<ClassroomBossPicker value="lexiconDragon" onChange={onChange} onTry={vi.fn()} classroomName="7B" />);
    expect(screen.queryByTestId('boss-preview')).toBeNull();
    fireEvent.click(screen.getByTestId('boss-option-msGrammar'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('boss-preview')).toHaveAttribute('data-boss', 'msGrammar');
    expect(screen.getByTestId('boss-preview')).toHaveAttribute('data-class', '7B');
  });

  it('given the teacher takes the free try in the preview, then the try is armed and the sheet closes', () => {
    const onTry = vi.fn();
    render(<ClassroomBossPicker value="lexiconDragon" onChange={vi.fn()} onTry={onTry} />);
    fireEvent.click(screen.getByTestId('boss-option-msGrammar'));
    fireEvent.click(screen.getByTestId('boss-preview-try'));
    expect(onTry).toHaveBeenCalledWith('msGrammar');
    expect(screen.queryByTestId('boss-preview')).toBeNull();
  });

  it('given a free teacher with a try armed, then that boss stays chosen, marked as the free try, and is not reset', () => {
    const onChange = vi.fn();
    render(<ClassroomBossPicker value="msGrammar" tryBossId="msGrammar" onChange={onChange} onTry={vi.fn()} />);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByTestId('boss-option-msGrammar')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('boss-option-msGrammar-try')).toHaveTextContent('classroomBoss.preview.armed');
  });

  it('given the entitlement is still loading, then tapping a locked boss opens nothing', () => {
    mockPro = { hasPro: false, loading: true };
    render(<ClassroomBossPicker value="lexiconDragon" onChange={vi.fn()} onTry={vi.fn()} />);
    fireEvent.click(screen.getByTestId('boss-option-msGrammar'));
    expect(screen.queryByTestId('boss-preview')).toBeNull();
  });

  it('given a teacher in a live access trial, then every boss is pickable like Pro', () => {
    mockPro = { hasPro: false, loading: false, accessTrialExpires: new Date(Date.now() + 86_400_000).toISOString() };
    const onChange = vi.fn();
    render(<ClassroomBossPicker value="lexiconDragon" onChange={onChange} onTry={vi.fn()} />);
    fireEvent.click(screen.getByTestId('boss-option-spellingBee'));
    expect(onChange).toHaveBeenCalledWith('spellingBee');
    expect(screen.queryByTestId('boss-preview')).toBeNull();
  });

  it('given a Pro teacher, then any boss can be picked and no upsell shows', () => {
    mockPro = { hasPro: true, loading: false };
    const onChange = vi.fn();
    render(<ClassroomBossPicker value="lexiconDragon" onChange={onChange} />);
    fireEvent.click(screen.getByTestId('boss-option-spellingBee'));
    expect(onChange).toHaveBeenCalledWith('spellingBee');
    expect(screen.queryByTestId('boss-picker-pro')).toBeNull();
  });

  it('given a Pro teacher, then a line says the boss changes every visit; a free teacher is told that is Pro', () => {
    mockPro = { hasPro: true, loading: false };
    const { unmount } = render(<ClassroomBossPicker value="msGrammar" onChange={vi.fn()} />);
    expect(screen.getByTestId('boss-picker-hint')).toHaveTextContent('classroomBoss.picker.proHint');
    unmount();
    mockPro = { hasPro: false, loading: false };
    render(<ClassroomBossPicker value="lexiconDragon" onChange={vi.fn()} />);
    expect(screen.getByTestId('boss-picker-hint')).toHaveTextContent('classroomBoss.picker.freeHint');
  });

  it('given the entitlement is still loading, then the Pro bosses stay locked and no upsell flashes', () => {
    mockPro = { hasPro: true, loading: true };
    const onChange = vi.fn();
    render(<ClassroomBossPicker value="lexiconDragon" onChange={onChange} />);
    fireEvent.click(screen.getByTestId('boss-option-spellingBee'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByTestId('boss-picker-pro')).toBeNull();
  });

  it('given a free teacher holding a Pro boss (lapsed plan), then the choice falls back to the free boss', () => {
    const onChange = vi.fn();
    render(<ClassroomBossPicker value="spellingBee" onChange={onChange} />);
    expect(onChange).toHaveBeenCalledWith('lexiconDragon');
    expect(screen.getByTestId('boss-option-lexiconDragon')).toHaveAttribute('aria-checked', 'true');
  });
});
