import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitImprovementRegistry } from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import { EffectDescription } from '@civ-clone/core-rule/Description';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
export interface PromotionDefenceDependencies {
  ruleRegistry?: RuleRegistry;
  unitImprovementRegistry?: UnitImprovementRegistry;
}
/**
 * The share of its defence that `candidate`'s promotions add to its score as the defender against `attacker`
 *  (`defenderScore`), as a fraction (0.5 is half as much again). The first answer that isn't `undefined` is taken; with
 *  none, `unconditionalPromotionDefence`'s. Civilization II registers none: this is the seam a set (civ2-enhanced) takes
 *  its place through, to count promotions whose defence depends on the battle as well.
 */
export declare class DefenderPromotionShare extends Rule<
  [attacker: Unit, candidate: Unit],
  number | undefined
> {}
/** A rule's descriptions of `type` that add a share of `unit`'s base defence for a promotion it has. */
export declare const promotionDefenceDescriptions: (
  rule: Rule,
  type: string,
  unit: Unit,
  unitImprovementRegistry: UnitImprovementRegistry
) => (EffectDescription & {
  value: number;
})[];
/**
 * The share of `candidate`'s defence its promotions always add: each enabled unit `Yield` rule described as a
 *  promotion's yield (`promotion_yield`, core-unit-promotion's `promotionYield`, as `Veteran`'s is) on `Defence`, for a
 *  promotion it has, adds its `value`. Civilization II's `defenderScore` counts these and no others: a veteran's half,
 *  as the original's `unit_defense_strength` does, and not the battle's own bonuses, as it doesn't count the Pikemen's.
 */
export declare const unconditionalPromotionDefence: ({
  ruleRegistry,
  unitImprovementRegistry,
}?: PromotionDefenceDependencies) => (
  attacker: Unit,
  candidate: Unit
) => number;
/**
 * The share of `candidate`'s defence its promotions add to its score against `attacker`: 0 for a unit with no
 *  promotion, otherwise the first `DefenderPromotionShare` answer, or `unconditionalPromotionDefence`'s.
 */
export declare const promotionDefence: (
  dependencies?: PromotionDefenceDependencies
) => (attacker: Unit, candidate: Unit) => number;
/**
 * `score` with `share` of it added, truncated, as `unit_defense_strength` adds a veteran's half (`score += score >> 1`):
 *  for a whole `score` of 0 or more, `Math.trunc(score * 0.5)` is `score >> 1`.
 */
export declare const withPromotionDefence: (
  score: number,
  share: number
) => number;
export default promotionDefence;
