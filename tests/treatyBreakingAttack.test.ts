import { Archer, Knight } from '../Units';
import { Setting, setUp } from './lib/game';
import { describe, it } from 'mocha';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import AttackAction from '@civ-clone/base-unit-action-attack/Attack';
import { BROKEN, setFlag } from '@civ-clone/civ2-diplomacy/lib/flags';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Ceasefire from '@civ-clone/base-diplomacy-declaration-ceasefire/Ceasefire';
import Client from '@civ-clone/core-client/Client';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Effect from '@civ-clone/core-rule/Effect';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Priority from '@civ-clone/core-rule/Priority';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import War from '@civ-clone/base-diplomacy-declaration-war/War';
import { expect } from 'chai';
import strength from '@civ-clone/core-unit/strength';

// What a computer player's Knights attack a person's Archers with, `between` the two; or a person's a computer player's.
const attackWith = async (
  between: (setting: Setting) => void,
  { person = 'enemy' }: { person?: 'player' | 'enemy' } = {}
): Promise<number> => {
  const setting = await setUp(),
    { game, player, enemy, at } = setting;

  (['player', 'enemy'] as const).forEach((who) =>
    game.clients.register(
      who === person ? new Client(setting[who]) : new AIClient(setting[who])
    )
  );
  between(setting);

  const [attack] = strength(
    new Knight(null, player, at(3, 3), game.rules),
    new Archer(null, enemy, at(4, 3), game.rules),
    game.rules
  );

  return attack.value();
};

const met = ({ game, player, enemy }: Setting): void => {
    game.interactions.register(new Contact(player, enemy, game.rules));
  },
  signed =
    (Treaty: typeof Peace | typeof Ceasefire | typeof War) =>
    (setting: Setting): void => {
      met(setting);
      setting.game.interactions.register(
        new Treaty(setting.player, setting.enemy, setting.game.rules)
      );
    };

describe('an attack that breaks a treaty (`unit_resolve_attack_break_treaty`)', function (): void {
  this.timeout(20000);

  it('is doubled on a person, under a ceasefire or peace, or met and not at war', async (): Promise<void> => {
    expect(await attackWith(signed(Peace))).to.equal(8);
    expect(await attackWith(signed(Ceasefire))).to.equal(8);
    expect(await attackWith(met)).to.equal(8);
    expect(
      await attackWith(({ game, player, enemy }) =>
        setFlag(
          { interactionRegistry: game.interactions, ruleRegistry: game.rules },
          player,
          enemy,
          BROKEN
        )
      )
    ).to.equal(8);
  });

  it('isn’t doubled at war, on a player never met, or on a computer player', async (): Promise<void> => {
    expect(await attackWith(signed(War))).to.equal(4);
    expect(await attackWith(() => {})).to.equal(4);
    expect(await attackWith(signed(Peace), { person: 'player' })).to.equal(4);
    expect(await attackWith(met, { person: 'player' })).to.equal(4);
  });

  it('isn’t doubled for barbarians', async (): Promise<void> => {
    expect(
      await attackWith((setting) => {
        met(setting);
        setting.player.setCivilization(new Barbarian());
      })
    ).to.equal(4);
  });

  it('is fought at double, though the war it starts follows', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, at } = setting,
      fought: number[] = [];

    game.clients.register(new AIClient(player), new Client(enemy));
    signed(Peace)(setting);
    // Last of the `Strength` rules: what the battle is fought at.
    game.rules.register(
      new Strength(
        new Priority(9000),
        new Effect(
          (
            attacker: Unit,
            defender: Unit,
            attack: Attack,
            defence: Defence
          ): void => {
            fought.push(attack.value());
          }
        )
      )
    );

    const knight = new Knight(null, player, at(3, 3), game.rules),
      archer = new Archer(null, enemy, at(4, 3), game.rules);

    knight.moves().set(2);

    const attack = knight
      .actions(archer.tile())
      .find((action: UnitAction) => action instanceof AttackAction)!;

    fought.length = 0;
    attack.perform();

    expect(fought.length).to.be.greaterThan(0);
    expect(fought[0]).to.equal(8);
    expect(
      game.interactions
        .getByPlayers(player, enemy)
        .some((interaction) => interaction instanceof War)
    ).to.equal(true);
  });
});
