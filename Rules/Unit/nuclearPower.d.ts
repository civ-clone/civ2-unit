import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import UnitYield from '@civ-clone/core-unit/Rules/Yield';
/**
 * Between the `Normal` rules that set a unit's movement and the `Low` one that cuts a damaged unit's, as civ2-wonder's
 *  Lighthouse and Magellan's Expedition are.
 */
export declare const BEFORE_DAMAGE = 2500;
/** The moves Nuclear Power adds, read by its rule and by what it says it does. */
export declare const NUCLEAR_POWER_MOVES: number;
export declare const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry
) => UnitYield[];
export default getRules;
