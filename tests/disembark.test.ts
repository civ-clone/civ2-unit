import { Marine, Settlers, Warrior } from '../Units';
import {
  Scenario,
  addCity,
  addPlayer,
  offered,
  scenarios,
  setUp,
} from './lib/matrix';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';

// A land unit aboard a ship may step ashore onto its own player's ground, but not onto another player's units nor into
//  another player's city, as a move may not: otherwise it lands in a rival's city, or among its units, without a fight
//  (civ-clone/web-renderer#1237). Kept out of the action matrix, which sets up a game for every unit type in each
//  scenario and is near the heap's limit.
describe('disembark', (): void => {
  const coast = scenarios.find(
      (scenario) => scenario.name === 'at sea: coastal land neighbour'
    )!,
    beside = (
      name: string,
      prepare: NonNullable<Scenario['prepare']>
    ): Scenario => ({ ...coast, name, prepare }),
    landUnits: (typeof Unit)[] = [Warrior, Settlers, Marine];

  it('lands on an empty coast, or into its own city', async (): Promise<void> => {
    const ownCity = beside('own city on the coast', (setting) => {
      addCity(setting.game, setting.player, coast.target(setting), 'Own');
    });

    for (const UnitType of landUnits) {
      expect(offered(await setUp(coast, UnitType))).to.include('Disembark');
      expect(offered(await setUp(ownCity, UnitType))).to.include('Disembark');
    }
  });

  it("doesn't land into another player's city, nor onto its units", async (): Promise<void> => {
    const foreignCity = beside('foreign city on the coast', (setting) => {
        addCity(
          setting.game,
          addPlayer(setting.game),
          coast.target(setting),
          'Foreign'
        );
      }),
      foreignUnit = beside('foreign unit on the coast', (setting) => {
        new Warrior(
          null,
          addPlayer(setting.game),
          coast.target(setting),
          setting.game.rules
        );
      });

    for (const UnitType of landUnits) {
      expect(offered(await setUp(foreignCity, UnitType))).not.to.include(
        'Disembark'
      );
      expect(offered(await setUp(foreignUnit, UnitType))).not.to.include(
        'Disembark'
      );
    }
  });
});
