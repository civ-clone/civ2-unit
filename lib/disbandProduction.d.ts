import City from '@civ-clone/core-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** The share of a unit's cost that the city it's disbanded in gets. */
export declare const DISBAND_SHARE: number;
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
export declare const disbandProduction: (
  unit: Unit,
  { cityRegistry, clientRegistry, computerRows }?: DisbandProductionDependencies
) => {
  city: City;
  production: number;
} | null;
export default disbandProduction;
