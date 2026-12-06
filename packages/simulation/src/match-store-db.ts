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
import { createHash } from 'node:crypto';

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
  // **Une partie qu'on joue ne vient pas avec le jeu** (4.3). La base le pose
  // déjà par défaut ; on l'écrit quand même, pour que la colonne existe sur la
  // ligne — sans elle, « les parties qui ne sont pas livrées » n'en trouvait
  // aucune, et les trois supports ne répondaient plus pareil.
  shipped: false,
  id: asked(saved.id),
  scope,
  position: saved.position,
  opening: saved.opening,
  seed: saved.seed,
  engine,
  // ⚠️ **Les DEUX colonnes de la dérivation** sont dans `changingIn`. Relire
  // seulement l'identifiant perdait le numéro du coup, et comme la partie est
  // réécrite depuis ce qu'on a relu, le lien entier disparaissait au coup
  // suivant — relecture du 2026-11-30, constat 2.
  ...changingIn(saved),
});

/**
 * **Les colonnes qui bougent après la naissance d'une partie.**
 *
 * ⚠️ **Il n'y en avait que deux, et c'était un défaut** *(trouvé le
 * 2026-12-01, story 4.3)*. `keep()` ne réécrivait que le nom et les lignes
 * tapées — donc donner un deck à une partie, par `<partie> lower deck
 * snare,bolt`, **ne s'écrivait nulle part** : la commande répondait « lower
 * got 5 cards », et la commande suivante montrait une main vide. Invisible en
 * fichiers, où `keep()` réécrit le journal entier.
 *
 * Ce qui ne bouge pas, et pourquoi : `id` et `scope` désignent la ligne,
 * `created_at` donne l'ordre de la liste, et `shipped` dit d'où la partie
 * vient — aucun des quatre n'est à la main de celui qui joue.
 */
