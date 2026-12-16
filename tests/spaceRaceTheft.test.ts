import {
  Alphabet,
  FusionPower,
  Plastics,
  Pottery,
  SpaceFlight,
  Superconductor,
  Writing,
} from '@civ-clone/civ2-science/Advances';
import { Prince, Warlord } from '@civ-clone/civ2-difficulty/Difficulties';
import randomTheft, { TheftDependencies } from '../lib/spaceRaceTheft';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Advance from '@civ-clone/core-science/Advance';
import ApolloProgram from '@civ-clone/base-wonder-apolloprogram/ApolloProgram';
import City from '@civ-clone/core-city/City';
import Client from '@civ-clone/core-client/Client';
import { Game } from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import dependenciesOf from '@civ-clone/civ2-diplomacy/lib/dependenciesOf';
import { expect } from 'chai';
import { theftOrder } from '../lib/espionage';

// A thief's choice in a space race (OpenCiv2 `unit_spy.cpp:352-366`, `spaceship.cpp:2079`) (civ-clone/web-renderer#1130).
describe('a random theft in a space race', (): void => {
  const setUp = (level: typeof Prince | typeof Warlord = Prince) => {
      const game = new Game(),
        person = new Player(game.rules),
        computer = new Player(game.rules),
        dependencies: TheftDependencies = {
          diplomacy: dependenciesOf(game),
          playerResearchRegistry: game.playerResearch,
        },
        learn = (player: Player, ...advances: (typeof Advance)[]): void =>
          advances.forEach((AdvanceType) =>
            game.playerResearch.getByPlayer(player).addAdvance(AdvanceType)
          );

      game.players.register(person, computer);
      game.clients.register(new Client(person), new AIClient(computer));
      game.difficulty.set(level);
      [person, computer].forEach((player) =>
        game.playerResearch.register(
          new PlayerResearch(player, game.advances, game.rules)
        )
      );

      return { computer, dependencies, game, learn, person };
    },
    // A draw that starts the walk at `AdvanceType`'s slot.
    from = (AdvanceType: typeof Advance) => {
      let draws = 0;

      return {
        draw: (): number => {
          draws++;

          return (theftOrder.indexOf(AdvanceType) + 0.5) / theftOrder.length;
        },
        draws: (): number => draws,
      };
    },
    apollo = (game: Game): ApolloProgram => {
      const wonder = new ApolloProgram(
        { player: () => null, destroyed: () => false } as unknown as City,
        game.rules
      );

      game.cityImprovements.register(wonder);

      return wonder;
    };

  it('is on while a person still in the game knows Space Flight, not one who has left', (): void => {
    const { computer, dependencies, game, learn, person } = setUp(),
      survivor = new Player(game.rules);

    game.clients.register(new AIClient(survivor));
    game.playerResearch.register(
      new PlayerResearch(survivor, game.advances, game.rules)
    );
    learn(person, SpaceFlight);
    learn(survivor, SpaceFlight);
    learn(computer, Alphabet, Plastics);

    const theft = () =>
      randomTheft(survivor, computer, from(Alphabet).draw, dependencies);

    expect(theft()).to.equal(Plastics);
    game.players.unregister(person);
    expect(theft()).to.equal(Alphabet);
  });

  it("walks on to one of the spaceship's advances, or Fusion Power, only while a race is on", (): void => {
    for (const Wanted of [SpaceFlight, Plastics, Superconductor, FusionPower]) {
      const { computer, dependencies, game, learn, person } = setUp(),
        { draw, draws } = from(Alphabet);

      learn(computer, Alphabet, Writing, Wanted);

      expect(randomTheft(person, computer, draw, dependencies)).to.equal(
        Alphabet
      );
      apollo(game);
      expect(randomTheft(person, computer, draw, dependencies)).to.equal(
        Wanted
      );
      expect(draws()).to.equal(2);
    }
  });

  it('is left with the last advance it passed when there is none of them to take', (): void => {
    const { computer, dependencies, game, learn, person } = setUp();

    learn(computer, Alphabet, Pottery, Writing);
    apollo(game);

    // Alphabet, then Pottery, then Writing, as `@CIVILIZE` lists them.
    expect(
      randomTheft(person, computer, from(Alphabet).draw, dependencies)
    ).to.equal(Writing);
    // From Pottery, round to Alphabet.
    expect(
      randomTheft(person, computer, from(Pottery).draw, dependencies)
    ).to.equal(Alphabet);
  });

  it('gives a computer player the preference from Prince up, and a person at any level', (): void => {
    const thefts = ([Warlord, Prince] as const).map((level) => {
      const { computer, dependencies, game, learn, person } = setUp(level);

      learn(computer, Alphabet, Plastics);
      apollo(game);

      const byPerson = randomTheft(
        person,
        computer,
        from(Alphabet).draw,
        dependencies
      );

      learn(person, Alphabet, Plastics);

      const fresh = new Player(game.rules);

      game.clients.register(new AIClient(fresh));
      game.playerResearch.register(
        new PlayerResearch(fresh, game.advances, game.rules)
      );

      return [
        byPerson,
        randomTheft(fresh, person, from(Alphabet).draw, dependencies),
      ];
    });

    expect(thefts).to.deep.equal([
      [Plastics, Alphabet],
      [Plastics, Plastics],
    ]);
  });

  it('takes nothing where there is nothing to take, with its draw made', (): void => {
    const { computer, dependencies, game, person } = setUp(),
      { draw, draws } = from(Alphabet);

    apollo(game);
    expect(randomTheft(person, computer, draw, dependencies)).to.equal(null);
    expect(draws()).to.equal(1);
  });
});
