import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Disband } from '../../Actions';
import Effect from '@civ-clone/core-rule/Effect';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { Production } from '@civ-clone/civ2-world/Yields';
import Unit from '@civ-clone/core-unit/Unit';

// A unit disbanded in a city adds what its order says (`lib/disbandProduction`) to what the city is building.
export const getRules = (
  cityRegistry: CityRegistry = cityRegistryInstance,
  cityBuildRegistry: CityBuildRegistry = cityBuildRegistryInstance
): Moved[] => [
  new Moved(
    'civ2-unit:unit/moved/disband-production',
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        action instanceof Disband &&
        action.production() !== null &&
        cityRegistry.getByTile(action.from()) !== null
    ),
    new Effect((unit: Unit, action: Action): void =>
      cityBuildRegistry
        .getByCity(cityRegistry.getByTile(action.from())!)
        .add(new Production((action as Disband).production()!, 'Disband'))
    )
  ),
];

export default getRules;
