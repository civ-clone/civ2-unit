import {
  CAUGHT_CHECK,
  EscapeMode,
  HARD,
  MissionEscapeMode,
  ORDINARY,
  escapeOdds,
} from '@civ-clone/base-unit-agent/lib/escape';
import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect/PendingEffectRegistry';
import {
  PlayerGovernmentRegistry,
  instance as playerGovernmentRegistryInstance,
} from '@civ-clone/core-government/PlayerGovernmentRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  PlayerTreasuryRegistry,
  instance as playerTreasuryRegistryInstance,
} from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import {
  PRODUCTION,
  deviceDiscovered,
  detected,
  improvementOrder,
  isSpy,
  isVeteran,
  randomSabotageTarget,
  sabotagesProduction,
} from '../../lib/espionage';
import {
  addSubversions,
  forgetCity,
  investigated,
  markInvestigated,
} from '../../lib/missionRecords';
import stealAdvance, {
  stealableAdvances,
} from '@civ-clone/base-unit-action-steal-technology/lib/stealAdvance';
import randomTheft from '../../lib/spaceRaceTheft';
import Action from '@civ-clone/core-unit/Action';
import AdvanceStolen from '@civ-clone/base-unit-action-steal-technology/AdvanceStolen';
import AgentSurvives from '@civ-clone/base-unit-agent/Rules/AgentSurvives';
import BribeUnit from '@civ-clone/base-unit-action-bribe-unit/BribeUnit';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import CitySabotaged from '@civ-clone/base-unit-action-industrial-sabotage/Rules/CitySabotaged';
import CityWalls from '@civ-clone/base-city-improvement-citywalls/CityWalls';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import DevicePlanted from '@civ-clone/base-unit-action-plant-nuclear-device/Rules/DevicePlanted';
import Effect from '@civ-clone/core-rule/Effect';
import EstablishEmbassy from '@civ-clone/base-unit-action-establish-embassy/EstablishEmbassy';
import Fundamentalism from '@civ-clone/base-government-fundamentalism/Fundamentalism';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import InciteRevolt from '@civ-clone/base-unit-action-incite-revolt/InciteRevolt';
import IndustrialSabotage from '@civ-clone/base-unit-action-industrial-sabotage/IndustrialSabotage';
import InvestigateCity from '@civ-clone/base-unit-action-investigate-city/InvestigateCity';
import MissionDetected from '@civ-clone/base-unit-agent/Rules/MissionDetected';
import MissionMode from '@civ-clone/base-unit-agent/Rules/MissionMode';
import MissionTargets from '@civ-clone/base-unit-agent/Rules/MissionTargets';
import Palace from '@civ-clone/base-city-improvement-palace/Palace';
import PlantNuclearDevice from '@civ-clone/base-unit-action-plant-nuclear-device/PlantNuclearDevice';
import Player from '@civ-clone/core-player/Player';
import PoisonWater from '@civ-clone/base-unit-action-poison-water/PoisonWater';
import RevoltIncited from '@civ-clone/base-unit-action-incite-revolt/Rules/RevoltIncited';
import StealTechnology from '@civ-clone/base-unit-action-steal-technology/StealTechnology';
import SubvertCity from '@civ-clone/base-unit-action-incite-revolt/SubvertCity';
import TechnologyStolen from '@civ-clone/base-unit-action-steal-technology/Rules/TechnologyStolen';
import Unit from '@civ-clone/core-unit/Unit';
import { canEnter } from '@civ-clone/core-unit/Rules/CanEnter';
import UnitBribed from '@civ-clone/base-unit-action-bribe-unit/Rules/UnitBribed';
import canGainCity from '@civ-clone/core-city/lib/canGainCity';
import Captured from '@civ-clone/core-city/Rules/Captured';
import TheftAtRandom from './TheftAtRandom';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import { Food } from '@civ-clone/civ2-city/Yields';
import { Embark, Move } from '../../Actions';
import {
  ITransport,
  isTransport,
} from '@civ-clone/core-unit-transport/Transport';
import {
  TransportRegistry,
  instance as transportRegistryInstance,
} from '@civ-clone/core-unit-transport/TransportRegistry';
import Fortified from '@civ-clone/base-unit-action-fortify/Rules/Fortified';
import Fortifying from '@civ-clone/base-unit-action-fortify/Rules/Fortifying';
import isWaitingAboard from '../../lib/isWaitingAboard';
import { Low } from '@civ-clone/core-rule/Priorities';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Tile from '@civ-clone/core-world/Tile';
import Yield from '@civ-clone/core-yield/Yield';
import { cosmic } from '@civ-clone/civ2-rules/data/cosmic';
import WaterPoisoned from '@civ-clone/base-unit-action-poison-water/Rules/WaterPoisoned';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import {
  grantPromotion,
  hasPromotion,
} from '@civ-clone/core-unit-promotion/promotions';
import Advance from '@civ-clone/core-science/Advance';
import escape from '@civ-clone/base-unit-agent/lib/escape';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';
import makeContact from '@civ-clone/base-diplomacy-interaction-contact/makeContact';
import nearestCity from '../../lib/nearestCity';
import { nuclearDeviceDiscovered } from '@civ-clone/civ2-diplomacy/lib/espionage';
import payFrom from '@civ-clone/base-unit-agent/lib/pay';
import Dependencies from '@civ-clone/civ2-diplomacy/lib/Dependencies';
import { instance as randomNumberGeneratorInstance } from '@civ-clone/core-random';

