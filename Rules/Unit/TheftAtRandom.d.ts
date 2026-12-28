import Advance from '@civ-clone/core-science/Advance';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * The advance a random theft takes, `null` for nothing: the first rule's answer, in place of the original's walk over its
 *  table (`lib/spaceRaceTheft`'s `randomTheft`), which is what a game with no such rule has. This package registers none;
 *  `civ2-enhanced` does.
 */
export declare class TheftAtRandom extends Rule<
  [Player, Player],
  typeof Advance | null
> {}
export default TheftAtRandom;
