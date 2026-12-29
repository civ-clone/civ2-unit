import {
  AbortMove,
  Activate,
  Airlift,
  Attack,
  Automate,
  BuildAirbase,
  BuildFortress,
  BuildFarmland,
  BuildIrrigation,
  BuildMine,
  BuildRailroad,
  BuildRoad,
  CaptureCity,
  CleanPollution,
  Disband,
  Disembark,
  Embark,
  Explore,
  Fortify,
  FoundCity,
  GoTo,
  JoinCity,
  AlliedRepair,
  UndeclaredAttack,
  UndeclaredNuclearAttack,
  LandAircraft,
  Move,
  NoOrders,
  NuclearAttack,
  Paradrop,
  Pillage,
  RailroadTo,
  RoadTo,
  SabotageUnit,
  SetHomeCity,
  Sleep,
  SneakAttack,
  SneakCaptureCity,
  SneakMove,
  SneakNuclearAttack,
  SneakPillage,
  TransformTerrain,
  Unload,
} from '../../Actions';
import {
  AIR,
  CARRIES_AIR,
  DIPLOMACY,
  LAND,
  TRADE,
  UnitRow,
  units,
} from '../../data/units';
import {
  Action,
  hasMovesLeft,
  isNeighbouringTile,
} from '@civ-clone/core-unit/Rules/Action';
import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityNameRegistry,
  instance as cityNameRegistryInstance,
} from '@civ-clone/core-civilization/CityNameRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  Airbase,
  Farmland,
  Fortress,
  Irrigation,
  Mine,
  Pollution,
  Railroad,
  Road,
} from '@civ-clone/civ2-world/TileImprovements';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect/PendingEffectRegistry';
import {
  PathFinderRegistry,
  instance as pathFinderRegistryInstance,
} from '@civ-clone/core-world-path/PathFinderRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  StrategyNoteRegistry,
  instance as strategyNoteRegistryInstance,
} from '@civ-clone/core-strategy/StrategyNoteRegistry';
import {
  StrategyRegistry,
  instance as strategyRegistryInstance,
} from '@civ-clone/core-strategy/StrategyRegistry';
import {
  TerrainFeatureRegistry,
  instance as terrainFeatureRegistryInstance,
} from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import {
  TransportRegistry,
  instance as transportRegistryInstance,
} from '@civ-clone/core-unit-transport/TransportRegistry';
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
  WorkedTileRegistry,
  instance as workedTileRegistryInstance,
} from '@civ-clone/core-city/WorkedTileRegistry';
import actionRules, {
  ActionRow,
  actionId,
  NamedRow,
  Perform,
} from '@civ-clone/base-unit-action-rules/lib/actionRules';
import {
  attackCriteria as buildAttackCriteria,
  captureCityCriteria as buildCaptureCityCriteria,
} from '@civ-clone/base-unit-action-rules/lib/criteria/attack';
import {
  cleanPollution,
  requiresImprovement,
} from '@civ-clone/base-unit-action-rules/lib/criteria/worker';
import Airport from '@civ-clone/base-city-improvement-airport/Airport';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import Land from '@civ-clone/base-unit-type-land/Land';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import Or from '@civ-clone/core-rule/Criteria/Or';
import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import Barracks from '@civ-clone/base-city-improvement-barracks/Barracks';
import {
  RequirementRegistry,
  instance as requirementRegistryInstance,
} from '@civ-clone/core-requirement/RequirementRegistry';
import {
  WonderRegistry,
  instance as wonderRegistryInstance,
} from '@civ-clone/core-wonder/WonderRegistry';
import senateIntervenes from '@civ-clone/base-government-senate/lib/senate';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Detonates from '@civ-clone/base-unit-trait-detonates/Detonates';
import disbandProduction from '../../lib/disbandProduction';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { levelOf, shieldRows } from '@civ-clone/civ2-difficulty/level';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';
import lateGame from '@civ-clone/civ2-difficulty/lib/lateGame';
import { treatyLevel } from '@civ-clone/base-diplomacy/lib/treatyLevel';
import { recordTargets } from './forcedWar';
import { pillagedOwner } from '../../lib/nearestCity';
import Player from '@civ-clone/core-player/Player';
import { River } from '@civ-clone/civ2-world/TerrainFeatures';
import RoutePlanner from '@civ-clone/base-unit-action-rules/lib/RoutePlanner';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import mayEnterLand from '@civ-clone/base-diplomacy/lib/mayEnterLand';
import mayBePillaged from '@civ-clone/base-unit-action-pillage/lib/mayBePillaged';
import Terrain from '@civ-clone/core-terrain/Terrain';
import { terrainConversions } from '../../lib/terrainConversions';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import { Water } from '@civ-clone/core-terrain/Types';
import domainMoveCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/move';
import { canEnterCriterion } from '@civ-clone/core-unit/Rules/CanEnter';
import { isA } from '@civ-clone/core-unit/traits';
import { joinableCity } from '@civ-clone/base-unit-action-join-city/joinableCity';
import landing from '@civ-clone/base-unit-action-rules/lib/criteria/landing';
import nuclearCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/nuclear';
import orders from '@civ-clone/base-unit-action-rules/lib/criteria/orders';
import partnerCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/partners';
import peaceCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/peace';
import { pillageCriteria as buildPillageCriteria } from '@civ-clone/base-unit-action-rules/lib/criteria/pillage';
import { tileHasCity } from '@civ-clone/base-unit-action-rules/lib/criteria/domain';
import transport from '@civ-clone/base-unit-action-rules/lib/criteria/transport';
import treatyPartner, {
  TreatyPartnerDependencies,
} from '@civ-clone/base-unit-lifecycle/lib/treatyPartner';
import routeOrders from '../../lib/routeOrders';
import zoneOfControl from '@civ-clone/base-zone-of-control/lib/zoneOfControl';
import Amphibious from '@civ-clone/base-unit-trait-amphibious/Amphibious';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import Interceptor from '@civ-clone/base-unit-trait-interceptor/Interceptor';
import ParadropTrait from '@civ-clone/base-unit-trait-paradrop/Paradrop';
import Covert from '@civ-clone/base-unit-trait-covert/Covert';
import airliftCriteria from '@civ-clone/base-unit-action-airlift/lib/criteria';
import { cosmic } from '@civ-clone/civ2-rules/data/cosmic';
import distance from '../../lib/distance';
import { isLandUnit } from '@civ-clone/base-unit-action-rules/lib/criteria/domain';
import paradropCriteria, {
  hasFullMoves,
} from '@civ-clone/base-unit-action-paradrop/lib/criteria';
import sabotageUnitCriteria from '@civ-clone/base-unit-action-sabotage-unit/lib/criteria';
import { terrainJob } from '@civ-clone/base-unit-action-rules/lib/criteria/worker';
import transformCriteria from '@civ-clone/base-unit-action-transform-terrain/lib/criteria';
import { unitTypes } from '../../lib/unitTable';
import { Engineer } from '../../Units';

