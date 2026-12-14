"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withPromotionDefence = exports.promotionDefence = exports.unconditionalPromotionDefence = exports.promotionDefenceDescriptions = exports.DefenderPromotionShare = void 0;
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
/** A rule's descriptions of `type` that add a share of `unit`'s base defence for a promotion it has. */
const promotionDefenceDescriptions = (rule, type, unit, unitImprovementRegistry) => rule.descriptions().filter((description) => description.type === type &&
    description.yield === Yields_1.Defence &&
    description.of === 'base' &&
    typeof description.value === 'number' &&
    typeof description.subject === 'function' &&
    (description.subject === Promotion_1.default ||
        description.subject.prototype instanceof Promotion_1.default) &&
    (0, promotions_1.hasPromotion)(unit, description.subject, {
        unitImprovementRegistry,
    }));
exports.promotionDefenceDescriptions = promotionDefenceDescriptions;
/**
 * The share of `candidate`'s defence its promotions always add: each enabled unit `Yield` rule described as a
 *  promotion's yield (`promotion_yield`, core-unit-promotion's `promotionYield`, as `Veteran`'s is) on `Defence`, for a
 *  promotion it has, adds its `value`. Civilization II's `defenderScore` counts these and no others: a veteran's half,
 *  as the original's `unit_defense_strength` does, and not the battle's own bonuses, as it doesn't count the Pikemen's.
 */
const unconditionalPromotionDefence = ({ ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => (attacker, candidate) => ruleRegistry
    .get(Yield_1.Yield)
    .filter((rule) => rule.enabled())
    .flatMap((rule) => (0, exports.promotionDefenceDescriptions)(rule, 'promotion_yield', candidate, unitImprovementRegistry))
    .reduce((share, { value }) => share + value, 0);
exports.unconditionalPromotionDefence = unconditionalPromotionDefence;
/**
 * The share of `candidate`'s defence its promotions add to its score against `attacker`: 0 for a unit with no
 *  promotion, otherwise the first `DefenderPromotionShare` answer, or `unconditionalPromotionDefence`'s.
 */
const promotionDefence = (dependencies = {}) => (attacker, candidate) => {
    var _a;
    const { ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = dependencies;
    if (!(0, promotions_1.hasPromotion)(candidate, Promotion_1.default, { unitImprovementRegistry })) {
        return 0;
    }
    return ((_a = (0, promotions_1.firstAnswer)(ruleRegistry, DefenderPromotionShare, attacker, candidate)) !== null && _a !== void 0 ? _a : (0, exports.unconditionalPromotionDefence)({ ruleRegistry, unitImprovementRegistry })(attacker, candidate));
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