"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.battleStrengths = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const BattleStrength_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleStrength");
const combat_1 = require("./combat");
const core_random_1 = require("@civ-clone/core-random");
const CombatModifiers_1 = require("@civ-clone/base-combat-rounds/lib/CombatModifiers");
const combatRoundsRules_1 = require("@civ-clone/base-combat-rounds/lib/combatRoundsRules");
const strength_1 = require("@civ-clone/core-unit/strength");
const veteranPromotionRules_1 = require("@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules");
/**
 * The strengths a battle between `attacker` and `defender` is fought at, as `[attack, defence]`: base-combat-rounds'
 *  `roundsStrengths`, with the `BattleStrength` rules `Attack` applies first, which it leaves out. Asked while `Defeated`
 *  is processed, before the attacker spends its moves or a war starts.
 */
const battleStrengths = (ruleRegistry = RuleRegistry_1.instance) => (attacker, defender) => {
    const [attack, defence] = (0, strength_1.default)(attacker, defender, ruleRegistry);
    ruleRegistry.process(BattleStrength_1.default, attacker, defender, attack, defence);
    const terms = (0, CombatModifiers_1.applyCombatModifiers)(ruleRegistry, attacker, defender, (0, combatRoundsRules_1.combatTerms)(attacker, defender, attack, defence, Math.min(1, attacker.moves().value())));
    return [terms.attack, terms.defence];
};
exports.battleStrengths = battleStrengths;
/**
 * The winner of a battle becomes a veteran with a chance of the loser's strength over both (`unit_resolve_attack_veterans`,
 *  `unit_promote_veteran`), at the strengths the battle was fought at (`battleStrengths`), 8 steps to 1. A missile (`SingleUse`) never is. Sun Tzu's War Academy makes it certain:
 *  civ2-wonder answers `PromotionChance`. `civ2-unit:unit/defeated/promotion`, `High`, before the loser is destroyed.
 */
const getRules = ({ randomNumberGenerator = core_random_1.instance, ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => (0, veteranPromotionRules_1.default)({ randomNumberGenerator, ruleRegistry, unitImprovementRegistry }, {
    id: 'civ2-unit:unit/defeated/promotion',
    strengthScale: combat_1.STRENGTH_SCALE,
    strengths: (0, exports.battleStrengths)(ruleRegistry),
});
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=promotion.js.map