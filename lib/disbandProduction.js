"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.disbandProduction = exports.DISBAND_SHARE = void 0;
const units_1 = require("../data/units");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const cosmic_1 = require("@civ-clone/civ2-rules/data/cosmic");
const isHuman_1 = require("@civ-clone/civ2-difficulty/isHuman");
const unitTable_1 = require("./unitTable");
/** The share of a unit's cost that the city it's disbanded in gets. */
exports.DISBAND_SHARE = 1 / 2;
const costs = new Map(units_1.units.map(([, , , , , , , , cost], index) => [
    unitTable_1.unitTypes[index],
    cost * cosmic_1.cosmic.shieldBoxRows,
]));
/**
 * What the city `unit` stands in adds to what it's building when its player disbands it there: half its cost in
 *  `@UNITS`, whatever the city pays for one, or `null` for nothing (OpenCiv2 `src/auto/unit.cpp:2590` `unit_cmd_disband`,
 *  richardpenman/civ2@49f26ec). Any city, an ally's included, and whatever it's building. Only a person gives this order:
 *  a unit a computer player gets rid of is only deleted. What's aboard goes with the unit and adds nothing.
 */
const disbandProduction = (unit, { cityRegistry = CityRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, } = {}) => {
    var _a;
    const city = cityRegistry.getByTile(unit.tile()), production = Math.trunc(((_a = costs.get(unit.constructor)) !== null && _a !== void 0 ? _a : 0) * exports.DISBAND_SHARE);
    return city === null ||
        production <= 0 ||
        !(0, isHuman_1.default)(unit.player(), clientRegistry)
        ? null
        : { city, production };
};
exports.disbandProduction = disbandProduction;
exports.default = exports.disbandProduction;
//# sourceMappingURL=disbandProduction.js.map