/**
 * **What `npm run write-card-seed` writes** — story 4.4.
 *
 * The SQL that lays the repository's cards down in the database, one `insert`
 * per card, per version and per environment. Separated from its entry point
 * because it is **code like any other**: it is measured, and the file that
 * reads `process.argv` is not.
 */
import type { Card, CardId } from '@card/engine';

/** The branch a seed is written from, and that one alone. */
export const MAIN = 'main';

/** The two environments, in the order the seed writes them. */
export const SCOPES_SEEDED = ['local', 'prod'] as const;

/**
 * **The file's name, and it NEVER changes** — story 4.4, *review pass 1,
 * findings 1 and 2*.
 *
 * ⚠️ **It used to be timestamped, and that was a blocker.** Every run wrote
 * one more file; two identical seeds ended up in the tree, and `db:reset`
 * broke on the second — `duplicate key … card_pkey`. The documented procedure
 * — run the command again at every card, then `db:reset` — therefore broke the
 * database at every card.
 *
 * A fixed name **rewrites the migration in place**, which the repository's rule
 * already asks for as long as there is no production
 * *(`.claude/rules/supabase-legend-state-ecalis.md`)*. And the timestamp, for
 * its part, must stay **after** the table's: it is written here once and for
 * all, not computed.
 */
export const SEED_FILE = '20261206120100_seed_data_cards.sql';

/** A card of the repository, at one version — what the seed lays down, row by row. */
export type CardOnDisk = { readonly id: CardId; readonly v: number; readonly card: Card };

/**
 * **The body of the file.**
 *
 * ⚠️ **Every version, not only the current one** *(finding 6)*. A replayed
 * match asks for `{ id: 'archer', v: 1 }` long after an `archer/2.json` has
 * been written: a seed laying down only the latest would write the v2 body
 * **under `v = 1`**, and the replay pinned on v1 would read another card, in
 * silence.
 *
 * ⚠️ **The cards are sorted by identifier then by version**: the file is read
 * at review time, and an order that follows the folder makes the diff of an
 * added card readable — one more line, in the right place.
 *
 * ⚠️ **And the JSON is written with its apostrophes doubled**, the only way to
 * write a string in SQL. A card one of whose words carries an apostrophe —
 * « l'Archer », tomorrow, in a translation — would break the file without it.
 */
export function cardSeed(cards: readonly CardOnDisk[]): string {
  const sorted = [...cards].sort((one, two) => one.id.localeCompare(two.id) || one.v - two.v);
  const lines = SCOPES_SEEDED.flatMap((scope) =>
    sorted.map((one) => `  ('${scope}', '${one.id}', ${one.v}, '${quoted(one.card)}'::jsonb)`),
  );
  return `${head(sorted)}insert into public.card (scope, id, v, body) values\n${lines.join(',\n')};\n`;
}

/** A card, ready to go into a SQL string. */
const quoted = (card: Card): string => JSON.stringify(card).replaceAll("'", "''");

/** How many distinct cards, so that the header tells the truth. */
const howManyCards = (cards: readonly CardOnDisk[]): number => new Set(cards.map((one) => one.id)).size;

const head = (cards: readonly CardOnDisk[]): string => `-- Story 4.4 — les cartes du dépôt, posées en base.
--
-- ⚠️ **CE FICHIER EST ENGENDRÉ.** Il s'écrit par \`npm run write-card-seed\`,
-- qui lit \`packages/cards/\` — la source — et depuis la branche \`${MAIN}\`
-- seulement. On ne le modifie pas à la main : on corrige la carte dans son
-- dossier, et on relance la commande.
--
-- ⚠️ **Il se RÉÉCRIT EN PLACE**, toujours sous le même nom. Un nom horodaté
-- en fabriquait un de plus à chaque exécution, et \`db:reset\` cassait sur le
-- second : \`duplicate key … card_pkey\`. C'est aussi la règle du dépôt tant
-- qu'il n'y a pas de production — on réécrit une migration, on n'en empile pas.
--
-- ${howManyCards(cards)} cartes, ${cards.length} versions × ${SCOPES_SEEDED.length} environnements.
--
-- ⚠️ **Toutes les versions**, pas seulement la courante : une partie rejouée
-- demande la version avec laquelle elle a été jouée, et \`read()\` refuse de
-- répondre si elle manque.
--
-- ⚠️ **Non destructif** : il insère, et rien d'autre. La clé primaire
-- \`(scope, id, v)\` refuse une seconde ligne pour la même version.

`;
