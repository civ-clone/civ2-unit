import { FlagRegistries } from '@civ-clone/civ2-diplomacy/lib/flags';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import Player from '@civ-clone/core-player/Player';
import Strength from '@civ-clone/core-unit/Rules/Strength';
/** What an attack that breaks a treaty, or starts a war undeclared, is multiplied by. */
export declare const TREATY_BREAKING_MULTIPLIER = 2;
/**
 * Whether `attacker` attacking `defender` now is a surprise: under a ceasefire or a peace; or, with neither, met (or
 *  `attacker` has cancelled a treaty with them) and not at war.
 */
export declare const isSurprise: (
  attacker: Player,
  defender: Player,
  registries: FlagRegistries
) => boolean;
export declare const getRules: (
  interactionRegistry?: InteractionRegistry,
  clientRegistry?: ClientRegistry
) => Strength[];
export default getRules;
