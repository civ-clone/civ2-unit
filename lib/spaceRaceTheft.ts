import {
  FusionPower,
  Plastics,
  SpaceFlight,
  Superconductor,
} from '@civ-clone/civ2-science/Advances';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  firstStealableAdvance,
  stealableAdvances,
} from '@civ-clone/base-unit-action-steal-technology/lib/stealAdvance';
import Advance from '@civ-clone/core-science/Advance';
import Dependencies from '@civ-clone/civ2-diplomacy/lib/Dependencies';
import Player from '@civ-clone/core-player/Player';
import { Prince } from '@civ-clone/civ2-difficulty/Difficulties';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';
import { levelOf } from '@civ-clone/civ2-difficulty/level';
import { raceActive } from '@civ-clone/civ2-diplomacy/lib/spaceRace';
import { theftOrder } from './espionage';

// A random theft during a space race (OpenCiv2 `src/auto/unit_spy.cpp:352-366`, with `spaceship_race_active`,
//  `src/auto/spaceship.cpp:2079`, richardpenman/civ2@49f26ec).

/** What a random theft reads: without `diplomacy` (civ2-diplomacy's `dependenciesOf(game)`), no race is ever on. */
export interface TheftDependencies {
  diplomacy?: Dependencies;
  playerResearchRegistry?: PlayerResearchRegistry;
}

/** The advances a thief wants in a space race: those the spaceship's three groups of parts need, and Fusion Power. */
export const spaceshipAdvances: (typeof Advance)[] = [
  SpaceFlight,
  Plastics,
  Superconductor,
  FusionPower,
];

/**
 * Whether a random theft by `thief` looks for the spaceship's advances: a space race is on, and it isn't a computer
 *  player below Prince.
 */
export const seeksSpaceshipAdvances = (
  thief: Player,
  diplomacy?: Dependencies
): boolean =>
  diplomacy !== undefined &&
  (isHuman(thief, diplomacy.clientRegistry) ||
    levelOf(diplomacy.gameDifficultyRegistry) >= Prince.level()) &&
  raceActive(diplomacy);

/**
 * The advance a random theft takes: with no space race, the first `thief` could take, walking `theftOrder` on and round
 *  from a drawn slot. In a race the walk goes on to the first of `spaceshipAdvances`; with none to take, it has gone all
 *  the way round, and the thief is left with the last it passed. A computer player below Prince takes the first
 *  whatever the race. `null` when there's nothing to take. One draw, always made.
 */
export const randomTheft = (
  thief: Player,
  victim: Player,
  randomNumberGenerator: () => number,
  {
    diplomacy,
    playerResearchRegistry = playerResearchRegistryInstance,
  }: TheftDependencies = {}
): typeof Advance | null => {
  if (!seeksSpaceshipAdvances(thief, diplomacy)) {
    return firstStealableAdvance(
      thief,
      victim,
      theftOrder,
      randomNumberGenerator,
      { playerResearchRegistry }
    );
  }

  const start = Math.floor(randomNumberGenerator() * theftOrder.length),
    stealable = stealableAdvances(thief, victim, playerResearchRegistry),
    // As `firstStealableAdvance` walks: the table, then any other package's advances.
    walk = [
      ...theftOrder,
      ...stealable.filter(
        (AdvanceType: typeof Advance): boolean =>
          !theftOrder.includes(AdvanceType)
      ),
    ],
    passed = [...walk.slice(start), ...walk.slice(0, start)].filter(
      (AdvanceType: typeof Advance | null): AdvanceType is typeof Advance =>
        AdvanceType !== null && stealable.includes(AdvanceType)
    );

  return (
    passed.find((AdvanceType: typeof Advance): boolean =>
      spaceshipAdvances.includes(AdvanceType)
    ) ??
    passed.pop() ??
    null
  );
};

export default randomTheft;
