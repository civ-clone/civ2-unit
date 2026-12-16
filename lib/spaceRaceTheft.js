"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomTheft = exports.spaceRaceActive = exports.spaceshipAdvances = void 0;
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const WonderRegistry_1 = require("@civ-clone/core-wonder/WonderRegistry");
const stealAdvance_1 = require("@civ-clone/base-unit-action-steal-technology/lib/stealAdvance");
const ApolloProgram_1 = require("@civ-clone/base-wonder-apolloprogram/ApolloProgram");
const Advances_1 = require("@civ-clone/civ2-science/Advances");
const Difficulties_1 = require("@civ-clone/civ2-difficulty/Difficulties");
const wonderHistory_1 = require("@civ-clone/base-wonder/lib/wonderHistory");
const isHuman_1 = require("@civ-clone/civ2-difficulty/isHuman");
const level_1 = require("@civ-clone/civ2-difficulty/level");
const espionage_1 = require("./espionage");
/** The advances a thief wants in a space race: those the spaceship's three groups of parts need, and Fusion Power. */
exports.spaceshipAdvances = [
    Advances_1.SpaceFlight,
    Advances_1.Plastics,
    Advances_1.Superconductor,
    Advances_1.FusionPower,
];
/**
 * Whether a space race is on: anyone has ever built the Apollo Program (a lost one counts: `wonder_city != -1`), or a
 *  person knows Space Flight. The original's "bloodlust" rule, which has no race, isn't offered here.
 */
const spaceRaceActive = ({ cityImprovementRegistry = CityImprovementRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, wonderRegistry = WonderRegistry_1.instance, } = {}) => (0, wonderHistory_1.everBuilt)(ApolloProgram_1.default, wonderRegistry, cityImprovementRegistry) ||
    playerResearchRegistry
        .entries()
        .some((research) => research.completed(Advances_1.SpaceFlight) &&
        (0, isHuman_1.default)(research.player(), clientRegistry));
exports.spaceRaceActive = spaceRaceActive;
/**
 * The advance a random theft takes: with no space race, the first `thief` could take, walking `theftOrder` on and round
 *  from a drawn slot. In a race the walk goes on to the first of `spaceshipAdvances`; with none to take, it has gone all
 *  the way round, and the thief is left with the last it passed. A computer player below Prince takes the first
 *  whatever the race. `null` when there's nothing to take. One draw, always made.
 */
const randomTheft = (thief, victim, randomNumberGenerator, dependencies = {}) => {
    var _a, _b;
    const { clientRegistry = ClientRegistry_1.instance, gameDifficultyRegistry = GameDifficultyRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, } = dependencies, racing = ((0, isHuman_1.default)(thief, clientRegistry) ||
        (0, level_1.levelOf)(gameDifficultyRegistry) >= Difficulties_1.Prince.level()) &&
        (0, exports.spaceRaceActive)(dependencies);
    if (!racing) {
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