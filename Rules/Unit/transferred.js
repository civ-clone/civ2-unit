"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const StrategyNoteRegistry_1 = require("@civ-clone/core-strategy/StrategyNoteRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Fortified_1 = require("@civ-clone/base-unit-action-fortify/Rules/Fortified");
const Fortifying_1 = require("@civ-clone/base-unit-action-fortify/Rules/Fortifying");
const Transferred_1 = require("@civ-clone/core-unit/Rules/Transferred");
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
/** What a unit's standing orders are kept under: a GoTo, a route to build, Auto and Explore. */
const ORDERS = ['currentPath', 'buildRoute', 'automate', 'explore'];
const getRules = (strategyNoteRegistry = StrategyNoteRegistry_1.instance) => [
    // A unit that changes sides loses any orders but fortifying, as one that defects with its city does
    //  (`city_incite_transfer`, `city.cpp:2271-2274`): they were its last owner's.
    new Transferred_1.default('civ2-unit:unit/transferred/clear-orders', new Effect_1.default((unit) => {
        const busy = unit.busy();
        ORDERS.forEach((order) => {
            const note = strategyNoteRegistry.getByKey((0, StrategyNote_1.generateKey)(unit, order));
            if (note !== undefined) {
                strategyNoteRegistry.unregister(note);
            }
        });
        if (busy === null ||
            busy instanceof Fortifying_1.default ||
            busy instanceof Fortified_1.default) {
            return;
        }
        unit.setBusy();
        unit.setStatus(null);
        unit.setActive();
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=transferred.js.map