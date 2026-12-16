import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  WonderRegistry,
  instance as wonderRegistryInstance,
} from '@civ-clone/core-wonder/WonderRegistry';
import {
  firstStealableAdvance,
  stealableAdvances,
} from '@civ-clone/base-unit-action-steal-technology/lib/stealAdvance';
import Advance from '@civ-clone/core-science/Advance';
import ApolloProgram from '@civ-clone/base-wonder-apolloprogram/ApolloProgram';
import {
  FusionPower,
  Plastics,
  SpaceFlight,
  Superconductor,
} from '@civ-clone/civ2-science/Advances';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { Prince } from '@civ-clone/civ2-difficulty/Difficulties';
import { everBuilt } from '@civ-clone/base-wonder/lib/wonderHistory';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';
import { levelOf } from '@civ-clone/civ2-difficulty/level';
import { theftOrder } from './espionage';

// A random theft during a space race (OpenCiv2 `src/auto/unit_spy.cpp:352-366`, with `spaceship_race_active`,
//  `src/auto/spaceship.cpp:2079`, richardpenman/civ2@49f26ec).

/** What a random theft reads. Each defaults to its registry's instance. */
export interface TheftDependencies {
  cityImprovementRegistry?: CityImprovementRegistry;
  clientRegistry?: ClientRegistry;
  gameDifficultyRegistry?: GameDifficultyRegistry;
  playerResearchRegistry?: PlayerResearchRegistry;
  wonderRegistry?: WonderRegistry;
}

/** The advances a thief wants in a space race: those the spaceship's three groups of parts need, and Fusion Power. */
export const spaceshipAdvances: (typeof Advance)[] = [
  SpaceFlight,
  Plastics,
  Superconductor,
  FusionPower,
];

/**
 * Whether a space race is on: anyone has ever built the Apollo Program (a lost one counts: `wonder_city != -1`), or a
 *  person knows Space Flight. The original's "bloodlust" rule, which has no race, isn't offered here.
 */
export const spaceRaceActive = ({
  cityImprovementRegistry = cityImprovementRegistryInstance,
  clientRegistry = clientRegistryInstance,
  playerResearchRegistry = playerResearchRegistryInstance,
  wonderRegistry = wonderRegistryInstance,
}: TheftDependencies = {}): boolean =>
  everBuilt(ApolloProgram, wonderRegistry, cityImprovementRegistry) ||
  playerResearchRegistry
    .entries()
    .some(
      (research: PlayerResearch): boolean =>
        research.completed(SpaceFlight) &&
        isHuman(research.player(), clientRegistry)
    );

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
  dependencies: TheftDependencies = {}
): typeof Advance | null => {
  const {
      clientRegistry = clientRegistryInstance,
      gameDifficultyRegistry = gameDifficultyRegistryInstance,
      playerResearchRegistry = playerResearchRegistryInstance,
    } = dependencies,
    racing =
      (isHuman(thief, clientRegistry) ||
        levelOf(gameDifficultyRegistry) >= Prince.level()) &&
      spaceRaceActive(dependencies);

  if (!racing) {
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
