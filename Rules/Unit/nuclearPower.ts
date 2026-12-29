import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Movement } from '@civ-clone/core-unit/Yields';
import Naval from '@civ-clone/base-unit-type-naval/Naval';
import NuclearPower from '@civ-clone/base-science-advance-nuclearpower/NuclearPower';
import Priority from '@civ-clone/core-rule/Priority';
import Unit from '@civ-clone/core-unit/Unit';
import UnitYield from '@civ-clone/core-unit/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { isA } from '@civ-clone/core-unit/traits';

/**
 * Between the `Normal` rules that set a unit's movement and the `Low` one that cuts a damaged unit's, as civ2-wonder's
 *  Lighthouse and Magellan's Expedition are.
 */
export const BEFORE_DAMAGE = 2500;

/** The moves Nuclear Power adds, read by its rule and by what it says it does. */
export const NUCLEAR_POWER_MOVES: number = 1;

// The ships of a player who knows Nuclear Power have one more move (OpenCiv2 `src/auto/unit.cpp:3612` `unit_max_moves`,
//  richardpenman/civ2@49f26ec): coast-bound ones too, unlike the Lighthouse's.
export const getRules = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
): UnitYield[] => [
  new UnitYield(
    'civ2-unit:unit/yield/nuclear-power',
    new Priority(BEFORE_DAMAGE),
    new Criterion(
      (unit: Unit, unitYield: Yield): boolean => unitYield instanceof Movement
    ),
    new Criterion((unit: Unit): boolean => isA(unit, Naval)),
    new Criterion((unit: Unit): boolean =>
      playerResearchRegistry
        .filter((playerResearch) => playerResearch.player() === unit.player())
        .some((playerResearch) => playerResearch.completed(NuclearPower))
    ),
    // A ship that can't move at all still can't. Asked here, as every criterion is asked before any rule sets the yield.
    new Effect((unit: Unit, unitYield: Yield): void => {
      if (unitYield.value() > 0) {
        unitYield.add(NUCLEAR_POWER_MOVES, NuclearPower.name);
      }
    }),
    new Description({
      type: 'unit_movement',
      subject: NuclearPower,
      unit: Naval,
      value: NUCLEAR_POWER_MOVES,
      scope: 'player',
    })
  ),
];

export default getRules;
