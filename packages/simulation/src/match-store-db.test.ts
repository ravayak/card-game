/**
 * **La porte des parties, sur la base** — story 4.2.
 *
 * ⚠️ **Aucun de ces tests ne demande Docker.** Ils jugent **la traduction** —
 * quelle table, quelles colonnes, quel filtre — contre une base d'essai qui
 * garde ce qu'on lui passe. C'est là que les fautes vivent : une requête qui
 * oublie `scope` traverserait les deux environnements en silence, et seul un
 * test qui lit le filtre peut le voir.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { MoveRecorded } from '@card/match-log';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  MATCH_TABLE,
  MOVE_TABLE,
  type Rows,
  type SupabaseLike,
  matchOfRow,
  matchesInDatabase,
  moveOfRow,
  rowOfMatch,
  rowOfMove,
  rowsInSupabase,
} from './match-store-db';
import { LOCAL, PROD } from './store-chosen';
import { RULES } from './on-disk';
import { type MatchStore, appendAll, matchesHeld } from './match-store';
import { HOME_VARIABLE } from './home';
import type { SavedMatch } from './saved-match';

const ENGINE = '0.36.0';
/** Une heure de naissance **écrite en clair** : la date se compare, elle ne se devine pas. */
const BORN = '2026-12-05T09:14:20.778Z';
const MOTHER = '01a23000-0000-7000-8000-00000000a0a0';
const CHILD = '01a23000-0000-7000-8000-00000000c41d';
const MINE = '01a23000-0000-7000-8000-00000000m1ne'.replace(/[mn]/g, 'd');
const THEIRS = '01a23000-0000-7000-8000-00000000d1e5';

/**
 * ⚠️ **Les identifiants sont des `uuid`**, et pas `'one'` comme avant *(4.3)*.
 * La porte de la base refuse maintenant ce qui n'en est pas un, sans aller le
 * demander : taper `lower endTurn` sans nommer sa partie faisait répondre
 * Postgres — *« invalid input syntax for type uuid »* — au milieu d'une partie.
 */

/**
 * Le support « fichiers » écrit sur le disque : chaque test travaille dans un
 * dossier temporaire, et rien n'atterrit dans le dépôt.
 */
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'match-store-db-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

const saved = (id: string, more: Partial<SavedMatch> = {}): SavedMatch => ({
  id,
  position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero',
  opening: 'lower',
  rules: RULES,
  decks: { lower: ['archer'], upper: [] },
  cards: [{ id: 'archer', v: 1 }],
  played: [],
  seed: 7,
  ...more,
});

const move = (n: number, typed: string): MoveRecorded => ({
  n,
  at: '2026-11-29T14:00:00.000Z',
  side: 'lower',
  typed,
  events: [{ type: 'moved' } as never],
});

/**
 * **Une base d'essai qui garde les lignes**, et note chaque requête qu'on lui
 * a faite. Les filtres sont ce qu'on vient lire.
 *
 * ## ⚠️ Elle cascade, parce que la vraie cascade
 *
 * `match_move.match_id` est `on delete cascade`, et les tests pgTAP le prouvent
 * — *« effacer une partie efface ses coups »*. La première version de cette
 * fausse base ne le faisait pas, et c'est **exactement** ce qui a laissé passer
 * un `keep()` qui effaçait la ligne de la partie avant de la réécrire : tous
 * les coups partaient avec elle, le test passait au vert, et la vraie base
 * disait le contraire *(relecture du 2026-11-30, constats 1 et 5)*.
 *
 * **Le dépôt portait les deux moitiés de la preuve, dans deux langages, et
 * personne ne les avait mises face à face.**
 */
