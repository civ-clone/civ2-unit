import Sleeping from '@civ-clone/base-unit-action-sleep/Rules/Sleeping';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import TransportRegistry from '@civ-clone/core-unit-transport/TransportRegistry';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * Whether `unit` is aboard a ship, stowed or asleep, until it is landed. One that changes sides with its ship has to stay
 *  so: awake, it would be left in port as the ship sails. One awake in port may have begun some work there.
 */
export const isWaitingAboard = (
  unit: Unit,
  transportRegistry: TransportRegistry
): boolean => {
  const busy = unit.busy();

  return (
    (busy instanceof Stowed || busy instanceof Sleeping) &&
    transportRegistry.hasUnit(unit)
  );
};

export default isWaitingAboard;
