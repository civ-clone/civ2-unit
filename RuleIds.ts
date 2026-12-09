import {
  firstBuildDefenderRuleId,
  repeatUnitRuleId,
} from '@civ-clone/base-unit-build/lib/cityUnitRules';

// The ids of rules this package registers that a rule set elsewhere (civ2-enhanced) supersedes.

/** A person's new city starts on a defender, as in the original (civ-clone/web-renderer#1828). */
export const FIRST_BUILD_DEFENDER_RULE = firstBuildDefenderRuleId('civ2-unit');

/** A person's city that finishes a unit builds another, as in the original (civ-clone/web-renderer#1828). */
export const REPEAT_UNIT_RULE = repeatUnitRuleId('civ2-unit');
