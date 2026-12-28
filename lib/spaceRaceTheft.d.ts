import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import Advance from '@civ-clone/core-science/Advance';
import Dependencies from '@civ-clone/civ2-diplomacy/lib/Dependencies';
import Player from '@civ-clone/core-player/Player';
/** What a random theft reads: without `diplomacy` (civ2-diplomacy's `dependenciesOf(game)`), no race is ever on. */
export interface TheftDependencies {
  diplomacy?: Dependencies;
  playerResearchRegistry?: PlayerResearchRegistry;
}
/** The advances a thief wants in a space race: those the spaceship's three groups of parts need, and Fusion Power. */
export declare const spaceshipAdvances: (typeof Advance)[];
/**
 * Whether a random theft by `thief` looks for the spaceship's advances: a space race is on, and it isn't a computer
 *  player below Prince.
 */
export declare const seeksSpaceshipAdvances: (
  thief: Player,
  diplomacy?: Dependencies
) => boolean;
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
  { diplomacy, playerResearchRegistry }?: TheftDependencies
) => typeof Advance | null;
export default randomTheft;
