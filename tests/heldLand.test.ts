import { Bomber, Caravan, Marine, Sail, Settlers, Warrior } from '../Units';
import {
  Scenario,
  addCity,
  addPlayer,
  offered,
  scenarios,
  setUp,
} from './lib/matrix';
import { Road } from '@civ-clone/civ2-world/TileImprovements';
import { SneakMove } from '@civ-clone/library-unit/Actions/SneakMove';
import Impassable from '@civ-clone/core-world-path/Rules/Impassable';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import Tile from '@civ-clone/core-world/Tile';
import { TileOwnerRegistry } from '@civ-clone/core-territory/TileOwner';
import Unit from '@civ-clone/core-unit/Unit';
import Effect from '@civ-clone/core-rule/Effect';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import { expect } from 'chai';

// What a treaty partner holds, in a game with borders (core-territory; the Culture add-on), is kept off by land and by
//  sea: a step onto it is the question a step onto their worked, improved tile is.
describe("a treaty partner's borders", (): void => {
  let owners: TileOwnerRegistry;

  beforeEach((): void => {
    owners = new TileOwnerRegistry();
  });

  afterEach((): void => {
    // The next test's game has nothing held.
    owners.entries().forEach((owner) => owners.unregister(owner));
  });

  const scenario = (name: string): Scenario =>
      scenarios.find((entry) => entry.name === name)!,
    ashore = scenario('at sea: coastal land neighbour'),
    alongside = scenario('at sea: water neighbour'),
    // The tile stepped onto, held by a rival's city far from it.
    held = (
      base: Scenario,
      peace = true,
      also: (tile: Tile, from: Tile) => Tile[] = () => []
    ): Scenario => ({
      ...base,
      prepare: (setting) => {
        base.prepare?.(setting);

        const rival = addPlayer(setting.game),
          city = addCity(setting.game, rival, setting.world.get(1, 12), 'Far'),
          to = base.target(setting);

        [to, ...also(to, setting.from)].forEach((tile) =>
          owners.claim(tile, city)
        );

        if (peace) {
          setting.game.interactions.register(
            new Peace(setting.player, rival, setting.game.rules)
          );
        }
      },
    }),
    atPeace = (game: Awaited<ReturnType<typeof setUp>>['game']): boolean =>
      game.interactions
        .entries()
        .some(
          (interaction) => interaction instanceof Peace && interaction.active()
        ),
    trespass = (unit: Unit, to: Tile): SneakMove =>
      unit
        .actions(to)
        .find((action) => action instanceof SneakMove) as unknown as SneakMove;

  it('asks before a ship sails into them, and keeps its route out', async (): Promise<void> => {
    const cell = await setUp(held(alongside), Sail);

    expect(offered(cell)).to.deep.equal(['SneakMove', 'AbortMove']);
    expect(
      cell.game.rules.process(Impassable, cell.unit, cell.to, cell.from)
    ).to.include(true);
  });

  it('asks before a unit lands on them', async (): Promise<void> => {
    for (const UnitType of [Warrior, Marine]) {
      const cell = await setUp(held(ashore), UnitType);

      expect(offered(cell)).to.deep.equal(['SneakMove', 'AbortMove']);
      expect(
        cell.game.rules.process(Impassable, cell.unit, cell.to, cell.from)
      ).to.include(true);
    }
  });

  it('asks nothing at war or with no treaty, nor of a unit inside them already', async (): Promise<void> => {
    const inside = (to: Tile, from: Tile): Tile[] => [from];

    expect(offered(await setUp(held(alongside, false), Sail))).to.include(
      'Move'
    );
    expect(offered(await setUp(held(ashore, false), Warrior))).to.include(
      'Disembark'
    );
    expect(
      offered(await setUp(held(alongside, true, inside), Sail))
    ).to.include('Move');
    expect(
      offered(await setUp(held(ashore, true, inside), Warrior))
    ).to.include('Disembark');
  });

  it('leaves aircraft and unarmed units free to enter', async (): Promise<void> => {
    expect(offered(await setUp(held(alongside), Bomber))).to.include('Move');
    expect(offered(await setUp(held(ashore), Caravan))).to.include('Disembark');
    // Settlers aren't unarmed units of that kind: they're asked about, as on land.
    expect(offered(await setUp(held(ashore), Settlers))).to.deep.equal([
      'SneakMove',
      'AbortMove',
    ]);
  });

  it('lets a unit in where a rule says it may, its treaty kept, and still asks before it pillages', async (): Promise<void> => {
    const letIn = (base: Scenario): Scenario => ({
      ...held(base),
      prepare: (setting) => {
        held(base).prepare?.(setting);
        setting.game.rules.register(
          new MayEnterLand(
            new Effect((unit: Unit): boolean => !(unit instanceof Settlers))
          )
        );
      },
    });

    for (const [base, UnitType, name] of [
      [alongside, Sail, 'Move'],
      [ashore, Warrior, 'Disembark'],
    ] as const) {
      const { game, unit, to, from } = await setUp(
        letIn(base),
        UnitType as any
      );

      expect(game.rules.process(Impassable, unit, to, from)).to.not.include(
        true
      );

      const action = unit
        .actions(to)
        .find((action) => action.constructor.name === name)!;

      expect(
        unit.actions(to).some((action) => action instanceof SneakMove)
      ).to.equal(false);

      action.perform();

      expect(unit.tile()).to.equal(to);
      expect(atPeace(game)).to.equal(true);

      if (UnitType === Warrior) {
        // One the rule doesn't let in isn't brought in by one that was.
        const settlers = new Settlers(null, unit.player(), from, game.rules);

        expect(game.rules.process(Impassable, settlers, to, from)).to.include(
          true
        );

        // The land it stands on is still its partner's.
        game.tileImprovements.register(new Road(to, game.rules));
        unit.moves().set(1);

        expect(unit.actions(to).map((action) => action.constructor.name))
          .to.include('SneakPillage')
          .and.not.include('Pillage');

        // With no borders it's land their city has stopped working, as the unit stands on it, and whoever has the nearest
        //  city is at war over it. That's us, while our own is nearest.
        owners.entries().forEach((owner) => owners.unregister(owner));

        expect(unit.actions(to).map((action) => action.constructor.name))
          .to.include('Pillage')
          .and.not.include('SneakPillage');

        const partner = game.cities
          .entries()
          .find((city) => city.name() === 'Far')!
          .player();

        addCity(game, partner, from, 'Near');

        expect(unit.actions(to).map((action) => action.constructor.name))
          .to.include('SneakPillage')
          .and.not.include('Pillage');

        // Even where a city of ours works it.
        game.workedTiles.register(
          new WorkedTile(
            to,
            game.cities
              .entries()
              .find((city) => city.player() === unit.player())!
          )
        );

        expect(unit.actions(to).map((action) => action.constructor.name))
          .to.include('SneakPillage')
          .and.not.include('Pillage');
      }
    }
  });

  it('takes a ship in with its cargo, and breaks the treaty', async (): Promise<void> => {
    const { game, unit, to, from } = await setUp(held(alongside), Sail),
      cargo = new Warrior(null, unit.player(), from, game.rules);

    expect((unit as Sail).stow(cargo)).to.equal(true);

    trespass(unit, to).perform();

    expect(unit.tile()).to.equal(to);
    expect(cargo.tile()).to.equal(to);
    expect((unit as Sail).cargo()).to.include(cargo);
    expect(atPeace(game)).to.equal(false);
  });

  it('wakes a unit that lands anywhere', async (): Promise<void> => {
    const { unit, to } = await setUp(ashore, Warrior);

    unit
      .actions(to)
      .find((action) => action.constructor.name === 'Disembark')!
      .perform();

    expect(unit.tile()).to.equal(to);
    expect(unit.busy()).to.equal(null);
  });

  it('lands a unit off its ship, ends its turn, and breaks the treaty', async (): Promise<void> => {
    const { game, unit, to } = await setUp(held(ashore), Warrior),
      transport = game.transports.getByUnit(unit).transport();

    // More than the step takes, so it's the landing that ends the turn.
    unit.moves().set(3);
    trespass(unit, to).perform();

    expect(unit.tile()).to.equal(to);
    expect(unit.moves().value()).to.equal(0);
    expect(transport.cargo()).not.to.include(unit);
    expect(game.transports.hasUnit(unit)).to.equal(false);
    expect(unit.busy()).to.equal(null);
    expect(atPeace(game)).to.equal(false);
  });
});
