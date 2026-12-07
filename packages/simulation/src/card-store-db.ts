/**
 * **Les cartes, lues dans la base** — story 4.4.
 *
 * Le pendant du store du disque, et la seconde implémentation de `CardStore` :
 * aucun appelant ne change, parce qu'aucun appelant ne construit de chemin de
 * fichier — c'est ce que l'ADR-20 promettait, et c'est ici qu'on l'encaisse.
 *
 * ## ⚠️ Asynchrone pour charger, synchrone pour répondre
 *
 * Le store reste **synchrone** *(décision D8 du 2026-10-27 : « le store reste
 * synchrone et charge tout le catalogue au démarrage »)*. Une lecture en base
 * ne l'est pas, donc la **fabrique** est asynchrone : elle lit la table une
 * fois, puis rend un `CardStore` ordinaire. C'est le même pli que pour les
 * parties — ce qui touche la base est attendu avant `answer()`, qui reste pur.
 *
 * ## ⚠️ Elle ne construit rien elle-même
 *
 * Le catalogue et les trois questions sont ceux de `card-store.ts`, partagés
 * mot pour mot avec le disque. Deux implémentations qui répondraient chacune à
 * leur façon seraient deux jeux de règles, et un test ne pourrait plus les
 * confronter.
 */
import type { Card } from '@card/engine';
import { type CardStore, type Catalogue, cardStore } from './card-store';
import type { Rows } from './match-store-db';
import type { Scope } from './store-chosen';

/** La table des cartes. */
export const CARD_TABLE = 'card';

/**
 * **Le catalogue d'un environnement, lu d'une seule requête.**
 *
 * ⚠️ **Une requête, pas une par carte.** `latest(ids)` suit les cartes qu'une
 * carte en amène, donc une lecture par identifiant ferait une requête par
 * maillon — et le nombre de maillons n'est pas connu d'avance.
 *
 * ⚠️ **Le numéro de version vient de la COLONNE**, jamais du corps. C'est la
 * même règle que sur le disque, où il est le nom du fichier : l'écrire aussi
 * dans le JSON ferait deux endroits qui peuvent se contredire.
 */
export async function cardsInDatabase(rows: Rows, scope: Scope): Promise<CardStore> {
  const found = await rows.select(CARD_TABLE, { scope });
  const catalogue = new Map<string, Map<number, Card>>();
  for (const row of found) {
    const id = row.id as string;
    const versions = catalogue.get(id) ?? new Map<number, Card>();
    catalogue.set(id, versions);
    versions.set(Number(row.v), row.body as Card);
  }
  return cardStore(catalogue as Catalogue);
}
