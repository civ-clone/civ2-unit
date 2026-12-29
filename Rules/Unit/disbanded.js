"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CityBuildRegistry_1 = require("@civ-clone/core-city-build/CityBuildRegistry");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Actions_1 = require("../../Actions");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Yields_1 = require("@civ-clone/civ2-world/Yields");
// A unit disbanded in a city adds what its order says (`lib/disbandProduction`) to what the city is building.
const getRules = (cityRegistry = CityRegistry_1.instance, cityBuildRegistry = CityBuildRegistry_1.instance) => [
    new Moved_1.default('civ2-unit:unit/moved/disband-production', new Criterion_1.default((unit, action) => action instanceof Actions_1.Disband &&
        action.production() !== null &&
        cityRegistry.getByTile(action.from()) !== null), new Effect_1.default((unit, action) => cityBuildRegistry
        .getByCity(cityRegistry.getByTile(action.from()))
        .add(new Yields_1.Production(action.production(), 'Disband')))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=disbanded.js.map