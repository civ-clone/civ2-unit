import City from '@civ-clone/core-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** The share of a unit's cost that the city it's disbanded in gets. */
export declare const DISBAND_SHARE: number;
/**
 * What the city `unit` stands in adds to what it's building when its player disbands it there: half its cost in
 *  `@UNITS`, whatever the city pays for one, or `null` for nothing (OpenCiv2 `src/auto/unit.cpp:2590` `unit_cmd_disband`,
 *  richardpenman/civ2@49f26ec). Any city, an ally's included, and whatever it's building. Only a person gives this order:
 *  a unit a computer player gets rid of is only deleted. What's aboard goes with the unit and adds nothing.
 */
export declare const disbandProduction: (
  unit: Unit,
  {
    cityRegistry,
    clientRegistry,
  }?: {
    cityRegistry?: CityRegistry | undefined;
    clientRegistry?: ClientRegistry | undefined;
  }
) => {
  city: City;
  production: number;
} | null;
export default disbandProduction;