const aDatabase = (
  /** L'horloge de `created_at` — donnée, pour qu'une date se compare *(4.3.4, relecture)*. */
  now: () => string = () => new Date().toISOString(),
) => {
  const tables = new Map<string, Record<string, unknown>[]>();
  const asked: { what: string; table: string; where?: Record<string, unknown> | undefined; order?: string | undefined }[] = [];
  const matches = (row: Record<string, unknown>, where: Record<string, unknown>) =>
    Object.entries(where).every(([column, value]) => row[column] === value);

  const rows: Rows = {
    async insert(table, given) {
      asked.push({ what: 'insert', table });
      // ⚠️ **`created_at` se pose à l'insertion** *(4.3.4)*, comme le `default
      // now()` de la vraie table : sans lui, cette imitation répondrait sans
      // date là où Postgres en donne une, et la comparaison des deux supports
      // ne vaudrait rien.
      const born = now();
      const rows = (given as Record<string, unknown>[]).map((row) => ({ created_at: born, ...row }));
      tables.set(table, [...(tables.get(table) ?? []), ...rows]);
    },
    async select(table, where, order) {
      asked.push({ what: 'select', table, where, order: order?.by });
      const found = (tables.get(table) ?? []).filter((row) => matches(row, where));
      return order === undefined
        ? found
        : [...found].sort((a, b) => String(a[order.by]).localeCompare(String(b[order.by])));
    },
    async update(table, where, values) {
      asked.push({ what: 'update', table, where });
      tables.set(
        table,
        (tables.get(table) ?? []).map((row) => (matches(row, where) ? { ...row, ...values } : row)),
      );
    },
    async remove(table, where) {
      asked.push({ what: 'remove', table, where });
      const gone = (tables.get(table) ?? []).filter((row) => matches(row, where));
      tables.set(table, (tables.get(table) ?? []).filter((row) => !matches(row, where)));
      // **La cascade**, comme en base : les coups d'une partie effacée partent
      // avec elle.
      if (table === MATCH_TABLE) {
        const ids = new Set(gone.map((row) => row.id));
        tables.set(MOVE_TABLE, (tables.get(MOVE_TABLE) ?? []).filter((row) => !ids.has(row.match_id)));
      }
    },
  };
  return { rows, tables, asked };
};

