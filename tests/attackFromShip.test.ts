import { Marine, Warrior } from '../Units';
import {
  Scenario,
  addCity,
  addPlayer,
  offered,
  scenarios,
  setUp,
} from './lib/matrix';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';

// From a ship only Marines (`UTYPE_AMPHIBIOUS`) may attack the land (OpenCiv2 `unit_move_dir_attack_unit`,
//  `unit_move.cpp:916`); any land unit may take an empty city (`unit_move_dir_enemy_city` asks nothing of the kind)
//  (civ-clone/web-renderer#2047).
describe('attacking from a ship', (): void => {
  const coast = scenarios.find(
      (scenario) => scenario.name === 'at sea: coastal land neighbour'
    )!,
    foreignUnit: NonNullable<Scenario['prepare']> = (setting) => {
      new Warrior(
        null,
        addPlayer(setting.game),
        coast.target(setting),
        setting.game.rules
      );
    },
    // What `UnitType` is offered with its moves to spend, as at a turn's start.
    offers = async (
      scenario: Scenario,
      UnitType: typeof Unit
    ): Promise<string[]> => {
      const cell = await setUp(scenario, UnitType);

      cell.unit.moves().set(cell.unit.movement().value());

      return offered(cell);
    };

  it('is for Marines only', async (): Promise<void> => {
    const ashore: Scenario = {
        ...coast,
        name: 'foreign unit on the coast',
        prepare: foreignUnit,
      },
      onLand = scenarios.find((scenario) => scenario.name === 'foreign unit')!;

    expect(await offers(ashore, Marine)).to.include('Attack');
    expect(await offers(ashore, Warrior)).not.to.include('Attack');
    // Both attack from land.
    expect(await offers(onLand, Marine)).to.include('Attack');
    expect(await offers(onLand, Warrior)).to.include('Attack');
  });

  it('is for Marines only across a treaty too', async (): Promise<void> => {
    const peace: Scenario = {
      ...coast,
      name: 'foreign unit on the coast, at peace',
      prepare: (setting) => {
        const enemy = addPlayer(setting.game);

        new Warrior(null, enemy, coast.target(setting), setting.game.rules);
        setting.game.interactions.register(
          new Peace(setting.player, enemy, setting.game.rules)
        );
      },
    };

    expect(await offers(peace, Marine)).to.include('SneakAttack');
    expect(await offers(peace, Warrior)).not.to.include('SneakAttack');
  });

  it('leaves any of them able to take an empty city', async (): Promise<void> => {
    const emptyCity: Scenario = {
      ...coast,
      name: 'empty foreign city on the coast',
      prepare: (setting) => {
        addCity(
          setting.game,
          addPlayer(setting.game),
          coast.target(setting),
          'Foreign'
        );
      },
    };

    expect(await offers(emptyCity, Marine)).to.include('CaptureCity');
    expect(await offers(emptyCity, Warrior)).to.include('CaptureCity');
  });
});