/** The city missions whose agent tries to escape afterwards (`spy_try_escape(unit, mode, victim)`), a Diplomat never. */
export const escapingMissions = [
  StealTechnology,
  IndustrialSabotage,
  PoisonWater,
  InciteRevolt,
];

export interface EspionageDependencies {
  cityBuildRegistry?: CityBuildRegistry;
  cityGrowthRegistry?: CityGrowthRegistry;
  cityImprovementRegistry?: CityImprovementRegistry;
  cityRegistry?: CityRegistry;
  clientRegistry?: ClientRegistry;
  // civ2-diplomacy's dependencies (`dependenciesOf(game)`), for `nuclearDeviceDiscovered` and for whether a
  //  space race is on (`lib/spaceRaceTheft`).
  diplomacy?: Dependencies;
  engine?: Engine;
  interactionRegistry?: InteractionRegistry;
  pendingEffectRegistry?: PendingEffectRegistry;
  playerGovernmentRegistry?: PlayerGovernmentRegistry;
  playerResearchRegistry?: PlayerResearchRegistry;
  playerTreasuryRegistry?: PlayerTreasuryRegistry;
  randomNumberGenerator?: () => number;
  ruleRegistry?: RuleRegistry;
  transportRegistry?: TransportRegistry;
  turn?: Turn;
  unitImprovementRegistry?: UnitImprovementRegistry;
  unitRegistry?: UnitRegistry;
  /** What else paying the doubled price does to the city, just before it changes hands (civ2-city: its founder). */
  inciterBecomesFounder?: (city: City, inciter: Player) => void;
}

/** A third of a move, what a person's Spy pays for an embassy or a first investigation (`moves_used++`, one of @COSMIC's
 *  road movement multiplier's steps). */
export const THIRD_OF_A_MOVE = 1 / cosmic.roadMoveMultiplier;

const forgetRobbed = (
  city: City,
  interactionRegistry: InteractionRegistry
): void =>
  interactionRegistry
    .entries()
    .filter(
      (interaction) =>
        interaction instanceof AdvanceStolen &&
        (interaction as unknown as AdvanceStolen).city() === city
    )
    .forEach((interaction) => interactionRegistry.unregister(interaction));

/** Whether anyone has robbed `city` of an advance (`CITYF_TECH_STOLEN`). */
export const robbed = (
  city: City,
  interactionRegistry: InteractionRegistry = interactionRegistryInstance
): boolean =>
  interactionRegistry
    .entries()
    .some(
      (interaction) =>
        interaction instanceof AdvanceStolen &&
        (interaction as unknown as AdvanceStolen).city() === city
    );

