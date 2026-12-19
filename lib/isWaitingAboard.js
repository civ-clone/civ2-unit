"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isWaitingAboard = void 0;
const Sleeping_1 = require("@civ-clone/base-unit-action-sleep/Rules/Sleeping");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
/**
 * Whether `unit` is aboard a ship, stowed or asleep, until it is landed. One that changes sides with its ship has to stay
 *  so: awake, it would be left in port as the ship sails. One awake in port may have begun some work there.
 */
const isWaitingAboard = (unit, transportRegistry) => {
    const busy = unit.busy();
    return ((busy instanceof Stowed_1.default || busy instanceof Sleeping_1.default) &&
        transportRegistry.hasUnit(unit));
};
exports.isWaitingAboard = isWaitingAboard;
exports.default = exports.isWaitingAboard;
//# sourceMappingURL=isWaitingAboard.js.map