import {
  PlayerGovernmentRegistry,
  instance as playerGovernmentRegistryInstance,
} from '@civ-clone/core-government/PlayerGovernmentRegistry';
import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
import {
  PlayerTreasuryRegistry,
  instance as playerTreasuryRegistryInstance,
} from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import { EscapeMode, escapeOdds } from '@civ-clone/base-unit-agent/lib/escape';
import { instance as randomNumberGeneratorInstance } from '@civ-clone/core-random';
import buildManhattanProjectBuilt from '../../lib/manhattanProject';
import {
  grantPromotion,
  hasPromotion,
} from '@civ-clone/core-unit-promotion/promotions';
import { isVeteran } from '../../lib/espionage';
import missionRows from './missions';
import { BARRACKS_REPAIR_STEPS, REPAIR_STEPS } from '../../lib/AlliedRepair';

/** The tile improvements that make a worked square a treaty partner's land. */
export const territoryImprovements: (typeof TileImprovement)[] = [
  Irrigation,
  Mine,
  Railroad,
  Road,
];

/**
 * What a pillage takes, in the order the original takes it when no target is chosen (`unit_pillage`): farmland (leaving
 *  the irrigation), a mine or irrigation, a fortress or an airbase, the railroad, then the road.
 */
export const pillageOrder: (typeof TileImprovement)[] = [
  Farmland,
  Mine,
  Irrigation,
  Fortress,
  Airbase,
  Railroad,
  Road,
];

/** Partisans take the railroad, then the road, before anything else (`unit_pillage`). */
export const partisanPillageOrder: (typeof TileImprovement)[] = [
  Railroad,
  Road,
  ...pillageOrder.filter(
    (Improvement: typeof TileImprovement): boolean =>
      Improvement !== Railroad && Improvement !== Road
  ),
];

/** Whether the rule set itself has `improvement` pillaged: an add-on's is for its `Pillageable` rules to say (`mayBePillaged`). */
export const pillageable = (improvement: TileImprovement): boolean =>
  pillageOrder.some(
    (Improvement: typeof TileImprovement): boolean =>
      improvement instanceof Improvement
  );

/** `criteria` less its last, which must be base-unit-action-rules' by-domain `Or`. */
export const withoutDomainTest = (criteria: Criterion[]): Criterion[] => {
  const last = criteria[criteria.length - 1];

  if (!(last instanceof Or)) {
    throw new TypeError(
      "base-unit-action-rules' attack criteria no longer end with their by-domain test."
    );
  }

  return criteria.slice(0, -1);
};

/**
 * Whose land a square is among a unit's treaty partners (base-unit-lifecycle's `treatyPartner`, on
 *  `territoryImprovements`), but never an ally's: moving onto or pillaging an ally's land breaks no treaty.
 */
export const treatyPartnerOf = (
  dependencies: TreatyPartnerDependencies & {
    interactionRegistry: InteractionRegistry;
  }
): ((unit: Unit, tile: Tile) => Player | null) => {
  const partner = treatyPartner(territoryImprovements, dependencies);

  return (unit: Unit, tile: Tile): Player | null => {
    const player = partner(unit, tile);

    return player === null ||
      hasTreatyLevel(dependencies, unit.player(), player, TreatyLevel.Alliance)
      ? null
      : player;
  };
};

/**
 * `partnerOf`, but for a partner whose land the game's rules let `unit` onto without breaking the treaty
 *  (base-diplomacy's `MayEnterLand`, an add-on's say: none of the original's rules let anyone).
 */
export const notLetIn =
  (
    partnerOf: (unit: Unit, tile: Tile) => Player | null,
    ruleRegistry: RuleRegistry
  ): ((unit: Unit, tile: Tile) => Player | null) =>
  (unit: Unit, tile: Tile): Player | null => {
    const partner = partnerOf(unit, tile);

    return partner !== null &&
      mayEnterLand({ ruleRegistry }, unit, tile, partner)
      ? null
      : partner;
  };

// Each unit type's `@UNITS` row, by class.
const rows = new Map<Function, UnitRow>(
  units.map((row: UnitRow, index: number) => [unitTypes[index], row])
);

const rowOf = (unit: Unit): UnitRow | undefined => rows.get(unit.constructor);

export interface ActionDependencies {
  cityGrowthRegistry?: CityGrowthRegistry;
  clientRegistry?: ClientRegistry;
  cityImprovementRegistry?: CityImprovementRegistry;
  cityNameRegistry?: CityNameRegistry;
  cityRegistry?: CityRegistry;
  engine?: Engine;
  gameDifficultyRegistry?: GameDifficultyRegistry;
  interactionRegistry?: InteractionRegistry;
  pathFinderRegistry?: PathFinderRegistry;
  manhattanProjectBuilt?: () => boolean;
  pendingEffectRegistry?: PendingEffectRegistry;
  playerGovernmentRegistry?: PlayerGovernmentRegistry;
  playerRegistry?: PlayerRegistry;
  playerResearchRegistry?: PlayerResearchRegistry;
  playerTreasuryRegistry?: PlayerTreasuryRegistry;
  randomNumberGenerator?: () => number;
  requirementRegistry?: RequirementRegistry;
  ruleRegistry?: RuleRegistry;
  strategyNoteRegistry?: StrategyNoteRegistry;
  strategyRegistry?: StrategyRegistry;
  terrainFeatureRegistry?: TerrainFeatureRegistry;
  tileImprovementRegistry?: TileImprovementRegistry;
  transportRegistry?: TransportRegistry;
  turn?: Turn;
  unitImprovementRegistry?: UnitImprovementRegistry;
  unitRegistry?: UnitRegistry;
  wonderRegistry?: WonderRegistry;
  workedTileRegistry?: WorkedTileRegistry;
}

/**
 * Civilization II's unit actions, as base-unit-action-rules' `actionRules('civ2-unit', table)` with civ1-unit's
 *  criteria and Civ2's terrain, in the order a unit is offered them (the AI takes the first). A row that breaks a
 *  treaty (a ceasefire, a peace or an alliance) is gated by the player's Senate (`SenateIntervenes`, which
 *  civ2-diplomacy answers): when it intervenes, the row's `overruled/` form is offered instead (`diplo_confirm_attack`).
 *  An ally is never attacked, its units exert no zone of control, and a unit moving onto its city is repaired there
 *  (`allied-repair`). The Diplomat's and Spy's missions and the Caravan's trade route come first (`Rules/Unit/missions`;
 *  Civ2's mission menu, `spy_city_mission_menu`, has no meeting: its option 7, `unit_spy.cpp:211-218`, is a
 *  multiplayer game's chat spying, and talks open from the client). Help with a wonder is civ2-wonder's.
 */