/**
 * Civilization II's Diplomat and Spy missions on base-unit-agent's seams (OpenCiv2 `src/auto/unit_spy.cpp`):
 *
 * - **Contact:** a mission on a city makes contact first (`spy_city_mission`'s `diplo_set_treaty_flags(civ, civ2, 1)`).
 * - **Escape modes** (`MissionMode`): a theft with no target chosen, at a city already robbed, is hard (`:384-393`);
 *   poisoning draws ordinary or hard (`:641-642`).
 * - **Caught checks** (`AgentSurvives` with `CAUGHT_CHECK`, `spy_check_caught`, odds 3 or 6 for a veteran Spy, and a
 *   Diplomat always caught): one for a hard theft; for a chosen sabotage one, a second for a city with a Palace and a
 *   third when the target is City Walls (`:510-521`); three for a nuclear device, a fourth for a Palace (`:680-686`).
 *   Every other mission has none.
 * - **After the mission** (`AgentSurvives` with the resolved mode): a Diplomat is used up; a Spy pays a move, then
 *   escapes with odds 2, doubled for a veteran and halved when hard, to its nearest city, and becomes a veteran
 *   (`spy_try_escape`). An embassy or an investigation uses up a computer's agent and a person's Diplomat; a person's
 *   Spy stays, paying a third of a move for the embassy and for the first investigation of a city
 *   (`:262-320`). A planted device leaves the Spy as it is (the original makes no escape; the blast takes it).
 *   Sabotaging a unit keeps its own escape (base-unit-action-sabotage-unit's options), so no rule here answers for it.
 * - **Targets** (`MissionTargets`): only a person's Spy chooses: an advance at a city not yet robbed, or, when there is
 *   something to sabotage, any building but the Palace, SDI Defense and Wonders, or the production.
 * - **Counter-espionage** (`MissionDetected`): a random theft is detected by each Diplomat or Spy in the city in turn,
 *   at 20, 40 or 60 in 100 (Diplomat, Spy, veteran Spy), the first success stopping it (`:405-420`).
 * - **Effects:** the advance stolen; the building or production sabotaged, but only when either side is a person (the
 *   original's effect sits inside that test, `:577-618`, so two computer players' sabotage only spends the agent); the
 *   water poisoned; whether a planted device is discovered (½, a veteran ¼, never a Fundamentalist's), with
 *   civ2-diplomacy's `nuclearDeviceDiscovered`; a city incited, paid for and captured with the action as the cause;
 *   a unit bribed and rehomed.
 */
