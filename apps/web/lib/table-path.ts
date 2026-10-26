/**
 * **La table de jeu ne demande pas de compte** — story 4.1.1.
 *
 * Le modèle Supabase renvoie vers la page de connexion **tout** ce qui n'est ni
 * `/`, ni `/login`, ni `/auth` (`lib/supabase/proxy.ts`, ligne 51). La table
 * est un outil de développement local, sur les fichiers du disque : elle n'a
 * pas d'utilisateur, et il n'y a rien à protéger.
 *
 * ⚠️ **Dans un module à part, et sans une ligne qui touche au disque.** Le
 * proxy tourne avant chaque requête ; importer `lib/table.ts` ici tirerait tout
 * `@card/simulation` — donc `node:fs` et les cinq fichiers de cartes — dans le
 * paquet du proxy.
 *
 * ⚠️ **Et la décision est ici, pas dans `proxy.ts`.** Même coupe que partout
 * ailleurs dans ce dépôt : le point d'entrée n'a pas de logique, et ce qui
 * décide est mesuré.
 */

/** La page de la table. */
export const TABLE = '/table';

/** La route qu'elle appelle. */
export const TABLE_ROUTE = '/api/table';

/**
 * Vrai pour la page de la table et pour sa route — **et pour rien d'autre**.
 *
 * ⚠️ **Deux égalités, jamais un `startsWith`.** La première version écrivait
 * `pathname.startsWith('/api/table')`, et laissait donc passer **sans session**
 * tout chemin commençant par ces mots : `/api/tablecloth` et `/api/table-admin`
 * répondaient 404 au lieu d'être renvoyés vers la connexion — mesuré contre un
 * serveur de production à la relecture de la 4.1.1. Aucun trou ce jour-là, ces
 * routes n'existant pas ; mais la première route `/api/table-…` écrite à
 * l'Epic 5 serait passée en silence.
 */
export const isTheTable = (pathname: string): boolean => pathname === TABLE || pathname === TABLE_ROUTE;
