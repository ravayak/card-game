/**
 * **La porte des parties, tenue par la base** — story 4.2.
 *
 * ## ⚠️ Deux moitiés, et c'est tout l'intérêt
 *
 * | | |
 * |---|---|
 * | `matchesInDatabase(rows, scope)` | **ce qui traduit** : quelle table, quelles colonnes, quel filtre. C'est là que les fautes vivent, et c'est mesuré ligne par ligne |
 * | `rowsInSupabase(client)` | **ce qui appelle** : quatre lignes qui parlent à `@supabase/supabase-js`. Mesuré aussi, contre un client d'essai, parce que le nom d'une méthode mal tapé est une faute comme une autre |
 *
 * Sans cette coupure, aucun test ne pourrait juger la traduction sans Docker —
 * et toute la suite du dépôt tourne sans rien installer.
 *
 * ## ⚠️ Où ce fichier vit, et pourquoi pas dans l'application
 *
 * **La story annonçait ce support dans `apps/web`.** Il est ici, et voilà la
 * raison : `npm run match` en a besoin autant que la page `/simulation`. Un
 * script de `scripts/` ne peut pas importer `apps/web` — le sens des
 * dépendances est unique, `apps/*` → `packages/*` —, donc le seul endroit que
 * les deux partagent est `packages/`.
 *
 * Et `packages/simulation` est le paquet qui a **le droit** de lire le disque
 * et l'environnement : ce n'est pas le moteur. Il ne porte toujours aucune
 * règle de jeu.
 *
 * ## ⚠️ Chaque lecture porte son environnement
 *
 * La même base porte `local` et `prod`. **Aucune requête d'ici ne part sans
 * `scope`** — ni une lecture, ni une écriture, ni un effacement. C'est tout
 * l'intérêt de la colonne, et une seule requête qui l'oublierait ferait
 * traverser les deux environnements en silence.
 */
import { type MoveRecorded, checkedToAppend } from '@card/match-log';
import type { MatchStore } from './match-store';
import { type SavedMatch, listedMatch } from './saved-match';
import type { Scope } from './store-chosen';

/** La table d'une partie, et celle d'un coup. */
export const MATCH_TABLE = 'match';
export const MOVE_TABLE = 'match_move';

/**
 * **Ce qu'on demande à un client Postgres, et rien de plus.**
 *
 * Quatre verbes — `insert`, `update`, `select`, `remove`. Les écrire ici plutôt que de prendre le type du client
 * Supabase entier est ce qui rend la traduction mesurable : un test donne
 * quatre fonctions, et lit ce qu'on leur a passé.
 */
export type Rows = {
  insert(table: string, rows: readonly Readonly<Record<string, unknown>>[]): Promise<void>;
  /**
   * **Change les colonnes données, sur les lignes que le filtre désigne.**
   *
   * ⚠️ **Il existe parce qu'effacer puis réinsérer n'est PAS la même chose.**
   * `match_move` cascade sur `match`, donc effacer la ligne d'une partie
   * emportait **tous ses coups** — le témoin, qui est la seule raison d'être de
   * la story, n'existait plus au-delà de la dernière commande. Mesuré par la
   * relecture du 2026-11-30, constat 1 : quatre commandes, **un** coup gardé.
   * Et `created_at` était réécrit à chaque fois, donc la liste « du plus ancien
   * au plus récent » était fausse.
   */
  update(
    table: string,
    where: Readonly<Record<string, unknown>>,
    values: Readonly<Record<string, unknown>>,
  ): Promise<void>;
  select(
    table: string,
    where: Readonly<Record<string, unknown>>,
    order?: { readonly by: string; readonly ascending: boolean },
  ): Promise<readonly Readonly<Record<string, unknown>>[]>;
  remove(table: string, where: Readonly<Record<string, unknown>>): Promise<void>;
};

/**
 * **La ligne d'une partie, telle que la table la porte** — ce qu'on écrit à sa
 * naissance, et plus jamais.
 */
export const rowOfMatch = (saved: SavedMatch, scope: Scope, engine: string): Readonly<Record<string, unknown>> => ({
  id: saved.id,
  scope,
  position: saved.position,
  opening: saved.opening,
  seed: saved.seed,
  rules: saved.rules,
  cards: saved.cards,
  decks: saved.decks,
  engine,
  // ⚠️ **Les DEUX colonnes de la dérivation.** Relire seulement l'identifiant
  // perdait le numéro du coup, et comme la partie est réécrite depuis ce qu'on
  // a relu, le lien entier disparaissait au coup suivant — relecture du
  // 2026-11-30, constat 2.
  derived_from: saved.derivedFrom?.id ?? null,
  derived_from_move: saved.derivedFrom?.atMove ?? null,
  ...changingIn(saved),
});