describe('a match written to the database', () => {
  it('writes one row, in the match table, with its environment on it', async () => {
    const db = aDatabase();

    await matchesInDatabase(db.rows, LOCAL, ENGINE).keep(saved('01a23000-0000-7000-8000-000000000001'));

    const written = db.tables.get(MATCH_TABLE) as Record<string, unknown>[];
    expect(written.length).toBe(1);
    expect(written[0]?.id).toBe('01a23000-0000-7000-8000-000000000001');
    expect(written[0]?.scope).toBe('local');
    expect(written[0]?.engine).toBe('0.36.0');
    expect(written[0]?.rules).toEqual(RULES);
    expect(written[0]?.played).toEqual([]);
  });

  it('writes one row per move, in the move table, each with its environment', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));

    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower consecrate:white'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(2, 'lower endTurn'));

    const written = db.tables.get(MOVE_TABLE) as Record<string, unknown>[];
    expect(written.map((row) => [row.match_id, row.n, row.scope, row.typed])).toEqual([
      ['01a23000-0000-7000-8000-000000000001', 1, 'local', 'lower consecrate:white'],
      ['01a23000-0000-7000-8000-000000000001', 2, 'local', 'lower endTurn'],
    ]);
  });

  it('refuses a move number already taken, as the primary key would', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'));

    await expect(store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'))).rejects.toThrow('move 2 was expected, not 1');
    expect((db.tables.get(MOVE_TABLE) as unknown[]).length).toBe(1);
  });

  it('changes the match row rather than writing it twice', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);

    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    await store.keep(saved('01a23000-0000-7000-8000-000000000001', { played: [{ by: 'lower', action: 'endTurn' }] }));

    const written = db.tables.get(MATCH_TABLE) as Record<string, unknown>[];
    expect(written.length).toBe(1);
    expect(written[0]?.played).toEqual([{ by: 'lower', action: 'endTurn' }]);
  });

  it('NEVER deletes the match row to write it again, which would take its moves', async () => {
    // ⚠️ **Le défaut de la relecture du 2026-11-30, constat 1**, et le test qui
    // le tient. `match_move` cascade sur `match` : un `remove` suivi d'un
    // `insert` emportait tous les coups déjà enregistrés. Quatre commandes
    // laissaient **un** coup en base.
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower consecrate:white'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(2, 'lower endTurn'));

    await store.keep(saved('01a23000-0000-7000-8000-000000000001', { played: [{ by: 'lower', action: 'endTurn' }] }));
    await store.append('01a23000-0000-7000-8000-000000000001', move(3, 'lower move d2 d3'));

    expect((await store.moves('01a23000-0000-7000-8000-000000000001')).map((m) => m.n)).toEqual([1, 2, 3]);
    // Et aucun effacement n'a été demandé sur la table des parties.
    expect(db.asked.filter((one) => one.what === 'remove' && one.table === MATCH_TABLE)).toEqual([]);
  });

  it('leaves the hour of birth alone, so the list keeps its order', async () => {
    // `created_at` donne l'ordre de `list()`. Réécrire la ligne le remettait à
    // maintenant, donc une partie renommée repassait en dernier.
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    const born = (db.tables.get(MATCH_TABLE) as Record<string, unknown>[])[0];

    await store.keep(saved('01a23000-0000-7000-8000-000000000001', { name: 'a name' }));

    const now = (db.tables.get(MATCH_TABLE) as Record<string, unknown>[]) [0] as Record<string, unknown>;
    // Rien de ce que l'insertion avait posé n'a changé, hors le nom — et rien
    // n'a été réinséré, donc `created_at`, que la vraie base pose au défaut,
    // garde sa valeur de naissance.
    const { updated_at: _touched, ...rest } = now;
    expect({ ...rest, name: null }).toEqual(born);
    expect(typeof now.updated_at).toBe('string');
  });

  it('keeps both halves of a derivation, and still holds them a move later', async () => {
    // ⚠️ **Constat 2.** `matchOfRow` ne relisait que l'identifiant ; comme
    // `keep()` réécrit la partie depuis ce qu'il a relu, le lien entier
    // disparaissait au coup suivant.
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    const branch = saved(CHILD, { derivedFrom: { id: MOTHER, atMove: 3 } });

    await store.keep(branch);
    const read = await store.read(CHILD);
    await store.keep(read as SavedMatch);

    expect(read?.derivedFrom).toEqual({ id: MOTHER, atMove: 3 });
    expect((await store.read(CHILD))?.derivedFrom).toEqual({ id: MOTHER, atMove: 3 });
    const row = (db.tables.get(MATCH_TABLE) as Record<string, unknown>[])[0];
    expect(row?.derived_from).toBe(MOTHER);
    expect(row?.derived_from_move).toBe(3);
  });

  it('gives back the match it was handed, and its moves in order', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    const one = saved('01a23000-0000-7000-8000-000000000001', { name: 'the mate of the PRD', played: [{ by: 'lower', action: 'endTurn' }] });
    await store.keep(one);
    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'));

    expect(await store.read('01a23000-0000-7000-8000-000000000001')).toEqual(one);
    expect((await store.moves('01a23000-0000-7000-8000-000000000001')).map((m) => m.n)).toEqual([1]);
    expect(await store.list()).toEqual(['01a23000-0000-7000-8000-000000000001']);
  });

  it('knows nothing of a match the base does not hold', async () => {
    const store = matchesInDatabase(aDatabase().rows, LOCAL, ENGINE);

    expect(await store.read('nope')).toBeUndefined();
    expect(await store.moves('nope')).toEqual([]);
    expect(await store.list()).toEqual([]);
  });

  it('forgets a match by its identifier AND its environment', async () => {
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));

    await store.forget('01a23000-0000-7000-8000-000000000001');

    expect(await store.read('01a23000-0000-7000-8000-000000000001')).toBeUndefined();
    // Les coups partent avec elle, par `on delete cascade` : rien ici ne les
    // efface, et les effacer serait une seconde vérité sur ce qu'effacer veut
    // dire.
    expect(db.asked.filter((one) => one.what === 'remove').every((one) => one.table === MATCH_TABLE)).toBe(true);
  });
});

