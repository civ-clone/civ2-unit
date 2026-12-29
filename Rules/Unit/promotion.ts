import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import BattleStrength from '@civ-clone/base-unit-action-attack/Rules/BattleStrength';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { STRENGTH_SCALE } from './combat';
import { instance as rngInstance } from '@civ-clone/core-random';
import Unit from '@civ-clone/core-unit/Unit';
import { applyCombatModifiers } from '@civ-clone/base-combat-rounds/lib/CombatModifiers';
import { combatTerms } from '@civ-clone/base-combat-rounds/lib/combatRoundsRules';
import strength from '@civ-clone/core-unit/strength';
import veteranPromotionRules from '@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules';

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
export const battleStrengths =
  (ruleRegistry: RuleRegistry = ruleRegistryInstance) =>
  (attacker: Unit, defender: Unit): [attack: number, defence: number] => {
    const [attack, defence] = strength(attacker, defender, ruleRegistry);

    ruleRegistry.process(BattleStrength, attacker, defender, attack, defence);

    const terms = applyCombatModifiers(
      ruleRegistry,
      attacker,
      defender,
      combatTerms(
        attacker,
        defender,
        attack,
        defence,
        Math.min(1, attacker.moves().value())
      )
    );

    return [terms.attack, terms.defence];
  };

/**
 * The winner of a battle becomes a veteran with a chance of the loser's strength over both (`unit_resolve_attack_veterans`,
 *  `unit_promote_veteran`), at the strengths the battle was fought at (`battleStrengths`), 8 steps to 1. A missile (`SingleUse`) never is. Sun Tzu's War Academy makes it certain:
 *  civ2-wonder answers `PromotionChance`. `civ2-unit:unit/defeated/promotion`, `High`, before the loser is destroyed.
 */
export const getRules = ({
  randomNumberGenerator = rngInstance,
  ruleRegistry = ruleRegistryInstance,
  unitImprovementRegistry = unitImprovementRegistryInstance,
}: PromotionDependencies = {}): Defeated[] =>
  veteranPromotionRules(
    { randomNumberGenerator, ruleRegistry, unitImprovementRegistry },
    {
      id: 'civ2-unit:unit/defeated/promotion',
      strengthScale: STRENGTH_SCALE,
      strengths: battleStrengths(ruleRegistry),
    }
  );

export default getRules;
