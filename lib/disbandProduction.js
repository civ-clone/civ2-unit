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
// Each unit's cost, in rows of shields.
const costs = new Map(units_1.units.map(([, , , , , , , , cost], index) => [
    unitTable_1.unitTypes[index],
    cost,
]));
/**
 * What the city `unit` stands in adds to what it's building when its player disbands it there: half its cost in
 *  `@UNITS`, or `null` for nothing. Any city, an ally's included, and whatever it's building, or nothing. What's aboard
 *  goes with the unit and adds nothing.
 *
 * A person's unit counts at @COSMIC's 10 shields a row, whatever the city pays for one (OpenCiv2
 *  `src/auto/unit.cpp:2590` `unit_cmd_disband`, richardpenman/civ2@49f26ec). A computer player's, disbanded because it's
 *  obsolete (`src/auto/ai.cpp:925` `ai_assess_unit_upgrade`), counts at the city's own rows, which a computer player's
 *  level sets. A unit its home can't support isn't disbanded by this order, and gives nobody anything
 *  (`src/auto/city.cpp:4087` `city_disband_unsupported_units`).
 */
const disbandProduction = (unit, { cityRegistry = CityRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, computerRows = () => cosmic_1.cosmic.shieldBoxRows, } = {}) => {
    var _a;
    const city = cityRegistry.getByTile(unit.tile());
    if (city === null) {
        return null;
    }
    const rows = (0, isHuman_1.default)(unit.player(), clientRegistry) ||
        (0, isHuman_1.default)(city.player(), clientRegistry)
        ? cosmic_1.cosmic.shieldBoxRows
        : computerRows(), production = Math.trunc(((_a = costs.get(unit.constructor)) !== null && _a !== void 0 ? _a : 0) * rows * exports.DISBAND_SHARE);
    return production > 0 ? { city, production } : null;
};
exports.disbandProduction = disbandProduction;
exports.default = exports.disbandProduction;
//# sourceMappingURL=disbandProduction.js.map