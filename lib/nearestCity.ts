import City from '@civ-clone/core-city/City';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import distance from './distance';

/**
 * The city nearest `tile`, anyone's, at any distance, by `map_distance` (OpenCiv2 `city_find_nearest(x, y, -1, ...)`):
 *  the first of the nearest, in the registry's order, as the original takes the first in its own. `null` with no
 *  cities.
 */
export const nearestCity = (
  cityRegistry: CityRegistry,
  tile: Tile
): City | null =>
  cityRegistry.entries().reduce(
    (
      [nearest, best]: [City | null, number],
      city: City
    ): [City | null, number] => {
      const measured = distance(tile, city.tile());

      return measured < best ? [city, measured] : [nearest, best];
    },
    [null, Infinity] as [City | null, number]
  )[0];

/**
 * Whose a pillaged square is: in a game with borders (core-territory, the Culture add-on), whoever holds it, and
 *  otherwise, or where nobody holds it, the owner of the city nearest it (`nearestCity`). `null` with no cities.
 */
export const pillagedOwner = (
  cityRegistry: CityRegistry,
  tile: Tile
): Player | null =>
  holderOf(tile) ?? nearestCity(cityRegistry, tile)?.player() ?? null;

export default nearestCity;
