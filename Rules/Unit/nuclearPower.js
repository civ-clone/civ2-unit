"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.NUCLEAR_POWER_MOVES = exports.BEFORE_DAMAGE = void 0;
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("@civ-clone/core-unit/Yields");
const Naval_1 = require("@civ-clone/base-unit-type-naval/Naval");
const NuclearPower_1 = require("@civ-clone/base-science-advance-nuclearpower/NuclearPower");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const traits_1 = require("@civ-clone/core-unit/traits");
/**
 * Between the `Normal` rules that set a unit's movement and the `Low` one that cuts a damaged unit's, as civ2-wonder's
 *  Lighthouse and Magellan's Expedition are.
 */
exports.BEFORE_DAMAGE = 2500;
/** The moves Nuclear Power adds, read by its rule and by what it says it does. */
exports.NUCLEAR_POWER_MOVES = 1;
// The ships of a player who knows Nuclear Power have one more move (OpenCiv2 `src/auto/unit.cpp:3612` `unit_max_moves`,
//  richardpenman/civ2@49f26ec): coast-bound ones too, unlike the Lighthouse's.
const getRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance) => [
    new Yield_1.default('civ2-unit:unit/yield/nuclear-power', new Priority_1.default(exports.BEFORE_DAMAGE), new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Movement), new Criterion_1.default((unit) => (0, traits_1.isA)(unit, Naval_1.default)), new Criterion_1.default((unit) => playerResearchRegistry
        .filter((playerResearch) => playerResearch.player() === unit.player())
        .some((playerResearch) => playerResearch.completed(NuclearPower_1.default))), 
    // A ship that can't move at all still can't. Asked here, as every criterion is asked before any rule sets the yield.
    new Effect_1.default((unit, unitYield) => {
        if (unitYield.value() > 0) {
            unitYield.add(exports.NUCLEAR_POWER_MOVES, NuclearPower_1.default.name);
        }
    }), new Description_1.default({
        type: 'unit_movement',
        subject: NuclearPower_1.default,
        unit: Naval_1.default,
        value: exports.NUCLEAR_POWER_MOVES,
        scope: 'player',
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=nuclearPower.js.map