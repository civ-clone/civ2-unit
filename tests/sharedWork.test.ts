// Workers doing a job together, as Civilization II's do (`unit_do_terrain_work`, `unit.cpp`:1536-1566,
//  civ-clone/web-renderer#1059).
import { BuildIrrigation, BuildRoad, TransformTerrain } from '../Actions';
import { Engineer, Settlers } from '../Units';
import { Grassland, Hills } from '@civ-clone/civ2-world/Terrains';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import Fortifying from '@civ-clone/base-unit-action-fortify/Rules/Fortifying';
import Pillaging from '@civ-clone/base-unit-action-pillage/Rules/Pillaging';
import SharedJob from '@civ-clone/core-unit/Rules/SharedJob';
import Sleeping from '@civ-clone/base-unit-action-sleep/Rules/Sleeping';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { addPlayer, setUp } from './lib/game';
import { terrainJobs } from '../Rules/Unit/sharedWork';

describe('workers sharing a job (civ-clone/web-renderer#1059)', function (): void {
  this.timeout(20000);

  const start = async (terrain: typeof Terrain) => {
    const setting = await setUp((): typeof Terrain => terrain),
      { game, player } = setting,
      worker = (UnitType: typeof Settlers, tile: Tile): Unit => {
        const unit = new UnitType(null, player, tile, game.rules);

        if (!game.units.includes(unit)) {
          game.units.register(unit);
        }

        return unit;
      },
      order = (Action: typeof DelayedAction, unit: Unit): void =>
        new (Action as any)(
          unit.tile(),
          unit.tile(),
          unit,
          game.rules,
          game.turn,
          game.pendingEffects
        ).perform(),
      // The turns after this one that `unit` is at its job, as things stand.
      turnsLeft = (unit: Unit): number =>
        Number(game.pendingEffects.getByTarget(unit).pop()!.data().endTurn) -
        game.turn.value();

    return { ...setting, order, turnsLeft, worker };
  };

  it('has two do it in half the turns, Engineers doing two turns of work each', async (): Promise<void> => {
    const { at, order, turnsLeft, worker } = await start(Grassland),
      alone = worker(Engineer, at(3, 3)),
      two = [worker(Engineer, at(0, 0)), worker(Engineer, at(0, 0))],
      mixed = [worker(Settlers, at(1, 1)), worker(Engineer, at(1, 1))];

    // A transform of 20: 2 a turn, then 4.
    order(TransformTerrain, alone);
    expect(turnsLeft(alone)).to.equal(9);
    two.forEach((unit) => order(TransformTerrain, unit));
    expect(two.map(turnsLeft)).to.deep.equal([4, 4]);
    // Irrigation of 5: 3 a turn.
    mixed.forEach((unit) => order(BuildIrrigation, unit));
    expect(mixed.map(turnsLeft)).to.deep.equal([1, 1]);
  });

  it('has what a worker has done count towards its next job, as nothing clears it', async (): Promise<void> => {
    const { at, game, order, turnsLeft, worker } = await start(Hills),
      unit = worker(Settlers, at(0, 0));

    // A road on Hills takes 4.
    order(BuildRoad, unit);
    game.turn.increment();
    unit.busy()!.process();
    unit.setBusy();
    game.turn.increment();
    unit.setTile(at(1, 1));
    order(BuildRoad, unit);
    // 2 turns' work brought with it, and this turn's.
    expect(turnsLeft(unit)).to.equal(1);
  });

  it('has a worker take over from one other alone', async (): Promise<void> => {
    const { at, game, order, worker } = await start(Grassland),
      workers = [0, 1, 2].map(() => worker(Engineer, at(0, 0)));

    workers.forEach((unit) => order(TransformTerrain, unit));

    const work = (): number[] =>
      workers.map((unit) =>
        Number(game.pendingEffects.getByTarget(unit).pop()!.data().work)
      );

    // The third took the second's, which had the first's.
    expect(work()).to.deep.equal([0, 0, 6]);
    game.turn.increment();
    workers.forEach((unit) => unit.busy()!.process());
    // The first took the third's; the second took the third's, now none; and the third the second's.
    expect(work()).to.deep.equal([8, 0, 4]);
  });

  it('has what a bribed worker has done go with it to its new owner', async (): Promise<void> => {
    const { at, game, order, turnsLeft, worker } = await start(Hills),
      unit = worker(Settlers, at(0, 0)),
      briber = addPlayer(game);

    order(BuildRoad, unit);
    unit.transfer(briber);
    expect(unit.busy()).to.equal(null);
    game.turn.increment();
    order(BuildRoad, unit);
    // A road on Hills takes 4: 2 done, and 2 to do.
    expect(turnsLeft(unit)).to.equal(2);
    expect(game.pendingEffects.getByTarget(unit).length).to.equal(1);
  });

  it('shares every terrain job, and no other', async (): Promise<void> => {
    const { game } = await start(Grassland),
      shared = (BusyRule: typeof Busy): boolean =>
        game.rules.process(SharedJob, BusyRule).some(Boolean);

    expect(terrainJobs.filter((BusyRule) => !shared(BusyRule))).to.deep.equal(
      []
    );
    expect(terrainJobs.length).to.equal(13);
    expect([Fortifying, Pillaging, Sleeping].some(shared)).to.equal(false);
  });
});
