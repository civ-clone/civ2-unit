"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.isSurprise = exports.TREATY_BREAKING_MULTIPLIER = void 0;
const flags_1 = require("@civ-clone/civ2-diplomacy/lib/flags");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const InteractionRegistry_1 = require("@civ-clone/core-diplomacy/InteractionRegistry");
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const BattleStrength_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleStrength");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("@civ-clone/civ2-difficulty/isHuman");
/** What an attack that breaks a treaty, or starts a war undeclared, is multiplied by. */
exports.TREATY_BREAKING_MULTIPLIER = 2;
/**
 * Whether `attacker` attacking `defender` now is a surprise: under a ceasefire or a peace; or, with neither, met (or
 *  `attacker` has cancelled a treaty with them) and not at war.
 */
const isSurprise = (attacker, defender, registries) => {
    const level = (0, treatyLevel_1.treatyLevel)(registries, attacker, defender);
    if (level === treatyLevel_1.TreatyLevel.Ceasefire || level === treatyLevel_1.TreatyLevel.Peace) {
        return true;
    }
    return (level === treatyLevel_1.TreatyLevel.Contact &&
        (registries.interactionRegistry
            .getByPlayers(attacker, defender)
            .some((interaction) => interaction instanceof Contact_1.default) ||
            (0, flags_1.hasFlag)(registries, attacker, defender, flags_1.BROKEN)));
};
exports.isSurprise = isSurprise;
// An attack on a person's unit is doubled when it breaks a treaty, or comes with no war declared from a player they've
//  met (OpenCiv2 `src/auto/unit_combat.cpp:406` `unit_resolve_attack_break_treaty`, richardpenman/civ2@49f26ec). Never
//  one on a computer player's. The battle is fought before the war it starts (`forcedWar`), so what stood between the
//  two when it was ordered is what's asked here. A `BattleStrength` rule, so part of the battle and not of what
//  `strength` gives: `unit_resolve_attack` returns a computer player's estimate (`execute == 0`) before it gets here.
const getRules = (interactionRegistry = InteractionRegistry_1.instance, clientRegistry = ClientRegistry_1.instance) => [
    new BattleStrength_1.default('civ2-unit:unit/battle-strength/treaty-breaking-attack', new Criterion_1.default((attacker, defender) => attacker.player() !== defender.player() &&
        !(0, isBarbarian_1.default)(attacker.player()) &&
        (0, isHuman_1.default)(defender.player(), clientRegistry)), new Criterion_1.default((attacker, defender) => (0, exports.isSurprise)(attacker.player(), defender.player(), { interactionRegistry })), new Effect_1.default((attacker, defender, attack) => attack.add(attack.value() * (exports.TREATY_BREAKING_MULTIPLIER - 1), 'TreatyBreaking'))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=treatyBreakingAttack.js.map