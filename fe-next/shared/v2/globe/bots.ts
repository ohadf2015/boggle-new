/** How bots play World Clash: they look for a while, run a finger over a real word, and lift it. */
import type { Persona } from '../personas';
import type { Table } from '../rules';
import type { GlobeGame } from './game';
import { TILES, TILE_COUNT } from './grid';
import type { Lexicon } from './lexicon';

/** Time a bot's finger spends on one tile. */
const STEP_MS = 230;
/** People get this long to reach a new star before any bot goes for it. */
const STAR_HEADSTART_MS = 7000;

interface Mind {
  /** When it starts on its next word. */
  nextAt: number;
  path: number[] | null;
  startedAt: number;
}

export class GlobeBots {
  private readonly minds = new Map<string, Mind>();

  constructor(private readonly game: GlobeGame, private readonly lexicon: Lexicon, private readonly table: Table) {}

  /** Slow thinkers find longer words. */
  private pause(p: Persona): number {
    return (4400 + p.pace * 260) * (0.65 + this.table.rng() * 0.75);
  }

  tick(t: number): void {
    const { game, table } = this;
    for (const player of table.players()) {
      if (!player.bot) continue;
      const me = game.sideOf(player.id);
      const side = game.sides[me];
      if (!side) continue;
      let mind = this.minds.get(player.id);
      if (!mind) this.minds.set(player.id, (mind = { nextAt: t + 1500 + this.pause(player.bot) * 0.5, path: null, startedAt: 0 }));

      if (!mind.path) {
        if (t < mind.nextAt) continue;
        mind.path = this.look(player.bot, me, t);
        mind.startedAt = t;
        if (!mind.path) mind.nextAt = t + 900;
        continue;
      }
      // Somebody was faster, or a person has a finger there: let it go.
      const { path } = mind;
      const steps = Math.min(path.length, 1 + Math.floor((t - mind.startedAt) / STEP_MS));
      if (!this.lexicon.has(game.spell(path)) || path.some((i) => game.isTouched(i, me))) {
        game.setTrace(side, []);
        mind.path = null;
        mind.nextAt = t + 1200;
        continue;
      }
      if (steps > side.trace.length) game.setTrace(side, path.slice(0, steps));
      if (t - mind.startedAt < path.length * STEP_MS + 260) continue;
      game.claim(side, path, t);
      game.setTrace(side, []);
      mind.path = null;
      mind.nextAt = t + this.pause(player.bot);
    }
  }

  private look(p: Persona, me: number, t: number): number[] | null {
    const { game } = this;
    const { rng } = this.table;
    let most = 3 + (rng() < 0.25 + p.skill * 0.6 ? 1 : 0) + (rng() < p.skill * 0.35 ? 1 : 0);
    // One star a bot: a bot with two of them owns half the globe, and that's no fun to play against.
    const star = game.star !== null && !game.sides[me].stars && t - game.starAt > STAR_HEADSTART_MS;
    const spots = this.targets(me, star);
    for (let n = 0; n < 16; n++) {
      if (n === 8) most = 4;
      const from = spots.length ? spots[Math.floor(rng() * spots.length)] : Math.floor(rng() * TILE_COUNT);
      const path = this.lexicon.find(from, game.letters, most, rng, (word, way) =>
        !game.sides[me].used.has(word) && (star || !way.includes(game.star ?? -1)) && way.some((i) => game.own[i] !== me) && !way.some((i) => game.isTouched(i, me)));
      if (path) return path;
    }
    return null;
  }

  /** Mostly their own border; now and then the star, or whoever is ahead. */
  private targets(me: number, star: boolean): number[] {
    const { game } = this;
    const roll = this.table.rng();
    if (star && game.star !== null && roll < 0.22) return [game.star, ...TILES[game.star].near];
    if (roll < 0.5) {
      const first = game.sides.reduce((a, s, i) => (i !== me && s.land > (game.sides[a]?.land ?? -1) ? i : a), -1);
      if (first >= 0 && game.sides[first].land > game.sides[me].land) return game.own.flatMap((o, i) => (o === first ? [i] : []));
    }
    return game.own.flatMap((o, i) => (o !== me && TILES[i].near.some((n) => game.own[n] === me) ? [i] : []));
  }
}
