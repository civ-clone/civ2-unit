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

const costs = new Map<Function, number>(
  units.map(
    ([, , , , , , , , cost]: UnitRow, index: number): [Function, number] => [
      unitTypes[index],
      cost * cosmic.shieldBoxRows,
    ]
  )
);

/**
 * What the city `unit` stands in adds to what it's building when its player disbands it there: half its cost in
 *  `@UNITS`, whatever the city pays for one, or `null` for nothing (OpenCiv2 `src/auto/unit.cpp:2590` `unit_cmd_disband`,
 *  richardpenman/civ2@49f26ec). Any city, an ally's included, and whatever it's building. Only a person gives this order:
 *  a unit a computer player gets rid of is only deleted. What's aboard goes with the unit and adds nothing.
 */
export const disbandProduction = (
  unit: Unit,
  {
    cityRegistry = cityRegistryInstance,
    clientRegistry = clientRegistryInstance,
  }: { cityRegistry?: CityRegistry; clientRegistry?: ClientRegistry } = {}
): { city: City; production: number } | null => {
  const city = cityRegistry.getByTile(unit.tile()),
    production = Math.trunc((costs.get(unit.constructor) ?? 0) * DISBAND_SHARE);

  return city === null ||
    production <= 0 ||
    !isHuman(unit.player(), clientRegistry)
    ? null
    : { city, production };
};

export default disbandProduction;
