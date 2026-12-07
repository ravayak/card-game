/**
 * **Le disque, lu et écrit une seule fois pour tout le monde.**
 *
 * `answer()` et `replayAnswer()` sont des fonctions pures : on leur donne un
 * `Context`, elles rendent du texte. **Ce fichier est le seul qui fabrique ce
 * contexte depuis le disque**, et c'est tout ce qu'il fait.
 *
 * ⚠️ **Pourquoi ici et non dans chaque appelant.** La story 4.1.1 disait que
 * le point d'entrée et la route web liraient le disque chacun de son côté.
 * Écrit comme ça, les mêmes vingt lignes existaient deux fois — et c'est
 * exactement la divergence que la décision de la story interdit : *« Pas de
 * sources discordantes et pas de risques de deltas entre 2 dossiers qui font
 * la même chose. »* Le contexte **reste injecté** : `answer(args, context)`
 * n'a pas changé d'un caractère, et un test lui donne toujours le sien.
 *
 * Ce que les appelants gardent : lire `process.argv` ou le corps d'une requête,
 * imprimer ou rendre une réponse, et le code de sortie.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import defaultRules from '@card/rules/default.json';
import type { Rules } from '@card/engine';
import type { CardStore } from './card-store';
import { cardsInPlayAt, simulationHome } from './home';
import {
  CURSOR,
  type Context,
  type Replaying,
  openCursor,
} from './saved-match';

/** Les réglages d'une partie de simulation : ceux du PRD, en données. */
export const RULES = defaultRules as Rules;

/**
 * **Le curseur du rejeu : UN fichier, à la racine de la simulation** (4.1.7).
 *
 * ⚠️ **Il a quitté le dossier de la partie** parce qu'à la 4.1.7 une partie
 * livrée avec le jeu vivait dans un dossier **commité** : y poser un signet
 * salissait `git status` à chaque `replay --from`. *(Ce dossier n'existe plus
 * depuis la 4.3.1 ; le signet unique reste, c'est la forme la plus simple.)*
 * Le détail est sur `CURSOR`, dans `saved-match.ts`.
 *
 * ⚠️ **Et il tombe donc à la racine du paquet, qui n'est PAS ignorée par
 * git** — d'où une ligne `packages/simulation/replay.json` dans `.gitignore`,
 * posée le 2026-10-30. Sans elle, cette story **dégradait** le code d'avant :
 * l'ancien curseur vivait dans `matches/`, que git ignore depuis la 3.8.1, et
 * le neuf salissait `git status` à chaque rejeu — exactement ce que le §2 de
 * la story voulait éviter. Relevé par la relecture, qui l'a mesuré.
 *
 * **Exportée pour qu'un test demande à git**, et non à une chaîne recopiée :
 * c'est ce chemin-là qu'on donne à `git check-ignore`.
 */
export const cursorAt = (): string => join(simulationHome(), CURSOR);

/**
 * **Le contexte que `answer()` attend**, rempli depuis le disque.
 *
 * La graine est **donnée**, jamais tirée ici : le moteur n'importe rien, pas
 * même `crypto` (ADR-18), et c'est celui qui commence la partie qui la fournit.
 */
export const contextOnDisk = (now: string, seed: number, cards: CardStore): Context => ({
  rules: RULES,
  // ⚠️ **Les cartes sont DONNÉES, elles ne sont plus lues ici** *(4.4)*. Elles
  // viennent de la base, et une lecture en base est asynchrone là où ce
  // contexte est synchrone : c'est l'appelant qui l'attend, comme il attend
  // déjà la partie nommée et les débuts de partie. Sans ce paramètre, une
  // seule ligne de ce fichier suffisait à rouvrir `packages/cards/` à
  // l'exécution, et le critère 2 de la story ne se prouvait plus.
  store: cards,
  inPlay: JSON.parse(readFileSync(cardsInPlayAt(), 'utf8')),
  // ⚠️ **Trois choses que l'APPELANT pose** *(4.3)* : les débuts de partie et
  // la partie nommée viennent de la base, chargés avant d'appeler `answer()`,
  // qui est synchrone. Ce qu'on met ici n'est jamais lu — c'est `overStore` et
  // les deux lignes qui le suivent qui les remplacent — mais le type les
  // exige, et une fonction qui casse dit mieux que rien qu'on s'est trompé.
  readPosition: (name: string) => {
    throw new Error(`the start of a match ${name} is handed in by the caller, never read here`);
  },
  positions: [],
  shippedPositions: [],
  read: (id: string) => {
    throw new Error(`the match ${id} is handed in by the caller, never read here`);
  },
  now,
  seed,
});

/** Le contexte que `replayAnswer()` attend, rempli depuis le disque. */
export const replayingOnDisk = (cards: CardStore): Replaying => ({
  rules: RULES,
  cursor: openCursor(existsSync(cursorAt()) ? readFileSync(cursorAt(), 'utf8') : undefined),
  read: (id: string) => {
    throw new Error(`the match ${id} is handed in by the caller, never read here`);
  },
  store: cards,
});


/**
 * **Le curseur du rejeu : un fichier, écrit par-dessus** (4.1.7).
 *
 * Il n'y a **plus rien à effacer**. La version d'avant parcourait les parties
 * pour retirer les autres curseurs, parce qu'il y en avait un par dossier ;
 * un seul fichier rend le « un rejeu à la fois » structurel au lieu de le
 * fabriquer à la main.
 *
 * ⚠️ **Et il n'y a plus de dossier d'une partie du tout** *(4.3, 4.3.1)* : une
 * partie est une ligne de la base. À la 4.1.7, celui d'une partie livrée était
 * **commité**, et un signet dedans salissait `git status` à chaque
 * `replay --from` — c'est pour ça que le signet est à la racine, et il y reste.
 */
export function keepCursor(id: string, at: number): void {
  mkdirSync(simulationHome(), { recursive: true });
  writeFileSync(cursorAt(), `${JSON.stringify({ id, at })}\n`);
}
