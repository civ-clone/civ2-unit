import { Battleship, Spearman, Trireme } from '../Units';
import { describe, it } from 'mocha';
import Naval from '@civ-clone/base-unit-type-naval/Naval';
import NuclearPower from '@civ-clone/base-science-advance-nuclearpower/NuclearPower';
import { expect } from 'chai';
import nuclearPower from '../Rules/Unit/nuclearPower';
import { setUp } from './lib/game';

describe('Nuclear Power', function (): void {
  this.timeout(20000);

  it("gives its player's ships one more move, before damage slows them (`unit_max_moves`)", async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      battleship = new Battleship(null, player, at(9, 1), game.rules),
      trireme = new Trireme(null, player, at(9, 2), game.rules),
      phalanx = new Spearman(null, player, at(1, 1), game.rules),
      theirs = new Battleship(null, enemy, at(9, 5), game.rules),
      moves = (): number[] =>
        [battleship, trireme, phalanx, theirs].map((unit) =>
          unit.movement().value()
        );

    expect(moves()).to.deep.equal([4, 3, 1, 4]);

    game.playerResearch.getByPlayer(player).addAdvance(NuclearPower);

    expect(moves()).to.deep.equal([5, 4, 1, 4]);

    // Half its hit points left: 5 × ½, rounded up in thirds to a whole move.
    battleship.setDamage(20);

    expect(battleship.movement().value()).to.equal(3);
  });

  it('says so', (): void => {
    expect(nuclearPower()[0].descriptions()).to.deep.equal([
      {
        type: 'unit_movement',
        subject: NuclearPower,
        unit: Naval,
        value: 1,
        scope: 'player',
      },
    ]);
  });
});
