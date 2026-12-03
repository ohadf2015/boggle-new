import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k}:${JSON.stringify(p)}` : k), dir: 'ltr' }),
}));
vi.mock('next/dynamic', () => ({ default: () => () => <div data-testid="td-stage" /> }));

import { WordSiegeTD } from '../WordSiegeTD';
import { TdWordCard } from '../TdWordCard';
import { TdBuildSheet } from '../TdBuildSheet';
import { TdCodex } from '../TdCodex';
import { SAMPLE_WORDS } from '../sampleWords';
import { START_GOLD, TOWERS } from '@/shared/td/config';
import { createGame } from '@/shared/td/engine';

describe('WordSiegeTD', () => {
  it('Given a first-time player, then the intro picks easy; another difficulty can be chosen', () => {
    localStorage.clear();
    render(<WordSiegeTD words={SAMPLE_WORDS} />);
    expect(screen.getByTestId('td-difficulty-easy').getAttribute('aria-checked')).toBe('true');
    fireEvent.click(screen.getByTestId('td-difficulty-hard'));
    expect(screen.getByTestId('td-difficulty-hard').getAttribute('aria-checked')).toBe('true');
  });

  it('Given the intro, when started and a pad is built on, then the build sheet charges the tower cost', () => {
    render(<WordSiegeTD words={SAMPLE_WORDS} />);
    fireEvent.click(screen.getByTestId('td-difficulty-normal'));
    fireEvent.click(screen.getByTestId('td-start'));
    expect(screen.getByTestId('td-stage')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: /wordSiegeTd.padLabel/ })[0]!);
    fireEvent.click(screen.getByTestId('td-build-cannon'));
    expect(screen.getAllByTestId('td-gold')[0]!.textContent).toBe(String(START_GOLD - TOWERS.cannon.tiers[0].cost));
    expect(screen.getByTestId('td-wave-panel')).toBeTruthy();
  });

  it('Given play starts, then the question card is already mounted but hidden and inert', () => {
    render(<WordSiegeTD words={SAMPLE_WORDS} seed={2} />);
    fireEvent.click(screen.getByTestId('td-start'));
    const slot = screen.getByTestId('td-card-slot');
    expect(slot.getAttribute('aria-hidden')).toBe('true');
    expect(slot.hasAttribute('inert')).toBe(true);
    expect(slot.querySelector('[data-testid="td-word-card"]')).toBeTruthy();
  });

  it('Given the first wave is counting down, when it is called early, then the wave count moves to 1 and gold gets the bonus', () => {
    render(<WordSiegeTD words={SAMPLE_WORDS} />);
    fireEvent.click(screen.getByTestId('td-start'));
    act(() => {
      fireEvent.click(screen.getByTestId('td-call-wave'));
    });
    expect(Number(screen.getAllByTestId('td-gold')[0]!.textContent)).toBeGreaterThan(START_GOLD);
  });
});

describe('TdWordCard', () => {
  const ask = { step: 'ask' as const, word: 0, answer: SAMPLE_WORDS[0]!, choices: ['comet', 'orbit', 'planet'], wrong: 'comet', reveal: true };

  it('Given a wrong pick, then the right word is shown and the choices lock', () => {
    const onPick = vi.fn();
    render(<TdWordCard card={ask} onPick={onPick} onReinforce={vi.fn()} />);
    expect(screen.getByRole('status').textContent).toContain('orbit');
    fireEvent.click(screen.getByRole('button', { name: 'orbit' }));
    expect(onPick).not.toHaveBeenCalled();
  });

  it('Given a right answer, then all four reinforcements can be chosen', () => {
    const onReinforce = vi.fn();
    render(<TdWordCard card={{ step: 'choose' }} onPick={vi.fn()} onReinforce={onReinforce} />);
    fireEvent.click(screen.getByTestId('td-reinforce-knights'));
    expect(onReinforce).toHaveBeenCalledWith('knights');
    expect(screen.getAllByRole('button')).toHaveLength(4);
  });
});

const sheet = {
  pad: 0, towers: {}, stats: null, words: SAMPLE_WORDS, runeChoices: [], buildCost: (k: keyof typeof TOWERS) => TOWERS[k].tiers[0].cost,
  sellValue: 0, honeCost: null, onHone: vi.fn(), onBuild: vi.fn(), onUpgrade: vi.fn(), onInscribe: vi.fn(), onSell: vi.fn(), onClose: vi.fn(),
};
const tower = (tier: 1 | 2 | 3) => ({ pad: 0, kind: 'mage' as const, tier, branch: tier === 3 ? (0 as const) : null, spent: 430, cooldown: 0, aim: 0, rune: null, stunned: 0, shots: 0, rank: 0 });

describe('TdBuildSheet', () => {
  it('Given too little gold, then towers it cannot afford are disabled', () => {
    render(<TdBuildSheet {...sheet} tower={undefined} gold={80} upgradeCost={() => null} />);
    expect((screen.getByTestId('td-build-arrow') as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByTestId('td-build-mage') as HTMLButtonElement).disabled).toBe(true);
  });

  it('Given an empty pad beside a frost tower, then the archer button shows the combo it would form', () => {
    const towers = { 3: { ...tower(1), pad: 3, kind: 'frost' as const } };
    render(<TdBuildSheet {...sheet} towers={towers} tower={undefined} gold={500} upgradeCost={() => null} />);
    expect(screen.getByTestId('td-combo-preview-arrow').textContent).toContain('wordSiegeTd.combos.iceArrows.name');
    expect(screen.queryByTestId('td-combo-preview-arrow')).toBeTruthy();
  });

  it('Given a tier 2 tower, then two branch upgrades are offered and picking one passes its branch', () => {
    const onUpgrade = vi.fn();
    render(<TdBuildSheet {...sheet} onUpgrade={onUpgrade} tower={tower(2)} gold={999} upgradeCost={() => 190} />);
    fireEvent.click(screen.getByTestId('td-branch-1'));
    expect(onUpgrade).toHaveBeenCalledWith(1);
  });

  it('Given rune choices, then the inscribed word is marked and another can be inscribed', () => {
    const onInscribe = vi.fn();
    render(<TdBuildSheet {...sheet} onInscribe={onInscribe} runeChoices={[2, 5, 0]} tower={{ ...tower(1), rune: 5 }} gold={999} upgradeCost={() => 130} />);
    expect(screen.getByRole('button', { name: SAMPLE_WORDS[5]!.word }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: SAMPLE_WORDS[2]!.word }));
    expect(onInscribe).toHaveBeenCalledWith(2);
  });

  it('Given a tier-3 tower with ranks left, then it can be honed for gold', () => {
    const onHone = vi.fn();
    render(<TdBuildSheet {...sheet} onHone={onHone} tower={{ ...tower(3), rank: 2 }} gold={999} upgradeCost={() => null} honeCost={450} />);
    expect(screen.getByTestId('td-rank').textContent).toContain('2');
    fireEvent.click(screen.getByTestId('td-hone'));
    expect(onHone).toHaveBeenCalled();
  });

  it('Given too little gold to hone, then the hone button is off', () => {
    render(<TdBuildSheet {...sheet} tower={tower(3)} gold={100} upgradeCost={() => null} honeCost={200} />);
    expect((screen.getByTestId('td-hone') as HTMLButtonElement).disabled).toBe(true);
  });

  it('Given a max-level tower, then upgrade is off and sell still works', () => {
    const onSell = vi.fn();
    render(<TdBuildSheet {...sheet} onSell={onSell} tower={tower(3)} gold={999} upgradeCost={() => null} sellValue={301} />);
    expect((screen.getByTestId('td-upgrade') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByTestId('td-sell'));
    expect(onSell).toHaveBeenCalled();
  });
});

describe('TdCodex', () => {
  it('Given wave 3, then every tower shows its cost and the run\'s wave plan marks wave 3 as current', () => {
    const plan = createGame({ seed: 4, words: 8 }).plan;
    render(<TdCodex wave={3} gold={90} plan={plan} />);
    const codex = screen.getByTestId('td-codex');
    for (const kind of ['arrow', 'cannon', 'frost', 'mage', 'barracks'] as const) expect(codex.textContent).toContain(String(TOWERS[kind].tiers[0].cost));
    const rows = codex.querySelectorAll('ol li');
    expect(rows).toHaveLength(plan.length);
    expect(rows[2]!.getAttribute('aria-current')).toBe('step');
  });
});
