"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pillagedOwner = exports.nearestCity = void 0;
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const distance_1 = require("./distance");
/**
 * The city nearest `tile`, anyone's, at any distance, by `map_distance` (OpenCiv2 `city_find_nearest(x, y, -1, ...)`):
 *  the first of the nearest, in the registry's order, as the original takes the first in its own. `null` with no
 *  cities.
 */
const nearestCity = (cityRegistry, tile) => cityRegistry.entries().reduce(([nearest, best], city) => {
    const measured = (0, distance_1.default)(tile, city.tile());
    return measured < best ? [city, measured] : [nearest, best];
}, [null, Infinity])[0];
exports.nearestCity = nearestCity;
/**
 * Whose a pillaged square is: in a game with borders (core-territory, the Culture add-on), whoever holds it, and
 *  otherwise, or where nobody holds it, the owner of the city nearest it (`nearestCity`). `null` with no cities.
 */
const pillagedOwner = (cityRegistry, tile) => { var _a, _b, _c; return (_c = (_a = (0, TileOwner_1.holderOf)(tile)) !== null && _a !== void 0 ? _a : (_b = (0, exports.nearestCity)(cityRegistry, tile)) === null || _b === void 0 ? void 0 : _b.player()) !== null && _c !== void 0 ? _c : null; };
exports.pillagedOwner = pillagedOwner;
exports.default = exports.nearestCity;
//# sourceMappingURL=nearestCity.js.map