describe('the matches, as a list shows them', () => {
  it('asks ONE query, and gives the free name with the number of lines', async () => {
    // ⚠️ **Une requête, pas une par partie** (4.2.2) : lire chaque partie
    // entière pour n'en compter que les lignes ramènerait ses cartes et ses
    // réglages pour rien.
    const db = aDatabase(() => BORN);
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    await store.keep({ ...saved('01a23000-0000-7000-8000-000000000001'), name: 'the mate of the PRD', played: [{ by: 'lower', action: 'endTurn' }] });
    await store.keep(saved('01a23000-0000-7000-8000-000000000002'));
    db.asked.length = 0;

    const listed = await store.listed();

    // ⚠️ **La date de naissance se compare comme le reste** *(relecture du
    // 2026-12-05, R1)*. Ce commentaire disait l'inverse — *« c'est une
    // horloge, on vérifie qu'elle y est puis on l'écarte »* — et c'est le
    // raisonnement que la passe 1 avait démonté : l'horloge se donne.
    expect(listed).toEqual([
      { id: '01a23000-0000-7000-8000-000000000001', played: 1, name: 'the mate of the PRD', born: BORN },
      { id: '01a23000-0000-7000-8000-000000000002', played: 0, born: BORN },
    ]);
    expect(db.asked).toEqual([
      // ⚠️ **`shipped: false` et `demo: false`** (4.3, puis 4.3.3) : cette
      // liste est celle de VOS parties — celles qu'on joue. Les parties
      // livrées avec le jeu et les démonstrations ont chacune la leur.
      {
        what: 'select',
        table: MATCH_TABLE,
        where: { scope: LOCAL, shipped: false, demo: false },
        order: 'created_at',
      },
    ]);
  });

  it('shows nothing of another environment', async () => {
    const db = aDatabase();
    await matchesInDatabase(db.rows, PROD, ENGINE).keep(saved('01a23000-0000-7000-8000-00000000e15e'));

    expect(await matchesInDatabase(db.rows, LOCAL, ENGINE).listed()).toEqual([]);
  });
});

describe('the environment, on every single request', () => {
  it('is in the filter of every read, every write and every delete', async () => {
    // ⚠️ **La règle de la story.** La même base porte les deux environnements :
    // une seule requête qui l'oublierait les ferait traverser en silence.
    const db = aDatabase();
    const store = matchesInDatabase(db.rows, PROD, ENGINE);

    await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
    await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'));
    await store.read('01a23000-0000-7000-8000-000000000001');
    await store.moves('01a23000-0000-7000-8000-000000000001');
    await store.list();
    await store.forget('01a23000-0000-7000-8000-000000000001');

    for (const one of db.asked) {
      if (one.what === 'insert') continue; // l'environnement est dans la ligne écrite, vérifié plus haut
      expect(one.where?.scope, `${one.what} ${one.table}`).toBe('prod');
    }
    expect(db.asked.length).toBeGreaterThan(5);
  });

  it('keeps the two environments apart in the same base', async () => {
    // Le cas témoin, et il est tout l'intérêt de la colonne.
    const db = aDatabase();
    const here = matchesInDatabase(db.rows, LOCAL, ENGINE);
    const there = matchesInDatabase(db.rows, PROD, ENGINE);

    await here.keep(saved(MINE));
    await there.keep(saved(THEIRS));

    expect(await here.list()).toEqual([MINE]);
    expect(await there.list()).toEqual([THEIRS]);
    expect(await here.read(THEIRS)).toBeUndefined();
  });
});