/** The rule that repairs a land unit moving onto an ally's city, more with Barracks. */
export const ALLIED_REPAIR_ACTION_RULE = actionId('civ2-unit', 'allied-repair');

/** The rule that airlifts a land unit between two cities with an Airport. */
export const AIRLIFT_ACTION_RULE = actionId('civ2-unit', 'airlift');

export const getRules = ({
  cityGrowthRegistry = cityGrowthRegistryInstance,
  clientRegistry = clientRegistryInstance,
  cityImprovementRegistry = cityImprovementRegistryInstance,
  cityNameRegistry = cityNameRegistryInstance,
  cityRegistry = cityRegistryInstance,
  engine = engineInstance,
  gameDifficultyRegistry = gameDifficultyRegistryInstance,
  interactionRegistry = interactionRegistryInstance,
  pathFinderRegistry = pathFinderRegistryInstance,
  pendingEffectRegistry = pendingEffectRegistryInstance,
  playerGovernmentRegistry = playerGovernmentRegistryInstance,
  playerRegistry = playerRegistryInstance,
  playerResearchRegistry = playerResearchRegistryInstance,
  playerTreasuryRegistry = playerTreasuryRegistryInstance,
  randomNumberGenerator = randomNumberGeneratorInstance,
  requirementRegistry = requirementRegistryInstance,
  ruleRegistry = ruleRegistryInstance,
  strategyNoteRegistry = strategyNoteRegistryInstance,
  strategyRegistry = strategyRegistryInstance,
  terrainFeatureRegistry = terrainFeatureRegistryInstance,
  tileImprovementRegistry = tileImprovementRegistryInstance,
  transportRegistry = transportRegistryInstance,
  turn = turnInstance,
  unitImprovementRegistry = unitImprovementRegistryInstance,
  unitRegistry = unitRegistryInstance,
  wonderRegistry = wonderRegistryInstance,
  workedTileRegistry = workedTileRegistryInstance,
  manhattanProjectBuilt = buildManhattanProjectBuilt(
    wonderRegistry,
    cityImprovementRegistry
  ),
}: ActionDependencies = {}): Action[] => {
  // A computer player's shield rows now, for what a unit it disbands is worth to its city (`lib/disbandProduction`).
  const late = lateGame({
      cityImprovementRegistry,
      clientRegistry,
      gameDifficultyRegistry,
      playerRegistry,
      playerResearchRegistry,
      ruleRegistry,
      turn,
      wonderRegistry,
    }),
    computerRows = (): number =>
      shieldRows(levelOf(gameDifficultyRegistry), false, late());

  // Allies (`TREATY_ALLIANCE`): one can't attack the other (`diplo_confirm_attack`), its units exert no zone of control
  //  on the other's (`tile_zoc_unit_adjacent`), and its land is no treaty partner's to trespass on.
  const allied = (player: Player, other: Player): boolean =>
      player !== other &&
      hasTreatyLevel(
        { interactionRegistry },
        player,
        other,
        TreatyLevel.Alliance
      ),
    noAllyOnTile = new Criterion((unit: Unit, to: Tile): boolean => {
      const city = cityRegistry.getByTile(to);

      return (
        (city === null || !allied(unit.player(), city.player())) &&
        unitRegistry
          .getByTile(to)
          .every(
            (tileUnit: Unit): boolean =>
              !allied(unit.player(), tileUnit.player())
          )
      );
    }),
    // A row that breaks a treaty: a player whose Senate intervenes (`SenateIntervenes`) is offered its `overruled/`
    //  form instead, which performs an `Overruled` spending `cost` (`diplo_confirm_attack`).
    breaksTreaty = (
      row: NamedRow & { effect: Perform },
      cost?: (unit: Unit, to: Tile, from: Tile) => number,
      blocked: Perform = row.effect
    ): NamedRow => ({
      ...row,
      breaksTreaty: { blocked, cost },
    }),
    // What a blocked attack costs: a move, spent before the Senate is asked (`unit_combat.cpp:1521-1523`).
    attackCost = (): number => 1,
    // The owner of the city nearest a pillaged square (the pillage command's `city_find_nearest`), or whoever holds it
    //  in a game with borders (`pillagedOwner`), or, for any other square, the treaty partner whose land it is.
    pillagedOrPartner = (unit: Unit, to: Tile): Player | null =>
      to === unit.tile()
        ? pillagedOwner(cityRegistry, to)
        : partnerOf(unit, to),
    // The other players with units on `to`.
    ownersOn = (unit: Unit, to: Tile): Player[] =>
      Array.from(
        new Set(
          unitRegistry
            .getByTile(to)
            .map((tileUnit: Unit): Player => tileUnit.player())
            .filter((player: Player): boolean => player !== unit.player())
        )
      );

  const { landsInCity, landingTransport, canLandAircraft } = landing({
      cityRegistry,
      unitRegistry,
    }),
    // The routes `goto` finds, kept for `road-to` and `railroad-to`, which come after it.
    routePlanner = new RoutePlanner({
      engine,
      pathFinderRegistry,
      ruleRegistry,
      strategyNoteRegistry,
    }),
    {
      atPeace,
      allPeaceExpired,
      allAtPeace,
      ownerPeaceExpired,
      peaceWithOwner,
    } = peaceCriteria({ cityRegistry, interactionRegistry, unitRegistry }),
    // Outside a city or an airbase, a stack with a bomber (an aircraft with a range above 1) can only be attacked by an
    //  interceptor, unless it has a carrier (`unit_move_dir_attack_unit`).
    bomberCover = new Criterion((unit: Unit, to: Tile): boolean => {
      if (
        unit.hasTrait(Interceptor) ||
        tileHasCity(to, cityRegistry) ||
        tileImprovementRegistry
          .getByTile(to)
          .some(
            (improvement: TileImprovement): boolean =>
              improvement instanceof Airbase
          )
      ) {
        return true;
      }

      const stack = unitRegistry.getByTile(to).map(rowOf);

      return (
        !stack.some((row): boolean => row?.[1] === AIR && row[3] > 1) ||
        stack.some((row): boolean => ((row?.[12] ?? 0) & CARRIES_AIR) !== 0)
      );
    }),
    // base-unit-action-rules' attack criteria up to its last, Civ1's by-domain test (a land unit only against a city
    //  or a land unit, an aircraft against an air-only stack only if it's an interceptor), which Civ2 doesn't have
    //  (`unit_move_dir_attack_unit`): what reaches a square may attack it, a land unit on land, a submarine only at
    //  sea, and any aircraft, but for `bomberCover`. From a ship only Marines may (`UTYPE_AMPHIBIOUS`): any land unit
    //  may still step ashore, or into an empty city (`capture-city`).
    attackCriteria = [
      ...withoutDomainTest(buildAttackCriteria({ cityRegistry, unitRegistry })),
      new Criterion(
        (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean => {
          const row = rowOf(unit);

          if (row === undefined || row[1] === AIR) {
            return true;
          }

          if (row[1] === LAND) {
            return to.isLand() && (from.isLand() || unit.hasTrait(Amphibious));
          }

          return !unit.hasTrait(Submerged) || to.isWater();
        }
      ),
      bomberCover,
    ],
    // A land unit or a Helicopter (an aircraft with no range) takes an empty city; ships and other aircraft can't
    //  (`unit_move_dir_enemy_city`).
    captureCityCriteria = buildCaptureCityCriteria({
      cityRegistry,
      ruleRegistry,
      unitRegistry,
    }).map(
      (criterion: Criterion): Criterion =>
        criterion === isLandUnit
          ? new Or(
              isLandUnit,
              new Criterion((unit: Unit): boolean => {
                const row = rowOf(unit);

                return row !== undefined && row[1] === AIR && row[3] === 0;
              })
            )
          : criterion
    ),
    {
      nuclearTargets,
      nuclearAttackCriteria,
      noNuclearTargetAtPeace,
      anyNuclearTargetAtPeace,
    } = nuclearCriteria({ cityRegistry, unitRegistry }, atPeace),
    partnerOf = treatyPartnerOf({
      interactionRegistry,
      tileImprovementRegistry,
      workedTileRegistry,
    }),
    // Not an ally's worked land: pillaging there is refused (`unit_pillage` asks `diplo_confirm_attack`, which refuses
    //  an ally), where moving onto it is free.
    notAlliesLand = ((
      partner = treatyPartner(territoryImprovements, {
        interactionRegistry,
        tileImprovementRegistry,
        workedTileRegistry,
      })
    ) =>
      new Criterion((unit: Unit, to: Tile): boolean => {
        const player = partner(unit, to);

        return player === null || !allied(unit.player(), player);
      }))(),
    // A unit that a rule lets onto a partner's land breaks no treaty by walking there. Our own units on the tile already
    //  let another follow them without asking, but not one that was let in: it doesn't bring an army in after it.
    trespassed = notLetIn(partnerOf, ruleRegistry),
    { movePartner, onPartnersLand, offPartnersLand } = partnerCriteria(
      {
        unitRegistry: {
          getByTile: (tile: Tile): Unit[] =>
            unitRegistry
              .getByTile(tile)
              .filter(
                (unit: Unit): boolean =>
                  partnerOf(unit, tile) === trespassed(unit, tile)
              ),
        } as UnitRegistry,
      },
      trespassed
    ),
    // Whose land pillaging `tile` damages: it breaks a treaty wherever they were let in. A city stops working a tile as
    //  another player's unit stands on it, so one that was let in (`MayEnterLand`), its peace unbroken, would pillage it
    //  as nobody's, and be at war for it (`pillagedOwner`) unasked.
    pillagedPartnerOf = (unit: Unit, tile: Tile): Player | null => {
      const partner = partnerOf(unit, tile);

      if (
        partner !== null ||
        unit.hasTrait(NonCombatant) ||
        ruleRegistry.get(MayEnterLand).length === 0
      ) {
        return partner;
      }

      const owner = pillagedOwner(cityRegistry, tile);

      return owner !== null &&
        owner !== unit.player() &&
        hasTreatyLevel(
          { interactionRegistry },
          unit.player(),
          owner,
          TreatyLevel.Peace
        ) &&
        !hasTreatyLevel(
          { interactionRegistry },
          unit.player(),
          owner,
          TreatyLevel.Alliance
        ) &&
        mayEnterLand({ ruleRegistry }, unit, tile, owner)
        ? owner
        : null;
    },
    { pillagingPartnersLand, notPillagingPartnersLand } = partnerCriteria(
      { unitRegistry },
      pillagedPartnerOf
    ),
    pillageCriteria = buildPillageCriteria(
      { tileImprovementRegistry },
      // An add-on's improvements too (`Pillageable`).
      mayBePillaged(ruleRegistry, pillageable)
    ),
    // Building a fortress or an airbase: never in a city (`unit_terrain_work_finish` builds neither there).
    noCity = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !tileHasCity(from, cityRegistry)
    ),
    cityHasAirport = (city: City): boolean =>
      cityImprovementRegistry
        .getByCity(city)
        .some(
          (improvement: CityImprovement): boolean =>
            improvement instanceof Airport
        ),
    // Civ2's zones of control (`unit_move_dir_land_unit_checks`, `tile_in_enemy_zoc`, `tile_zoc_unit_adjacent`): a
    //  land unit that doesn't ignore them may not step from a square next to another player's unit to another such
    //  square. Any unit on land exerts one, whatever it is and whether or not its player is at peace, but an ally's
    //  (`tile_zoc_unit_adjacent` skips `TREATY_ALLIANCE`). A city's square, anyone's, is in no zone; nor is a move onto a square
    //  that holds units, or off a ship.
    moveCriteria = domainMoveCriteria(
      { cityRegistry, ruleRegistry, unitRegistry },
      zoneOfControl(unitRegistry, {
        exemptMovers: [
          (unit: Unit): boolean => !isA(unit, Land),
          (unit: Unit): boolean => unit.hasTrait(IgnoresZoneOfControl),
        ],
        exerts: (tileUnit: Unit, unit: Unit): boolean =>
          tileUnit.player() !== unit.player() &&
          tileUnit.tile().isLand() &&
          !allied(unit.player(), tileUnit.player()),
        exemptMoves: [
          (unit: Unit, to: Tile): boolean =>
            unitRegistry.getByTile(to).length > 0,
          (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
            !from.isLand() ||
            tileHasCity(from, cityRegistry) ||
            tileHasCity(to, cityRegistry),
        ],
      })
    ),
    // The Diplomat's and Spy's missions, and the Caravan's trade route.
    missions = missionRows({
      cityGrowthRegistry,
      cityImprovementRegistry,
      cityRegistry,
      clientRegistry,
      interactionRegistry,
      manhattanProjectBuilt,
      pendingEffectRegistry,
      playerGovernmentRegistry,
      playerRegistry,
      playerResearchRegistry,
      playerTreasuryRegistry,
      requirementRegistry,
      ruleRegistry,
      turn,
      unitImprovementRegistry,
      unitRegistry,
      wonderRegistry,
    }),
    // The owner of the city on `to`.
    cityOwner = (to: Tile): Player | null =>
      cityRegistry.getByTile(to)?.player() ?? null,
    {
      fortifyCriteria,
      sleepCriteria,
      activateCriteria,
      disbandCriteria,
      noOrdersCriteria,
      foundCityCriteria,
      joinCityCriteria,
      setHomeCityCriteria,
      exploreCriteria,
      automateCriteria,
    } = orders({ cityRegistry, ruleRegistry, unitImprovementRegistry }),
    { embarkCriteria, disembarkCriteria, unloadCriteria } = transport({
      ruleRegistry,
      transportRegistry,
      unitRegistry,
    }),
    hasRiver = (tile: Tile): boolean =>
      terrainFeatureRegistry
        .getByTerrain(tile.terrain())
        .some((feature: TerrainFeature): boolean => feature instanceof River),
    distant = new Criterion(
      (unit: Unit, to: Tile, from: Tile): boolean =>
        to !== from && !to.isNeighbourOf(from)
    );

  // Landing from a ship, whoever's land it is.
  // Not onto another player's units, nor into another player's city, as a move may not (`domainMoveCriteria`):
  //  otherwise a unit could land a stack in a rival's city, or beside its units, without a fight
  //  (civ-clone/web-renderer#1237). Taking an empty city is `capture-city`'s, and an amphibious attack is
  //  `attack`'s.
  const landingCriteria = [
      ...disembarkCriteria,
      new Criterion((unit: Unit, to: Tile): boolean =>
        unitRegistry
          .getByTile(to)
          .every(
            (tileUnit: Unit): boolean => tileUnit.player() === unit.player()
          )
      ),
      new Criterion((unit: Unit, to: Tile): boolean => {
        const city = cityRegistry.getByTile(to);

        return city === null || city.player() === unit.player();
      }),
    ],
    // Off onto territory a treaty partner holds (core-territory), in a game with borders. Elsewhere a landing is free,
    //  as it was, on a partner's worked and improved land too.
    trespassesOnHeld = (unit: Unit, to: Tile, from: Tile): boolean =>
      holderOf(to) !== null && movePartner(unit, to, from) !== null,
    offHeldLand = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !trespassesOnHeld(unit, to, from)
    ),
    // Only from sea: in port a unit aboard can walk ashore, which `sneak-move` and `abort-move` ask about already.
    ontoHeldLand = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !from.isLand() && trespassesOnHeld(unit, to, from)
    ),
    sneakAshore = (
      unit: Unit,
      to: Tile,
      from: Tile = unit.tile()
    ): UnitAction =>
      new SneakMove(
        from,
        to,
        unit,
        movePartner(unit, to, from)!,
        ruleRegistry,
        transportRegistry.getByUnit(unit).transport()
      ) as UnitAction;

  return actionRules(
    'civ2-unit',
    [
      // The Diplomat's and Spy's missions on a city first (`Rules/Unit/missions`): a computer player takes the first
      //  action it's offered, and the original's computers steal by default (`spy_city_mission_ai_choice`).
      ...missions.city,

      // Against another player's lone unit outside a city (`spy_unit_mission`): a bribe, which any Diplomat or Spy is
      //  offered, then, for a person's Spy, sabotage: the unit loses half its hit points. A veteran Spy escapes at twice
      //  the odds, and an escaped one becomes a veteran (`spy_try_escape`).
      missions.bribe,

      {
        name: 'sabotage-unit',
        criteria: [
          ...sabotageUnitCriteria(
            { cityRegistry, unitRegistry },
            (unit: Unit): boolean => unit.hasTrait(Covert)
          ),
          new Criterion((unit: Unit): boolean =>
            isHuman(unit.player(), clientRegistry)
          ),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new SabotageUnit(
            from,
            to,
            unit,
            ruleRegistry,
            unitRegistry,
            cityRegistry,
            randomNumberGenerator,
            {
              escapeOdds: (spy: Unit, mode: EscapeMode): number =>
                escapeOdds(mode, isVeteran(spy, unitImprovementRegistry)),
              escaped: (spy: Unit): void => {
                if (!hasPromotion(spy, Veteran, { unitImprovementRegistry })) {
                  grantPromotion(spy, Veteran, 'mission', {
                    ruleRegistry,
                    unitImprovementRegistry,
                  });
                }

                // Off any ship it was aboard (base-unit-agent's `escape` unloads it from its default transport
                //  registry, which a game of its own doesn't use; SabotageUnit doesn't pass the game's on).
                if (transportRegistry.hasUnit(spy)) {
                  transportRegistry.getByUnit(spy).transport().unload(spy);
                  spy.setBusy();
                }
              },
            }
          ) as UnitAction,
      },

      // A Caravan's or Freight's trade route, before `move`, so a computer's sets it up on arrival, as the original's
      //  does (`unit_caravan_enter_city`); `move` is still offered into its own cities, so a person can keep moving.
      //  What the route is worth is civ2-city's `TradeRouteEstablished` rule.
      missions.tradeRoute,

      // Before `move`, so it's the first action for a square an aircraft can land on.
      {
        name: 'land-aircraft',
        criteria: [
          isNeighbouringTile,
          hasMovesLeft,
          new Criterion((unit: Unit, to: Tile): boolean =>
            canLandAircraft(unit, to)
          ),
          new Criterion((unit: Unit, to: Tile): boolean =>
            unitRegistry
              .getByTile(to)
              .every(
                (tileUnit: Unit): boolean => tileUnit.player() === unit.player()
              )
          ),
          // An add-on's `CanEnter` rules can keep it off the square, as they do a move.
          canEnterCriterion(ruleRegistry),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new LandAircraft(
            from,
            to,
            unit,
            landsInCity(unit, to) ? null : landingTransport(unit, to),
            ruleRegistry
          ) as UnitAction,
      },

      // A land unit onto an ally's city: it doesn't go in, but is repaired a tenth of its hit points (a fifth if the city
      //  has Barracks), at most its damage, and its turn ends (`unit_move_dir_land_unit_checks`,
      //  `unit_move.cpp:803-830`). Not a Diplomat, a Spy, a Caravan or Freight, whose own moves into a city come first
      //  (`unit_move.cpp:778-800`), nor a ship or an aircraft, which don't reach it.
      {
        name: 'allied-repair',
        criteria: [
          isNeighbouringTile,
          hasMovesLeft,
          new Criterion((unit: Unit): boolean => {
            const row = rowOf(unit);

            return (
              row !== undefined &&
              row[1] === LAND &&
              row[10] !== DIPLOMACY &&
              row[10] !== TRADE
            );
          }),
          new Criterion((unit: Unit, to: Tile): boolean => {
            const owner = cityOwner(to);

            return owner !== null && allied(unit.player(), owner);
          }),
          // What Barracks do for an ally's units, for the Civilopedia (civ-clone/web-renderer#1291), among the criteria
          //  as the airlift row's is.
          new Description({
            type: 'repairs_allies',
            subject: Barracks,
            value: BARRACKS_REPAIR_STEPS,
          }) as unknown as Criterion,
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new AlliedRepair(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            cityImprovementRegistry
              .getByCity(cityRegistry.getByTile(to)!)
              .some(
                (improvement: CityImprovement): boolean =>
                  improvement instanceof Barracks
              )
              ? BARRACKS_REPAIR_STEPS
              : REPAIR_STEPS,
            unitImprovementRegistry,
            ruleRegistry
          ) as UnitAction,
      },

      {
        name: 'move',
        criteria: [...moveCriteria, offPartnersLand],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Move(from, to, unit, ruleRegistry) as UnitAction,
      },

      // Onto a treaty partner's land: it breaks the treaty, unless the player's Senate overrules it, which spends the
      //  move's cost as civ1-unit's does.
      breaksTreaty(
        {
          name: 'sneak-move',
          criteria: [onPartnersLand, ...moveCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new SneakMove(
              from,
              to,
              unit,
              movePartner(unit, to, from)!,
              ruleRegistry
            ) as UnitAction,
        },
        (unit: Unit, to: Tile, from: Tile): number =>
          new Move(from, to, unit, ruleRegistry).movementCost()
      ),

      {
        name: 'abort-move',
        criteria: [onPartnersLand, ...moveCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new AbortMove(
            from,
            to,
            unit,
            movePartner(unit, to, from)!,
            ruleRegistry
          ) as UnitAction,
      },

      // Civ1's resolver: base-unit-action-attack's `Attack`, with Civ2's strengths (`strength`).
      breaksTreaty(
        {
          name: 'attack',
          criteria: [
            ...attackCriteria,
            allPeaceExpired,
            // What an Airbase does for a bomber's stack (civ-clone/web-renderer#1343): it loses the cover
            //  `bomberCover` gives it elsewhere, among the criteria as the airlift row's description is.
            new Description({
              type: 'no_bomber_cover',
              subject: Airbase,
            }) as unknown as Criterion,
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            recordTargets(
              new Attack(from, to, unit, ruleRegistry, unitRegistry),
              ownersOn(unit, to)
            ),
        },
        // A person attacking a player it has met and isn't at war with: the Senate may stop it (`diplo_confirm_attack`,
        //  `unit_combat.cpp:1525`), which is offered as a blocked `UndeclaredAttack`, so a client can tell it from
        //  breaking a treaty.
        attackCost,
        (unit: Unit, to: Tile, from: Tile): UnitAction =>
          new UndeclaredAttack(
            from,
            to,
            unit,
            ownersOn(unit, to)[0],
            ruleRegistry,
            unitRegistry
          ) as UnitAction
      ),

      // Across a treaty: never against an ally (`diplo_confirm_attack`), and the player's Senate may overrule it.
      breaksTreaty(
        {
          name: 'sneak-attack',
          criteria: [...attackCriteria, allAtPeace, noAllyOnTile],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => {
            // The treaty partner the attack breaks with: a ceasefire counts, as a peace does (`atPeace`).
            const [enemy] = unitRegistry
              .getByTile(to)
              .map((tileUnit: Unit): Player => tileUnit.player())
              .filter((player: Player): boolean =>
                atPeace(unit.player(), player)
              );

            return recordTargets(
              new SneakAttack(
                from,
                to,
                unit,
                enemy,
                ruleRegistry,
                unitRegistry
              ),
              ownersOn(unit, to)
            ) as UnitAction;
          },
        },
        attackCost
      ),

      breaksTreaty(
        {
          name: 'nuclear-attack',
          criteria: [...nuclearAttackCriteria, noNuclearTargetAtPeace],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            // Only the owners of the units there are attacked: one on an empty city is no battle, and starts no war
            //  (`unit_move.cpp:1086` goes straight to `unit_nuclear_attack`).
            recordTargets(
              new NuclearAttack(from, to, unit, ruleRegistry),
              ownersOn(unit, to)
            ) as UnitAction,
        },
        attackCost,
        (unit: Unit, to: Tile, from: Tile): UnitAction =>
          new UndeclaredNuclearAttack(
            from,
            to,
            unit,
            ownersOn(unit, to)[0],
            ruleRegistry
          ) as UnitAction
      ),

      breaksTreaty(
        {
          name: 'sneak-nuclear-attack',
          criteria: [
            ...nuclearAttackCriteria,
            anyNuclearTargetAtPeace,
            new Criterion((unit: Unit, to: Tile): boolean =>
              nuclearTargets(unit, to).every(
                (player: Player): boolean => !allied(unit.player(), player)
              )
            ),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => {
            const [enemy] = nuclearTargets(unit, to).filter(
              (player: Player): boolean => atPeace(unit.player(), player)
            );

            return recordTargets(
              new SneakNuclearAttack(from, to, unit, enemy, ruleRegistry),
              ownersOn(unit, to)
            ) as UnitAction;
          },
        },
        attackCost
      ),

      // With no treaty, the Senate isn't asked: entering a city asks only across a ceasefire, a peace or an alliance
      //  (`diplo_confirm_attack`'s mask 0xe, `unit_move.cpp:1099-1106`).
      {
        name: 'capture-city',
        criteria: [...captureCityCriteria, ownerPeaceExpired],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new CaptureCity(
            from,
            to,
            unit,
            cityRegistry.getByTile(to)!,
            ruleRegistry
          ) as UnitAction,
      },

      // Across a treaty, a person only: a computer player's unit stops short (`unit_move.cpp:1099-1103`).
      breaksTreaty({
        name: 'sneak-capture-city',
        criteria: [
          ...captureCityCriteria,
          peaceWithOwner,
          noAllyOnTile,
          new Criterion((unit: Unit): boolean =>
            isHuman(unit.player(), clientRegistry)
          ),
        ],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const city = cityRegistry.getByTile(to)!;

          return new SneakCaptureCity(
            from,
            to,
            unit,
            city,
            city.player(),
            ruleRegistry
          ) as UnitAction;
        },
      }),

      // Paratroopers from a city or an airbase, with no moves used, onto land within @COSMIC's range by `map_distance`
      //  with no other player's unit on it, and not into the city of a player with a treaty (`unit_cmd_paradrop`,
      //  `unit_paradrop`). The original lets a person drop there, asking it to confirm and its Senate
      //  (`unit.cpp:2305-2316`), and has a computer player give up; here no one may (a deviation).
      {
        name: 'paradrop',
        criteria: [
          ...paradropCriteria(
            { unitImprovementRegistry, unitRegistry },
            {
              canParadrop: (unit: Unit): boolean =>
                unit.hasTrait(ParadropTrait),
              canDropFrom: (unit: Unit, from: Tile): boolean =>
                tileHasCity(from, cityRegistry) ||
                tileImprovementRegistry
                  .getByTile(from)
                  .some(
                    (improvement: TileImprovement): boolean =>
                      improvement instanceof Airbase
                  ),
              range: cosmic.paradropRange,
              distance,
              hasFullMoves,
            }
          ),
          new Criterion(
            (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean => {
              const city = cityRegistry.getByTile(to);

              return (
                city === null ||
                city.player() === unit.player() ||
                !peaceWithOwner.validate(unit, to, from)
              );
            }
          ),
          // What an Airbase does for a paratrooper (civ-clone/web-renderer#1343), as the airlift row says its own.
          new Description({
            type: 'paradrop_from',
            subject: Airbase,
          }) as unknown as Criterion,
          // Not onto a square an add-on's `CanEnter` rules keep the unit off.
          canEnterCriterion(ruleRegistry),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Paradrop(
            from,
            to,
            unit,
            ruleRegistry,
            cityRegistry,
            unitImprovementRegistry
          ) as UnitAction,
      },

      // A land unit between two of its player's cities with an Airport, each airlifting once a turn
      //  (`unit_cmd_airlift`, `unit_airlift_perform`).
      {
        name: 'airlift',
        criteria: [
          ...airliftCriteria(
            { cityRegistry, pendingEffectRegistry, turn },
            {
              canAirlift: (unit: Unit): boolean => rowOf(unit)?.[1] === LAND,
              canAirliftFrom: cityHasAirport,
            }
          ),
          // What an Airport does, for the Civilopedia (civ-clone/web-renderer#1196). base-unit-action-rules hands a
          //  row's criteria to the rule as they are, and a rule takes a `Description` among them, though the row's
          //  type lists only criteria.
          new Description({
            type: 'airlift',
            subject: Airport,
            unit: Land,
          }) as unknown as Criterion,
          // Not into a city on a square an add-on's `CanEnter` rules keep the unit off.
          canEnterCriterion(ruleRegistry),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Airlift(
            from,
            to,
            unit,
            ruleRegistry,
            cityRegistry,
            pendingEffectRegistry,
            turn
          ) as UnitAction,
      },

      // A person's Senate is asked when the nearest city's owner has a treaty with it (`unit.cpp:2985-2998`, mask 0xe).
      breaksTreaty(
        {
          name: 'pillage',
          criteria: [
            ...pillageCriteria,
            notPillagingPartnersLand,
            notAlliesLand,
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new Pillage(
              from,
              to,
              unit,
              ruleRegistry,
              tileImprovementRegistry,
              turn
            ),
        },
        undefined,
        (unit: Unit, to: Tile, from: Tile): UnitAction =>
          new SneakPillage(
            from,
            to,
            unit,
            pillagedOwner(cityRegistry, to)!,
            ruleRegistry,
            tileImprovementRegistry,
            turn
          ) as UnitAction
      ),

      breaksTreaty({
        name: 'sneak-pillage',
        criteria: [...pillageCriteria, pillagingPartnersLand],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new SneakPillage(
            from,
            to,
            unit,
            pillagedPartnerOf(unit, to)!,
            ruleRegistry,
            tileImprovementRegistry,
            turn
          ) as UnitAction,
      }),

      {
        name: 'fortify',
        criteria: [...fortifyCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Fortify(
            from,
            to,
            unit,
            ruleRegistry,
            turn,
            unitImprovementRegistry
          ),
      },

      {
        name: 'sleep',
        criteria: [...sleepCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Sleep(from, to, unit, ruleRegistry, turn, unitRegistry),
      },

      {
        name: 'activate',
        criteria: [...activateCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Activate(from, to, unit, ruleRegistry),
      },

      {
        name: 'disband',
        criteria: [...disbandCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Disband(
            from,
            to,
            unit,
            ruleRegistry,
            disbandProduction(unit, {
              cityRegistry,
              clientRegistry,
              computerRows,
            })?.production ?? null
          ),
      },

      {
        name: 'no-orders',
        criteria: [...noOrdersCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new NoOrders(from, to, unit, ruleRegistry),
      },

      {
        name: 'found-city',
        criteria: [...foundCityCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new FoundCity(
            from,
            to,
            unit,
            cityNameRegistry,
            ruleRegistry,
            workedTileRegistry
          ),
      },

      {
        name: 'join-city',
        criteria: [...joinCityCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new JoinCity(
            from,
            to,
            unit,
            joinableCity(unit, from, cityRegistry, ruleRegistry)!,
            ruleRegistry,
            cityGrowthRegistry
          ),
      },

      // The improvements a unit builds, each with the action that builds it and what else it needs. Which terrain may
      //  have which is civ2-world's (`@TERRAIN`).
      ...(
        [
          [
            Irrigation,
            BuildIrrigation,
            // Water nearby: a river on the square or beside it, the sea beside it, or irrigated land beside it that
            //  isn't a city. civ1-unit's test with civ2-world's River feature; Civ2's own adjacency is not checked.
            new Or(
              new Criterion(
                (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
                  hasRiver(from)
              ),
              new Criterion(
                (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
                  from
                    .getAdjacent()
                    .some(
                      (tile: Tile): boolean =>
                        hasRiver(tile) ||
                        tile.terrain() instanceof Water ||
                        (tileImprovementRegistry
                          .getByTile(tile)
                          .some(
                            (improvement: TileImprovement): boolean =>
                              improvement instanceof Irrigation
                          ) &&
                          !tileHasCity(tile, cityRegistry))
                    )
              )
            ),
          ],
          // The irrigation order on an irrigated square (`unit_cmd_terraform` order 6): civ2-world's `Available` rule
          //  holds the rest (Refrigeration, water, no city, not farmland already). Irrigation is offered only where
          //  there is none, so a unit is never offered both; a client puts this under the irrigation key.
          [
            Farmland,
            BuildFarmland,
            requiresImprovement({ tileImprovementRegistry }, Irrigation),
          ],
          [Mine, BuildMine],
          [Road, BuildRoad],
          [
            Railroad,
            BuildRailroad,
            requiresImprovement({ tileImprovementRegistry }, Road),
          ],
          [Fortress, BuildFortress, noCity],
          [Airbase, BuildAirbase, noCity],
        ] as [typeof TileImprovement, typeof DelayedAction, ...Criterion[]][]
      ).map(
        ([Improvement, ActionType, ...extra]: [
          typeof TileImprovement,
          typeof DelayedAction,
          ...Criterion[]
        ]): ActionRow => ({
          improvement: Improvement,
          extra,
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            ActionType === BuildFarmland
              ? // Finishing looks for the square's Irrigation among the game's own improvements
                //  (civ-clone/web-renderer#248).
                new BuildFarmland(
                  from,
                  to,
                  unit,
                  ruleRegistry,
                  turn,
                  undefined,
                  tileImprovementRegistry
                )
              : new ActionType(from, to, unit, ruleRegistry, turn),
        })
      ),

      // The terrain each conversion changes (`lib/terrainConversions`), each saying what it makes of each terrain, for
      //  the Civilopedia (civ-clone/web-renderer#620), among the criteria as the airlift row's is.
      ...terrainConversions.map(
        ([ActionType, Improvement, ...terrains]): ActionRow => ({
          conversion: ActionType,
          terrains,
          extra: [
            new Description(
              ...terrains.map((TerrainType: typeof Terrain) => ({
                type: 'converts_to',
                subject: TerrainType,
                terrain: ActionType.result,
                improvement: Improvement,
              }))
            ) as unknown as Criterion,
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new ActionType(
              from,
              to,
              unit,
              ruleRegistry,
              terrainFeatureRegistry,
              turn
            ),
        })
      ),

      // Engineers transform their square's terrain, to what civ2-world's `TerrainConversion` rules say.
      {
        name: 'transform-terrain',
        criteria: transformCriteria(
          { ruleRegistry },
          (unit: Unit): boolean => unit instanceof Engineer
        ),
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new TransformTerrain(from, to, unit, ruleRegistry, turn),
      },

      {
        name: 'clean-pollution',
        criteria: cleanPollution({ tileImprovementRegistry }, Pollution),
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new CleanPollution(
            from,
            to,
            unit,
            ruleRegistry,
            tileImprovementRegistry,
            turn
          ),
      },

      {
        name: 'embark',
        criteria: [...embarkCriteria],
        effect: (
          unit: Unit,
          to: Tile,
          from: Tile = unit.tile()
        ): UnitAction => {
          const [carrier] = unitRegistry
            .getByTile(to)
            .filter(
              (tileUnit: Unit): boolean =>
                tileUnit instanceof NavalTransport &&
                tileUnit.hasCapacity() &&
                tileUnit.canStow(unit)
            );

          return new Embark(
            from,
            to,
            unit,
            carrier as unknown as ITransport,
            ruleRegistry
          ) as UnitAction;
        },
      },

      {
        name: 'disembark',
        criteria: [...landingCriteria, offHeldLand],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Disembark(
            from,
            to,
            unit,
            transportRegistry.getByUnit(unit).transport(),
            ruleRegistry
          ) as UnitAction,
      },

      // Off a ship onto a treaty partner's territory, in a game with borders: asked about as `sneak-move` is. Elsewhere a
      //  landing never is.
      breaksTreaty(
        {
          name: 'sneak-disembark',
          criteria: [...landingCriteria, ontoHeldLand],
          effect: sneakAshore,
        },
        (unit: Unit, to: Tile, from: Tile): number =>
          new Move(from, to, unit, ruleRegistry).movementCost()
      ),

      {
        name: 'abort-disembark',
        criteria: [...landingCriteria, ontoHeldLand],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new AbortMove(
            from,
            to,
            unit,
            movePartner(unit, to, from)!,
            ruleRegistry
          ) as UnitAction,
      },

      {
        name: 'unload',
        criteria: [...unloadCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Unload(from, to, unit, ruleRegistry),
      },

      // Before `road-to` and `railroad-to`, which reuse the route it finds.
      {
        name: 'goto',
        criteria: [hasMovesLeft, distant, routePlanner.goTo()],
        effect: routePlanner.goToEffect(GoTo),
      },

      ...(
        [
          [RoadTo, 'road-to'],
          [RailroadTo, 'railroad-to'],
        ] as [typeof RoadTo | typeof RailroadTo, string][]
      ).map(
        ([RouteAction, name]): ActionRow => ({
          name,
          criteria: [
            hasMovesLeft,
            distant,
            new Criterion((unit: Unit): boolean =>
              routeOrders(unit, playerResearchRegistry).includes(RouteAction)
            ),
            routePlanner.route(),
          ],
          effect: routePlanner.routeEffect(RouteAction),
        })
      ),

      {
        name: 'set-home-city',
        criteria: [...setHomeCityCriteria],
        effect: (unit: Unit, to: Tile, from: Tile): UnitAction =>
          new SetHomeCity(from, to, unit, ruleRegistry, cityRegistry),
      },

      {
        name: 'explore',
        criteria: [...exploreCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Explore(
            from,
            to,
            unit,
            ruleRegistry,
            strategyRegistry,
            strategyNoteRegistry,
            { pathFinderRegistry, unitRegistry }
          ),
      },

      {
        name: 'automate',
        criteria: [...automateCriteria],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Automate(
            from,
            to,
            unit,
            ruleRegistry,
            strategyRegistry,
            strategyNoteRegistry,
            { pathFinderRegistry, unitRegistry }
          ),
      },
    ],
    {
      ruleRegistry,
      // The treaty partner is the owner of the city or units on the target square, or else the player whose worked
      //  land it is. Civ2's Senate (civ2-diplomacy's `SenateIntervenes` rule) reads who it is.
      //  Only a person's is asked. Across a ceasefire, a peace or an alliance it is always asked (mask 0xe: a capture, a
      //  pillage, a move); a pillage asks about the owner of the nearest city. In a battle it is also asked when
      //  attacking a player the person has met and isn't at war with (`diplo_confirm_attack`'s mask 0xd,
      //  `unit_combat.cpp:1524-1525`); at war, never.
      hasSenate: (
        player: Player,
        other: Player | null,
        unit: Unit,
        to: Tile
      ): boolean => {
        // Only a person's Senate is asked: the original asks at each of these only for a person
        //  (`unit_combat.cpp:1524`, `unit_move.cpp:1100`, `unit.cpp:1895`, `unit.cpp:2305`).
        if (!isHuman(player, clientRegistry)) {
          return false;
        }

        const partner = other ?? pillagedOrPartner(unit, to);

        if (partner === null || partner === player) {
          return false;
        }

        const level = treatyLevel({ interactionRegistry }, player, partner),
          // A battle: another player's units on the square. A nuclear attack on an empty city is none, and isn't
          //  asked about (`unit_move.cpp:1086` → `unit_nuclear_attack`).
          battle = ownersOn(unit, to).length > 0;

        if (unit.hasTrait(Detonates) && !battle) {
          return false;
        }

        if (
          level < TreatyLevel.Ceasefire &&
          (!battle ||
            level === TreatyLevel.War ||
            !interactionRegistry
              .getByPlayers(player, partner)
              .some((interaction) => interaction instanceof Contact))
        ) {
          return false;
        }

        return senateIntervenes(
          player,
          partner,
          { reason: 'break-treaty' },
          ruleRegistry
        );
      },
      cityRegistry,
      unitRegistry,
    }
  );
};

export default getRules;
