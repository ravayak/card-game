/**
 * **D'où viennent les cartes, et à quelle version** — story 4.1.4.
 *
 * Chaque test ici travaille dans un dossier temporaire, par `CARD_SIMULATION` :
 * rien n'est écrit dans `packages/cards/`, qui est commité.
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type Card } from '@card/engine';
import { CARDS, HOME_VARIABLE } from './home';
import { type CardRef, cardStore, cardsOnDisk, catalogueOf, everyVersionOnDisk } from './card-store';

const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'card-store-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** Une carte écrite dans le dossier détourné, à cette version. */
const write = (id: string, v: number, card: Card): void => {
  mkdirSync(join(home, CARDS, id), { recursive: true });
  writeFileSync(join(home, CARDS, id, `${v}.json`), `${JSON.stringify(card, null, 2)}\n`);
};

const ARCHER: Card = { id: 'archer', cost: { generic: 3 }, unit: { speed: 1 } };
const BOLT: Card = { id: 'bolt', heroClass: 'mage', cost: { blue: 3 }, unit: { speed: 1 } };

describe('the version of a card', () => {
  it('is the greatest number of its folder, and that is what a new match takes', () => {
    const store = cardStore(
      new Map([['archer', new Map([[1, ARCHER], [3, { ...ARCHER, cost: { generic: 5 } }], [2, ARCHER]])]]),
    );

    // ⚠️ **Par la valeur, pas par la longueur** : rendre la PREMIÈRE version au
    // lieu de la dernière passerait un test qui ne compte que les références.
    expect(store.latest(['archer'])).toEqual([{ id: 'archer', v: 3 }]);
    expect(store.everything()).toEqual([{ ...ARCHER, cost: { generic: 5 } }]);
  });

  it('is read back exactly, so an old match plays the card it played', () => {
    const corrected = { ...ARCHER, cost: { generic: 5 } };
    const store = cardStore(new Map([['archer', new Map([[1, ARCHER], [2, corrected]])]]));

    expect(store.read([{ id: 'archer', v: 1 }])).toEqual([ARCHER]);
    expect(store.read([{ id: 'archer', v: 2 }])).toEqual([corrected]);
  });

  /** **La seule façon de casser un rejeu** — et elle se dit, elle ne plante pas. */
  it('says so when a version has been deleted, instead of failing silently', () => {
    const store = cardStore(catalogueOf([ARCHER]));

    expect(() => store.read([{ id: 'archer', v: 2 }])).toThrow('archer v2 is gone: a version is never deleted');
  });

  /**
   * ⚠️ **Et il ne dit plus où chercher** *(4.4)*. Il envoyait fouiller
   * `packages/cards/` ; depuis que le catalogue vient de la base, c'est le
   * mauvais endroit — et le store ne sait pas d'où il vient, ce qui est le
   * point de l'ADR-20.
   */
  it('refuses a card nobody wrote, without sending anyone to a folder', () => {
    const store = cardStore(catalogueOf([ARCHER]));

    expect(() => store.latest(['wyvern'])).toThrow('no card is called wyvern');
    expect(() => store.latest(['wyvern'])).not.toThrow(/cards\//);
  });
});

describe('what a card brings with it', () => {
  const wolf: Card = { id: 'wolf', cost: { generic: 2 }, unit: { speed: 2 } };
  const cub: Card = { id: 'cub', cost: { generic: 1 }, unit: { speed: 2 } };
  const caller: Card = { id: 'caller', cost: { generic: 3 }, brings: ['wolf'], unit: { speed: 1 } };
  const pack: Card = { id: 'wolf-pack', cost: { generic: 4 }, brings: ['cub'], unit: { speed: 1 } };

  it('comes along in cascade, and not only the first step', () => {
    const store = cardStore(catalogueOf([caller, { ...wolf, brings: ['wolf-pack'] }, pack, cub]));

    // caller → wolf → wolf-pack → cub : les quatre, pas les deux premières.
    expect(store.latest(['caller']).map((ref) => ref.id)).toEqual(['caller', 'wolf', 'wolf-pack', 'cub']);
  });

  it('ends even when two cards bring each other back', () => {
    const a: Card = { id: 'a-card', cost: { generic: 1 }, brings: ['b-card'], unit: {} };
    const b: Card = { id: 'b-card', cost: { generic: 1 }, brings: ['a-card'], unit: {} };
    const store = cardStore(catalogueOf([a, b]));

    expect(store.latest(['a-card']).map((ref) => ref.id)).toEqual(['a-card', 'b-card']);
  });

  /**
   * ⚠️ **Le test qui tient la condition du rejeu.** Le filtre est résolu **une
   * fois**, quand la pioche est donnée. Le résoudre au tirage rendrait la partie
   * d'hier dépendante du catalogue d'aujourd'hui — en silence.
   */
  it('resolves a shape ONCE, so a catalogue that grows later changes nothing', () => {
    const chaos: Card = { id: 'chaos', cost: { blue: 1 }, brings: { cost: { max: 3 }, heroClass: 'mage' }, unit: {} };
    const before = cardStore(catalogueOf([chaos, BOLT, ARCHER]));

    const taken = before.latest(['chaos']);
    expect(taken.map((ref) => ref.id)).toEqual(['chaos', 'bolt']);

    // Une carte neuve entre dans le filtre : ce que la partie a figé ne bouge
    // pas, parce qu'elle a gardé la liste et non la forme.
    const after = cardStore(catalogueOf([chaos, BOLT, ARCHER, { id: 'frost', heroClass: 'mage', cost: { blue: 2 }, unit: {} }]));
    expect(after.latest(['chaos']).map((ref) => ref.id)).toEqual(['chaos', 'bolt', 'frost']);
    // ⚠️ **La liste figée, relue par le store GROSSI** : elle rend deux cartes,
    // et `frost` n'en est pas. Relire `taken` lui-même ne prouverait rien — un
    // tableau rendu ne change pas tout seul *(constat 7, relecture 4.1.4)*.
    expect(after.read(taken).map((card) => card.id)).toEqual(['chaos', 'bolt']);
  });

  it('draws from a shape with no bound at all, which is every other card', () => {
    const anything: Card = { id: 'anything', cost: { generic: 1 }, brings: {}, unit: {} };
    const store = cardStore(catalogueOf([anything, ARCHER, BOLT]));

    expect(store.latest(['anything']).map((ref) => ref.id)).toEqual(['anything', 'archer', 'bolt']);
  });

  it('keeps the lower bound of a shape', () => {
    const dear: Card = { id: 'dear', cost: { generic: 1 }, brings: { cost: { min: 3 } }, unit: {} };
    const store = cardStore(catalogueOf([dear, ARCHER, cub]));

    expect(store.latest(['dear']).map((ref) => ref.id)).toEqual(['dear', 'archer']);
  });
});

describe('the catalogue on the disk', () => {
  it('is read from one folder per card and one file per version', () => {
    write('archer', 1, ARCHER);
    write('archer', 2, { ...ARCHER, cost: { generic: 5 } });

    const store = cardsOnDisk();

    expect(store.latest(['archer'])).toEqual([{ id: 'archer', v: 2 }]);
    expect(store.read([{ id: 'archer', v: 1 }])[0]?.cost).toEqual({ generic: 3 });
  });

  /**
   * ⚠️ **Le détour est VERSION PAR VERSION, pas carte par carte.** C'est ce qui
   * permet d'écrire une version neuve d'une carte du dépôt dans un bac à sable
   * — la recette de la story — sans recopier la v1.
   */
  it('adds a version of a committed card without hiding the committed one', () => {
    write('archer', 2, { ...ARCHER, cost: { generic: 9 } });

    const store = cardsOnDisk();

    expect(store.latest(['archer'])).toEqual([{ id: 'archer', v: 2 }]);
    expect(store.read([{ id: 'archer', v: 2 }])[0]?.cost).toEqual({ generic: 9 });
    // Celle du dépôt est toujours là, et c'est elle qu'un vieux match rejoue.
    expect(store.read([{ id: 'archer', v: 1 }])[0]?.cost).toEqual({ generic: 3 });
  });

  /**
   * **TOUTES les versions, pour le seed** — story 4.4.
   *
   * ⚠️ **Et c'est ce qui la sépare d'`everything()`**, qui ne rend que la
   * courante. Un seed qui ne poserait que la courante écrirait le corps de la
   * v2 **sous `v = 1`**, et une partie rejouée épinglée sur la v1 lirait une
   * autre carte, en silence. Le test le dit dans les deux sens.
   */
  it('gives every version of every card, where `everything` gives only the current one', () => {
    write('archer', 1, ARCHER);
    write('archer', 2, { ...ARCHER, cost: { generic: 5 } });
    write('bolt', 1, { ...ARCHER, id: 'bolt' });

    // Le dossier détourné passe devant, mais le dépôt est lu aussi : on ne
    // regarde donc que les deux cartes que ce test a écrites.
    const all = everyVersionOnDisk().filter((one) => one.id === 'archer' || one.id === 'bolt');

    expect(all.map((one) => `${one.id}/${one.v}`)).toEqual(['archer/1', 'archer/2', 'bolt/1']);
    expect(all.find((one) => one.id === 'archer' && one.v === 1)?.card.cost).toEqual({ generic: 3 });
    expect(all.find((one) => one.id === 'archer' && one.v === 2)?.card.cost).toEqual({ generic: 5 });
    // Le témoin : `everything()` n'en rend qu'une par carte, la dernière.
    expect(cardsOnDisk().everything().filter((card) => card.id === 'archer')).toHaveLength(1);
  });

  /** Le détour passe devant le dépôt, version par version, ici aussi. */
  it('keeps the diverted version of a card the repository also ships', () => {
    write('archer', 1, { ...ARCHER, cost: { generic: 9 } });

    const mine = everyVersionOnDisk().filter((one) => one.id === 'archer' && one.v === 1);

    expect(mine).toHaveLength(1);
    expect(mine[0]?.card.cost).toEqual({ generic: 9 });
  });

  it('reads the repository when nothing is diverted', () => {
    delete process.env[HOME_VARIABLE];

    const held = cardsOnDisk().everything();

    expect(held.map((card) => card.id)).toContain('archer');
    expect(held.map((card) => card.id)).toContain('bolt');
  });

  it('refuses a file whose name is not a version', () => {
    mkdirSync(join(home, CARDS, 'archer'), { recursive: true });
    writeFileSync(join(home, CARDS, 'archer', 'latest.json'), '{}\n');

    expect(() => cardsOnDisk()).toThrow('archer/latest.json is not a version: a version is a whole number');
  });

  it('refuses a card whose folder holds no version at all', () => {
    mkdirSync(join(home, CARDS, 'ghost'), { recursive: true });

    expect(() => cardsOnDisk()).toThrow('ghost has no version: a card is a folder of numbered files');
  });
});

describe('a catalogue made from cards already in hand', () => {
  it('puts each at version one', () => {
    const refs: readonly CardRef[] = cardStore(catalogueOf([ARCHER, BOLT])).latest(['bolt', 'archer']);

    expect(refs).toEqual([{ id: 'bolt', v: 1 }, { id: 'archer', v: 1 }]);
  });
});
