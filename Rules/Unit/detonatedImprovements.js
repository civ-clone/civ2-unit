"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const TileImprovements_1 = require("@civ-clone/civ2-world/TileImprovements");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const Detonated_1 = require("@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const detonatedRules_1 = require("@civ-clone/base-unit-lifecycle/lib/detonatedRules");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const core_random_1 = require("@civ-clone/core-random");
/**
 * What a nuclear blast takes off the land: the tile it goes off over and the 8 around it, those with a city aside
 *  (OpenCiv2 `src/auto/unit.cpp:5095` `nuclear_blast`, richardpenman/civ2@49f26ec):
 * - a fortress, always. The test is `(improvements & 0x42) == 0x40`, which an airbase (0x42) fails, so it stands;
 * - the railroad 1 time in 2, leaving the road, which is never lost;
 * - the mine 1 in 2, and the irrigation 1 in 2, each its own draw. Farmland is both bits at once there, and only the
 *   mine's is cleared, 1 in 2: the farmland goes and the irrigation stays.
 *
 * Every draw is made whether or not there's anything to lose. After the cities are halved and before the pollution
 *  (base-unit-lifecycle's `detonatedRules`), which the original draws tile by tile with these.
 */
const getRules = ({ cityRegistry = CityRegistry_1.instance, randomNumberGenerator = core_random_1.instance, ruleRegistry = RuleRegistry_1.instance, tileImprovementRegistry = TileImprovementRegistry_1.instance, stopped = () => false, } = {}) => {
    const remove = (tile, Improvement) => tileImprovementRegistry
        .getByTile(tile)
        .filter((improvement) => improvement instanceof Improvement)
        .forEach((improvement) => {
        ruleRegistry.process(Removed_1.default, tile, improvement);
    }), half = () => randomNumberGenerator() < 1 / 2;
    return [
        new Detonated_1.default('civ2-unit:unit/detonated/remove-improvements', new Priority_1.default(detonatedRules_1.HALVE_CITIES_PRIORITY), new Effect_1.default((unit, tile) => {
            if (stopped(unit, tile)) {
                return;
            }
            [tile, ...tile.getNeighbours()]
                .filter((areaTile) => areaTile.isLand() && cityRegistry.getByTile(areaTile) === null)
                .forEach((areaTile) => {
                remove(areaTile, TileImprovements_1.Fortress);
                if (half()) {
                    remove(areaTile, TileImprovements_1.Railroad);
                }
                if (tileImprovementRegistry
                    .getByTile(areaTile)
                    .some((improvement) => improvement instanceof TileImprovements_1.Farmland)) {
                    if (half()) {
                        remove(areaTile, TileImprovements_1.Farmland);
                    }
                    return;
                }
                if (half()) {
                    remove(areaTile, TileImprovements_1.Mine);
                }
                if (half()) {
                    remove(areaTile, TileImprovements_1.Irrigation);
                }
            });
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=detonatedImprovements.js.map