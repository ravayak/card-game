/**
 * **De quoi faire parler un test à la VRAIE base** — story 4.3.
 *
 * L'utilisateur l'a tranché le 2026-12-01 : *« c'est intolérable, il faut
 * réaliser des tests qui testent la vraie base »*. Avant ça, les tests qui
 * touchaient la base parlaient à une trentaine de lignes de TypeScript qui
 * rangeaient les lignes dans un tableau — et ce tableau ne connaissait aucune
 * des règles que Postgres impose, donc il acceptait ce qu'elle refuse.
 *
 * ## ⚠️ Ce fichier n'est pas du code du jeu
 *
 * Il ne sert qu'aux tests, et la mesure de couverture l'exclut pour cette
 * raison — comme elle exclut les points d'entrée des commandes. Il porte
 * `.testing.ts` pour que ça se voie dans son nom.
 *
 * ## ⚠️ Les tests du seed travaillent dans `prod`
 *
 * Le seed efface ce qu'il avait écrit avant de réécrire : c'est ce qui permet
 * de le relancer. Lancé dans `local` pendant qu'un autre test y travaille, il
 * emportait ce que celui-là venait d'écrire — mesuré le 2026-12-01, un test
 * rouge une fois sur deux. Ses tests à lui vont donc dans `prod`, que
 * personne d'autre n'emploie.
 *
 * ⚠️ **Et ce qu'il efface est devenu étroit** *(2026-12-02)* : `{ scope,
 * shipped: true }`, donc **ce qu'il a écrit lui-même** et rien d'autre. Tant
 * que le filtre était `{ scope }` seul, il emportait les débuts de partie que
 * l'utilisateur avait gardés avec `save-as` — c'est le bloquant 1 de la
 * troisième passe de relecture de la story 4.3.
 *
 * ## ⚠️ Un test n'efface jamais ce qu'il n'a pas écrit
 *
 * La base locale porte vos parties. Chaque test travaille donc sous **un nom
 * à lui**, tiré au hasard, et n'efface que ce qui le porte.
 */
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';

import { connectionIn } from './connection';
import { type Rows, type SupabaseLike, MATCH_TABLE, rowsInSupabase } from './match-store-db';
import { START_TABLE } from './start-store';
import { type Scope, LOCAL } from './store-chosen';

/** La vraie base locale, par les variables de `.env.local`. */
export function theBase(): Rows {
  const { url, key } = connectionIn(process.env);
  return rowsInSupabase(createClient(url, key) as unknown as SupabaseLike);
}

/** Un nom qu'aucun autre test ne porte — pour n'effacer que le sien. */
export const aNameOfItsOwn = (): string => `test-${randomUUID()}`;

/**
 * **Efface ce que ce test a écrit, et rien d'autre.**
 *
 * Les débuts de partie par leur nom, les parties par leur identifiant. Ce qui
 * n'est pas nommé ici survit — y compris les parties de l'utilisateur.
 */
export async function forgetWhatWasWritten(
  rows: Rows,
  what: { readonly starts?: readonly string[]; readonly matches?: readonly string[] },
  scope: Scope = LOCAL,
): Promise<void> {
  for (const name of what.starts ?? []) await rows.remove(START_TABLE, { name, scope });
  for (const id of what.matches ?? []) await rows.remove(MATCH_TABLE, { id, scope });
}
