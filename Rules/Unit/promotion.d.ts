import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitImprovementRegistry } from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Unit from '@civ-clone/core-unit/Unit';
export interface PromotionDependencies {
  randomNumberGenerator?: () => number;
  ruleRegistry?: RuleRegistry;
  unitImprovementRegistry?: UnitImprovementRegistry;
}
/**
 * The strengths a battle between `attacker` and `defender` is fought at, as `[attack, defence]`: base-combat-rounds'
 *  `roundsStrengths`, with the `BattleStrength` rules `Attack` applies first, which it leaves out. Asked while `Defeated`
 *  is processed, before the attacker spends its moves or a war starts.
 */
export declare const battleStrengths: (
  ruleRegistry?: RuleRegistry
) => (attacker: Unit, defender: Unit) => [attack: number, defence: number];
/**
 * The winner of a battle becomes a veteran with a chance of the loser's strength over both (`unit_resolve_attack_veterans`,
 *  `unit_promote_veteran`), at the strengths the battle was fought at (`battleStrengths`), 8 steps to 1. A missile (`SingleUse`) never is. Sun Tzu's War Academy makes it certain:
 *  civ2-wonder answers `PromotionChance`. `civ2-unit:unit/defeated/promotion`, `High`, before the loser is destroyed.
 */
export declare const getRules: ({
  randomNumberGenerator,
  ruleRegistry,
  unitImprovementRegistry,
}?: PromotionDependencies) => Defeated[];
export default getRules;
