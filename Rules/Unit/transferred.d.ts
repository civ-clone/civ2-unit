import { PendingEffectRegistry } from '@civ-clone/core-pending-effect/PendingEffectRegistry';
import { StrategyNoteRegistry } from '@civ-clone/core-strategy/StrategyNoteRegistry';
import { TransportRegistry } from '@civ-clone/core-unit-transport/TransportRegistry';
import Transferred from '@civ-clone/core-unit/Rules/Transferred';
export declare const getRules: (
  strategyNoteRegistry?: StrategyNoteRegistry,
  pendingEffectRegistry?: PendingEffectRegistry,
  transportRegistry?: TransportRegistry
) => Transferred[];
export default getRules;
