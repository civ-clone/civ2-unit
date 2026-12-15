import {
  Tank as Armor,
  Diplomat,
  Musketman as Musketeers,
  Settlers,
} from '../Units';
import {
  DefenderPromotionShare,
  promotionDefenceDescriptionsOf,
  unconditionalPromotionDefence,
  withPromotionDefence,
} from '../lib/promotionDefence';
import { LAND, units } from '../data/units';
import { STRENGTH_SCALE, defenderScore } from '../Rules/Unit/combat';
import { addCity, setUp } from './lib/game';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import Communism from '@civ-clone/base-government-communism/Communism';
import { Defence } from '@civ-clone/core-unit/Yields';
import DefenceBonusVsMounted from '@civ-clone/base-unit-trait-defence-bonus-vs-mounted/DefenceBonusVsMounted';
import Effect from '@civ-clone/core-rule/Effect';
import Fortified from '@civ-clone/base-unit-improvement-fortified/UnitImprovements/Fortified';
import { GrantPromotion } from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import { Grassland, Hills, Ocean } from '@civ-clone/civ2-world/Terrains';
import Player from '@civ-clone/core-player/Player';
import PlayerGovernment from '@civ-clone/core-government/PlayerGovernment';
import PromotionsRevoked from '@civ-clone/core-unit-promotion/Rules/PromotionsRevoked';
import Unit from '@civ-clone/core-unit/Unit';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import { defenceMultipliers } from '../Rules/Unit/strength';
import { expect } from 'chai';
import { unitTypes } from '../lib/unitTable';
import unitYield from '../Rules/Unit/yield';

