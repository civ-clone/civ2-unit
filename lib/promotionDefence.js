"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withPromotionDefence = exports.promotionDefence = exports.unconditionalPromotionDefence = exports.shareOf = exports.describedRules = exports.promotionDefenceDescriptions = exports.promotionDefenceDescriptionsOf = exports.DefenderPromotionShare = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const Yields_1 = require("@civ-clone/core-unit/Yields");
const Promotion_1 = require("@civ-clone/core-unit-promotion/Promotion");
const Rule_1 = require("@civ-clone/core-rule/Rule");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
/**
 * The share of its defence that `candidate`'s promotions add to its score as the defender against `attacker`
 *  (`defenderScore`), as a fraction (0.5 is half as much again). The first answer that isn't `undefined` is taken; with
 *  none, `unconditionalPromotionDefence`'s. Civilization II registers none: this is the seam a set (civ2-enhanced) takes
 *  its place through, to count promotions whose defence depends on the battle as well.
 */
class DefenderPromotionShare extends Rule_1.default {
}
exports.DefenderPromotionShare = DefenderPromotionShare;
// Each rule's promotion defence descriptions, by type: a rule's descriptions are fixed when it is made, so they are
//  read once, not on every score.
const described = new WeakMap();
/**
 * A rule's descriptions of `type` that add a share of a unit's base defence for a promotion (`yield` `Defence`, `of`
 *  `base`, a number `value`, a `Promotion` `subject`), whoever has it.
 */
const promotionDefenceDescriptionsOf = (rule, type) => {
    let byType = described.get(rule);
    if (byType === undefined) {
        byType = new Map();
        described.set(rule, byType);
    }
    let descriptions = byType.get(type);
    if (descriptions === undefined) {
        descriptions = rule
            .descriptions()
            .filter((description) => description.type === type &&
            description.yield === Yields_1.Defence &&
            description.of === 'base' &&
            typeof description.value === 'number' &&
            typeof description.subject === 'function' &&
            (description.subject === Promotion_1.default ||
                description.subject.prototype instanceof Promotion_1.default));
        byType.set(type, descriptions);
    }
    return descriptions;
};
exports.promotionDefenceDescriptionsOf = promotionDefenceDescriptionsOf;
/** A rule's descriptions of `type` that add a share of `unit`'s base defence for a promotion it has. */
const promotionDefenceDescriptions = (rule, type, unit, unitImprovementRegistry) => (0, exports.promotionDefenceDescriptionsOf)(rule, type).filter(({ subject }) => (0, promotions_1.hasPromotion)(unit, subject, { unitImprovementRegistry }));
exports.promotionDefenceDescriptions = promotionDefenceDescriptions;
// The rules of a list (`RuleRegistry#get`'s answer, the enabled rules of a type, which is a new list whenever they
//  change) that describe a promotion's defence, by description type, so a score looks at those few rules alone.
const describedRulesOf = new WeakMap();
/**
 * The rules of `rules` that have descriptions of `type` adding a share of a unit's base defence for a promotion, with
 *  those descriptions: worked out once for each list `RuleRegistry#get` answers.
 */
const describedRules = (rules, type) => {
    let byType = describedRulesOf.get(rules);
    if (byType === undefined) {
        byType = new Map();
        describedRulesOf.set(rules, byType);
    }
    let found = byType.get(type);
    if (found === undefined) {
        found = rules
            .map((rule) => [
            rule,
            (0, exports.promotionDefenceDescriptionsOf)(rule, type),
        ])
            .filter(([, descriptions]) => descriptions.length > 0);
        byType.set(type, found);
    }
    return found;
};
exports.describedRules = describedRules;
/** The sum of the `value`s of `descriptions` for a promotion `unit` has. */
const shareOf = (descriptions, unit, unitImprovementRegistry) => {
    let share = 0;
    for (const { subject, value } of descriptions) {
        if ((0, promotions_1.hasPromotion)(unit, subject, { unitImprovementRegistry })) {
            share += value;
        }
    }
    return share;
};
exports.shareOf = shareOf;
/**
 * The share of `candidate`'s defence its promotions always add: each enabled unit `Yield` rule described as a
 *  promotion's yield (`promotion_yield`, core-unit-promotion's `promotionYield`, as `Veteran`'s is) on `Defence`, for a
 *  promotion it has, adds its `value`. Civilization II's `defenderScore` counts these and no others: a veteran's half,
 *  as the original's `unit_defense_strength` does, and not the battle's own bonuses, as it doesn't count the Pikemen's.
 */
const unconditionalPromotionDefence = ({ ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => (attacker, candidate) => {
    let share = 0;
    for (const [, descriptions] of (0, exports.describedRules)(ruleRegistry.get(Yield_1.Yield), 'promotion_yield')) {
        share += (0, exports.shareOf)(descriptions, candidate, unitImprovementRegistry);
    }
    return share;
};
exports.unconditionalPromotionDefence = unconditionalPromotionDefence;
/**
 * The share of `candidate`'s defence its promotions add to its score against `attacker`: 0 for a unit with no
 *  promotion, otherwise the first `DefenderPromotionShare` answer, or `unconditionalPromotionDefence`'s. Pass the
 *  game's `ruleRegistry`: the promotions' effects are read from its rules, so the shared registry finds none in a game
 *  of its own.
 */
const promotionDefence = ({ ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => {
    const unconditional = (0, exports.unconditionalPromotionDefence)({
        ruleRegistry,
        unitImprovementRegistry,
    });
    return (attacker, candidate) => {
        var _a;
        if (!(0, promotions_1.hasPromotion)(candidate, Promotion_1.default, { unitImprovementRegistry })) {
            return 0;
        }
        return ((_a = (0, promotions_1.firstAnswer)(ruleRegistry, DefenderPromotionShare, attacker, candidate)) !== null && _a !== void 0 ? _a : unconditional(attacker, candidate));
    };
};
exports.promotionDefence = promotionDefence;
/**
 * `score` with `share` of it added, truncated, as `unit_defense_strength` adds a veteran's half (`score += score >> 1`):
 *  for a whole `score` of 0 or more, `Math.trunc(score * 0.5)` is `score >> 1`.
 */
const withPromotionDefence = (score, share) => share === 0 ? score : score + Math.trunc(score * share);
exports.withPromotionDefence = withPromotionDefence;
exports.default = exports.promotionDefence;
//# sourceMappingURL=promotionDefence.js.map