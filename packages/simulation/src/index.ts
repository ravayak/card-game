/**
 * **Ce que le paquet expose** — et rien d'autre : il réexporte ses fichiers.
 *
 * Deux sortes de choses sortent d'ici :
 *
 * - **ce qui calcule** — `answer()`, `replayAnswer()`, et tout ce qu'ils
 *   emploient. Des fonctions pures : on leur donne un `Context`, elles rendent
 *   du texte. C'est ce que la ligne de commande et la route web appellent
 *   toutes les deux ;
 * - **où sont les fichiers** — `simulationHome()` et ce qui en découle. Le
 *   paquet dit **où** ; ce sont le point d'entrée et la route web qui
 *   **lisent** (story 4.1.1) ;
 * - **ce qu'on peut taper** — `VERBS` et `ENGINE_WORDS`, que la page lit pour
 *   dessiner son mémo, et sur quoi `saved-match.ts` compose ses refus (4.1.3).
 *
 * ⚠️ **`verbs.ts` n'importe que le moteur**, pour qu'un composant serveur
 * puisse lire cette liste sans entraîner `node:fs` avec elle.
 */
export * from './card-store';
export * from './verbs';
export * from './home';
export * from './actions';
export * from './board-views';
export * from './saved-match';
export * from './on-disk';
export * from './match-store';
export * from './notes';
export * from './store-chosen';
export * from './match-store-db';
export * from './card-store-db';
export * from './connection';
export * from './drift';
export * from './store-open';
export * from './start-store';