/**
 * **Les seules colonnes qui bougent après la naissance d'une partie.**
 *
 * Son nom libre, et les lignes tapées. Tout le reste — la position, les
 * réglages, les cartes, les pioches, la graine, la dérivation — est décidé une
 * fois pour toutes.
 *
 * ⚠️ **C'est ce qui rend `keep()` sans danger** : un `update` de ces trois-là
 * ne touche ni `created_at`, qui donne l'ordre de la liste, ni les coups, que
 * la cascade emportait.
 */
export const changingIn = (saved: SavedMatch): Readonly<Record<string, unknown>> => ({
  name: saved.name ?? null,
  played: saved.played,
});

/**
 * **La partie qu'une ligne porte.**
 *
 * ⚠️ **`engine` et `scope` ne reviennent pas sur la partie.** Ils disent d'où
 * la ligne vient, pas ce que la partie est : les remettre dessus ferait deux
 * parties différentes selon le support, et la porte promet l'inverse.
 *
 * ⚠️ **Et la dérivation se relit ENTIÈRE**, ses deux colonnes. La première
 * version n'en relisait qu'une, et `keep()` réécrivant la ligne depuis ce
 * qu'il avait relu, le lien partait en silence au coup suivant — relecture du
 * 2026-11-30, constat 2.
 */
export const matchOfRow = (row: Readonly<Record<string, unknown>>): SavedMatch => ({
  id: row.id as string,
  ...(row.name === null || row.name === undefined ? {} : { name: row.name as string }),
  ...(row.derived_from === null || row.derived_from === undefined
    ? {}
    : { derivedFrom: { id: row.derived_from as string, atMove: Number(row.derived_from_move) } }),
  position: row.position as string,
  opening: row.opening as SavedMatch['opening'],
  rules: row.rules as SavedMatch['rules'],
  decks: row.decks as SavedMatch['decks'],
  cards: row.cards as SavedMatch['cards'],
  // ⚠️ **Aucun recours ici, et c'est la colonne qui le permet** : `played` est
  // `not null default '[]'::jsonb`, donc la base ne rend jamais rien à cette
  // place. Un `?? []` était une branche qu'aucun test ne pouvait atteindre
  // — du code mort, dans un dépôt à 100 %.
  played: row.played as SavedMatch['played'],
  seed: Number(row.seed),
});

/**
 * **L'heure d'une écriture.**
 *
 * ⚠️ **Rien à voir avec l'heure d'un coup.** Celle-ci dit quand la ligne a été
 * touchée en base ; celle d'un coup dit quand le joueur a tapé. Ce dépôt n'a
 * pas de déclencheur `handle_times`, donc `updated_at` ne se remplit pas tout
 * seul — elle restait vide, écart relevé par le développeur et fermé ici.
 */
const nowInBase = (): string => new Date().toISOString();

/** La ligne d'un coup, telle que la table la porte. */
export const rowOfMove = (id: string, move: MoveRecorded, scope: Scope): Readonly<Record<string, unknown>> => ({
  match_id: id,
  n: move.n,
  scope,
  at: move.at,
  side: move.side,
  typed: move.typed,
  events: move.events,
});

/** Le coup qu'une ligne porte. */
export const moveOfRow = (row: Readonly<Record<string, unknown>>): MoveRecorded => ({
  n: Number(row.n),
  at: row.at as string,
  side: row.side as MoveRecorded['side'],
  typed: row.typed as string,
  events: row.events as MoveRecorded['events'],
});

/**
 * **La porte, sur une base.**
 *
 * `engine` est la version du jeu à la naissance de la partie — ce qui dit, des
 * mois plus tard, quel moteur a produit cette partie. Elle est **donnée**, pas
 * lue : ce paquet ne sait pas où le dépôt range sa version.
 */
