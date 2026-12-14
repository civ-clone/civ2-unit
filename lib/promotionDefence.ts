import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import { Defence } from '@civ-clone/core-unit/Yields';
import { EffectDescription } from '@civ-clone/core-rule/Description';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import {
  firstAnswer,
  hasPromotion,
} from '@civ-clone/core-unit-promotion/promotions';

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
export class DefenderPromotionShare extends Rule<
  [attacker: Unit, candidate: Unit],
  number | undefined
> {}

type PromotionDefenceDescription = EffectDescription & {
  subject: typeof Promotion;
  value: number;
};

// Each rule's promotion defence descriptions, by type: a rule's descriptions are fixed when it is made, so they are
//  read once, not on every score.
const described = new WeakMap<
  Rule,
  Map<string, PromotionDefenceDescription[]>
>();

/**
 * A rule's descriptions of `type` that add a share of a unit's base defence for a promotion (`yield` `Defence`, `of`
 *  `base`, a number `value`, a `Promotion` `subject`), whoever has it.
 */
export const promotionDefenceDescriptionsOf = (
  rule: Rule,
  type: string
): PromotionDefenceDescription[] => {
  let byType = described.get(rule);

  if (byType === undefined) {
    byType = new Map();
    described.set(rule, byType);
  }

  let descriptions = byType.get(type);

  if (descriptions === undefined) {
    descriptions = rule
      .descriptions()
      .filter(
        (
          description: EffectDescription
        ): description is PromotionDefenceDescription =>
          description.type === type &&
          description.yield === Defence &&
          description.of === 'base' &&
          typeof description.value === 'number' &&
          typeof description.subject === 'function' &&
          (description.subject === Promotion ||
            description.subject.prototype instanceof Promotion)
      );
    byType.set(type, descriptions);
  }

  return descriptions;
};

/** A rule's descriptions of `type` that add a share of `unit`'s base defence for a promotion it has. */
export const promotionDefenceDescriptions = (
  rule: Rule,
  type: string,
  unit: Unit,
  unitImprovementRegistry: UnitImprovementRegistry
): PromotionDefenceDescription[] =>
  promotionDefenceDescriptionsOf(rule, type).filter(
    ({ subject }: PromotionDefenceDescription): boolean =>
      hasPromotion(unit, subject, { unitImprovementRegistry })
  );

/** A rule with its promotion defence descriptions of one type. */
export type DescribedRule<RuleType extends Rule = Rule> = [
  RuleType,
  PromotionDefenceDescription[]
];

// The rules of a list (`RuleRegistry#get`'s answer, the enabled rules of a type, which is a new list whenever they
//  change) that describe a promotion's defence, by description type, so a score looks at those few rules alone.
const describedRulesOf = new WeakMap<
  readonly Rule[],
  Map<string, DescribedRule<any>[]>
>();

/**
 * The rules of `rules` that have descriptions of `type` adding a share of a unit's base defence for a promotion, with
 *  those descriptions: worked out once for each list `RuleRegistry#get` answers.
 */
export const describedRules = <RuleType extends Rule>(
  rules: readonly RuleType[],
  type: string
): DescribedRule<RuleType>[] => {
  let byType = describedRulesOf.get(rules);

  if (byType === undefined) {
    byType = new Map();
    describedRulesOf.set(rules, byType);
  }

  let found = byType.get(type) as DescribedRule<RuleType>[] | undefined;

  if (found === undefined) {
    found = rules
      .map(
        (rule: RuleType): DescribedRule<RuleType> => [
          rule,
          promotionDefenceDescriptionsOf(rule, type),
        ]
      )
      .filter(([, descriptions]) => descriptions.length > 0);
    byType.set(type, found);
  }

  return found;
};

/** The sum of the `value`s of `descriptions` for a promotion `unit` has. */
export const shareOf = (
  descriptions: PromotionDefenceDescription[],
  unit: Unit,
  unitImprovementRegistry: UnitImprovementRegistry
): number => {
  let share = 0;

  for (const { subject, value } of descriptions) {
    if (hasPromotion(unit, subject, { unitImprovementRegistry })) {
      share += value;
    }
  }

  return share;
};

/**
 * The share of `candidate`'s defence its promotions always add: each enabled unit `Yield` rule described as a
 *  promotion's yield (`promotion_yield`, core-unit-promotion's `promotionYield`, as `Veteran`'s is) on `Defence`, for a
 *  promotion it has, adds its `value`. Civilization II's `defenderScore` counts these and no others: a veteran's half,
 *  as the original's `unit_defense_strength` does, and not the battle's own bonuses, as it doesn't count the Pikemen's.
 */
export const unconditionalPromotionDefence =
  ({
    ruleRegistry = ruleRegistryInstance,
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionDefenceDependencies = {}) =>
  (attacker: Unit, candidate: Unit): number => {
    let share = 0;

    for (const [, descriptions] of describedRules(
      ruleRegistry.get(UnitYield),
      'promotion_yield'
    )) {
      share += shareOf(descriptions, candidate, unitImprovementRegistry);
    }

    return share;
  };

/**
 * The share of `candidate`'s defence its promotions add to its score against `attacker`: 0 for a unit with no
 *  promotion, otherwise the first `DefenderPromotionShare` answer, or `unconditionalPromotionDefence`'s. Pass the
 *  game's `ruleRegistry`: the promotions' effects are read from its rules, so the shared registry finds none in a game
 *  of its own.
 */
export const promotionDefence = ({
  ruleRegistry = ruleRegistryInstance,
  unitImprovementRegistry = unitImprovementRegistryInstance,
}: PromotionDefenceDependencies = {}) => {
  const unconditional = unconditionalPromotionDefence({
    ruleRegistry,
    unitImprovementRegistry,
  });

  return (attacker: Unit, candidate: Unit): number => {
    if (!hasPromotion(candidate, Promotion, { unitImprovementRegistry })) {
      return 0;
    }

    return (
      firstAnswer(ruleRegistry, DefenderPromotionShare, attacker, candidate) ??
      unconditional(attacker, candidate)
    );
  };
};

/**
 * `score` with `share` of it added, truncated, as `unit_defense_strength` adds a veteran's half (`score += score >> 1`):
 *  for a whole `score` of 0 or more, `Math.trunc(score * 0.5)` is `score >> 1`.
 */
export const withPromotionDefence = (score: number, share: number): number =>
  share === 0 ? score : score + Math.trunc(score * share);

export default promotionDefence;
