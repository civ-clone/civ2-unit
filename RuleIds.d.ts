/** A person's new city starts on a defender, as in the original (civ-clone/web-renderer#1828). */
export declare const FIRST_BUILD_DEFENDER_RULE: string;
/** A person's city that finishes a unit builds another, as in the original (civ-clone/web-renderer#1828). */
export declare const REPEAT_UNIT_RULE: string;
/**
 * What a unit upgrades to: Leonardo's Workshop's table (`lib/upgrade`), as base-unit-upgrade's `UpgradeTarget` rule, for
 *  whatever else asks (a paid upgrade, the Civilopedia).
 */
export declare const UPGRADE_TARGET_RULE = 'civ2-unit:unit/upgrade-target';
/** A city builds what replaced a unit that has gone obsolete (`Rules/City/obsoleteBuild`), as part of `OBSOLESCENCE`. */
export declare const OBSOLETE_BUILD_REPLACED_RULE =
  'civ2-unit:city/process-yield/replace-obsolete-build';