describe('a match and a row, one turned into the other', () => {
  it('writes every column the table demands', async () => {
    expect(rowOfMatch(saved('01a23000-0000-7000-8000-000000000001', { name: 'a name' }), LOCAL, ENGINE)).toEqual({
      id: '01a23000-0000-7000-8000-000000000001',
      scope: 'local',
      name: 'a name',
      position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero',
      opening: 'lower',
      seed: 7,
      rules: RULES,
      cards: [{ id: 'archer', v: 1 }],
      decks: { lower: ['archer'], upper: [] },
      engine: '0.36.0',
      derived_from: null,
      derived_from_move: null,
      played: [],
      // **Une partie qu'on joue ne vient pas avec le jeu** (4.3), et ce n'est
      // pas une démonstration tant que personne ne l'a marquée (4.3.3).
      shipped: false,
      demo: false,
    });
  });

  it('writes null where a match says nothing, since a column cannot be absent', () => {
    const row = rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), LOCAL, ENGINE);

    expect(row.name).toBeNull();
    expect(row.derived_from).toBeNull();
  });

  it('writes the match a derivation came from, and only that', () => {
    // ⚠️ La colonne ne porte pas le numéro du coup : il se lit sur la partie
    // d'origine, qui garde toutes ses lignes.
    const row = rowOfMatch(saved('01a23000-0000-7000-8000-000000000001', { derivedFrom: { id: 'older', atMove: 3 } }), LOCAL, ENGINE);

    expect(row.derived_from).toBe('older');
  });

  it('reads a row back into the very match that was written', () => {
    const one = saved('01a23000-0000-7000-8000-000000000001', { name: 'a name' });

    expect(matchOfRow({ ...rowOfMatch(one, LOCAL, ENGINE), played: one.played })).toEqual(one);
  });

  /**
   * **L'aller-retour d'une démonstration** *(4.3.3)* — et le cas témoin avec,
   * dans le même test : une partie ordinaire ne porte pas la marque du tout,
   * elle ne la porte pas « à `false` ». C'est ce qui permet au reste du code
   * d'écrire `demo === true` sans jamais se demander si la clé existe.
   */
  it('reads the demonstration mark back, and leaves it off a match that has none', () => {
    const shown = saved('01a23000-0000-7000-8000-000000000001', { name: 'a name', demo: true });
    const plain = saved('01a23000-0000-7000-8000-000000000002', { name: 'a name' });

    expect(matchOfRow({ ...rowOfMatch(shown, LOCAL, ENGINE), played: shown.played }).demo).toBe(true);
    expect('demo' in matchOfRow({ ...rowOfMatch(plain, LOCAL, ENGINE), played: plain.played })).toBe(false);
  });

  it('leaves the environment and the engine version off the match', () => {
    // Elles disent d'où la ligne vient, pas ce que la partie est : les
    // remettre dessus ferait deux parties différentes selon le support.
    const read = matchOfRow({ ...rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), PROD, ENGINE), played: [] });

    expect('scope' in read).toBe(false);
    expect('engine' in read).toBe(false);
  });

  it('reads a row with no name as a match with no name', () => {
    const read = matchOfRow({ ...rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), LOCAL, ENGINE), played: [] });

    expect('name' in read).toBe(false);
  });

  it('reads a seed back as a number, which a bigint column gives as text', () => {
    // ⚠️ `bigint` revient en chaîne du pilote Postgres, et un ensemencement en
    // chaîne ferait tirer autre chose — ou rien.
    const read = matchOfRow({ ...rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), LOCAL, ENGINE), seed: '7', played: [] });

    expect(read.seed).toBe(7);
  });

  it('reads the played lines the column always carries', () => {
    // La colonne est `not null default '[]'`, donc elle est toujours là : une
    // partie neuve porte une liste vide, pas rien.
    expect(matchOfRow(rowOfMatch(saved('01a23000-0000-7000-8000-000000000001'), LOCAL, ENGINE)).played).toEqual([]);
    const two = [{ by: 'lower' as const, action: 'endTurn' }];
    expect(matchOfRow(rowOfMatch(saved('01a23000-0000-7000-8000-000000000001', { played: two }), LOCAL, ENGINE)).played).toEqual(two);
  });
});

describe('a move and a row, one turned into the other', () => {
  it('writes every column the table demands', () => {
    expect(rowOfMove('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'), PROD)).toEqual({
      match_id: '01a23000-0000-7000-8000-000000000001',
      n: 1,
      scope: 'prod',
      at: '2026-11-29T14:00:00.000Z',
      side: 'lower',
      typed: 'lower endTurn',
      events: [{ type: 'moved' }],
    });
  });

  it('reads a row back into the very move that was written', () => {
    const one = move(2, 'lower consecrate:white');

    expect(moveOfRow(rowOfMove('01a23000-0000-7000-8000-000000000001', one, LOCAL))).toEqual(one);
  });

  it('reads the move number back as a number', () => {
    expect(moveOfRow({ ...rowOfMove('01a23000-0000-7000-8000-000000000001', move(3, 'x'), LOCAL), n: '3' }).n).toBe(3);
  });
});

/**
 * **Les quatre appels au client Supabase.**
 *
 * ⚠️ **Mesurés contre un client d'essai, et ce n'est pas du zèle.** Un nom de
 * méthode mal tapé, un `eq` oublié, un `error` ignoré sont des fautes qu'aucun
 * autre test ne verrait — et la dernière est la pire : on croit avoir écrit, la
 * ligne n'est pas là, et personne ne le sait avant des semaines.
 */
