import {
  BROKEN,
  FlagRegistries,
  hasFlag,
} from '@civ-clone/civ2-diplomacy/lib/flags';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  TreatyLevel,
  treatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import { Attack } from '@civ-clone/core-unit/Yields';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';

/** What an attack that breaks a treaty, or starts a war undeclared, is multiplied by. */
export const TREATY_BREAKING_MULTIPLIER = 2;

/**
 * Whether `attacker` attacking `defender` now is a surprise: under a ceasefire or a peace; or, with neither, met (or
 *  `attacker` has cancelled a treaty with them) and not at war.
 */
export const isSurprise = (
  attacker: Player,
  defender: Player,
  registries: FlagRegistries
): boolean => {
  const level = treatyLevel(registries, attacker, defender);

  if (level === TreatyLevel.Ceasefire || level === TreatyLevel.Peace) {
    return true;
  }

  return (
    level === TreatyLevel.Contact &&
    (registries.interactionRegistry
      .getByPlayers(attacker, defender)
      .some((interaction) => interaction instanceof Contact) ||
      hasFlag(registries, attacker, defender, BROKEN))
  );
};

// An attack on a person's unit is doubled when it breaks a treaty, or comes with no war declared from a player they've
//  met (OpenCiv2 `src/auto/unit_combat.cpp:406` `unit_resolve_attack_break_treaty`, richardpenman/civ2@49f26ec). Never
//  one on a computer player's. The battle is fought before the war it starts (`forcedWar`), so what stood between the
//  two when it was ordered is what's asked here. The original doesn't tell its computer players of it as they weigh an
//  attack; here `strength` answers the battle and the estimate alike, as it does for the level's handicaps.
export const getRules = (
  interactionRegistry: InteractionRegistry = interactionRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance
): Strength[] => [
  new Strength(
    'civ2-unit:unit/strength/treaty-breaking-attack',
    new Criterion(
      (attacker: Unit, defender: Unit): boolean =>
        attacker.player() !== defender.player() &&
        !isBarbarian(attacker.player()) &&
        isHuman(defender.player(), clientRegistry)
    ),
    new Criterion((attacker: Unit, defender: Unit): boolean =>
      isSurprise(attacker.player(), defender.player(), { interactionRegistry })
    ),
    new Effect((attacker: Unit, defender: Unit, attack: Attack): void =>
      attack.add(
        attack.value() * (TREATY_BREAKING_MULTIPLIER - 1),
        'TreatyBreaking'
      )
    )
  ),
];

export default getRules;
