import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { WonderRegistry } from '@civ-clone/core-wonder/WonderRegistry';
import Advance from '@civ-clone/core-science/Advance';
import Player from '@civ-clone/core-player/Player';
/** What a random theft reads. Each defaults to its registry's instance. */
export interface TheftDependencies {
  cityImprovementRegistry?: CityImprovementRegistry;
  clientRegistry?: ClientRegistry;
  gameDifficultyRegistry?: GameDifficultyRegistry;
  playerResearchRegistry?: PlayerResearchRegistry;
  wonderRegistry?: WonderRegistry;
}
/** The advances a thief wants in a space race: those the spaceship's three groups of parts need, and Fusion Power. */
export declare const spaceshipAdvances: (typeof Advance)[];
/**
 * Whether a space race is on: anyone has ever built the Apollo Program (a lost one counts: `wonder_city != -1`), or a
 *  person knows Space Flight. The original's "bloodlust" rule, which has no race, isn't offered here.
 */
export declare const spaceRaceActive: ({
  cityImprovementRegistry,
  clientRegistry,
  playerResearchRegistry,
  wonderRegistry,
}?: TheftDependencies) => boolean;
/**
 * The advance a random theft takes: with no space race, the first `thief` could take, walking `theftOrder` on and round
 *  from a drawn slot. In a race the walk goes on to the first of `spaceshipAdvances`; with none to take, it has gone all
 *  the way round, and the thief is left with the last it passed. A computer player below Prince takes the first
 *  whatever the race. `null` when there's nothing to take. One draw, always made.
 */
export declare const randomTheft: (
  thief: Player,
  victim: Player,
  randomNumberGenerator: () => number,
  dependencies?: TheftDependencies
) => typeof Advance | null;
export default randomTheft;
