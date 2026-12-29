import {
  Airbase,
  Farmland,
  Fortress,
  Irrigation,
  Mine,
  Railroad,
  Road,
} from '@civ-clone/civ2-world/TileImprovements';
import { addCity, setUp } from './lib/game';
import { describe, it } from 'mocha';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import { Nuclear } from '../Units';
import SdiDefence from '@civ-clone/base-city-improvement-sdidefence/SdiDefence';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import detonatedImprovements from '../Rules/Unit/detonatedImprovements';
import { expect } from 'chai';

type Improvements = (typeof TileImprovement)[];

// What's left on the tile of a blast, whose draws are all `draw`, or what it gives: below ½ takes what ½ takes.
const left = async (
  draw: number | (() => number),
  improvements: Improvements
): Promise<string[]> => {
  const { game, player, at } = await setUp(),
    tile: Tile = at(4, 4);

  improvements.forEach((Improvement) => new Improvement(tile, game.rules));

  // The registered rule, with the draws given.
  const [rule] = detonatedImprovements({
    cityRegistry: game.cities,
    randomNumberGenerator: typeof draw === 'number' ? () => draw : draw,
    ruleRegistry: game.rules,
    tileImprovementRegistry: game.tileImprovements,
  });

  rule.process(new Nuclear(null, player, at(1, 9), game.rules), tile);

  return game.tileImprovements
    .getByTile(tile)
    .map((improvement) => improvement.constructor.name)
    .sort();
};

describe('what a nuclear blast takes off the land (`nuclear_blast`)', function (): void {
  this.timeout(20000);

  it('takes a fortress whatever is drawn, and leaves an airbase', async (): Promise<void> => {
    expect(await left(0.99, [Fortress])).to.deep.equal([]);
    expect(await left(0, [Airbase])).to.deep.equal(['Airbase']);
  });

  it('takes the railroad, a mine or irrigation 1 time in 2, and never the road', async (): Promise<void> => {
    expect(await left(0.49, [Road, Railroad, Mine])).to.deep.equal(['Road']);
    expect(await left(0.49, [Irrigation])).to.deep.equal([]);
    expect(await left(0.5, [Road, Railroad, Mine])).to.deep.equal([
      'Mine',
      'Railroad',
      'Road',
    ]);
    expect(await left(0.5, [Irrigation])).to.deep.equal(['Irrigation']);
  });

  it('draws for the railroad, the mine and the irrigation apart, in that order', async (): Promise<void> => {
    const draws = (...values: number[]): (() => number) => {
        let next = 0;

        // The same three for each of the nine tiles.
        return () => values[next++ % 3];
      },
      mined = [Road, Railroad, Mine];

    expect(await left(draws(0, 0.9, 0.9), mined)).to.deep.equal([
      'Mine',
      'Road',
    ]);
    expect(await left(draws(0.9, 0, 0.9), mined)).to.deep.equal([
      'Railroad',
      'Road',
    ]);
    expect(await left(draws(0.9, 0.9, 0), mined)).to.deep.equal([
      'Mine',
      'Railroad',
      'Road',
    ]);
    // A tile is mined or irrigated, never both.
    expect(await left(draws(0.9, 0, 0.9), [Irrigation])).to.deep.equal([
      'Irrigation',
    ]);
    expect(await left(draws(0.9, 0.9, 0), [Irrigation])).to.deep.equal([]);
  });

  it('is fixed by the game’s seed', async (): Promise<void> => {
    const blast = async (seed: number): Promise<string[]> => {
      const { game, player, at } = await setUp(undefined, seed),
        area = [at(4, 4), ...at(4, 4).getNeighbours()];

      area.forEach((tile) => {
        new Road(tile, game.rules);
        new Railroad(tile, game.rules);
        new Mine(tile, game.rules);
      });
      game.rules.process(
        Detonated,
        new Nuclear(null, player, at(1, 9), game.rules),
        at(4, 4)
      );

      return area.map((tile) =>
        game.tileImprovements
          .getByTile(tile)
          .map((improvement) => improvement.constructor.name)
          .sort()
          .join()
      );
    };

    const first = await blast(1);

    expect(await blast(1)).to.deep.equal(first);
    expect(await blast(2)).to.not.deep.equal(first);
  });

  it('takes only the farmland off farmland', async (): Promise<void> => {
    expect(await left(0.49, [Irrigation, Farmland])).to.deep.equal([
      'Irrigation',
    ]);
    expect(await left(0.5, [Irrigation, Farmland])).to.deep.equal([
      'Farmland',
      'Irrigation',
    ]);
  });

  it('is what a missile does to all nine tiles but a city’s, unless SDI Defense stops it', async (): Promise<void> => {
    const fortresses = async (shielded: boolean): Promise<number> => {
      const { game, player, enemy, at } = await setUp(),
        area = [at(4, 4), ...at(4, 4).getNeighbours()];

      addCity(game, player, at(5, 5), 'Mine');

      if (shielded) {
        game.cityImprovements.register(
          new SdiDefence(addCity(game, enemy, at(1, 4), 'Shielded'), game.rules)
        );
      }

      area.forEach((tile) => new Fortress(tile, game.rules));
      // Two away.
      new Fortress(at(6, 4), game.rules);

      const stopped: unknown[] = [];

      game.engine.on('unit:nuclear-stopped', (unit) => stopped.push(unit));
      game.rules.process(
        Detonated,
        new Nuclear(null, player, at(1, 9), game.rules),
        at(4, 4)
      );

      expect(stopped.length).to.equal(shielded ? 1 : 0);
      expect(game.tileImprovements.getByTile(at(6, 4))).to.have.length(1);

      return area.filter((tile) =>
        game.tileImprovements
          .getByTile(tile)
          .some((improvement) => improvement instanceof Fortress)
      ).length;
    };

    expect(await fortresses(false)).to.equal(1);
    expect(await fortresses(true)).to.equal(9);
  });
});
