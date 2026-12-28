"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TheftAtRandom = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * The advance a random theft takes, `null` for nothing: the first rule's answer, in place of the original's walk over its
 *  table (`lib/spaceRaceTheft`'s `randomTheft`), which is what a game with no such rule has. This package registers none;
 *  `civ2-enhanced` does.
 */
class TheftAtRandom extends Rule_1.default {
}
exports.TheftAtRandom = TheftAtRandom;
exports.default = TheftAtRandom;
//# sourceMappingURL=TheftAtRandom.js.map