import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import { UnitRow, units } from '../../data/units';
import { advanceType, unitTypes } from '../../lib/unitTable';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import { OBSOLETE_BUILD_REPLACED_RULE } from '../../RuleIds';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Production } from '@civ-clone/civ2-city/Yields';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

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
export const replacementOf = (UnitType: typeof Unit): typeof Unit | null => {
  const row = units[unitTypes.indexOf(UnitType)];

  if (row === undefined || advanceType(row[0]) === null) {
    return null;
  }

  const index = units.findIndex(
    ([, , , , , , , , , , role, prerequisite]: UnitRow): boolean =>
      prerequisite === row[0] && role === row[10]
  );

  return index === -1 ? null : unitTypes[index];
};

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
export const getRules = ({
  cityBuildRegistry = cityBuildRegistryInstance,
  engine = engineInstance,
  playerResearchRegistry = playerResearchRegistryInstance,
}: ObsoleteBuildDependencies = {}): ProcessYield[] => {
  const isObsolete = (player: Player, UnitType: typeof Unit): boolean => {
    const row = units[unitTypes.indexOf(UnitType)],
      Obsoleting = row === undefined ? null : advanceType(row[0]);

    return (
      Obsoleting !== null &&
      playerResearchRegistry.getByPlayer(player).completed(Obsoleting)
    );
  };

  return [
    new ProcessYield(
      OBSOLETE_BUILD_REPLACED_RULE,
      new High(),
      new Criterion(
        (cityYield: Yield): boolean => cityYield instanceof Production
      ),
      new Criterion(
        (cityYield: Yield, city: City): boolean => !isBarbarian(city.player())
      ),
      new Effect((cityYield: Yield, city: City): void => {
        const cityBuild = cityBuildRegistry.getByCity(city),
          Item = cityBuild.building()?.item() as unknown as
            | typeof Unit
            | undefined;

        if (Item === undefined || !isObsolete(city.player(), Item)) {
          return;
        }

        let Replacement = replacementOf(Item);

        while (
          Replacement !== null &&
          !cityBuild.getAvailable(Replacement) &&
          isObsolete(city.player(), Replacement)
        ) {
          Replacement = replacementOf(Replacement);
        }

        if (Replacement === null || !cityBuild.getAvailable(Replacement)) {
          return;
        }

        cityBuild.build(Replacement);
        engine.emit('city:building-replaced', cityBuild, Item, Replacement);
      })
    ),
  ];
};

export default getRules;
