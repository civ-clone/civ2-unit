import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import SharedJob from '@civ-clone/core-unit/Rules/SharedJob';
import SharedWork from '@civ-clone/core-unit/Rules/SharedWork';
/** The jobs `unit_do_terrain_work` does, by the busy rule of each. */
export declare const terrainJobs: (typeof Busy)[];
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
export declare const getRules: (
  unitRegistry?: UnitRegistry
) => (SharedJob | SharedWork)[];
export default getRules;
