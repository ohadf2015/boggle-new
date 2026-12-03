'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { triggerHaptic } from '@/utils/hapticFeedback';
import {
  answerWord, build, buildCost, callWave, createGame, currentPlan, earlyBonus, hone, honeCost, nextWavePreview, questionDue, reinforce, sell, sellValue,
  spawnEnemy, takeBoon, upgrade, upgradeCost, waveCount,
} from '@/shared/td/engine';
import { currentWard, inscribe, runeChoices, strikeTarget } from '@/shared/td/runes';
import { towerStats } from '@/shared/td/stats';
import type { BossKind, Branch, Difficulty, ReinforcementKind, TdEvent, TdState, TowerKind } from '@/shared/td/types';
import type { StageControls } from './stage/TdStage';
import type { CardState } from './TdWordCard';
import { strikeQuestion, type LessonWord } from './tdQuestion';
import { useTdSfx } from './useTdSfx';
import { useTdResult } from './useTdResult';
import { useTdTips } from './useTdTips';

const SLOW_MO = 0.25;
const REVEAL_MS = 1700;
const BANNER_MS = 1100;

export interface TdOptions {
  /** fixed seed for a replayable run; a fresh random one otherwise */
  seed?: number;
  /** dev only: start at this wave with gold to match */
  startWave?: number;
  difficulty?: Difficulty;
  /** dev harness only: exposes the live state on window.__td for scripted checks */
  debug?: boolean;
}

const freshSeed = () => Math.floor(Math.random() * 2 ** 31);

function newGame(words: readonly LessonWord[], { seed, startWave = 1, difficulty }: TdOptions) {
  const s = createGame({ seed: seed ?? freshSeed(), words: words.length, difficulty });
  if (startWave > 1) {
    s.wave = Math.min(startWave, s.plan.length) - 1;
    s.gold += 260 * s.wave;
  }
  return s;
}

function snapshot(s: TdState) {
  const plan = currentPlan(s);
  return {
    gold: s.gold,
    lives: s.lives,
    wave: s.wave,
    waves: waveCount(s),
    phase: s.phase,
    nextWaveIn: s.nextWaveIn,
    earlyBonus: earlyBonus(s),
    meter: Math.min(1, s.meter / s.meterMax),
    locked: s.meterLockedFor > 0,
    strikeReady: questionDue(s),
    preview: nextWavePreview(s),
    /** the ward the rune buttons are built around, so the meaning shown always matches the words offered */
    ward: currentWard(s),
    event: s.phase === 'wave' ? (plan?.event ?? null) : null,
    offer: s.offer,
    shortcut: s.shortcut,
    towers: Object.fromEntries(Object.entries(s.towers).map(([pad, t]) => [pad, t && { ...t }])) as TdState['towers'],
  };
}
export type TdView = ReturnType<typeof snapshot>;

type Banner = { key: number; text: 'wave' | 'boss'; n: number; boss?: BossKind };

