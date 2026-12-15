import Description from '@civ-clone/core-rule/Description';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * `rule`, made by a helper that takes no `Description`, as a rule of its own type that says what it does
 *  (civ-clone/web-renderer#1196): the same id and priority, asking `rule` whether it applies and having it apply, so
 *  it behaves as `rule` does. What `rule` already says of itself is kept, before `description`: base-unit-healing's
 *  `heals_units`, which says the game heals its units (core-unit-promotion's `hasHealing`), is still said (#30).
 */
export declare const describedRule: <R extends Rule<any, any>>(
  rule: R,
  description: Description
) => R;
export default describedRule;