describe('promotions', function (): void {
  this.timeout(60000);

  it("grants a veteran under Communism through the game's GrantPromotion rules", async (): Promise<void> => {
    const { game, player, at } = await setUp(),
      government = new PlayerGovernment(player, undefined, game.rules),
      city = addCity(game, player, at(2, 2), 'Home'),
      asked: unknown[][] = [];

    government.set(new Communism());
    game.playerGovernments.register(government);
    game.rules.register(
      new GrantPromotion(
        new Effect(
          (unit: Unit, P: unknown, cause: string, source: unknown): null => {
            asked.push([P, cause, source]);

            return null;
          }
        )
      )
    );

    const diplomat = new Diplomat(city, player as Player, at(2, 2), game.rules);

    expect(asked).to.deep.equal([[Veteran, 'government', Communism]]);
    expect(game.unitImprovements.getByUnit(diplomat)).length(0);
  });

  it("keeps the veteran's yield rules' ids, between the unit table's and the first transport's", (): void => {
    const ids = unitYield().map((rule) => rule.id()),
      at = ids.indexOf('civ2-unit:unit/yield/improvement/Veteran/Attack');

    expect(ids.slice(at - 1, at + 3)).to.eql([
      null,
      'civ2-unit:unit/yield/improvement/Veteran/Attack',
      'civ2-unit:unit/yield/improvement/Veteran/Defence',
      'civ2-unit:unit/yield/capacity/Trireme',
    ]);
  });

  it('adds a share as `score >> 1` adds a half, for every score', (): void => {
    for (let score = 0; score <= 100000; score++) {
      expect(withPromotionDefence(score, 0.5)).to.equal(score + (score >> 1));
    }

    expect(withPromotionDefence(7, 0)).to.equal(7);
  });

  // `defenderScore` before promotions: the table defence at 8 steps to 1, times `defenceMultipliers`, rounded; a
  //  veteran's `score += score >> 1`; scaled by hit points left, truncated; the Pikemen's +1. A land attacker, so none
  //  of the air or port changes apply.
  it('scores every land unit, veteran or not, fortified or not, on open ground or hills, whole or damaged, as before', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp((x: number, y: number) =>
        x >= 8 ? Ocean : y >= 6 ? Hills : Grassland
      ),
      checked: number[] = [];

    {
      const attacker = new Armor(null, player, at(1, 1), game.rules),
        dependencies = {
          cityImprovementRegistry: game.cityImprovements,
          cityRegistry: game.cities,
          playerResearchRegistry: game.playerResearch,
          requirementRegistry: game.requirements,
          ruleRegistry: game.rules,
          terrainFeatureRegistry: game.terrainFeatures,
          tileImprovementRegistry: game.tileImprovements,
          unitImprovementRegistry: game.unitImprovements,
          unitRegistry: game.units,
          wonderRegistry: game.wonders,
        },
        score = defenderScore(dependencies),
        multipliers = defenceMultipliers(dependencies);

      units.forEach((row, index: number): void => {
        if (row[1] !== LAND) {
          return;
        }

        [at(2, 2), at(2, 8)].forEach((tile) =>
          [false, true].forEach((veteran: boolean): void =>
            [false, true].forEach((fortified: boolean): void =>
              [0, 3, 7].forEach((damage: number): void => {
                const candidate = new unitTypes[index](
                  null,
                  enemy,
                  tile,
                  game.rules
                );

                if (veteran) {
                  game.unitImprovements.register(new Veteran(candidate));
                }

                if (fortified) {
                  game.unitImprovements.register(new Fortified(candidate));
                }

                const [, maximum] = candidate.hitPoints();

                candidate.setDamage(Math.min(damage, maximum - 1));

                let expected = Math.round(
                  multipliers(candidate, attacker).reduce(
                    (total: number, [, multiplier]: [string, number]): number =>
                      total * multiplier,
                    row[5] * STRENGTH_SCALE
                  )
                );

                if (veteran) {
                  expected += expected >> 1;
                }

                const [remaining] = candidate.hitPoints();

                if (maximum > 0) {
                  expected = Math.trunc((remaining * expected) / maximum);
                }

                if (candidate.hasTrait(DefenceBonusVsMounted)) {
                  expected++;
                }

                const index_ = game.units.getByTile(tile).indexOf(candidate);

                expect(score(attacker, candidate)).to.equal(
                  expected + index_ / 1e6,
                  `${unitTypes[index].name} veteran ${veteran} fortified ${fortified} damage ${damage}`
                );

                candidate.destroy();
                checked.push(expected);
              })
            )
          )
        );
      });
    }

    expect(checked.length).to.be.greaterThan(100);
  });

  it('takes the promotion share from a `DefenderPromotionShare` rule when one answers', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      attacker = new Armor(null, player, at(1, 1), game.rules),
      score = defenderScore({
        cityImprovementRegistry: game.cityImprovements,
        cityRegistry: game.cities,
        ruleRegistry: game.rules,
        tileImprovementRegistry: game.tileImprovements,
        unitImprovementRegistry: game.unitImprovements,
        unitRegistry: game.units,
      }),
      musketeers = new Musketeers(null, enemy, at(2, 1), game.rules),
      before = score(attacker, musketeers);

    game.rules.register(
      new DefenderPromotionShare(new Effect((): number => 1))
    );

    // No promotion, so no share is asked for.
    expect(score(attacker, musketeers)).to.equal(before);

    game.unitImprovements.register(new Veteran(musketeers));

    // Musketeers 3 × 8 = 24 on grassland, doubled.
    expect(score(attacker, musketeers)).to.equal(48);
  });

  // The defender's score finds a veteran's share by the rule's description alone (#28): replacing this rule with one
  //  not described as a `promotion_yield` on `Defence` would drop the ×1.5 from the choice of defender.
  it("finds a veteran's defence share in the choice of defender by its yield rule's description", async (): Promise<void> => {
    const { game, enemy, at } = await setUp(),
      rule = game.rules.getById(
        'civ2-unit:unit/yield/improvement/Veteran/Defence'
      )!,
      musketeers = new Musketeers(null, enemy, at(2, 1), game.rules),
      share = unconditionalPromotionDefence({
        ruleRegistry: game.rules,
        unitImprovementRegistry: game.unitImprovements,
      });

    expect(
      promotionDefenceDescriptionsOf(rule, 'promotion_yield').map(
        ({ subject, yield: Yield, value }) => [subject, Yield, value]
      )
    ).to.eql([[Veteran, Defence, 0.5]]);

    game.unitImprovements.register(new Veteran(musketeers));

    expect(share(musketeers, musketeers)).to.equal(0.5);

    rule.disable();

    expect(share(musketeers, musketeers)).to.equal(0);
  });

  it('takes a veteran status from Settlers that outlive their city through revokePromotions', async (): Promise<void> => {
    const { game, player, at } = await setUp(),
      home = addCity(game, player, at(2, 2), 'Home'),
      other = addCity(game, player, at(2, 8), 'Other'),
      settlers = new Settlers(home, player, at(2, 2), game.rules),
      veteran = new Veteran(settlers),
      revoked: unknown[][] = [];

    game.unitImprovements.register(veteran);
    game.rules.register(
      new PromotionsRevoked(
        new Effect(
          (unit: Unit, promotions: unknown[], everything: boolean): void => {
            revoked.push([unit, promotions, everything]);
          }
        )
      )
    );

    const shrink = game.rules.getById(
      'civ2-unit:city/building-complete/settlers-shrink-city'
    ) as BuildingComplete;

    shrink.process(game.cityBuilds.getByCity(home), settlers);

    expect(settlers.city()).to.equal(other);
    expect(game.unitImprovements.getByUnit(settlers)).to.eql([]);
    expect(revoked).to.eql([[settlers, [veteran], false]]);
  });
});
