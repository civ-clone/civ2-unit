"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.replacementOf = void 0;
const CityBuildRegistry_1 = require("@civ-clone/core-city-build/CityBuildRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const units_1 = require("../../data/units");
const unitTable_1 = require("../../lib/unitTable");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const RuleIds_1 = require("../../RuleIds");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const Yields_1 = require("@civ-clone/civ2-city/Yields");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/**
 * The unit that takes the place of `UnitType` in a city's build once it's obsolete: the first `@UNITS` row of the same
 *  role whose advance is the one that makes `UnitType` obsolete, or `null` for none (the Explorer has none). Not what
 *  Leonardo's Workshop upgrades it to (`lib/upgrade`), which takes the last such row and has its own exceptions.
 */
const replacementOf = (UnitType) => {
    const row = units_1.units[unitTable_1.unitTypes.indexOf(UnitType)];
    if (row === undefined || (0, unitTable_1.advanceType)(row[0]) === null) {
        return null;
    }
    const index = units_1.units.findIndex(([, , , , , , , , , , role, prerequisite]) => prerequisite === row[0] && role === row[10]);
    return index === -1 ? null : unitTable_1.unitTypes[index];
};
exports.replacementOf = replacementOf;
/**
 * A city building a unit that has gone obsolete builds the one that replaced it instead, with the shields it has: OpenCiv2
 *  `city_process_production_unit` (`src/auto/city_production.cpp` ~2719, richardpenman/civ2@49f26ec), which does so each
 *  turn before it looks at whether the unit is paid for. So a dearer replacement waits for its own cost, and a unit with
 *  no replacement is completed as it is. It runs before civ2-city's `process-yield/production`, which adds the turn's
 *  shields and completes the build. The barbarians know no advances, so nothing of theirs goes obsolete here.
 *
 * It emits `city:building-replaced`, with the build, the old unit and the new, as the original tells a person.
 *
 * One difference: the original takes one step a turn along the table, even to a unit that is obsolete too. Here a
 *  replacement the city can't build gives way at once to its own, since `CityBuild` builds only what is available. For
 *  the same reason a Chariot is completed as it is once its player knows Chivalry, whose Knights outclass the Elephant.
 */
const getRules = ({ cityBuildRegistry = CityBuildRegistry_1.instance, engine = Engine_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, } = {}) => {
    const isObsolete = (player, UnitType) => {
        const row = units_1.units[unitTable_1.unitTypes.indexOf(UnitType)], Obsoleting = row === undefined ? null : (0, unitTable_1.advanceType)(row[0]);
        return (Obsoleting !== null &&
            playerResearchRegistry.getByPlayer(player).completed(Obsoleting));
    };
    return [
        new ProcessYield_1.default(RuleIds_1.OBSOLETE_BUILD_REPLACED_RULE, new High_1.default(), new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Production), new Criterion_1.default((cityYield, city) => !(0, isBarbarian_1.default)(city.player())), new Effect_1.default((cityYield, city) => {
            var _a;
            const cityBuild = cityBuildRegistry.getByCity(city), Item = (_a = cityBuild.building()) === null || _a === void 0 ? void 0 : _a.item();
            if (Item === undefined || !isObsolete(city.player(), Item)) {
                return;
            }
            let Replacement = (0, exports.replacementOf)(Item);
            while (Replacement !== null &&
                !cityBuild.getAvailable(Replacement) &&
                isObsolete(city.player(), Replacement)) {
                Replacement = (0, exports.replacementOf)(Replacement);
            }
            if (Replacement === null || !cityBuild.getAvailable(Replacement)) {
                return;
            }
            cityBuild.build(Replacement);
            engine.emit('city:building-replaced', cityBuild, Item, Replacement);
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=obsoleteBuild.js.map