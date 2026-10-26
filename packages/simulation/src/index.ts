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
 *   **lisent** (story 4.1.1).
 */
export * from './home';
export * from './actions';
export * from './board-views';
export * from './saved-match';
export * from './on-disk';
