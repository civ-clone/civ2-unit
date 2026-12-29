import {
  Archer,
  Cannon,
  Catapult,
  Explorer,
  Horseman,
  Knight,
  Musketman,
  Pikeman,
  Rifleman,
  Warrior,
} from '../Units';
import Advance from '@civ-clone/core-science/Advance';
import AvailableCityBuildItemsRegistry from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Chivalry from '@civ-clone/base-science-advance-chivalry/Chivalry';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Conscription from '@civ-clone/base-science-advance-conscription/Conscription';
import Feudalism from '@civ-clone/base-science-advance-feudalism/Feudalism';
import { Food, Production } from '@civ-clone/civ2-city/Yields';
import GuerrillaWarfare from '@civ-clone/base-science-advance-guerrillawarfare/GuerrillaWarfare';
import Gunpowder from '@civ-clone/base-science-advance-gunpowder/Gunpowder';
import HorsebackRiding from '@civ-clone/base-science-advance-horsebackriding/HorsebackRiding';
import Mathematics from '@civ-clone/base-science-advance-mathematics/Mathematics';
import Metallurgy from '@civ-clone/base-science-advance-metallurgy/Metallurgy';
import { OBSOLESCENCE } from '../RuleSets';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Seafaring from '@civ-clone/base-science-advance-seafaring/Seafaring';
import Unit from '@civ-clone/core-unit/Unit';
import WarriorCode from '@civ-clone/base-science-advance-warriorcode/WarriorCode';
import cityProcessYield from '@civ-clone/civ2-city/Rules/City/process-yield';
import { expect } from 'chai';
import { replacementOf } from '../Rules/City/obsoleteBuild';
import { setUp } from './lib/game';
import { unitTypes } from '../lib/unitTable';

// OpenCiv2 `city_process_production_unit` (`src/auto/city_production.cpp` ~2719, richardpenman/civ2@49f26ec).
describe('a build that has gone obsolete', (): void => {
  const game = async () => {
    const setting = await setUp(),
      { game, player, at } = setting,
      items = new AvailableCityBuildItemsRegistry(),
      city = new City(player, at(3, 3), 'City', game.rules),
      replaced: unknown[][] = [];

    items.register(...(unitTypes as any[]));
    game.cities.register(city);
    game.cityGrowth.register(new CityGrowth(city, game.rules));

    const cityBuild = new CityBuild(city, items, game.rules);

    game.cityBuilds.register(cityBuild);
    game.engine.on('city:building-replaced', (...args: unknown[]): void => {
      replaced.push(args);
    });
    // civ2-city's own rules, which complete the build, registered after these as a ruleset may.
    game.rules.register(
      ...cityProcessYield(
        game.cityBuilds,
        game.cityGrowth,
        game.units,
        game.rules,
        game.playerTreasuries,
        game.playerGovernments,
        game.pendingEffects
      )
    );

    return {
      ...setting,
      city,
      cityBuild,
      replaced,
      learn: (...advances: (typeof Advance)[]): void =>
        advances.forEach((AdvanceType) =>
          game.playerResearch.getByPlayer(player).addAdvance(AdvanceType)
        ),
      building: () => cityBuild.building()?.item() as unknown,
      turn: (production: number = 0): void => {
        const produced = new Production(production);

        game.rules.process(ProcessYield, produced, city, [produced]);
      },
      made: () =>
        game.units
          .getByPlayer(player)
          .map((unit: Unit): unknown => unit.constructor),
    };
  };

  it('has the replacement the table gives: the first row its obsoleting advance allows, of its role', (): void => {
    expect(replacementOf(Warrior as any)).equal(Pikeman);
    expect(replacementOf(Archer as any)).equal(Musketman);
    expect(replacementOf(Musketman as any)).equal(Rifleman);
    expect(replacementOf(Horseman as any)).equal(Knight);
    expect(replacementOf(Catapult as any)).equal(Cannon);
    expect(replacementOf(Explorer as any)).equal(null);
  });

  it('becomes its replacement with the shields it has, which waits for its own cost', async (): Promise<void> => {
    const { building, cityBuild, learn, made, replaced, turn } = await game();

    cityBuild.build(Warrior as any);
    cityBuild.progress().set(cityBuild.cost().value());
    learn(Feudalism);
    turn();

    expect(building()).equal(Pikeman);
    expect(cityBuild.progress().value()).equal(10);
    expect(cityBuild.cost().value()).equal(20);
    expect(made()).eql([]);
    expect(replaced).eql([[cityBuild, Warrior, Pikeman]]);

    // The next turn it's a Pikeman like any other: nothing more is said, and it's completed when paid for.
    turn(10);

    expect(replaced.length).equal(1);
    expect(made()).eql([Pikeman]);
  });

  it('is completed as the replacement the same turn, if the shields pay for it', async (): Promise<void> => {
    const { cityBuild, learn, made, turn } = await game();

    cityBuild.build(Warrior as any);
    learn(Feudalism);
    cityBuild.progress().set(15);
    turn(5);

    expect(made()).eql([Pikeman]);
  });

  it('is left alone while it isn’t obsolete, and by yields other than production', async (): Promise<void> => {
    const {
      building,
      city,
      cityBuild,
      game: aGame,
      learn,
      turn,
    } = await game();

    cityBuild.build(Warrior as any);
    turn();
    expect(building()).equal(Warrior);

    learn(Feudalism);
    aGame.rules.process(ProcessYield, new Food(0), city, []);
    expect(building()).equal(Warrior);
  });

  it('goes on past a replacement that is obsolete too', async (): Promise<void> => {
    const { building, cityBuild, learn, turn } = await game();

    learn(WarriorCode);
    cityBuild.build(Archer as any);
    learn(Gunpowder, Conscription);
    turn();

    expect(building()).equal(Rifleman);
  });

  it('is completed as it is when it has no replacement: the Explorer', async (): Promise<void> => {
    const { cityBuild, learn, made, replaced, turn } = await game();

    learn(Seafaring);
    cityBuild.build(Explorer as any);
    cityBuild.progress().set(cityBuild.cost().value());
    learn(GuerrillaWarfare);
    turn();

    expect(made()).eql([Explorer]);
    expect(replaced).eql([]);
  });

  it('leaves the barbarians’ builds alone, whatever they know', async (): Promise<void> => {
    const { building, cityBuild, learn, player, turn } = await game();

    cityBuild.build(Warrior as any);
    (player as Player).setCivilization(new Barbarian());
    learn(Feudalism);
    turn();

    expect(building()).equal(Warrior);
  });

  it('replaces attackers of either kind: Horsemen and Catapults', async (): Promise<void> => {
    const { building, cityBuild, learn, turn } = await game();

    learn(HorsebackRiding);
    cityBuild.build(Horseman as any);
    learn(Chivalry);
    turn();
    expect(building()).equal(Knight);

    learn(Mathematics);
    cityBuild.build(Catapult as any);
    learn(Metallurgy);
    turn();
    expect(building()).equal(Cannon);
  });

  it('is switched off with the rest of `OBSOLESCENCE`', async (): Promise<void> => {
    const { building, cityBuild, game: aGame, learn, turn } = await game();

    aGame.ruleSets.set(OBSOLESCENCE, false);
    cityBuild.build(Warrior as any);
    learn(Feudalism);
    turn();

    expect(building()).equal(Warrior);
  });
});