export function useTdGame(words: readonly LessonWord[], options: TdOptions = {}) {
  const game = useRef<TdState>(null as unknown as TdState);
  if (!game.current) game.current = newGame(words, options);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [selected, setSelected] = useState<number | null>(null);
  const [card, setCard] = useState<CardState | null>(null);
  const [view, setView] = useState(() => snapshot(game.current));
  const [fx, setFx] = useState({ hurt: 0, coinBump: 0, banner: null as null | Banner });
  const turn = useRef(0);
  const [run, setRun] = useState(0);
  const sfx = useTdSfx();
  const over = view.phase === 'won' || view.phase === 'lost';
  const tips = useTdTips(game, view, view.phase, view.strikeReady && words.length >= 3, paused || over || !!card);
  const result = useTdResult(game, view.phase, run);
  const controls = useRef<StageControls>({ scale: () => 1, selected: null, outbox: [], focus: () => null, highlight: null, vivid: false });
  controls.current.selected = selected;
  controls.current.scale = () => (paused || over || tips.holds ? 0 : card ? SLOW_MO : speed);
  controls.current.focus = () => (card ? strikeTarget(game.current) : null);
  controls.current.highlight = tips.tip?.target ?? null;
  controls.current.vivid = card?.step === 'choose';

  // the slow-motion whoosh follows the word card itself: in when it opens, out when it closes for any reason
  const cardOpen = !!card && !over;
  const wasOpen = useRef(false);
  useEffect(() => {
    if (cardOpen !== wasOpen.current) sfx.play(cardOpen ? 'slowIn' : 'slowOut');
    wasOpen.current = cardOpen;
  }, [cardOpen, sfx]);

  useEffect(() => {
    sfx.setPaused(paused);
  }, [paused, sfx]);

  useEffect(() => {
    if (!options.debug) return undefined;
    const w = window as unknown as { __td?: unknown };
    w.__td = { game, controls, spawn: (kind: Parameters<typeof spawnEnemy>[1], dist: number) => spawnEnemy(game.current, kind, { dist, route: 0 }) };
    return () => {
      delete w.__td;
    };
  }, [options.debug]);

  const sync = useCallback(() => setView(snapshot(game.current)), []);

  useEffect(() => {
    const timer = window.setInterval(sync, 250);
    return () => window.clearInterval(timer);
  }, [sync]);

  const showBanner = useCallback((text: 'wave' | 'boss', n: number, boss?: BossKind) => {
    const key = performance.now();
    setFx((f) => ({ ...f, banner: { key, text, n, boss } }));
    window.setTimeout(() => setFx((f) => (f.banner?.key === key ? { ...f, banner: null } : f)), BANNER_MS);
  }, []);

  const onEvents = useCallback(
    (events: TdEvent[]) => {
      sfx.onEvents(events);
      for (const e of events) {
        if (e.type === 'leak') {
          setFx((f) => ({ ...f, hurt: f.hurt + 1 }));
          triggerHaptic('error');
        } else if (e.type === 'waveStart') showBanner('wave', e.wave);
        else if (e.type === 'boss') showBanner('boss', 0, e.kind);
        else if (e.type === 'meterFull') triggerHaptic('light');
        else if (e.type === 'won' || e.type === 'lost') setCard(null);
      }
      sync();
    },
    [sfx, sync, showBanner],
  );

  const onCoin = useCallback(() => {
    setFx((f) => ({ ...f, coinBump: f.coinBump + 1 }));
    sfx.play('coinCollect', 60, 0.4);
  }, [sfx]);

  const act = (ok: boolean, sound: Parameters<typeof sfx.play>[0]) => {
    if (ok) {
      sfx.play(sound);
      triggerHaptic('light');
    } else sfx.play('wordRejected', 150);
    sync();
    return ok;
  };

  const onPadTap = useCallback(
    (pad: number | null) => {
      sfx.play('buttonClick', 60, 0.4);
      setSelected((cur) => (pad === cur ? null : pad));
    },
    [sfx],
  );

  const now = () => game.current;
  const outbox = () => controls.current.outbox;
  const tower = selected === null ? undefined : view.towers[selected];
  return {
    game,
    controls,
    view,
    fx,
    card: over ? null : card,
    paused,
    speed,
    selected,
    tips,
    result,
    run,
    sfx,
    onEvents,
    onCoin,
    onPadTap,
    tower,
    stats: tower ? towerStats(game.current, tower) : null,
    runeChoices: selected === null || !tower ? [] : runeChoices(game.current, selected),
    buildCost: (kind: TowerKind) => buildCost(game.current, kind),
    upgradeCost: (branch: Branch = 0) => upgradeCost(tower, branch),
    sellValue: sellValue(tower),
    honeCost: honeCost(tower),
    togglePause: () => setPaused((p) => !p),
    toggleSpeed: () => setSpeed((v) => (v === 1 ? 2 : 1)),
    closeSheet: () => setSelected(null),
    build: (kind: TowerKind) => selected !== null && act(build(now(), selected, kind, outbox()), 'tileAppear') && setSelected(null),
    upgrade: (branch: Branch = 0) => selected !== null && act(upgrade(now(), selected, branch, outbox()), 'upgradePurchase'),
    hone: () => selected !== null && act(hone(now(), selected, outbox()), 'upgradePurchase'),
    sell: () => selected !== null && act(sell(now(), selected), 'coinCascade') && setSelected(null),
    inscribe: (word: number) => selected !== null && act(inscribe(now(), selected, word), 'combo'),
    takeBoon: (i: number) => act(takeBoon(now(), i), 'upgrade'),
    callWave: () => act(callWave(now(), outbox()), 'drillStart'),
    /** The player chooses when to strike: the game drops into slow motion behind the question. */
    strike: () => {
      if (card || !questionDue(now()) || words.length < 3) return;
      const q = strikeQuestion(words, now(), turn.current++);
      setCard({ step: 'ask', word: q.index, answer: q.answer, choices: q.choices, wrong: null, reveal: false });
    },
    pick: (choice: string) => {
      if (!card || card.step !== 'ask' || card.reveal || over) return;
      const right = choice === card.answer.word;
      answerWord(now(), right, card.word, outbox());
      sfx.play(right ? 'wordAccepted' : 'wordRejected');
      triggerHaptic(right ? 'success' : 'error');
      if (right) setCard({ step: 'choose' });
      else {
        setCard({ ...card, wrong: choice, reveal: true });
        window.setTimeout(() => setCard(null), REVEAL_MS);
      }
      sync();
    },
    reinforce: (kind: ReinforcementKind) => {
      if (over) return;
      if (reinforce(now(), kind, outbox())) setCard(null);
      sync();
    },
    restart: () => {
      game.current = newGame(words, { ...options, seed: options.seed === undefined ? undefined : options.seed + 1 });
      turn.current = 0;
      sfx.reset();
      setRun((r) => r + 1);
      setCard(null);
      setSelected(null);
      setPaused(false);
      setFx({ hurt: 0, coinBump: 0, banner: null });
      sync();
    },
  };
}
