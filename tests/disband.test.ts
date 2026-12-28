import { Setting, addCity, setUp } from './lib/game';
import { Settlers, Spearman, Transport } from '../Units';
import { describe, it } from 'mocha';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import City from '@civ-clone/core-city/City';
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

  it("adds nothing for a computer player's unit", async (): Promise<void> => {
    const setting = await withPerson(),
      { game, enemy, at } = setting,
      city = addCity(game, enemy, at(1, 1), 'Theirs'),
      settlers = ready(new Settlers(null, enemy, at(1, 1), game.rules)),
      before = progress(setting, city);

    disbandOf(settlers).perform();

    expect(settlers.destroyed()).to.equal(true);
    expect(progress(setting, city)).to.equal(before);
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