export const changingIn = (saved: SavedMatch): Readonly<Record<string, unknown>> => ({
  name: saved.name ?? null,
  // **La marque de démonstration bouge** (4.3.3) : on la pose, on la retire.
  // Écrite à chaque fois, comme le nom — sans quoi `undemo-game` répondrait
  // oui et ne changerait rien en base.
  demo: saved.demo === true,
  played: saved.played,
  position: saved.position,
  opening: saved.opening,
  seed: saved.seed,
  rules: saved.rules,
  cards: saved.cards,
  decks: saved.decks,
  derived_from: saved.derivedFrom?.id ?? null,
  derived_from_move: saved.derivedFrom?.atMove ?? null,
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
  ...(row.demo === true ? { demo: true } : {}),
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
/**
 * **La forme d'un identifiant de partie** — un `uuid`, et rien d'autre.
 *
 * ⚠️ **Elle existe pour une raison d'écran** *(4.3)*. Taper `lower endTurn`
 * sans nommer de partie fait lire une partie appelée `lower` ; la base
 * répondait alors *« invalid input syntax for type uuid »*, une phrase de
 * Postgres au milieu d'une partie. Un identifiant qui n'en est pas un ne
 * désigne aucune partie, et c'est tout ce qu'il faut répondre — le verbe dira
 * ensuite, dans ses mots, qu'il faut nommer sa partie.
 */
const A_MATCH_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * **Ce qu'on tape pour désigner une partie, traduit en identifiant.**
 *
 * ⚠️ **Une partie livrée avec le jeu se nomme par son NOM** — `mate-in-nine`,
 * celui que le PRD écrit, celui du dossier du dépôt, celui que la
 * documentation donne en exemple. Son identifiant, lui, est une empreinte
 * calculée que personne ne peut deviner.
 *
 * Sans cette traduction, `npm run replay -- --from mate-in-nine` mourait, et
 * **la seule façon de rejouer cette partie était de calculer une empreinte à
 * la main** — relecture du 2026-12-01, bloquant 2.
 *
 * Un mot qui n'est ni un `uuid` ni un nom de partie livrée ne désigne rien, et
 * c'est tout ce qu'on répond : le verbe dira ensuite, dans ses mots, qu'il n'y
 * a pas de partie de ce nom.
 */
const asked = (word: string): string => (A_MATCH_ID.test(word) ? word : idOfShipped(word));

export function matchesInDatabase(rows: Rows, scope: Scope, engine: string): MatchStore {
  const movesOf = async (id: string): Promise<readonly MoveRecorded[]> => {
    const found = await rows.select(MOVE_TABLE, { match_id: asked(id), scope }, { by: 'n', ascending: true });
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
      const already = await rows.select(MATCH_TABLE, { id: asked(saved.id), scope });
      if (already.length === 0) {
        await rows.insert(MATCH_TABLE, [rowOfMatch(saved, scope, engine)]);
        return;
      }
      await rows.update(MATCH_TABLE, { id: asked(saved.id), scope }, { ...changingIn(saved), updated_at: nowInBase() });
    },
    async append(id, move) {
      checkedToAppend(move, (await movesOf(id)).length);
      await rows.insert(MOVE_TABLE, [rowOfMove(id, move, scope)]);
    },
    async read(id) {
      const found = await rows.select(MATCH_TABLE, { id: asked(id), scope });
      const row = found[0];
      return row === undefined ? undefined : matchOfRow(row);
    },
    moves: movesOf,
    async list() {
      const found = await rows.select(MATCH_TABLE, { scope }, { by: 'created_at', ascending: true });
      return found.map((row) => row.id as string);
    },
    async shipped() {
      // **Les parties livrées avec le jeu** (4.3) — celles qu'on regarde et
      // sur lesquelles on ne joue pas. Elles ne sont pas mélangées aux vôtres :
      // la page en fait deux listes, et un drapeau sur une liste commune
      // obligerait chaque lecteur à refaire le tri.
      const found = await rows.select(MATCH_TABLE, { scope, shipped: true }, { by: 'created_at', ascending: true });
      return found.map((row) => listedMatch(row.id as string, JSON.stringify({ played: row.played, name: row.name, born: row.created_at })));
    },
    async listed() {
      // ⚠️ **Les parties livrées avec le jeu n'y sont pas** (4.3) : elles ont
      // leur propre question, `shipped()`, et leur propre liste à l'écran.
      //
      // **Une seule requête** — story 4.2.2. Lire chaque partie entière pour
      // n'en compter que les lignes ferait une requête par ligne de la liste.
      //
      // ⚠️ **Et elle ramène la ligne entière, cartes et réglages compris** :
      // `Rows.select` demande `*`, et ne sait pas choisir ses colonnes. Le
      // commentaire promettait « trois colonnes » jusqu'au 2026-12-01, ce qui
      // était faux — relecture, constat 7. Le jour où ça pèsera, c'est la
      // porte `Rows` qu'il faudra élargir, pas cette ligne.
      const found = await rows.select(
        MATCH_TABLE,
        { scope, shipped: false, demo: false },
        { by: 'created_at', ascending: true },
      );
      return found.map((row) => listedMatch(row.id as string, JSON.stringify({ played: row.played, name: row.name, born: row.created_at })));
    },
    async demos() {
      // **Les parties de démonstration** (4.3.3) — marquées depuis la page,
      // jamais livrées par le dépôt : `shipped` et `demo` sont deux colonnes,
      // et une ligne ne porte jamais les deux.
      const found = await rows.select(
        MATCH_TABLE,
        { scope, shipped: false, demo: true },
        { by: 'created_at', ascending: true },
      );
      return found.map((row) =>
        listedMatch(
          row.id as string,
          JSON.stringify({ played: row.played, name: row.name, born: row.created_at, demo: true }),
        ),
      );
    },
    async forget(id) {
      // Les coups partent avec elle, par `on delete cascade`. Les effacer ici
      // aussi serait une seconde vérité sur ce qu'effacer veut dire.
      await rows.remove(MATCH_TABLE, { id: asked(id), scope });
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

/**
 * **L'identifiant d'une partie livrée avec le jeu**, calculé depuis **son
 * nom** — story 4.3. *(« Son nom de dossier » jusqu'au 2026-12-04, constat
 * 50 : le dossier a été supprimé par la 4.3.1, et la phrase se contredisait
 * quatre lignes plus bas en disant « une empreinte du nom ».)*
 *
 * ⚠️ **Il lui en faut un, et toujours le même.** La table des parties veut un
 * `uuid` ; `mate-in-nine` n'en est pas un. Et un identifiant tiré au hasard
 * ferait d'un second passage de la migration de seed une seconde partie — on
 * ne pourrait plus rejouer les migrations sans accumuler des doublons.
 *
 * Donc on le **calcule** : une empreinte du nom, pliée à la forme d'un `uuid`
 * de version 5, celle que la norme réserve exactement à ça — un identifiant
 * fabriqué à partir d'un nom. Le même nom donne toujours le même identifiant,
 * sur toutes les machines.
 *
 * ⚠️ **Et personne ne le lit à l'écran** : ce que le joueur voit est le nom
 * libre de la partie, « le mat du §11 du PRD ».
 */
export function idOfShipped(name: string): string {
  // ⚠️ **`card-game/replays/` NE SE NETTOIE PAS**, bien que ce dossier
  // n'existe plus depuis la 4.3.1 *(relevé par la relecture, passe 2)*. Ce
  // n'est pas un chemin : c'est **le sel de l'empreinte**, et le changer
  // donnerait un autre identifiant à la même partie. Celui d'aujourd'hui est
  // écrit en clair dans le fichier de seed, donc la partie du §11 deviendrait
  // introuvable — `--from mate-in-nine` chercherait une ligne qui n'existe
  // pas. Le jour où il faudrait vraiment le changer, il faudrait réécrire le
  // fichier de seed dans le même commit.
  //
  // Le dossier qu'il nomme, lui, n'existe plus.
  const print = createHash('sha1').update(`card-game/replays/${name}`).digest('hex');
  const version = `5${print.slice(13, 16)}`;
  // Les deux bits de tête du neuvième octet disent « c'est bien une variante
  // de la norme », et un `uuid` dont ils seraient faux ne se relirait pas.
  const variant = ((parseInt(print.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, '0');
  return [print.slice(0, 8), print.slice(8, 12), version, variant + print.slice(18, 20), print.slice(20, 32)].join('-');
}
