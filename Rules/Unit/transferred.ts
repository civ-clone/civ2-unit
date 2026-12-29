import {
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect/PendingEffectRegistry';
import {
  StrategyNoteRegistry,
  instance as strategyNoteRegistryInstance,
} from '@civ-clone/core-strategy/StrategyNoteRegistry';
import {
  TransportRegistry,
  instance as transportRegistryInstance,
} from '@civ-clone/core-unit-transport/TransportRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Fortified from '@civ-clone/base-unit-action-fortify/Rules/Fortified';
import Fortifying from '@civ-clone/base-unit-action-fortify/Rules/Fortifying';
import isWaitingAboard from '../../lib/isWaitingAboard';
import Transferred from '@civ-clone/core-unit/Rules/Transferred';
import Unit from '@civ-clone/core-unit/Unit';
import { countsWork } from '@civ-clone/core-unit/sharedWork';
import { generateKey } from '@civ-clone/core-strategy/StrategyNote';

/** What a unit's standing orders are kept under: a GoTo, a route to build, Auto and Explore. */
const ORDERS = ['currentPath', 'buildRoute', 'automate', 'explore'];

export const getRules = (
  strategyNoteRegistry: StrategyNoteRegistry = strategyNoteRegistryInstance,
  pendingEffectRegistry: PendingEffectRegistry = pendingEffectRegistryInstance,
  transportRegistry: TransportRegistry = transportRegistryInstance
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
        busy instanceof Fortified ||
        isWaitingAboard(unit, transportRegistry)
      ) {
        return;
      }

      // Work it had begun is written off, or a saved game would take it up again in place of what it does next. Not the
      //  terrain work it has done, which goes with it to its new owner: nothing here clears its `counter`
      //  (`unit_bribe_transfer`, `unit_spy.cpp`:1023-1046; `city.cpp`:2043-2054), and it counts towards its next job
      //  (`Rules/Unit/sharedWork`, civ-clone/web-renderer#1059).
      pendingEffectRegistry
        .getByTarget(unit)
        .filter(
          (effect) => effect.data().endTurn !== undefined && !countsWork(effect)
        )
        .forEach((effect) => pendingEffectRegistry.unregister(effect));
      unit.setBusy();
      unit.setStatus(null);
      unit.setActive();
    })
  ),
];

export default getRules;