/**
 * **Les trois supports, confrontés** — et c'est le constat 5 de la relecture du
 * 2026-11-30 qui l'impose.
 *
 * ⚠️ **La comparaison d'avant ne portait que sur les fichiers et la mémoire** —
 * jamais sur la base, qui était **le seul support où l'égalité était fausse**.
 * Une porte dont les supports ne répondent pas pareil ne sert à rien.
 */
describe('what the TWO supports must answer identically', () => {
  const AT = '2026-11-29T14:00:00.000Z';
  const line = (typed: string) => ({ side: 'lower' as const, typed, events: [{ type: 'moved' } as never] });

  it('gives the same match, the same moves, the same list AND the same listing', async () => {
    // ⚠️ **Une seule horloge, donnée aux deux** *(relecture du 2026-12-05,
    // constat 2)*. C'est ce qui met la date de naissance **dans** la
    // comparaison : avant, elle en était retirée au motif que deux horloges ne
    // tombent pas à la même milliseconde — vrai, et c'était une raison de
    // donner l'horloge, pas d'écarter la valeur.
    const stores: readonly (readonly [string, MatchStore])[] = [
      ['memory', matchesHeld([], () => BORN)],
      ['database', matchesInDatabase(aDatabase(() => BORN).rows, LOCAL, ENGINE)],
    ];
    const one = saved('01a22806-e06e-7ccb-b84a-e83665923523', { name: 'a name' });

    for (const [, store] of stores) {
      await store.keep(one);
      await appendAll(store, one.id, [line('lower consecrate:white'), line('lower endTurn')], AT);
      // La partie garde ses lignes tapées : c'est le point d'entrée qui le
      // fait, et la comparaison doit le faire aussi.
      await store.keep({ ...one, played: [{ by: 'lower', action: 'consecrate:white' }, { by: 'lower', action: 'endTurn' }] });
    }

    const answers = await Promise.all(
      stores.map(async ([what, store]) => [
        what,
        {
          read: await store.read(one.id),
          moves: await store.moves(one.id),
          list: await store.list(),
          // ⚠️ **La septième question, et c'est cette story qui l'ajoute**
          // *(relecture du 2026-12-01, constat 4)*. Elle manquait ici, et
          // c'est pourtant cette comparaison qui autorise les tests de la page
          // à remplacer la base par la mémoire.
          // ⚠️ **La date de naissance comprise** *(relecture du 2026-12-05,
          // constat 2)* : l'un la lit dans `created_at`, l'autre la pose à la
          // première écriture, et les deux doivent en dire la même chose.
          listed: await store.listed(),
          // **Et les démonstrations** *(4.3.3)* : une huitième question, qui
          // doit répondre pareil des deux côtés comme les sept autres.
          demos: await store.demos(),
        },
      ] as const),
    );
    const [first] = answers;
    for (const [what, given] of answers) {
      expect(given, `${what} answers otherwise than ${first?.[0]}`).toEqual(first?.[1]);
    }
    // Et ce n'est pas une égalité de riens : les deux coups sont bien là, et
    // la liste porte le nom libre de la partie avec son nombre de lignes.
    expect(first?.[1].moves.map((m) => m.n)).toEqual([1, 2]);
    expect(first?.[1].listed).toEqual([{ id: one.id, played: 2, name: 'a name', born: BORN }]);
    expect(first?.[1].demos).toEqual([]);
  });

  /**
   * **Une partie marquée quitte vos parties pour les démonstrations** — story
   * 4.3.3, et les deux supports doivent le dire de la même façon.
   *
   * ⚠️ **Les deux listes sont lues, pas seulement celle qui gagne** : une
   * implémentation qui mettrait la partie dans les deux passerait un test qui
   * ne lirait que `demos()`.
   */
  it('moves a marked match out of your matches and into the demonstrations, the same way on both doors', async () => {
    const db = aDatabase(() => BORN);
    const stores = [
      ['la mémoire', matchesHeld([], () => BORN)],
      ['la base', matchesInDatabase(db.rows, LOCAL, ENGINE)],
    ] as const;
    const one = saved('01a23000-0000-7000-8000-00000000dec0', { name: 'le mat du PRD' });

    for (const [, store] of stores) await store.keep(one);
    const before = await Promise.all(stores.map(async ([what, s]) => [what, await s.listed(), await s.demos()] as const));
    for (const [, store] of stores) await store.keep({ ...one, demo: true });
    const after = await Promise.all(stores.map(async ([what, s]) => [what, await s.listed(), await s.demos()] as const));

    const row = { id: one.id, played: 0, name: 'le mat du PRD', born: BORN };
    for (const [what, listed, demos] of before) {
      expect(listed, `${what}, avant la marque`).toEqual([row]);
      expect(demos, `${what}, avant la marque`).toEqual([]);
    }
    for (const [what, listed, demos] of after) {
      expect(listed, `${what}, après la marque`).toEqual([]);
      expect(demos, `${what}, après la marque`).toEqual([{ ...row, demo: true }]);
    }
  });

  /** La question que la base pose pour les démonstrations — une requête, deux filtres. */
  it('asks for the demonstrations of this environment alone', async () => {
    const db = aDatabase(() => BORN);
    const store = matchesInDatabase(db.rows, LOCAL, ENGINE);
    db.asked.length = 0;

    await store.demos();

    expect(db.asked).toEqual([
      {
        what: 'select',
        table: MATCH_TABLE,
        where: { scope: LOCAL, shipped: false, demo: true },
        order: 'created_at',
      },
    ]);
  });

  /**
   * ⚠️ **Les parties livrées avec le jeu aussi** *(relecture du 2026-12-05,
   * constat 8)*. La comparaison ci-dessus ne porte que sur **vos** parties, et
   * la mémoire répondait sans date là où la base en lit une dans `created_at` :
   * la carte « partie de démonstration » montrait donc une date avec l'une et
   * rien avec l'autre, sans qu'aucun test ne le dise.
   */
  it('gives a shipped match the same way, birth date included', async () => {
    const demo = saved('01a22806-e06e-7ccb-b84a-e8366592ffff', { name: 'le mat du §11 du PRD' });
    const db = aDatabase(() => BORN);
    await db.rows.insert(MATCH_TABLE, [
      { id: demo.id, scope: LOCAL, shipped: true, name: demo.name, played: 0, engine: ENGINE, match: demo },
    ]);

    const answers = await Promise.all(
      [matchesHeld([demo], () => BORN), matchesInDatabase(db.rows, LOCAL, ENGINE)].map((store) => store.shipped()),
    );

    expect(answers[0]).toEqual([{ id: demo.id, played: 0, name: 'le mat du §11 du PRD', born: BORN }]);
    expect(answers[1]).toEqual(answers[0]);
  });

  it('puts the matches in the same ORDER, whatever holds them', async () => {
    // ⚠️ **Les trois trient par des champs différents** — les fichiers par le
    // nom du dossier, la mémoire par identifiant, la base par `created_at` —
    // et c'est précisément pourquoi il faut le vérifier : la page montre cette
    // liste à l'envers, donc « la plus récente » doit vouloir dire la même
    // chose partout. Les identifiants de version 7 se trient dans l'ordre des
    // naissances, ce qui fait coïncider les trois.
    const older = '01a22806-e06e-7ccb-b84a-e83665923523';
    const newer = '01a22807-0000-7ccb-b84a-e83665923523';

    for (const store of [matchesHeld(), matchesInDatabase(aDatabase().rows, LOCAL, ENGINE)]) {
      await store.keep(saved(older));
      await store.keep(saved(newer));

      expect((await store.listed()).map((one) => one.id)).toEqual([older, newer]);
    }
  });

  it('refuses the same wrong move number', async () => {
    for (const store of [matchesHeld(), matchesInDatabase(aDatabase().rows, LOCAL, ENGINE)]) {
      await store.keep(saved('01a23000-0000-7000-8000-000000000001'));
      await store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'));

      await expect(store.append('01a23000-0000-7000-8000-000000000001', move(1, 'lower endTurn'))).rejects.toThrow('move 2 was expected, not 1');
    }
  });
});

