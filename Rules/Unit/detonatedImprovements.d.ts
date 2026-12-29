import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export interface DetonatedImprovementsDependencies {
  cityRegistry?: CityRegistry;
  randomNumberGenerator?: () => number;
  ruleRegistry?: RuleRegistry;
  tileImprovementRegistry?: TileImprovementRegistry;
  stopped?: (unit: Unit, tile: Tile) => boolean;
}
/**
 * What a nuclear blast takes off the land: the tile it goes off over and the 8 around it, those with a city aside
 *  (OpenCiv2 `src/auto/unit.cpp:5095` `nuclear_blast`, richardpenman/civ2@49f26ec):
 * - a fortress, always. The test is `(improvements & 0x42) == 0x40`, which an airbase (0x42) fails, so it stands;
 * - the railroad 1 time in 2, leaving the road, which is never lost;
 * - the mine 1 in 2, and the irrigation 1 in 2, each its own draw. Farmland is both bits at once there, and only the
 *   mine's is cleared, 1 in 2: the farmland goes and the irrigation stays.
 *
 * Every draw is made whether or not there's anything to lose. After the cities are halved and before the pollution
 *  (base-unit-lifecycle's `detonatedRules`), which the original draws tile by tile with these.
 */
export declare const getRules: ({
  cityRegistry,
  randomNumberGenerator,
  ruleRegistry,
  tileImprovementRegistry,
  stopped,
}?: DetonatedImprovementsDependencies) => Detonated[];
export default getRules;
