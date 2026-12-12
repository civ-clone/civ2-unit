import City from '@civ-clone/core-city/City';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { TileOwnerRegistry } from '@civ-clone/core-territory/TileOwner';
import { expect } from 'chai';
import { pillagedOwner } from '../lib/nearestCity';

// Whose a pillaged square is: the nearest city's owner (`city_find_nearest`), or, in a game with borders, whoever holds
//  the square (civ-clone/web-renderer#1972).
describe('pillagedOwner', (): void => {
  it("is the nearest city's owner, unless someone holds the square", (): void => {
    const tileAt = (x: number, y: number) =>
        ({
          x: () => x,
          y: () => y,
          map: () => ({ width: () => 40 }),
        } as unknown as Tile),
      near = { name: 'near' } as unknown as Player,
      holder = { name: 'holder' } as unknown as Player,
      [square, nearHome, farHome] = [tileAt(5, 5), tileAt(6, 5), tileAt(15, 5)],
      nearCity = { player: () => near, tile: () => nearHome } as City,
      farCity = { player: () => holder, tile: () => farHome } as City,
      cityRegistry = new CityRegistry(),
      owners = new TileOwnerRegistry();

    cityRegistry.entries = () => [nearCity, farCity];

    expect(pillagedOwner(cityRegistry, square)).to.equal(near);

    owners.claim(square, farCity);

    expect(pillagedOwner(cityRegistry, square)).to.equal(holder);
  });
});