export function matchesInDatabase(rows: Rows, scope: Scope, engine: string): MatchStore {
  const movesOf = async (id: string): Promise<readonly MoveRecorded[]> => {
    const found = await rows.select(MOVE_TABLE, { match_id: id, scope }, { by: 'n', ascending: true });
    return found.map(moveOfRow);
  };

  return {
    async keep(saved) {
      // ⚠️ **ON N'EFFACE JAMAIS LA LIGNE D'UNE PARTIE POUR LA RÉÉCRIRE.**
      // `match_move` cascade sur elle : la première version faisait un `remove`
      // puis un `insert`, et **tous les coups déjà enregistrés partaient avec
      // la ligne**. Mesuré par la relecture du 2026-11-30 : quatre commandes,
      // un seul coup en base, renuméroté 1. Le témoin — la seule raison d'être
      // de cette story — n'existait pas au-delà de la dernière commande.
      //
      // Donc : un `insert` à la naissance, un `update` des seules colonnes qui
      // bougent ensuite. `created_at` et la dérivation cessent du même coup
      // d'être perdus.
      const already = await rows.select(MATCH_TABLE, { id: saved.id, scope });
      if (already.length === 0) {
        await rows.insert(MATCH_TABLE, [rowOfMatch(saved, scope, engine)]);
        return;
      }
      await rows.update(MATCH_TABLE, { id: saved.id, scope }, { ...changingIn(saved), updated_at: nowInBase() });
    },
    async append(id, move) {
      checkedToAppend(move, (await movesOf(id)).length);
      await rows.insert(MOVE_TABLE, [rowOfMove(id, move, scope)]);
    },
    async read(id) {
      const found = await rows.select(MATCH_TABLE, { id, scope });
      const row = found[0];
      return row === undefined ? undefined : matchOfRow(row);
    },
    moves: movesOf,
    async list() {
      const found = await rows.select(MATCH_TABLE, { scope }, { by: 'created_at', ascending: true });
      return found.map((row) => row.id as string);
    },
    async listed() {
      // **Une seule requête** — story 4.2.2. Lire chaque partie entière pour
      // n'en compter que les lignes ferait une requête par ligne de la liste.
      //
      // ⚠️ **Et elle ramène la ligne entière, cartes et réglages compris** :
      // `Rows.select` demande `*`, et ne sait pas choisir ses colonnes. Le
      // commentaire promettait « trois colonnes » jusqu'au 2026-12-01, ce qui
      // était faux — relecture, constat 7. Le jour où ça pèsera, c'est la
      // porte `Rows` qu'il faudra élargir, pas cette ligne.
      const found = await rows.select(MATCH_TABLE, { scope }, { by: 'created_at', ascending: true });
      return found.map((row) => listedMatch(row.id as string, JSON.stringify({ played: row.played, name: row.name })));
    },
    async forget(id) {
      // Les coups partent avec elle, par `on delete cascade`. Les effacer ici
      // aussi serait une seconde vérité sur ce qu'effacer veut dire.
      await rows.remove(MATCH_TABLE, { id, scope });
    },
  };
}

/**
 * **Ce qu'on demande au client Supabase** — quatre appels, et pas un de plus.
 *
 * Écrit comme un type à nous plutôt qu'en prenant celui de
 * `@supabase/supabase-js` : ce fichier n'importe donc **rien**, et un test peut
 * lui donner un client d'essai. Un nom de méthode mal tapé est une faute comme
 * une autre, et c'est ce qui la rend visible.
 */
export type SupabaseLike = {
  from(table: string): {
    insert(rows: readonly unknown[]): Promise<{ error: { message: string } | null }>;
    update(values: Readonly<Record<string, unknown>>): Filtered<{ error: { message: string } | null }>;
    delete(): Filtered<{ error: { message: string } | null }>;
    select(columns: string): Filtered<{ data: unknown[] | null; error: { message: string } | null }>;
  };
};

/** Ce qu'une requête Supabase rend quand on peut encore la filtrer. */
export type Filtered<T> = PromiseLike<T> & {
  eq(column: string, value: unknown): Filtered<T>;
  order(column: string, options: { ascending: boolean }): Filtered<T>;
};

/** Chaque égalité d'un filtre, posée l'une après l'autre. */
const narrowed = <T>(query: Filtered<T>, where: Readonly<Record<string, unknown>>): Filtered<T> =>
  Object.entries(where).reduce((so, [column, value]) => so.eq(column, value), query);

const orBreak = (error: { message: string } | null, what: string): void => {
  if (error !== null) throw new Error(`${what} failed: ${error.message}`);
};

/**
 * **Les quatre verbes, tenus par un client Supabase.**
 *
 * ⚠️ **Une erreur de la base casse tout de suite.** `@supabase/supabase-js` ne
 * lève pas : il rend `{ data, error }`, et ignorer `error` est la faute
 * classique — on croit avoir écrit, la ligne n'est pas là, et personne ne le
 * sait avant des semaines.
 */
export function rowsInSupabase(client: SupabaseLike): Rows {
  return {
    async insert(table, rows) {
      orBreak((await client.from(table).insert(rows)).error, `insert into ${table}`);
    },
    async select(table, where, order) {
      let query = narrowed(client.from(table).select('*'), where);
      if (order !== undefined) query = query.order(order.by, { ascending: order.ascending });
      const { data, error } = await query;
      orBreak(error, `select from ${table}`);
      return (data ?? []) as readonly Readonly<Record<string, unknown>>[];
    },
    async update(table, where, values) {
      orBreak((await narrowed(client.from(table).update(values), where)).error, `update ${table}`);
    },
    async remove(table, where) {
      orBreak((await narrowed(client.from(table).delete(), where)).error, `delete from ${table}`);
    },
  };
}
