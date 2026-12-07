/**
 * **Ouvrir la porte que le choix désigne** — story 4.2.2.
 *
 * `storeChosen()` lit `--scope` ; ce fichier-ci en fait un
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

import type { CardStore } from './card-store';
import { cardsInDatabase } from './card-store-db';
import { connectionIn, type Env } from './connection';
import type { MatchStore } from './match-store';
import { type SupabaseLike, matchesInDatabase, rowsInSupabase } from './match-store-db';
import type { Chosen, Scope } from './store-chosen';
import { START_GAME, START_GAME_FROM } from './verbs';
import type { SavedMatch } from './saved-match';
import { type StartStore, type StartsInHand, inHandOf, startsInDatabase } from './start-store';
import { idOfShipped } from './match-store-db';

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
  const { url, key } = connectionIn(env);
  const client = createClient(url, key) as unknown as SupabaseLike;
  return matchesInDatabase(rowsInSupabase(client), chosen.scope, version);
}

/**
 * **Les cartes de cet environnement** — story 4.4.
 *
 * ⚠️ **Elle existe pour la même raison que `storeOpened`** : trois appelants
 * en ont besoin — les deux commandes et les pages —, et ouvrir un client
 * Supabase à trois endroits ferait trois façons de le configurer.
 */
export async function cardsOpened(chosen: Chosen, env: Env): Promise<CardStore> {
  const { url, key } = connectionIn(env);
  return await cardsInDatabase(rowsInSupabase(createClient(url, key) as unknown as SupabaseLike), chosen.scope);
}

/**
 * **La partie que la ligne nomme**, ou rien quand elle en crée une.
 *
 * Toute ligne sauf `start-game` et `start-game-from` commence par l'identifiant de sa
 * partie *(3.8.4)* — c'est ce qui permet de la charger avant `answer()`.
 */
export const namedInLine = (words: readonly string[]): string | undefined =>
  words[0] === START_GAME || words[0] === START_GAME_FROM || words[0] === undefined ? undefined : words[0];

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
): T {
  return {
    ...disk,
    // **Et le refus dit la base, pas un dossier** (4.2.2). Envoyer quelqu'un
    // fouiller un dossier pour une partie qui vit en base lui ferait douter
    // d'un identifiant qui est juste.
    keptIn: keptInBase(chosen.scope),
    read: (id: string) => {
      if (loaded === undefined || id !== named) throw new Error(`no match is called ${id} in ${chosen.scope}`);
      return JSON.stringify(loaded);
    },
  };
}

/**
 * **Tout ce qu'une page ou une commande doit ouvrir** — story 4.3.
 *
 * Les parties, les débuts de partie, et les débuts **chargés d'avance** parce
 * que `answer()` est synchrone et que lire la base ne l'est pas.
 */
export async function simulationOpened(
  chosen: Chosen,
  env: Env,
  version: string,
): Promise<{ store: MatchStore; starts: StartStore; held: StartsInHand; cards: CardStore }> {
  const { url, key } = connectionIn(env);
  const rows = rowsInSupabase(createClient(url, key) as unknown as SupabaseLike);
  const starts = startsInDatabase(rows, chosen.scope);
  // ⚠️ **Les cartes AUSSI** *(4.4)* : c'était la dernière chose que les
  // appelants lisaient sur le disque, et une seule ouverture les sert tous.
  const [all, cards] = await Promise.all([starts.all(), cardsInDatabase(rows, chosen.scope)]);
  return { store: matchesInDatabase(rows, chosen.scope, version), starts, held: inHandOf(all), cards };
}

/**
 * **Les parties livrées avec le jeu, sous les deux noms qu'on peut taper.**
 *
 * La base les range sous une empreinte calculée ; **on les tape par leur nom**
 * — `mate-in-nine`. La porte qui refuse d'écrire dessus compare ce qui a été
 * tapé à cette liste : sans le nom dedans, jouer sur une partie livrée passait
 * la porte et n'était arrêté qu'en base, par un message qui montre l'empreinte
 * au lieu du nom *(relecture du 2026-12-01, bloquant 2)*.
 */
export function shippedAsTyped(words: readonly string[], shipped: readonly string[]): readonly string[] {
  // ⚠️ **Tous les mots, pas seulement le premier.** Le nom d'une partie livrée
  // se tape devant la ligne — `mate-in-nine lower endTurn` —, et le regarder
  // partout ne coûte rien : la liste ne sert qu'à `includes`, donc un nom qui
  // y figurerait deux fois ne change aucune réponse. *(Elle portait un « et
  // s'il n'y en a aucun ? » jusqu'à la 4.3.1 ; il n'était atteignable que par
  // `keep-as`, qui est supprimé.)*
  return [...shipped, ...words.filter((word) => shipped.includes(idOfShipped(word)))];
}