export const getRules = ({
  cityBuildRegistry = cityBuildRegistryInstance,
  cityGrowthRegistry = cityGrowthRegistryInstance,
  cityImprovementRegistry = cityImprovementRegistryInstance,
  cityRegistry = cityRegistryInstance,
  clientRegistry = clientRegistryInstance,
  diplomacy,
  engine = engineInstance,
  interactionRegistry = interactionRegistryInstance,
  pendingEffectRegistry = pendingEffectRegistryInstance,
  playerGovernmentRegistry = playerGovernmentRegistryInstance,
  playerResearchRegistry = playerResearchRegistryInstance,
  playerTreasuryRegistry = playerTreasuryRegistryInstance,
  randomNumberGenerator = randomNumberGeneratorInstance,
  ruleRegistry = ruleRegistryInstance,
  transportRegistry = transportRegistryInstance,
  turn = turnInstance,
  unitImprovementRegistry = unitImprovementRegistryInstance,
  unitRegistry = unitRegistryInstance,
  inciterBecomesFounder = (): void => {},
}: EspionageDependencies = {}): (
  | MissionMode
  | AgentSurvives
  | MissionTargets
  | MissionDetected
  | TechnologyStolen
  | CitySabotaged
  | DevicePlanted
  | WaterPoisoned
  | RevoltIncited
  | UnitBribed
  | ProcessYield
  | Captured
  | Destroyed
)[] => {
  const veteran = (unit: Unit): boolean =>
      isVeteran(unit, unitImprovementRegistry),
    human = (player: Player): boolean => isHuman(player, clientRegistry),
    is = (mission: Action, ...types: Function[]): boolean =>
      types.some((Type: Function): boolean => mission instanceof Type),
    cityOf = (mission: Action): City =>
      (mission as unknown as { city(): City }).city(),
    has = (city: City, Improvement: typeof CityImprovement): boolean =>
      cityImprovementRegistry
        .getByCity(city)
        .some(
          (improvement: CityImprovement): boolean =>
            improvement instanceof Improvement && !improvement.destroyed()
        ),
    // `spy_check_caught` `count` times: a Spy must escape each (odds 3, 6 for a veteran); a Diplomat never does. An
    //  escape is `spy_try_escape(unit, -1, civ)` in full: the Spy goes to its nearest city with its moves spent, even
    //  before the mission (`unit_spy.cpp:47-62`), but pays no move and isn't promoted for it.
    caughtChecks = (unit: Unit, mission: Action, count: number): boolean => {
      for (let i = 0; i < count; i++) {
        if (
          !isSpy(unit) ||
          !escape(unit, CAUGHT_CHECK, {
            action: mission,
            cityRegistry,
            odds: (agent: Unit, mode: EscapeMode): number =>
              escapeOdds(mode, veteran(agent)),
            randomNumberGenerator,
            relocates: true,
            ruleRegistry,
            transportRegistry,
          })
        ) {
          return false;
        }
      }

      return true;
    },
    // The advance a theft takes and the building a random sabotage takes, each walked from a slot drawn as the mission
    //  starts, before any caught check or detection and whatever comes of them (`unit_spy.cpp:352-366`, `:459-468`).
    theft = new WeakMap<Action, typeof Advance | null>(),
    sabotage = new WeakMap<Action, typeof CityImprovement | null>(),
    theftAtRandom = (thief: Player, victim: Player): typeof Advance | null => {
      // A rule's choice in place of the original's walk: none here has one.
      const [chosen] = ruleRegistry.process(TheftAtRandom, thief, victim);

      return chosen !== undefined
        ? chosen
        : randomTheft(thief, victim, randomNumberGenerator, {
            diplomacy,
            playerResearchRegistry,
          });
    },
    theftOf = (
      unit: Unit,
      city: City,
      mission: Action
    ): typeof Advance | null =>
      theft.has(mission)
        ? theft.get(mission)!
        : theftAtRandom(unit.player(), city.player()),
    // Whether a planted device's Spy was a veteran, read before the blast destroys it.
    plantedByVeteran = new WeakMap<Action, boolean>(),
    makeVeteran = (unit: Unit): void => {
      if (!hasPromotion(unit, Veteran, { unitImprovementRegistry })) {
        grantPromotion(unit, Veteran, 'mission', {
          ruleRegistry,
          unitImprovementRegistry,
        });
      }
    },
    gold = (player: Player): number => {
      try {
        return playerTreasuryRegistry.getByPlayerAndType(player, Gold).value();
      } catch (e) {
        return 0;
      }
    },
    pay = (player: Player, cost: number): boolean => {
      try {
        return payFrom(player, cost, Gold, playerTreasuryRegistry);
      } catch (e) {
        return false;
      }
    },
    fundamentalist = (player: Player): boolean => {
      try {
        return playerGovernmentRegistry.getByPlayer(player).is(Fundamentalism);
      } catch (e) {
        return false;
      }
    },
    // The improvements a person's Spy may choose to sabotage: any in the first 39 slots but the Palace and SDI Defense.
    sabotageable = (city: City): CityImprovement[] =>
      cityImprovementRegistry
        .getByCity(city)
        .filter(
          (improvement: CityImprovement): boolean =>
            !improvement.destroyed() &&
            improvementOrder.some(
              (Improvement): boolean =>
                Improvement !== null &&
                Improvement !== improvementOrder[1] &&
                Improvement !== improvementOrder[17] &&
                improvement instanceof Improvement
            )
        );

  return [
    // `spy_city_mission` starts by putting the two in contact (`diplo_set_treaty_flags(civ, civ2, 1)`). It answers no
    //  mode, so the mission's own default stands.
    new MissionMode(
      'civ2-unit:mission-mode/contact',
      new Criterion(
        (unit: Unit, mission: Action): boolean =>
          typeof (mission as unknown as { city?: unknown }).city ===
            'function' && cityOf(mission).player() !== unit.player()
      ),
      new Effect((unit: Unit, mission: Action): MissionEscapeMode => {
        makeContact(
          interactionRegistry,
          unit.player(),
          cityOf(mission).player(),
          ruleRegistry,
          turn
        );

        // No mode: `missionMode` passes over an answer that isn't `ORDINARY` or `HARD`.
        return undefined as unknown as MissionEscapeMode;
      })
    ),

    // A theft's advance and a sabotage's building, drawn first (no mode answered).
    new MissionMode(
      'civ2-unit:mission-mode/draw-target',
      new Criterion((unit: Unit, mission: Action): boolean =>
        is(mission, StealTechnology, IndustrialSabotage)
      ),
      new Effect((unit: Unit, mission: Action): MissionEscapeMode => {
        const city = cityOf(mission);

        if (mission instanceof StealTechnology) {
          theft.set(mission, theftAtRandom(unit.player(), city.player()));
        } else {
          sabotage.set(
            mission,
            randomSabotageTarget(
              (Type: typeof CityImprovement): boolean => has(city, Type),
              randomNumberGenerator
            )
          );
        }

        return undefined as unknown as MissionEscapeMode;
      })
    ),

    // A random theft at a city already robbed: a caught check and the hard escape (`unit_spy.cpp:384-393`).
    new MissionMode(
      'civ2-unit:mission-mode/robbed-city',
      new Criterion(
        (unit: Unit, mission: Action): boolean =>
          mission instanceof StealTechnology &&
          mission.chosenTarget() === undefined &&
          robbed(mission.city(), interactionRegistry)
      ),
      new Effect(() => HARD)
    ),

    // Poisoning the water: ordinary or hard on a coin flip (`unit_spy.cpp:641-642`).
    new MissionMode(
      'civ2-unit:mission-mode/poison-water',
      new Criterion(
        (unit: Unit, mission: Action): boolean => mission instanceof PoisonWater
      ),
      new Effect(() =>
        Math.floor(randomNumberGenerator() * 2) === 0 ? ORDINARY : HARD
      )
    ),

    // The caught checks. Every mission listed answers, rolling or not, so none falls back.
    new AgentSurvives(
      'civ2-unit:agent-survives/caught-check',
      new Criterion(
        (unit: Unit, mission: Action, mode: EscapeMode): boolean =>
          mode === CAUGHT_CHECK &&
          is(mission, StealTechnology, IndustrialSabotage, PlantNuclearDevice)
      ),
      new Effect(
        (
          unit: Unit,
          mission: Action,
          mode: EscapeMode,
          resolvedMode: EscapeMode
        ): boolean => {
          const city = cityOf(mission);

          if (mission instanceof PlantNuclearDevice) {
            plantedByVeteran.set(mission, veteran(unit));

            return caughtChecks(unit, mission, 3 + (has(city, Palace) ? 1 : 0));
          }

          if (mission instanceof IndustrialSabotage) {
            const target = mission.chosenTarget();

            if (target === undefined) {
              return true;
            }

            return caughtChecks(
              unit,
              mission,
              1 +
                (has(city, Palace) ? 1 : 0) +
                (target instanceof CityWalls ? 1 : 0)
            );
          }

          // A theft: one check when it is hard (a chosen advance, or a city already robbed); none for a random one, nor
          //  when there's nothing to take (`unit_spy.cpp:367`).
          return resolvedMode === HARD && theftOf(unit, city, mission) !== null
            ? caughtChecks(unit, mission, 1)
            : true;
        }
      )
    ),

    // After a theft, a sabotage, a poisoning or an incited revolt: a Diplomat is used up; a Spy pays a move and tries
    //  to escape (`spy_try_escape`). After an incited revolt, the city it just took isn't where it goes: the original
    //  escapes before the city changes hands (`unit_spy.cpp:835`, then `city_incite_transfer`).
    new AgentSurvives(
      'civ2-unit:agent-survives/escape',
      new Criterion(
        (unit: Unit, mission: Action, mode: EscapeMode): boolean =>
          mode !== CAUGHT_CHECK && is(mission, ...escapingMissions)
      ),
      new Effect((unit: Unit, mission: Action, mode: EscapeMode): boolean => {
        if (!isSpy(unit)) {
          return false;
        }

        const city = cityOf(mission);

        return escape(unit, mode, {
          action: mission,
          cityRegistry:
            mission instanceof InciteRevolt
              ? ({
                  getByPlayer: (player: Player): City[] =>
                    cityRegistry
                      .getByPlayer(player)
                      .filter(
                        (playerCity: City): boolean => playerCity !== city
                      ),
                } as unknown as CityRegistry)
              : cityRegistry,
          // Promoted, and its player told which city it reached (civ-clone/web-renderer#1079).
          escaped: (escaped: Unit, reached: City | null): void => {
            makeVeteran(escaped);

            engine.emit('unit:escaped', escaped, city, reached);
          },
          missionCost: 1,
          odds: (agent: Unit, oddsMode: EscapeMode): number =>
            escapeOdds(oddsMode, veteran(agent)),
          randomNumberGenerator,
          ruleRegistry,
          transportRegistry,
        });
      })
    ),

    // An embassy: a person's Spy stays and pays a third of a move; a person's Diplomat and any computer agent are
    //  used up, with no incident (`unit_spy.cpp:262-277`).
    new AgentSurvives(
      'civ2-unit:agent-survives/embassy',
      new Criterion(
        (unit: Unit, mission: Action, mode: EscapeMode): boolean =>
          mode !== CAUGHT_CHECK && mission instanceof EstablishEmbassy
      ),
      new Effect((unit: Unit): boolean => {
        if (!isSpy(unit) || !human(unit.player())) {
          return false;
        }

        unit.moves().set(Math.max(0, unit.moves().value() - THIRD_OF_A_MOVE));

        return true;
      })
    ),

    // An investigation: a person's Spy stays, paying a third of a move the first time the city is investigated; a
    //  person's Diplomat and any computer agent are used up, with no incident (`unit_spy.cpp:300-320`).
    new AgentSurvives(
      'civ2-unit:agent-survives/investigate',
      new Criterion(
        (unit: Unit, mission: Action, mode: EscapeMode): boolean =>
          mode !== CAUGHT_CHECK && mission instanceof InvestigateCity
      ),
      new Effect((unit: Unit, mission: Action): boolean => {
        if (!human(unit.player())) {
          return false;
        }

        const city = cityOf(mission),
          first = !investigated(city, pendingEffectRegistry);

        markInvestigated(city, pendingEffectRegistry);

        if (!isSpy(unit)) {
          return false;
        }

        if (first) {
          unit.moves().set(Math.max(0, unit.moves().value() - THIRD_OF_A_MOVE));
        }

        return true;
      })
    ),

    // A planted device: the original makes no escape. A Spy the blast spared stays as it is.
    new AgentSurvives(
      'civ2-unit:agent-survives/nuclear-device',
      new Criterion(
        (unit: Unit, mission: Action, mode: EscapeMode): boolean =>
          mode !== CAUGHT_CHECK && mission instanceof PlantNuclearDevice
      ),
      new Effect((): boolean => true)
    ),

    // What a person's Spy may choose to steal: any advance it could take, at a city not yet robbed
    //  (`unit_spy.cpp:369-383`, `civ_steal_advance`).
    new MissionTargets(
      'civ2-unit:mission-targets/steal',
      new Criterion(
        (unit: Unit, city: City, mission: Action): boolean =>
          mission instanceof StealTechnology &&
          isSpy(unit) &&
          human(unit.player()) &&
          !robbed(city, interactionRegistry)
      ),
      new Effect((unit: Unit, city: City): (typeof Advance)[] =>
        stealableAdvances(unit.player(), city.player(), playerResearchRegistry)
      )
    ),

    // What a person's Spy may choose to sabotage, when there's a building a random sabotage could take: any building
    //  but the Palace, SDI Defense (which the original lists, then refuses) and Wonders, or the production
    //  (`unit_spy.cpp:470-511`).
    new MissionTargets(
      'civ2-unit:mission-targets/sabotage',
      new Criterion(
        (unit: Unit, city: City, mission: Action): boolean =>
          mission instanceof IndustrialSabotage &&
          isSpy(unit) &&
          human(unit.player()) &&
          sabotageable(city).length > 0
      ),
      new Effect((unit: Unit, city: City): unknown[] => [
        ...sabotageable(city),
        PRODUCTION,
      ])
    ),

    // Counter-espionage, on a random theft only (base-unit-action-steal-technology asks only then), when there's
    //  something to take.
    new MissionDetected(
      'civ2-unit:mission-detected/defenders',
      new Criterion(
        (unit: Unit, city: City, mission: Action): boolean =>
          mission instanceof StealTechnology &&
          theftOf(unit, city, mission) !== null
      ),
      // The city's owner is told when one is caught (civ-clone/web-renderer#1079).
      new Effect((unit: Unit, city: City): boolean => {
        const caught = detected(
          unitRegistry
            .getByTile(city.tile())
            .filter((defender: Unit): boolean => defender !== unit),
          randomNumberGenerator,
          unitImprovementRegistry
        );

        if (caught) {
          engine.emit('unit:mission-detected', unit, city);
        }

        return caught;
      })
    ),

    // The advance: the one chosen, or the random walk over `@CIVILIZE` (`unit_spy.cpp:352-366`), drawn as the mission
    //  started. With nothing to take, a person's agent loses a move and stays (`:425-431`). In a space race the walk
    //  looks for the spaceship's advances (`lib/spaceRaceTheft`).
    new TechnologyStolen(
      'civ2-unit:technology-stolen/steal',
      new Effect(
        (unit: Unit, city: City, action?: StealTechnology): boolean => {
          const thief = unit.player(),
            victim = city.player(),
            chosen = action?.chosenTarget() as typeof Advance | undefined,
            AdvanceType =
              chosen ??
              (action === undefined
                ? theftAtRandom(thief, victim)
                : theftOf(unit, city, action as unknown as Action));

          if (AdvanceType === null) {
            if (human(thief)) {
              unit.moves().set(Math.max(0, unit.moves().value() - 1));
            }

            return false;
          }

          stealAdvance(thief, victim, city, AdvanceType, {
            engine,
            interactionRegistry,
            playerResearchRegistry,
            ruleRegistry,
            turn,
          });

          return true;
        }
      )
    ),

    // The building or production: the one chosen, or the random building drawn as the mission started
    //  (`randomSabotageTarget`), or the production when there's none; and, with shields in the box, a random sabotage
    //  takes the production when `sabotagesProduction` says so, which is rolled whether or not there was a building
    //  (`unit_spy.cpp:563-575`). Only when either side is a person does it happen (`:577`).
    new CitySabotaged(
      'civ2-unit:city-sabotaged/sabotage',
      new Effect(
        (unit: Unit, city: City, action?: IndustrialSabotage): void => {
          const chosen = action?.chosenTarget(),
            cityBuild = cityBuildRegistry.getByCity(city);

          let target: CityImprovement | typeof PRODUCTION;

          if (chosen !== undefined) {
            target = chosen as CityImprovement | typeof PRODUCTION;
          } else {
            const Improvement =
                action !== undefined &&
                sabotage.has(action as unknown as Action)
                  ? sabotage.get(action as unknown as Action)!
                  : randomSabotageTarget(
                      (Type: typeof CityImprovement): boolean =>
                        has(city, Type),
                      randomNumberGenerator
                    ),
              production =
                cityBuild.progress().value() !== 0 &&
                sabotagesProduction(
                  isSpy(unit),
                  veteran(unit),
                  randomNumberGenerator
                );

            target =
              Improvement === null || production
                ? PRODUCTION
                : cityImprovementRegistry
                    .getByCity(city)
                    .find(
                      (improvement: CityImprovement): boolean =>
                        improvement instanceof Improvement &&
                        !improvement.destroyed()
                    )!;
          }

          if (!human(unit.player()) && !human(city.player())) {
            return;
          }

          if (target === PRODUCTION) {
            const building = cityBuild.building();

            cityBuild.progress().set(0);

            engine.emit(
              'city:sabotaged',
              city,
              unit.player(),
              building === null ? null : building.item()
            );

            return;
          }

          target.destroy();

          engine.emit('city:sabotaged', city, unit.player(), target);
        }
      )
    ),

    // Poisoned water: a city above size 1 loses 1; at size 1 (only a computer's Spy is offered it there) its food box
    //  is emptied (`unit_spy.cpp:621-626`).
    new WaterPoisoned(
      'civ2-unit:water-poisoned/shrink',
      new Effect((unit: Unit, city: City, action: PoisonWater): void => {
        const cityGrowth = cityGrowthRegistry.getByCity(city);

        if (cityGrowth.size() < 2) {
          cityGrowth.progress().set(0);
        } else {
          cityGrowth.shrink(action);
        }

        engine.emit('city:water-poisoned', city, unit.player());
      })
    ),

    // A planted device: whether the other civilizations find out (`unit_spy.cpp:693-712`).
    new DevicePlanted(
      'civ2-unit:device-planted/discovered',
      new Effect((unit: Unit, city: City, action: PlantNuclearDevice): void => {
        if (
          diplomacy === undefined ||
          !deviceDiscovered(
            fundamentalist(unit.player()),
            plantedByVeteran.get(action) ?? false,
            randomNumberGenerator
          )
        ) {
          return;
        }

        nuclearDeviceDiscovered(diplomacy, unit.player(), engine);
      })
    ),

    // Inciting a revolt, paid for (`unit_spy.cpp:825-846`): a computer player pays only with twice the price in hand
    //  (the original's `double_cost <= gold`); the inciter counts 2 subversions; at the doubled price it becomes the
    //  city's founder (`inciterBecomesFounder`) just before the city changes hands, with the action as the cause, for
    //  the `Captured` rules (civ2-city: the forced war, the incident, defection). A player who can't come by another
    //  city (`CanGainCity`) is asked for nothing: the mission may have been offered before they had as many as they may.
    new RevoltIncited(
      'civ2-unit:revolt-incited/capture',
      new Effect((unit: Unit, city: City, action: InciteRevolt): boolean => {
        const inciter = unit.player(),
          victim = city.player(),
          cost = action.cost();

        if (!canGainCity(city, inciter, ruleRegistry)) {
          return false;
        }

        if (!human(inciter) && gold(inciter) < cost * 2) {
          return false;
        }

        if (!pay(inciter, cost)) {
          return false;
        }

        addSubversions(inciter, 2, pendingEffectRegistry);

        if (action instanceof SubvertCity) {
          inciterBecomesFounder(city, inciter);
        }

        city.capture(inciter, action);

        engine.emit(
          'city:incited',
          city,
          inciter,
          victim,
          cost,
          action instanceof SubvertCity
        );

        return true;
      })
    ),

    // A unit bribed (`unit_bribe`, `unit_spy.cpp:1022-1060`): a computer pays only when the price is at most half its
    //  gold. The unit's home becomes the nearest city, anyone's, if that is the briber's, and none otherwise; its
    //  moves are restored and its orders cleared. The briber counts a subversion, then goes on with its move onto the
    //  square, paying what that costs (`spy_unit_mission` returns 0, `unit_move.cpp:797-800`). No incident.
    new UnitBribed(
      'civ2-unit:unit-bribed/transfer',
      new Effect((unit: Unit, target: Unit, action: BribeUnit): boolean => {
        const briber = unit.player(),
          previousOwner = target.player(),
          cost = action.cost();

        if (!human(briber) && Math.trunc(gold(briber) / 2) < cost) {
          return false;
        }

        if (!pay(briber, cost)) {
          return false;
        }

        addSubversions(briber, 1, pendingEffectRegistry);

        const home = nearestCity(cityRegistry, target.tile());

        target.transfer(
          briber,
          home !== null && home.player() === briber ? home : null
        );
        // `orders = ORDER_NONE`: every order goes, fortifying included (`unit_spy.cpp:1046`).
        target.moves().set(target.movement());
        target.setBusy();
        target.setStatus(null);
        target.setActive();

        engine.emit('unit:bribed', target, briber, previousOwner, cost);

        // Not onto a square an add-on's `CanEnter` rules keep the briber off: bribed, it stays where it is.
        if (!canEnter(unit, action.to(), action.from(), ruleRegistry)) {
          return true;
        }

        // A land briber goes on to a ship it bribed at sea only by boarding it, when it has room
        //  (`unit_move.cpp:1507-1513`); otherwise it stays where it is.
        if (!action.to().isLand() && action.from().isLand()) {
          const transport = target as unknown as ITransport;

          if (
            isTransport(target) &&
            transport.hasCapacity() &&
            transport.canStow(unit)
          ) {
            new Embark(
              action.from(),
              action.to(),
              unit,
              transport,
              ruleRegistry
            ).perform();
          }

          return true;
        }

        new Move(action.from(), action.to(), unit, ruleRegistry).perform();

        return true;
      })
    ),

    // A city's investigated mark lasts until it next works its turn (`city_process`, `city.cpp:4463`).
    new ProcessYield(
      'civ2-unit:city/process-yield/forget-investigated',
      new Criterion((cityYield: Yield): boolean => cityYield instanceof Food),
      new Effect((cityYield: Yield, city: City): void =>
        forgetCity(city, pendingEffectRegistry)
      )
    ),

    // A city that changes hands, incited or taken, is no longer robbed (`city_capture_aftermath` clears
    //  `CITYF_TECH_STOLEN`, `city.cpp:5483`). Nor is one handed over, in a civil war or on a deal.
    new Captured(
      'civ2-unit:city/captured/forget-robbed',
      new Effect((city: City): void => forgetRobbed(city, interactionRegistry))
    ),
    new Transferred(
      'civ2-unit:city/transferred/forget-robbed',
      new Effect((city: City): void => forgetRobbed(city, interactionRegistry))
    ),

    // Units that defect to a city incited to revolt have their moves back, and lose any orders but fortifying
    //  (`city_incite_transfer`, `city.cpp:2271-2274`); after base-unit-build's defection (`High`).
    new Captured(
      'civ2-unit:city/captured/defected-units',
      new Low(),
      new Criterion(
        (
          city: City,
          capturingPlayer: Player,
          originalPlayer: Player,
          cause: unknown
        ): boolean => cause instanceof InciteRevolt
      ),
      new Effect((city: City, capturingPlayer: Player): void =>
        [
          city.tile(),
          ...city
            .tile()
            .getNeighbours()
            .filter(
              (tile: Tile): boolean => cityRegistry.getByTile(tile) === null
            ),
        ]
          .flatMap((tile: Tile): Unit[] => unitRegistry.getByTile(tile))
          .filter(
            (unit: Unit): boolean =>
              unit.player() === capturingPlayer && unit.city() === city
          )
          .forEach((unit: Unit): void => {
            unit.moves().set(unit.movement());

            // Orders are the unit's busy state: fortifying or fortified stays, as does waiting aboard a ship. Anything else
            //  (asleep ashore, on sentry, at work) is cleared.
            const busy = unit.busy();

            if (
              !(
                busy instanceof Fortifying ||
                busy instanceof Fortified ||
                isWaitingAboard(unit, transportRegistry)
              )
            ) {
              unit.setBusy();
              unit.setStatus(null);
              unit.setActive();
            }
          })
      )
    ),

    // The city's investigated record goes with it.
    new Destroyed(
      'civ2-unit:city/destroyed/forget-investigated',
      new Effect((city: City): void => forgetCity(city, pendingEffectRegistry))
    ),
  ];
};

export default getRules;
