"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OBSOLETE_BUILD_REPLACED_RULE = exports.UPGRADE_TARGET_RULE = exports.REPEAT_UNIT_RULE = exports.FIRST_BUILD_DEFENDER_RULE = void 0;
const cityUnitRules_1 = require("@civ-clone/base-unit-build/lib/cityUnitRules");
// The ids of rules this package registers that a rule set elsewhere (civ2-enhanced) supersedes.
/** A person's new city starts on a defender, as in the original (civ-clone/web-renderer#1828). */
exports.FIRST_BUILD_DEFENDER_RULE = (0, cityUnitRules_1.firstBuildDefenderRuleId)('civ2-unit');
/** A person's city that finishes a unit builds another, as in the original (civ-clone/web-renderer#1828). */
exports.REPEAT_UNIT_RULE = (0, cityUnitRules_1.repeatUnitRuleId)('civ2-unit');
/**
 * What a unit upgrades to: Leonardo's Workshop's table (`lib/upgrade`), as base-unit-upgrade's `UpgradeTarget` rule, for
 *  whatever else asks (a paid upgrade, the Civilopedia).
 */
exports.UPGRADE_TARGET_RULE = 'civ2-unit:unit/upgrade-target';
/** A city builds what replaced a unit that has gone obsolete (`Rules/City/obsoleteBuild`), as part of `OBSOLESCENCE`. */
exports.OBSOLETE_BUILD_REPLACED_RULE = 'civ2-unit:city/process-yield/replace-obsolete-build';
//# sourceMappingURL=RuleIds.js.map