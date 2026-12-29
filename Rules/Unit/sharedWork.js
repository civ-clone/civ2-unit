"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.terrainJobs = void 0;
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const BuildingAirbase_1 = require("@civ-clone/base-unit-action-build-airbase/Rules/BuildingAirbase");
const BuildingFarmland_1 = require("@civ-clone/base-unit-action-build-farmland/Rules/BuildingFarmland");
const BuildingFortress_1 = require("@civ-clone/base-unit-action-build-fortress/Rules/BuildingFortress");
const BuildingIrrigation_1 = require("@civ-clone/base-unit-action-build-irrigation/Rules/BuildingIrrigation");
const BuildingMine_1 = require("@civ-clone/base-unit-action-build-mine/Rules/BuildingMine");
const BuildingRailroad_1 = require("@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad");
const BuildingRoad_1 = require("@civ-clone/base-unit-action-build-road/Rules/BuildingRoad");
const CleaningPollution_1 = require("@civ-clone/base-unit-action-clean-pollution/Rules/CleaningPollution");
const ClearingForest_1 = require("@civ-clone/base-unit-action-clear-forest/Rules/ClearingForest");
const ClearingJungle_1 = require("@civ-clone/base-unit-action-clear-jungle/Rules/ClearingJungle");
const ClearingSwamp_1 = require("@civ-clone/base-unit-action-clear-swamp/Rules/ClearingSwamp");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PlantingForest_1 = require("@civ-clone/base-unit-action-plant-forest/Rules/PlantingForest");
const SharedJob_1 = require("@civ-clone/core-unit/Rules/SharedJob");
const SharedWork_1 = require("@civ-clone/core-unit/Rules/SharedWork");
const TransformingTerrain_1 = require("@civ-clone/base-unit-action-transform-terrain/Rules/TransformingTerrain");
/** The jobs `unit_do_terrain_work` does, by the busy rule of each. */
exports.terrainJobs = [
    BuildingAirbase_1.default,
    BuildingFarmland_1.default,
    BuildingFortress_1.default,
    BuildingIrrigation_1.default,
    BuildingMine_1.default,
    BuildingRailroad_1.default,
    BuildingRoad_1.default,
    CleaningPollution_1.default,
    ClearingForest_1.default,
    ClearingJungle_1.default,
    ClearingSwamp_1.default,
    PlantingForest_1.default,
    TransformingTerrain_1.default,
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
const getRules = (unitRegistry = UnitRegistry_1.instance) => [
    new SharedJob_1.default('civ2-unit:unit/shared-job/terrain-work', new Criterion_1.default((BusyRule) => exports.terrainJobs.includes(BusyRule)), new Effect_1.default(() => true)),
    new SharedWork_1.default('civ2-unit:unit/shared-work', new Effect_1.default(() => ({
        keepsWork: true,
        takesFrom: (unit, others) => others.slice(-1),
        units: unitRegistry,
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=sharedWork.js.map