import {
  Conscription,
  Feudalism,
  Gunpowder,
  Industrialization,
  Leadership,
  Polytheism,
} from '@civ-clone/civ2-science/Advances';
import { Musketman, Pikeman, Spearman, Warrior } from '../Units';
import { advanceTypes, unitTypes } from '../lib/unitTable';
import upgradeOptions, { upgradeTargetRules } from '../lib/upgrade';
import Advance from '@civ-clone/core-science/Advance';
import AdvanceRegistry from '@civ-clone/core-science/AdvanceRegistry';
import { Game } from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { UPGRADE_TARGET_RULE } from '../RuleIds';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
import { createRng } from '@civ-clone/core-random/Rng';
import { expect } from 'chai';
import register from '../registerRules';
import { upgradeTarget } from '@civ-clone/base-unit-upgrade/lib/upgradeTarget';
import { upgradeTargetOf } from '@civ-clone/base-unit-upgrade/lib/upgradeTargets';

// The `UpgradeTarget` rule answers what Leonardo's Workshop's table does (`lib/upgrade`), for every type, whatever the
//  player knows, so a paid upgrade or the Civilopedia agrees with the Wonder.
describe('the UpgradeTarget rule', (): void => {
  const setUp = () => {
    const ruleRegistry = new RuleRegistry(),
      player = new Player(ruleRegistry),
      research = new PlayerResearch(
        player,
        new AdvanceRegistry(),
        new RuleRegistry()
      ),
      playerResearchRegistry = new PlayerResearchRegistry();

    playerResearchRegistry.register(research);
    ruleRegistry.register(...upgradeTargetRules({ playerResearchRegistry }));

    return {
      options: upgradeOptions({ playerResearchRegistry }),
      player,
      research,
      ruleRegistry,
      unitOf: (Type: typeof Unit): Unit =>
        new Type(null, player, {} as Tile, ruleRegistry),
    };
  };

  it('answers as the table does for every type, as the player learns more', (): void => {
    const { options, research, ruleRegistry, unitOf } = setUp(),
      steps: (typeof Advance)[][] = [
        [],
        [Feudalism],
        [Gunpowder, Polytheism],
        [Conscription, Leadership, Industrialization],
        Object.values(advanceTypes) as (typeof Advance)[],
      ];

    let upgrades = 0;

    steps.forEach((advances: (typeof Advance)[]): void => {
      advances
        .filter((AdvanceType) => !research.completed(AdvanceType))
        .forEach((AdvanceType) => research.addAdvance(AdvanceType));

      unitTypes.forEach((Type: typeof Unit): void => {
        const unit = unitOf(Type),
          Target = upgradeTarget(unit, options);

        expect(upgradeTargetOf(unit, ruleRegistry), Type.name).to.equal(Target);

        if (Target !== null) {
          upgrades++;
        }
      });
    });

    // Not a vacuous comparison.
    expect(upgrades).to.be.greaterThan(10);
  });

  it('answers the table’s Gunpowder skip for weaker defenders', (): void => {
    const { research, ruleRegistry, unitOf } = setUp();

    research.addAdvance(Feudalism);
    expect(upgradeTargetOf(unitOf(Warrior), ruleRegistry)).to.equal(Pikeman);

    research.addAdvance(Gunpowder);
    expect(upgradeTargetOf(unitOf(Warrior), ruleRegistry)).to.equal(Musketman);
    expect(upgradeTargetOf(unitOf(Spearman), ruleRegistry)).to.equal(Musketman);
  });

  it('is registered with the game’s rules, once, under its id', (): void => {
    const game = new Game({ rng: createRng(1008) });

    register(game);

    expect(
      game.rules.get(UpgradeTarget).map((rule: UpgradeTarget) => rule.id())
    ).to.deep.equal([UPGRADE_TARGET_RULE]);
  });
});
