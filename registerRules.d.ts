import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A land unit short of the moves a step costs (`unit_move_dir`): one that hasn't moved this turn always gets there; one
 *  that has gets there with a chance of its remaining moves over the cost. Only land units roll; any other gets there. Route planning can count on the first, so a
 *  step is worth no more than a turn.
 */
export declare const shortStep: {
  succeeds: (
    unit: Unit,
    remaining: number,
    movement: number,
    cost: number,
    randomNumberGenerator: () => number
  ) => boolean;
  expectedCost: (movement: number) => number;
  chance: (
    unit: Unit,
    remaining: number,
    movement: number,
    cost: number
  ) => number;
};
/** A person's new city's first defender: the defensive units, strongest defence first. */
export declare const defenders: (typeof Unit)[];
/** base-unit-lifecycle's rule that destroys a defeated defender's stack, which says where it doesn't. */
export declare const DESTROY_STACK_RULE =
  'civ2-unit:unit/defeated/destroy-stack';
export declare const register: (game: Game) => void;
export default register;
