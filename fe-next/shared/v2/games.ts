/** Every game a room can play. A new one needs a line here, a `Show` on the stage and its words in `strings`. */
import { BlastGame, type BlastDeps } from './blast/game';
import { RunGame } from './blast/run';
import { ClassicGame } from './classic/game';
import { GlobeGame, type GlobeDeps } from './globe/game';
import { HuntGame } from './hunt/game';
import { RarestFlow } from './rarest/flow';
import type { RarestDeps } from './rarest/game';
import type { Game, Table } from './rules';
import type { GameId, PhaseName } from './types';

export type GameDeps = RarestDeps & GlobeDeps & BlastDeps;

/** `seen`: clues of the last game, so a rematch asks something else. */
export const START: Record<GameId, (deps: GameDeps, table: Table, seen: Set<string>) => Game> = {
  classic: (deps, table) => new ClassicGame(deps, table),
  hunt: (deps, table) => new HuntGame(deps, table),
  rarest: (deps, table, seen) => new RarestFlow(deps, table, seen),
  globe: (deps, table) => new GlobeGame(deps, table),
  blast: (deps, table) => new BlastGame(deps, table),
  run: (deps, table) => new RunGame(deps, table),
};

/** While one of these runs, a newcomer to a drop-in game plays along at once. */
export const OPEN_PHASES: ReadonlySet<PhaseName> = new Set(['countdown', 'grab', 'blast', 'find', 'hunt', 'dig']);
