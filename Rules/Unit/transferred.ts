import {
  StrategyNoteRegistry,
  instance as strategyNoteRegistryInstance,
} from '@civ-clone/core-strategy/StrategyNoteRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Fortified from '@civ-clone/base-unit-action-fortify/Rules/Fortified';
import Fortifying from '@civ-clone/base-unit-action-fortify/Rules/Fortifying';
import Transferred from '@civ-clone/core-unit/Rules/Transferred';
import Unit from '@civ-clone/core-unit/Unit';
import { generateKey } from '@civ-clone/core-strategy/StrategyNote';

/** What a unit's standing orders are kept under: a GoTo, a route to build, Auto and Explore. */
const ORDERS = ['currentPath', 'buildRoute', 'automate', 'explore'];

export const getRules = (
  strategyNoteRegistry: StrategyNoteRegistry = strategyNoteRegistryInstance
): Transferred[] => [
  // A unit that changes sides loses any orders but fortifying, as one that defects with its city does
  //  (`city_incite_transfer`, `city.cpp:2271-2274`): they were its last owner's.
  new Transferred(
    'civ2-unit:unit/transferred/clear-orders',
    new Effect((unit: Unit): void => {
      const busy = unit.busy();

      ORDERS.forEach((order) => {
        const note = strategyNoteRegistry.getByKey(generateKey(unit, order));

        if (note !== undefined) {
          strategyNoteRegistry.unregister(note);
        }
      });

      if (
        busy === null ||
        busy instanceof Fortifying ||
        busy instanceof Fortified
      ) {
        return;
      }

      unit.setBusy();
      unit.setStatus(null);
      unit.setActive();
    })
  ),
];

export default getRules;
