import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { Engine } from '@civ-clone/core-engine/Engine';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Unit from '@civ-clone/core-unit/Unit';
export interface ObsoleteBuildDependencies {
  cityBuildRegistry?: CityBuildRegistry;
  engine?: Engine;
  playerResearchRegistry?: PlayerResearchRegistry;
}
/**
 * The unit that takes the place of `UnitType` in a city's build once it's obsolete: the first `@UNITS` row of the same
 *  role whose advance is the one that makes `UnitType` obsolete, or `null` for none (the Explorer has none). Not what
 *  Leonardo's Workshop upgrades it to (`lib/upgrade`), which takes the last such row and has its own exceptions.
 */
export declare const replacementOf: (
  UnitType: typeof Unit
) => typeof Unit | null;
/**
 * A city building a unit that has gone obsolete builds the one that replaced it instead, with the shields it has: OpenCiv2
 *  `city_process_production_unit` (`src/auto/city_production.cpp` ~2719, richardpenman/civ2@49f26ec), which does so each
 *  turn before it looks at whether the unit is paid for. So a dearer replacement waits for its own cost, and a unit with
 *  no replacement is completed as it is. It runs before civ2-city's `process-yield/production`, which adds the turn's
 *  shields and completes the build. The barbarians know no advances, so nothing of theirs goes obsolete here.
 *
 * It emits `city:building-replaced`, with the build, the old unit and the new, as the original tells a person.
 *
 * One difference: the original takes one step a turn along the table, even to a unit that is obsolete too. Here a
 *  replacement the city can't build gives way at once to its own, since `CityBuild` builds only what is available. For
 *  the same reason a Chariot is completed as it is once its player knows Chivalry, whose Knights outclass the Elephant.
 */
export declare const getRules: ({
  cityBuildRegistry,
  engine,
  playerResearchRegistry,
}?: ObsoleteBuildDependencies) => ProcessYield[];
export default getRules;
