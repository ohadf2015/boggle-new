import { describe, it, expect } from 'vitest';
import { build, createGame, spawnEnemy, upgrade } from '@/shared/td/engine';
import { NEIGHBOURS } from '@/shared/td/map';
import type { TdState } from '@/shared/td/types';
import { TIPS, TIPS_KEY, dueTip, tipStore, type TipId, BOSS_TIP_DIST } from '../tdTips';

const fresh = (words = 8) => createGame({ seed: 2, words });
const none = new Set<TipId>();
const allBut = (id: TipId) => new Set(TIPS.filter((t) => t !== id));

describe('mini tutorials: one idea at the moment it matters', () => {
  it('Given a brand new run, then the first tip is where to build, pointing at a real pad', () => {
    const tip = dueTip(fresh(), none, { strikeReady: false });
    expect(tip?.id).toBe('build');
    expect(tip && 'pad' in tip.target).toBe(true);
  });

  it('Given the build tip was seen, then it never comes back', () => {
    expect(dueTip(fresh(), new Set<TipId>(['build']), { strikeReady: false })?.id).not.toBe('build');
  });

  it('Given one tower and gold for a neighbour, then the combo tip points at a free neighbour pad', () => {
    const s = fresh();
    build(s, 0, 'arrow');
    const tip = dueTip(s, allBut('combo'), { strikeReady: false });
    expect(tip?.id).toBe('combo');
    const pad = (tip!.target as { pad: number }).pad;
    expect(NEIGHBOURS[0]).toContain(pad);
    expect(s.towers[pad]).toBeUndefined();
  });

  it('Given a tower and gold for its upgrade, then the upgrade tip points at it', () => {
    const s = fresh();
    build(s, 3, 'arrow');
    s.gold = 500;
    const tip = dueTip(s, allBut('upgrade'), { strikeReady: false });
    expect(tip).toEqual({ id: 'upgrade', target: { pad: 3 } });
  });

  it('Given a tier-2 tower and gold for a branch, then the branch tip points at it', () => {
    const s = fresh();
    s.gold = 2000;
    build(s, 3, 'arrow');
    upgrade(s, 3);
    expect(dueTip(s, allBut('branch'), { strikeReady: false })).toEqual({ id: 'branch', target: { pad: 3 } });
  });

  it('Given a warded wave coming and a tower standing, then the ward tip points at the wave panel', () => {
    const s = fresh();
    build(s, 0, 'arrow');
    s.wave = 1;
    expect(dueTip(s, allBut('ward'), { strikeReady: false })?.target).toEqual({ ui: 'ward' });
  });

  it('Given no lesson words, then the ward and strike tips never show', () => {
    const s = fresh(0);
    build(s, 0, 'arrow');
    s.wave = 1;
    expect(dueTip(s, allBut('ward'), { strikeReady: true })).toBeNull();
  });

  it('Given a full meter, then the strike tip points at the strike button', () => {
    const s = fresh();
    build(s, 0, 'arrow');
    expect(dueTip(s, allBut('strike'), { strikeReady: true })).toEqual({ id: 'strike', target: { ui: 'strike' } });
  });

  it('Given a boss that has walked onto the map, then the boss tip points at it, but not while it is still at the spawn', () => {
    const s: TdState = fresh();
    s.phase = 'wave';
    const boss = spawnEnemy(s, 'golem');
    expect(dueTip(s, allBut('boss'), { strikeReady: false })).toBeNull();
    boss.dist = BOSS_TIP_DIST + 1;
    expect(dueTip(s, allBut('boss'), { strikeReady: false })).toEqual({ id: 'boss', target: { enemy: boss.id } });
  });

  it('Given every tip seen, then nothing shows', () => {
    const s = fresh();
    expect(dueTip(s, new Set(TIPS), { strikeReady: true })).toBeNull();
  });
});

describe('tip seen-state storage', () => {
  const mem = (raw?: string) => {
    const data: Record<string, string> = raw === undefined ? {} : { [TIPS_KEY]: raw };
    return { data, getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v) };
  };

  it('Given a tip marked seen, then a new store on the same device remembers it', () => {
    const m = mem();
    tipStore(m).mark('build');
    expect(tipStore(m).seen().has('build')).toBe(true);
  });

  it('Given corrupt data or unknown ids, then they are ignored', () => {
    expect([...tipStore(mem('{bad')).seen()]).toEqual([]);
    expect([...tipStore(mem(JSON.stringify(['build', 'nope', 3]))).seen()]).toEqual(['build']);
  });

  it('Given storage that throws, then marking still works for this session', () => {
    const s = tipStore({ getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('y'); } });
    s.mark('combo');
    expect(s.seen().has('combo')).toBe(true);
  });

  it('Given a replay request, then every tip shows again', () => {
    const m = mem();
    const s = tipStore(m);
    s.mark('build');
    s.reset();
    expect(tipStore(m).seen().size).toBe(0);
  });
});
