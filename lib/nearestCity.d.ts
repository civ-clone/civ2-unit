import City from '@civ-clone/core-city/City';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/**
 * The city nearest `tile`, anyone's, at any distance, by `map_distance` (OpenCiv2 `city_find_nearest(x, y, -1, ...)`):
 *  the first of the nearest, in the registry's order, as the original takes the first in its own. `null` with no
 *  cities.
 */
export declare const nearestCity: (
  cityRegistry: CityRegistry,
  tile: Tile
) => City | null;
/**
 * Whose a pillaged square is: in a game with borders (core-territory, the Culture add-on), whoever holds it, and
 *  otherwise, or where nobody holds it, the owner of the city nearest it (`nearestCity`). `null` with no cities.
 */
export declare const pillagedOwner: (
  cityRegistry: CityRegistry,
  tile: Tile
) => Player | null;
export default nearestCity;
