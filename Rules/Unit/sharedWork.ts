import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import BuildingAirbase from '@civ-clone/base-unit-action-build-airbase/Rules/BuildingAirbase';
import BuildingFarmland from '@civ-clone/base-unit-action-build-farmland/Rules/BuildingFarmland';
import BuildingFortress from '@civ-clone/base-unit-action-build-fortress/Rules/BuildingFortress';
import BuildingIrrigation from '@civ-clone/base-unit-action-build-irrigation/Rules/BuildingIrrigation';
import BuildingMine from '@civ-clone/base-unit-action-build-mine/Rules/BuildingMine';
import BuildingRailroad from '@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad';
import BuildingRoad from '@civ-clone/base-unit-action-build-road/Rules/BuildingRoad';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import CleaningPollution from '@civ-clone/base-unit-action-clean-pollution/Rules/CleaningPollution';
import ClearingForest from '@civ-clone/base-unit-action-clear-forest/Rules/ClearingForest';
import ClearingJungle from '@civ-clone/base-unit-action-clear-jungle/Rules/ClearingJungle';
import ClearingSwamp from '@civ-clone/base-unit-action-clear-swamp/Rules/ClearingSwamp';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import PlantingForest from '@civ-clone/base-unit-action-plant-forest/Rules/PlantingForest';
import SharedJob from '@civ-clone/core-unit/Rules/SharedJob';
import SharedWork, { WorkSharing } from '@civ-clone/core-unit/Rules/SharedWork';
import TransformingTerrain from '@civ-clone/base-unit-action-transform-terrain/Rules/TransformingTerrain';
import Unit from '@civ-clone/core-unit/Unit';

/** The jobs `unit_do_terrain_work` does, by the busy rule of each. */
export const terrainJobs: (typeof Busy)[] = [
  BuildingAirbase,
  BuildingFarmland,
  BuildingFortress,
  BuildingIrrigation,
  BuildingMine,
  BuildingRailroad,
  BuildingRoad,
  CleaningPollution,
  ClearingForest,
  ClearingJungle,
  ClearingSwamp,
  PlantingForest,
  TransformingTerrain,
];

/**
 * Workers on a tile put their work on the same job together (`unit_do_terrain_work`, `unit.cpp`:1536-1566,
 *  civ-clone/web-renderer#1059): as each works, it takes over what the first other worker with the same order has done,
 *  leaving it none, and adds its own turn's. It takes from one other only, so with three or more at a job, some of
 *  their work can be held by one who doesn't finish it.
 *
 * The first is the one at the head of the tile's stack, where a unit is put as it arrives (`unit_stack_link`). There is
 *  no such stack here, so it's the newest unit, which is the same one unless an older unit arrived later: with two
 *  workers there is only one other to take from.
 *
 * What a worker has done is its own (`counter`), and nothing but finishing a job or being taken over from clears it: it
 *  goes with the worker when it leaves or changes sides, dies with it, and counts towards whatever job it's given next.
 */
export const getRules = (
  unitRegistry: UnitRegistry = unitRegistryInstance
): (SharedJob | SharedWork)[] => [
  new SharedJob(
    'civ2-unit:unit/shared-job/terrain-work',
    new Criterion((BusyRule: typeof Busy): boolean =>
      terrainJobs.includes(BusyRule)
    ),
    new Effect((): boolean => true)
  ),
  new SharedWork(
    'civ2-unit:unit/shared-work',
    new Effect(
      (): WorkSharing => ({
        keepsWork: true,
        takesFrom: (unit: Unit, others: Unit[]): Unit[] => others.slice(-1),
        units: unitRegistry,
      })
    )
  ),
];

export default getRules;