describe('the four calls made to the Supabase client', () => {
  /** Un client d'essai, qui note la requête qu'on a bâtie. */
  const aClient = (answer: { data?: unknown[] | null; error?: { message: string } } = {}) => {
    const built: string[] = [];
    const query = () => {
      const self = {
        eq(column: string, value: unknown) {
          built.push(`eq ${column}=${String(value)}`);
          return self;
        },
        order(column: string, options: { ascending: boolean }) {
          built.push(`order ${column} ${options.ascending ? 'up' : 'down'}`);
          return self;
        },
        then: (resolve: (given: unknown) => unknown) =>
          // ⚠️ **`data` vaut `null`, pas `[]`, quand rien n'est demandé** —
          // c'est ce que le vrai client rend, et c'est ce qui éprouve le
          // `?? []` de la porte. Mettre `[]` ici rendait cette branche
          // inatteignable, et la couverture l'a dit.
          Promise.resolve({ data: answer.data ?? null, error: answer.error ?? null }).then(resolve),
      };
      return self;
    };
    const client = {
      from(table: string) {
        built.push(`from ${table}`);
        return {
          async insert(rows: readonly unknown[]) {
            built.push(`insert ${rows.length}`);
            return { error: answer.error ?? null };
          },
          update(values: Readonly<Record<string, unknown>>) {
            built.push(`update ${Object.keys(values).sort().join(',')}`);
            return query();
          },
          delete() {
            built.push('delete');
            return query();
          },
          select(columns: string) {
            built.push(`select ${columns}`);
            return query();
          },
        };
      },
    };
    return { rows: rowsInSupabase(client as unknown as SupabaseLike), built };
  };

  it('inserts into the table it was given', async () => {
    const it = aClient();

    await it.rows.insert(MOVE_TABLE, [{ n: 1 }, { n: 2 }]);

    expect(it.built).toEqual(['from match_move', 'insert 2']);
  });

  it('selects with one equality per filter, and the order when there is one', async () => {
    const it = aClient({ data: [{ id: '01a23000-0000-7000-8000-000000000001' }] });

    const found = await it.rows.select(MATCH_TABLE, { id: '01a23000-0000-7000-8000-000000000001', scope: 'local' }, { by: 'n', ascending: true });

    expect(it.built).toEqual(['from match', 'select *', 'eq id=01a23000-0000-7000-8000-000000000001', 'eq scope=local', 'order n up']);
    expect(found).toEqual([{ id: '01a23000-0000-7000-8000-000000000001' }]);
  });

  it('selects without an order when none is asked for', async () => {
    const it = aClient();

    await it.rows.select(MATCH_TABLE, { scope: 'prod' });

    expect(it.built).toEqual(['from match', 'select *', 'eq scope=prod']);
  });

  it('gives an empty list where the base gives nothing at all', async () => {
    // `data` est `null` quand la requête ne rend rien, et un `null` qui
    // remonte jusqu'à la porte casserait le `.map` qui suit.
    const it = aClient({ data: null });

    expect(await it.rows.select(MATCH_TABLE, {})).toEqual([]);
  });

  it('updates the columns it was given, with one equality per filter', async () => {
    const it = aClient();

    await it.rows.update(MATCH_TABLE, { id: '01a23000-0000-7000-8000-000000000001', scope: 'local' }, { name: 'a name', played: [] });

    expect(it.built).toEqual(['from match', 'update name,played', 'eq id=01a23000-0000-7000-8000-000000000001', 'eq scope=local']);
  });

  it('deletes with one equality per filter', async () => {
    const it = aClient();

    await it.rows.remove(MATCH_TABLE, { id: '01a23000-0000-7000-8000-000000000001', scope: 'local' });

    expect(it.built).toEqual(['from match', 'delete', 'eq id=01a23000-0000-7000-8000-000000000001', 'eq scope=local']);
  });

  it('breaks on an error the base reports, rather than carrying on', async () => {
    // ⚠️ `@supabase/supabase-js` NE LÈVE PAS : il rend `{ data, error }`.
    // Ignorer `error` est la faute classique, et elle est silencieuse.
    const broken = () => aClient({ error: { message: 'new row violates row-level security policy' } });

    await expect(broken().rows.insert(MATCH_TABLE, [{}])).rejects.toThrow(
      'insert into match failed: new row violates row-level security policy',
    );
    await expect(broken().rows.select(MATCH_TABLE, {})).rejects.toThrow('select from match failed:');
    await expect(broken().rows.remove(MATCH_TABLE, {})).rejects.toThrow('delete from match failed:');
    await expect(broken().rows.update(MATCH_TABLE, {}, {})).rejects.toThrow('update match failed:');
  });
});
