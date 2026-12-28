"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomTheft = exports.seeksSpaceshipAdvances = exports.spaceshipAdvances = void 0;
const Advances_1 = require("@civ-clone/civ2-science/Advances");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const stealAdvance_1 = require("@civ-clone/base-unit-action-steal-technology/lib/stealAdvance");
const Difficulties_1 = require("@civ-clone/civ2-difficulty/Difficulties");
const isHuman_1 = require("@civ-clone/civ2-difficulty/isHuman");
const level_1 = require("@civ-clone/civ2-difficulty/level");
const spaceRace_1 = require("@civ-clone/civ2-diplomacy/lib/spaceRace");
const espionage_1 = require("./espionage");
/** The advances a thief wants in a space race: those the spaceship's three groups of parts need, and Fusion Power. */
exports.spaceshipAdvances = [
    Advances_1.SpaceFlight,
    Advances_1.Plastics,
    Advances_1.Superconductor,
    Advances_1.FusionPower,
];
/**
 * Whether a random theft by `thief` looks for the spaceship's advances: a space race is on, and it isn't a computer
 *  player below Prince.
 */
const seeksSpaceshipAdvances = (thief, diplomacy) => diplomacy !== undefined &&
    ((0, isHuman_1.default)(thief, diplomacy.clientRegistry) ||
        (0, level_1.levelOf)(diplomacy.gameDifficultyRegistry) >= Difficulties_1.Prince.level()) &&
    (0, spaceRace_1.raceActive)(diplomacy);
exports.seeksSpaceshipAdvances = seeksSpaceshipAdvances;
/**
 * The advance a random theft takes: with no space race, the first `thief` could take, walking `theftOrder` on and round
 *  from a drawn slot. In a race the walk goes on to the first of `spaceshipAdvances`; with none to take, it has gone all
 *  the way round, and the thief is left with the last it passed. A computer player below Prince takes the first
 *  whatever the race. `null` when there's nothing to take. One draw, always made.
 */
const randomTheft = (thief, victim, randomNumberGenerator, { diplomacy, playerResearchRegistry = PlayerResearchRegistry_1.instance, } = {}) => {
    var _a, _b;
    if (!(0, exports.seeksSpaceshipAdvances)(thief, diplomacy)) {
        return (0, stealAdvance_1.firstStealableAdvance)(thief, victim, espionage_1.theftOrder, randomNumberGenerator, { playerResearchRegistry });
    }
    const start = Math.floor(randomNumberGenerator() * espionage_1.theftOrder.length), stealable = (0, stealAdvance_1.stealableAdvances)(thief, victim, playerResearchRegistry), 
    // As `firstStealableAdvance` walks: the table, then any other package's advances.
    walk = [
        ...espionage_1.theftOrder,
        ...stealable.filter((AdvanceType) => !espionage_1.theftOrder.includes(AdvanceType)),
    ], passed = [...walk.slice(start), ...walk.slice(0, start)].filter((AdvanceType) => AdvanceType !== null && stealable.includes(AdvanceType));
    return ((_b = (_a = passed.find((AdvanceType) => exports.spaceshipAdvances.includes(AdvanceType))) !== null && _a !== void 0 ? _a : passed.pop()) !== null && _b !== void 0 ? _b : null);
};
exports.randomTheft = randomTheft;
exports.default = exports.randomTheft;
//# sourceMappingURL=spaceRaceTheft.js.map