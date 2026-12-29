import { Action } from '@civ-clone/core-unit/Rules/Action';
import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import { CityNameRegistry } from '@civ-clone/core-civilization/CityNameRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { Engine } from '@civ-clone/core-engine/Engine';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { PendingEffectRegistry } from '@civ-clone/core-pending-effect/PendingEffectRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { StrategyNoteRegistry } from '@civ-clone/core-strategy/StrategyNoteRegistry';
import { StrategyRegistry } from '@civ-clone/core-strategy/StrategyRegistry';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import { TransportRegistry } from '@civ-clone/core-unit-transport/TransportRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import { UnitImprovementRegistry } from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';
import Criterion from '@civ-clone/core-rule/Criterion';
import { RequirementRegistry } from '@civ-clone/core-requirement/RequirementRegistry';
import { WonderRegistry } from '@civ-clone/core-wonder/WonderRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { TreatyPartnerDependencies } from '@civ-clone/base-unit-lifecycle/lib/treatyPartner';
import { PlayerGovernmentRegistry } from '@civ-clone/core-government/PlayerGovernmentRegistry';
import { PlayerRegistry } from '@civ-clone/core-player/PlayerRegistry';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
/** The tile improvements that make a worked square a treaty partner's land. */
export declare const territoryImprovements: (typeof TileImprovement)[];
/**
 * What a pillage takes, in the order the original takes it when no target is chosen (`unit_pillage`): farmland (leaving
 *  the irrigation), a mine or irrigation, a fortress or an airbase, the railroad, then the road.
 */
export declare const pillageOrder: (typeof TileImprovement)[];
/** Partisans take the railroad, then the road, before anything else (`unit_pillage`). */
export declare const partisanPillageOrder: (typeof TileImprovement)[];
/** Whether the rule set itself has `improvement` pillaged: an add-on's is for its `Pillageable` rules to say (`mayBePillaged`). */
export declare const pillageable: (improvement: TileImprovement) => boolean;
/** `criteria` less its last, which must be base-unit-action-rules' by-domain `Or`. */
export declare const withoutDomainTest: (criteria: Criterion[]) => Criterion[];
/**
 * Whose land a square is among a unit's treaty partners (base-unit-lifecycle's `treatyPartner`, on
 *  `territoryImprovements`), but never an ally's: moving onto or pillaging an ally's land breaks no treaty.
 */
export declare const treatyPartnerOf: (
  dependencies: TreatyPartnerDependencies & {
    interactionRegistry: InteractionRegistry;
  }
) => (unit: Unit, tile: Tile) => Player | null;
/**
 * `partnerOf`, but for a partner whose land the game's rules let `unit` onto without breaking the treaty
 *  (base-diplomacy's `MayEnterLand`, an add-on's say: none of the original's rules let anyone).
 */
export declare const notLetIn: (
  partnerOf: (unit: Unit, tile: Tile) => Player | null,
  ruleRegistry: RuleRegistry
) => (unit: Unit, tile: Tile) => Player | null;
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
export declare const ALLIED_REPAIR_ACTION_RULE: string;
/** The rule that airlifts a land unit between two cities with an Airport. */
export declare const AIRLIFT_ACTION_RULE: string;
export declare const getRules: ({
  cityGrowthRegistry,
  clientRegistry,
  cityImprovementRegistry,
  cityNameRegistry,
  cityRegistry,
  engine,
  gameDifficultyRegistry,
  interactionRegistry,
  pathFinderRegistry,
  pendingEffectRegistry,
  playerGovernmentRegistry,
  playerRegistry,
  playerResearchRegistry,
  playerTreasuryRegistry,
  randomNumberGenerator,
  requirementRegistry,
  ruleRegistry,
  strategyNoteRegistry,
  strategyRegistry,
  terrainFeatureRegistry,
  tileImprovementRegistry,
  transportRegistry,
  turn,
  unitImprovementRegistry,
  unitRegistry,
  wonderRegistry,
  workedTileRegistry,
  manhattanProjectBuilt,
}?: ActionDependencies) => Action[];
export default getRules;
