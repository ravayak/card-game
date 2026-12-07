/**
 * **Ce que `npm run write-card-seed` écrit** — story 4.4.
 *
 * Le SQL qui pose les cartes du dépôt dans la base, un `insert` par carte,
 * par version et par environnement. Séparé de son point d'entrée parce que
 * c'est **du code comme un autre** : il est mesuré, et le fichier qui lit
 * `process.argv` ne l'est pas.
 */
import type { Card, CardId } from '@card/engine';

/** La branche depuis laquelle un seed s'écrit, et une seule. */
export const MAIN = 'main';

/** Les deux environnements, dans l'ordre où le seed les écrit. */
export const SCOPES_SEEDED = ['local', 'prod'] as const;

/**
 * **Le nom du fichier, et il ne change JAMAIS** — story 4.4, *relecture passe
 * 1, constats 1 et 2*.
 *
 * ⚠️ **Il était horodaté, et c'était un bloquant.** Chaque exécution écrivait
 * un fichier de plus ; deux seeds identiques se sont retrouvés dans l'arbre,
 * et `db:reset` cassait sur le second — `duplicate key … card_pkey`. La
 * marche à suivre documentée — relancer la commande à chaque carte, puis
 * `db:reset` — cassait donc la base à chaque carte.
 *
 * Un nom fixe **réécrit la migration en place**, ce que la règle du dépôt
 * demande déjà tant qu'il n'y a pas de production
 * *(`.claude/rules/supabase-legend-state-ecalis.md`)*. Et l'horodatage, lui,
 * doit rester **après** celui de la table : il est écrit ici une fois pour
 * toutes, pas calculé.
 */
export const SEED_FILE = '20261206120100_seed_data_cards.sql';

/** Une carte du dépôt, à une version — ce que le seed pose, ligne par ligne. */
export type CardOnDisk = { readonly id: CardId; readonly v: number; readonly card: Card };

/**
 * **Le corps du fichier.**
 *
 * ⚠️ **Toutes les versions, pas seulement la courante** *(constat 6)*. Une
 * partie rejouée demande `{ id: 'archer', v: 1 }` longtemps après qu'un
 * `archer/2.json` a été écrit : un seed qui ne poserait que la dernière
 * écrirait le corps de la v2 **sous `v = 1`**, et le rejeu épinglé sur la v1
 * lirait une autre carte, en silence.
 *
 * ⚠️ **Les cartes sont triées par identifiant puis par version** : le fichier
 * est relu en revue, et un ordre qui suit le dossier rend le diff d'une carte
 * ajoutée lisible — une ligne de plus, au bon endroit.
 *
 * ⚠️ **Et le JSON est écrit avec ses apostrophes doublées**, la seule façon
 * d'écrire une chaîne en SQL. Une carte dont un mot porte une apostrophe —
 * « l'Archer », demain, dans une traduction — casserait le fichier sans ça.
 */
export function cardSeed(cards: readonly CardOnDisk[]): string {
  const sorted = [...cards].sort((one, two) => one.id.localeCompare(two.id) || one.v - two.v);
  const lines = SCOPES_SEEDED.flatMap((scope) =>
    sorted.map((one) => `  ('${scope}', '${one.id}', ${one.v}, '${quoted(one.card)}'::jsonb)`),
  );
  return `${head(sorted)}insert into public.card (scope, id, v, body) values\n${lines.join(',\n')};\n`;
}

/** Une carte, prête à entrer dans une chaîne SQL. */
const quoted = (card: Card): string => JSON.stringify(card).replaceAll("'", "''");

/** Combien de cartes distinctes, pour que l'en-tête dise la vérité. */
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
