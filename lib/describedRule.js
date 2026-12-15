"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.describedRule = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
/**
 * `rule`, made by a helper that takes no `Description`, as a rule of its own type that says what it does
 *  (civ-clone/web-renderer#1196): the same id and priority, asking `rule` whether it applies and having it apply, so
 *  it behaves as `rule` does. What `rule` already says of itself is kept, before `description`: base-unit-healing's
 *  `heals_units`, which says the game heals its units (core-unit-promotion's `hasHealing`), is still said (#30).
 */
const describedRule = (rule, description) => {
    const RuleType = rule.constructor, id = rule.id(), own = rule.descriptions();
    return new RuleType(...(id === null ? [] : [id]), rule.priority(), new Criterion_1.default((...args) => rule.validate(...args)), new Effect_1.default((...args) => rule.process(...args)), ...(own.length === 0 ? [] : [new Description_1.default(...own)]), description);
};
exports.describedRule = describedRule;
exports.default = exports.describedRule;
//# sourceMappingURL=describedRule.js.map