import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  Farmland,
  Fortress,
  Irrigation,
  Mine,
  Railroad,
} from '@civ-clone/civ2-world/TileImprovements';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import Effect from '@civ-clone/core-rule/Effect';
import { HALVE_CITIES_PRIORITY } from '@civ-clone/base-unit-lifecycle/lib/detonatedRules';
import Priority from '@civ-clone/core-rule/Priority';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { instance as randomNumberGeneratorInstance } from '@civ-clone/core-random';

export interface DetonatedImprovementsDependencies {
  cityRegistry?: CityRegistry;
  randomNumberGenerator?: () => number;
  ruleRegistry?: RuleRegistry;
  tileImprovementRegistry?: TileImprovementRegistry;
  // Whether the attack was stopped, so nothing happens (SDI Defense). Asked, never told: it says nothing to a client.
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
export const getRules = ({
  cityRegistry = cityRegistryInstance,
  randomNumberGenerator = randomNumberGeneratorInstance,
  ruleRegistry = ruleRegistryInstance,
  tileImprovementRegistry = tileImprovementRegistryInstance,
  stopped = (): boolean => false,
}: DetonatedImprovementsDependencies = {}): Detonated[] => {
  const remove = (tile: Tile, Improvement: typeof TileImprovement): void =>
      tileImprovementRegistry
        .getByTile(tile)
        .filter((improvement) => improvement instanceof Improvement)
        .forEach((improvement): void => {
          ruleRegistry.process(Removed, tile, improvement);
        }),
    half = (): boolean => randomNumberGenerator() < 1 / 2;

  return [
    new Detonated(
      'civ2-unit:unit/detonated/remove-improvements',
      new Priority(HALVE_CITIES_PRIORITY),
      new Effect((unit: Unit, tile: Tile): void => {
        if (stopped(unit, tile)) {
          return;
        }

        [tile, ...tile.getNeighbours()]
          .filter(
            (areaTile: Tile): boolean =>
              areaTile.isLand() && cityRegistry.getByTile(areaTile) === null
          )
          .forEach((areaTile: Tile): void => {
            remove(areaTile, Fortress);

            if (half()) {
              remove(areaTile, Railroad);
            }

            if (
              tileImprovementRegistry
                .getByTile(areaTile)
                .some((improvement) => improvement instanceof Farmland)
            ) {
              if (half()) {
                remove(areaTile, Farmland);
              }

              return;
            }

            if (half()) {
              remove(areaTile, Mine);
            }

            if (half()) {
              remove(areaTile, Irrigation);
            }
          });
      })
    ),
  ];
};

export default getRules;
