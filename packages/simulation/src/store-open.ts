/**
 * **Ouvrir la porte que le choix désigne** — story 4.2.2.
 *
 * `storeChosen()` lit `--store` et `--scope` ; ce fichier-ci en fait un
 * `MatchStore`, et rend à `answer()` de quoi lire la partie qu'on a chargée.
 *
 * ## ⚠️ Pourquoi ça ne vit ni dans `scripts/` ni dans `apps/web`
 *
 * Les trois appelants en ont besoin : `npm run match`, `npm run replay`, et la
 * page `/simulation`. C'était écrit **deux fois** à la story 4.2, dans les deux
 * commandes ; la page en aurait fait une troisième copie. Une règle du dépôt le
 * dit déjà — un verbe de la simulation vit dans `packages/simulation`, jamais
 * ailleurs.
 *
 * ## ⚠️ La partie est chargée AVANT `answer()`
 *
 * Lire la base est asynchrone ; `answer()` et `replayAnswer()` sont synchrones
 * et doivent le rester — c'est ce qui garde la ligne de commande, la route web
 * et tous leurs tests simples. Donc on charge **la** partie que la ligne nomme,
 * et on la rend par un lecteur synchrone qui ne connaît qu'elle.
 */
import { createClient } from '@supabase/supabase-js';

import { connectionIn, type Env } from './connection';
import { type MatchStore, matchesInFiles } from './match-store';
import { type SupabaseLike, matchesInDatabase, rowsInSupabase } from './match-store-db';
import { type Chosen, type Scope, DATABASE } from './store-chosen';
import { START, START_FROM } from './verbs';
import type { SavedMatch } from './saved-match';

/**
 * **La porte que le support choisi ouvre.**
 *
 * ⚠️ **Une conversion, et une seule dans tout le dépôt.** Le type du client
 * Supabase porte quatre paramètres génériques et TypeScript renonce à le
 * comparer à `SupabaseLike` — « type instantiation is excessively deep ». Ce
 * que ce client doit savoir faire est éprouvé à part, contre un client
 * d'essai, dans `match-store-db.test.ts`.
 */
export function storeOpened(chosen: Chosen, env: Env, version: string): MatchStore {
  if (chosen.store !== DATABASE) return matchesInFiles();
  const { url, key } = connectionIn(env);
  const client = createClient(url, key) as unknown as SupabaseLike;
  return matchesInDatabase(rowsInSupabase(client), chosen.scope as Scope, version);
}

/**
 * **La partie que la ligne nomme**, ou rien quand elle en crée une.
 *
 * Toute ligne sauf `start` et `start-from` commence par l'identifiant de sa
 * partie *(3.8.4)* — c'est ce qui permet de la charger avant `answer()`.
 */
export const namedInLine = (words: readonly string[], references: readonly string[] = []): string | undefined => {
  const first = words[0];
  if (first === undefined || first === START || first === START_FROM) return undefined;
  // ⚠️ **Une partie livrée avec le jeu ne se demande JAMAIS à la base** : elle
  // vit dans un fichier commité, et son nom n'est pas un identifiant de base.
  // Sans ça, l'ouvrir pendant qu'on a choisi la base donnait une erreur brute
  // de Postgres — *« invalid input syntax for type uuid: "mate-in-nine" »*,
  // vu à l'écran le 2026-12-01.
  return references.includes(first) ? undefined : first;
};

/**
 * **Où les parties vivent, en une phrase** — ce que la page imprime sous sa
 * liste, et ce qu'un refus nomme quand il n'a pas trouvé la partie.
 */
export const keptInBase = (scope: Scope): string => `the database — ${scope}`;

/**
 * **Le contexte, avec la base derrière quand c'est elle qu'on a choisie.**
 *
 * Il sert aux deux formes — celui d'`answer()` et celui de `replayAnswer()` —
 * parce que les deux ne portent qu'une chose en commun : `read`. Avec les
 * fichiers, rien n'est remplacé : le chemin d'origine passe par `checkedLog`,
 * qui dit **quel** fichier n'est pas lisible, et lire deux fois la même partie
 * par deux chemins retirerait ce message.
 */
export function overStore<T extends { readonly read: (id: string) => string; readonly keptIn?: string | undefined }>(
  chosen: Chosen,
  disk: T,
  named: string | undefined,
  loaded: SavedMatch | undefined,
  references: readonly string[] = [],
): T {
  if (chosen.store !== DATABASE) return disk;
  return {
    ...disk,
    // **Et le refus dit la base, pas un dossier** (4.2.2). Envoyer quelqu'un
    // fouiller `packages/simulation/matches/` pour une partie qui vit en base
    // lui ferait douter d'un identifiant qui est juste.
    keptIn: keptInBase(chosen.scope as Scope),
    read: (id: string) => {
      // **Une partie livrée avec le jeu se lit dans son fichier**, quel que
      // soit le support choisi : elle est commitée, et la base ne la porte
      // pas. Voir `namedInLine`.
      if (references.includes(id)) return disk.read(id);
      if (loaded === undefined || id !== named) throw new Error(`no match is called ${id} in ${chosen.scope as Scope}`);
      return JSON.stringify(loaded);
    },
  };
}
