import { Setting, addCity, setUp } from './lib/game';
import {
  Chieftain,
  Deity,
  King,
} from '@civ-clone/civ2-difficulty/Difficulties';
import { Settlers, Spearman, Transport, Warrior } from '../Units';
import { describe, it } from 'mocha';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Alliance from '@civ-clone/base-diplomacy-declaration-alliance/Alliance';
import AvailableCityBuildItemsRegistry from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Client from '@civ-clone/core-client/Client';
import { Disband } from '../Actions';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import { expect } from 'chai';

const disbandOf = (unit: Unit, tile: Tile = unit.tile()): Disband =>
    unit
      .actions(tile)
      .find((action: UnitAction) => action instanceof Disband) as Disband,
  progress = ({ game }: Setting, city: City): number =>
    game.cityBuilds.getByCity(city).progress().value(),
  withPerson = async (): Promise<Setting> => {
    const setting = await setUp();

    setting.game.clients.register(
      new Client(setting.player),
      new AIClient(setting.enemy)
    );

    return setting;
  },
  ready = <T extends Unit>(unit: T): T => {
    unit.moves().set(1);

    return unit;
  };

describe('disbanding in a city (`unit_cmd_disband`)', function (): void {
  this.timeout(20000);

  it("adds half the unit's cost to what the city is building, and says so first", async (): Promise<void> => {
    const setting = await withPerson(),
      { game, player, at } = setting,
      city = addCity(game, player, at(1, 1), 'Home'),
      settlers = ready(new Settlers(null, player, at(1, 1), game.rules)),
      phalanx = ready(new Spearman(null, player, at(1, 1), game.rules)),
      before = progress(setting, city),
      action = disbandOf(settlers);

    // Settlers cost 40, a Phalanx 20.
    expect(action.production()).to.equal(20);
    expect(action.keys()).to.include('production');

    action.perform();

    expect(settlers.destroyed()).to.equal(true);
    expect(progress(setting, city) - before).to.equal(20);

    disbandOf(phalanx).perform();

    expect(progress(setting, city) - before).to.equal(30);
  });

  it('adds nothing outside a city, and has nothing to say', async (): Promise<void> => {
    const setting = await withPerson(),
      { game, player, at } = setting,
      city = addCity(game, player, at(1, 1), 'Home'),
      settlers = ready(new Settlers(null, player, at(3, 1), game.rules)),
      before = progress(setting, city),
      action = disbandOf(settlers);

    expect(action.production()).to.equal(null);
    expect(action.keys()).to.not.include('production');

    action.perform();

    expect(settlers.destroyed()).to.equal(true);
    expect(progress(setting, city)).to.equal(before);
  });

  it("adds half of what a computer player's unit costs its city at the level (`ai_assess_unit_upgrade`)", async (): Promise<void> => {
    // Settlers are 4 rows, of 15 shields on Chieftain, 10 on King and 8 on Deity (`shieldRows`).
    for (const [Level, half] of [
      [Chieftain, 30],
      [King, 20],
      [Deity, 16],
    ] as [typeof Chieftain, number][]) {
      const setting = await withPerson(),
        { game, enemy, at } = setting,
        city = addCity(game, enemy, at(1, 1), 'Theirs'),
        settlers = ready(new Settlers(null, enemy, at(1, 1), game.rules)),
        before = progress(setting, city);

      game.difficulty.set(Level);
      disbandOf(settlers).perform();

      expect(settlers.destroyed()).to.equal(true);
      expect(progress(setting, city) - before).to.equal(half);
    }
  });

  it("adds to another player's city, an ally's or not, at a person's 10 shields a row", async (): Promise<void> => {
    for (const allied of [false, true]) {
      const setting = await withPerson(),
        { game, player, enemy, at } = setting,
        city = addCity(game, enemy, at(1, 1), 'Theirs'),
        settlers = ready(new Settlers(null, player, at(1, 1), game.rules)),
        before = progress(setting, city);

      game.difficulty.set(Deity);

      if (allied) {
        game.interactions.register(new Alliance(player, enemy, game.rules));
      }

      disbandOf(settlers).perform();

      expect(progress(setting, city) - before).to.equal(20);
    }
  });

  it('adds to a city building nothing, as to one building something', async (): Promise<void> => {
    for (const building of [false, true]) {
      const setting = await withPerson(),
        { game, player, at } = setting,
        city = addCity(game, player, at(1, 1), 'Home'),
        items = new AvailableCityBuildItemsRegistry(),
        cityBuild = new CityBuild(city, items, game.rules),
        settlers = ready(new Settlers(null, player, at(1, 1), game.rules));

      items.register(Warrior as unknown as typeof Buildable);
      game.cityBuilds.unregister(game.cityBuilds.getByCity(city));
      game.cityBuilds.register(cityBuild);

      if (building) {
        cityBuild.build(Warrior as unknown as typeof Buildable);
      }

      expect(cityBuild.building() !== null).to.equal(building);

      disbandOf(settlers).perform();

      expect(progress(setting, city)).to.equal(20);
    }
  });

  it('adds only the ship’s half, not its cargo’s', async (): Promise<void> => {
    const setting = await withPerson(),
      { game, player, at } = setting,
      city = addCity(game, player, at(1, 1), 'Home'),
      transport = ready(new Transport(null, player, at(1, 1), game.rules)),
      settlers = new Settlers(null, player, at(1, 1), game.rules),
      before = progress(setting, city);

    transport.stow(settlers);
    disbandOf(transport).perform();

    // A Transport costs 50.
    expect(progress(setting, city) - before).to.equal(25);
  });
});
