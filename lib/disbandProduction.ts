import { UnitRow, units } from '../data/units';
import City from '@civ-clone/core-city/City';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { cosmic } from '@civ-clone/civ2-rules/data/cosmic';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';
import { unitTypes } from './unitTable';

/** The share of a unit's cost that the city it's disbanded in gets. */
export const DISBAND_SHARE = 1 / 2;

// Each unit's cost, in rows of shields.
const costs = new Map<Function, number>(
  units.map(
    ([, , , , , , , , cost]: UnitRow, index: number): [Function, number] => [
      unitTypes[index],
      cost,
    ]
  )
);

export interface DisbandProductionDependencies {
  cityRegistry?: CityRegistry;
  clientRegistry?: ClientRegistry;
  /** How many shields a row is in a computer player's city now (civ2-difficulty's `shieldRows`): 10 without. */
  computerRows?: () => number;
}

/**
 * What the city `unit` stands in adds to what it's building when its player disbands it there: half its cost in
 *  `@UNITS`, or `null` for nothing. Any city, an ally's included, and whatever it's building, or nothing. What's aboard
 *  goes with the unit and adds nothing.
 *
 * A person's unit counts at @COSMIC's 10 shields a row, whatever the city pays for one (OpenCiv2
 *  `src/auto/unit.cpp:2590` `unit_cmd_disband`, richardpenman/civ2@49f26ec). A computer player's, disbanded because it's
 *  obsolete (`src/auto/ai.cpp:925` `ai_assess_unit_upgrade`), counts at the city's own rows, which a computer player's
 *  level sets. A unit its home can't support isn't disbanded by this order, and gives nobody anything
 *  (`src/auto/city.cpp:4087` `city_disband_unsupported_units`).
 */
export const disbandProduction = (
  unit: Unit,
  {
    cityRegistry = cityRegistryInstance,
    clientRegistry = clientRegistryInstance,
    computerRows = (): number => cosmic.shieldBoxRows,
  }: DisbandProductionDependencies = {}
): { city: City; production: number } | null => {
  const city = cityRegistry.getByTile(unit.tile());

  if (city === null) {
    return null;
  }

  const rows =
      isHuman(unit.player(), clientRegistry) ||
      isHuman(city.player(), clientRegistry)
        ? cosmic.shieldBoxRows
        : computerRows(),
    production = Math.trunc(
      (costs.get(unit.constructor) ?? 0) * rows * DISBAND_SHARE
    );

  return production > 0 ? { city, production } : null;
};

export default disbandProduction;
