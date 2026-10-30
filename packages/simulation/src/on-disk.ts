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
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import defaultRules from '@card/rules/default.json';
import type { Rules } from '@card/engine';
import { type CardStore, cardsOnDisk } from './card-store';
import {
  cardsInPlayAt,
  matchesAt,
  positionAt,
  positionToWriteAt,
  positionsAt,
  positionsToWriteAt,
  replayAt,
  replayRoots,
  replaysToWriteAt,
  simulationHome,
} from './home';
import {
  CURSOR,
  type Context,
  type MatchListed,
  type PositionSeen,
  type SavedPosition,
  type Standing,
  checkedToBeHere,
  checkedToErase,
  checkedToForget,
  listedMatch,
  seenPosition,
  standingOf,
  FULL_DATA,
  FULL_LOG,
  LOG,
  type Replaying,
  type SavedMatch,
  freeName,
  openCursor,
} from './saved-match';

/** Les réglages d'une partie de simulation : ceux du PRD, en données. */
export const RULES = defaultRules as Rules;

/**
 * **Toutes les cartes, lues du disque** — `packages/cards/<carte>/<version>.json`.
 *
 * ⚠️ **Relu à chaque appel, et ce n'est pas un oubli.** La décision D8 dit
 * « chargé au démarrage », et ce qu'elle règle est que les trois méthodes du
 * store rendent des **valeurs** : `answer()` reste synchrone. Garder le
 * catalogue dans une variable de module serait faux ici pour deux raisons —
 * `CARD_SIMULATION` change d'un test à l'autre, et la recette de la story écrit
 * un `archer/2.json` **pendant** la session et attend qu'il soit vu. Trente-huit
 * petits fichiers, à côté des fichiers de partie qu'une ligne lit déjà.
 */
export const theCards = (): CardStore => cardsOnDisk();

/** Le nom qu'une partie neuve porte : la date, et un numéro si deux tombent ensemble. */
export const nameForNow = (): string =>
  freeName(new Date().toISOString().replace(/[:.]/g, '-'), (id) => existsSync(matchesAt(id)));

/**
 * **Le journal d'une partie, où qu'elle soit** — la sienne d'abord, une partie
 * de référence ensuite (4.1.7).
 *
 * ⚠️ **`matches/` passe devant, et c'est la raison de l'ordre** : une partie à
 * soi ne doit **jamais** être masquée par une du dépôt. L'inverse laisserait
 * une référence commitée voler l'identifiant d'une partie qu'on vient de
 * jouer.
 *
 * Une seule closure, donnée aux deux contextes — celui de `answer()` et celui
 * de `replayAnswer()` — pour que les deux commandes ne puissent pas trouver
 * des parties différentes.
 */
const readMatch = (id: string): string =>
  existsSync(matchesAt(id, LOG)) ? readFileSync(matchesAt(id, LOG), 'utf8') : readFileSync(replayAt(id, LOG), 'utf8');

/**
 * **Le curseur du rejeu : UN fichier, à la racine de la simulation** (4.1.7).
 *
 * ⚠️ **Il a quitté le dossier de la partie**, parce qu'une partie de référence
 * vit dans un dossier **commité** : y poser un signet salissait `git status` à
 * chaque `replay --from`. Le détail est sur `CURSOR`, dans `saved-match.ts`.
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
export const contextOnDisk = (now: string, seed: number): Context => ({
  rules: RULES,
  store: theCards(),
  inPlay: JSON.parse(readFileSync(cardsInPlayAt(), 'utf8')),
  readPosition: (name: string) => readFileSync(positionAt(name), 'utf8'),
  // Les situations déjà écrites, pour que `save-as` refuse un nom pris sans
  // avoir lui-même à toucher le disque (4.1.3).
  positions: positionsOnDisk(),
  read: readMatch,
  now,
  seed,
});

/** Le journal d'une partie, posé sur le disque. */
export function keepMatch(saved: SavedMatch): void {
  mkdirSync(matchesAt(saved.id), { recursive: true });
  writeFileSync(matchesAt(saved.id, LOG), `${JSON.stringify(saved, undefined, 2)}\n`);
}

/**
 * **Les parties sur le disque** : un dossier qui porte un journal, et aucun
 * autre. La plus récente en dernier, puisque leur nom est leur date.
 */
export function matchesOnDisk(): readonly string[] {
  const where = matchesAt();
  if (!existsSync(where)) return [];
  return readdirSync(where, { withFileTypes: true })
    .filter((one) => one.isDirectory())
    .map((one) => one.name)
    .filter((id) => existsSync(matchesAt(id, LOG)))
    .sort();
}

/** Un fichier d'une partie, ou rien s'il n'y en a pas. */
export const fileOfMatch = (id: string, name: string): string | undefined =>
  existsSync(matchesAt(id, name)) ? readFileSync(matchesAt(id, name), 'utf8') : undefined;

/** Le contexte que `replayAnswer()` attend, rempli depuis le disque. */
export const replayingOnDisk = (): Replaying => ({
  rules: RULES,
  cursor: openCursor(existsSync(cursorAt()) ? readFileSync(cursorAt(), 'utf8') : undefined),
  read: readMatch,
  store: theCards(),
});

/** Les deux fichiers que `full` écrit. */
export function keepFullReplay(id: string, log: string, data: unknown): void {
  mkdirSync(matchesAt(id), { recursive: true });
  writeFileSync(matchesAt(id, FULL_LOG), log);
  writeFileSync(matchesAt(id, FULL_DATA), `${JSON.stringify(data, undefined, 2)}\n`);
}

/**
 * **Le curseur du rejeu : un fichier, écrit par-dessus** (4.1.7).
 *
 * Il n'y a **plus rien à effacer**. La version d'avant parcourait les parties
 * pour retirer les autres curseurs, parce qu'il y en avait un par dossier ;
 * un seul fichier rend le « un rejeu à la fois » structurel au lieu de le
 * fabriquer à la main.
 *
 * ⚠️ **Et il ne va jamais dans le dossier d'une partie.** Celui d'une
 * référence est commité : un signet y ferait un `git status` sale à chaque
 * `replay --from`.
 */
export function keepCursor(id: string, at: number): void {
  mkdirSync(simulationHome(), { recursive: true });
  writeFileSync(cursorAt(), `${JSON.stringify({ id, at })}\n`);
}

/**
 * **Une partie gardée comme référence du dépôt** — `keep-as`, et rien d'autre.
 *
 * `flag: 'wx'` est la ceinture qu'aucun appelant ne peut contourner, même en
 * sautant `answer()` : ces fichiers sont commités, donc on ne les écrase
 * jamais. Le refus propre, lui, est dans `checkedToWrite`.
 */
export function keepReference(saved: SavedMatch): void {
  mkdirSync(replaysToWriteAt(saved.id), { recursive: true });
  writeFileSync(replaysToWriteAt(saved.id, LOG), `${JSON.stringify(saved, undefined, 2)}\n`, { flag: 'wx' });
}

/**
 * **Les parties de référence, par leur nom** — les deux dossiers réunis, celui
 * du détour d'abord (4.1.7).
 *
 * ⚠️ **Aucun garde-fou sur l'existence du dossier**, comme pour
 * `positionsOnDisk()` : `replays/` est **commité dans le paquet**, donc le
 * second dossier de `replayRoots()` est toujours là. Le premier, celui du
 * détour, peut manquer — d'où le `try` de `foldersIn`, qui rend une liste vide.
 */
export function replaysOnDisk(): readonly string[] {
  const names = new Set<string>();
  for (const root of replayRoots()) {
    for (const name of foldersIn(root)) if (existsSync(join(root, name, LOG))) names.add(name);
  }
  return [...names].sort();
}

/** Les dossiers d'un dossier — rien du tout si le dossier n'est pas là. */
function foldersIn(root: string): readonly string[] {
  try {
    return readdirSync(root, { withFileTypes: true })
      .filter((one) => one.isDirectory())
      .map((one) => one.name);
  } catch {
    return [];
  }
}

/**
 * **Les parties de référence, telles que la seconde carte de la page les
 * montre.**
 *
 * ⚠️ **Lu sans garde-fou, contrairement à `fileOfMatch`** : `replaysOnDisk()`
 * vient de vérifier que chacun de ces journaux est là. Un
 * `existsSync(…) ? … : undefined` serait une branche qu'aucun test ne peut
 * atteindre — du code mort, dans un dépôt à 100 %. `listedMatch`, lui, ne croit
 * rien de ce qu'il lit : un fichier abîmé donne quand même une ligne.
 */
export const referencesListedOnDisk = (): readonly MatchListed[] =>
  replaysOnDisk().map((name) => listedMatch(name, readFileSync(replayAt(name, LOG), 'utf8')));

/**
 * **Une partie effacée : son dossier entier, et rien d'autre, jamais** (4.1.3).
 *
 * `checkedToForget` est la porte étroite : l'identifiant doit être un nom que
 * `matchesOnDisk()` liste **lui-même**. `..`, `.`, `a/b` et un chemin absolu
 * sont des chaînes, et aucune n'est un de ces noms — donc **aucune traversée de
 * chemin ne peut effacer quoi que ce soit**, quoi que le navigateur poste.
 */
export function forgetMatch(id: string): void {
  checkedToForget(id, matchesOnDisk());
  rmSync(matchesAt(id), { recursive: true, force: true });
}

/**
 * **Une situation de départ effacée** — son fichier, et rien d'autre.
 *
 * Deux portes étroites, et les deux comptent :
 *
 * | | |
 * |---|---|
 * | `checkedToErase` | le nom doit être un de ceux que le dossier liste **lui-même** — aucune traversée de chemin |
 * | `checkedToBeHere` | le fichier doit être là où **cette exécution écrit**, jamais dans le paquet quand `CARD_SIMULATION` détourne ailleurs |
 *
 * La seconde est ce qui empêche un agent d'effacer une situation **commitée**
 * du dépôt depuis son bac à sable. Sans détour, le paquet **est** le dossier
 * d'écriture, et l'utilisateur efface bien la sienne.
 */
export function forgetPosition(name: string): void {
  checkedToErase(name, positionsOnDisk());
  const where = positionToWriteAt(name);
  checkedToBeHere(name, existsSync(where));
  rmSync(where);
}

/**
 * **Une situation de départ, posée sur le disque — et jamais par-dessus une
 * autre.**
 *
 * `flag: 'wx'` est une ceinture qu'aucun appelant ne peut contourner, même en
 * sautant `answer()`. Le refus propre, lui, est dans `savedAs`, contre
 * `Context.positions` : celui-ci est le dernier filet.
 */
export function keepPosition(name: string, written: SavedPosition): void {
  // ⚠️ **Le dossier du DÉTOUR, pas celui du paquet.** `positionsAt()` retombe
  // sur le paquet, donc il créait un dossier qui existe déjà pendant que
  // l'écriture visait un dossier qui, lui, n'existait pas. Attrapé par le test
  // de `keepPosition` — ENOENT, au premier essai.
  mkdirSync(positionsToWriteAt(), { recursive: true });
  writeFileSync(positionToWriteAt(name), `${JSON.stringify(written, undefined, 2)}\n`, { flag: 'wx' });
}

/** Où le rejeu en est, ou rien du tout — ce que la page affiche et grise. */
export const standingOnDisk = (): Standing | undefined => standingOf(replayingOnDisk());

/** Les parties, telles qu'une liste les montre : leur nom libre et leur nombre de coups. */
export const matchesListedOnDisk = (): readonly MatchListed[] =>
  matchesOnDisk().map((id) => listedMatch(id, fileOfMatch(id, LOG)));

/** Les situations de départ, résumées — et une qui ne se lit pas ne fait pas tomber la liste. */
export const positionsSeenOnDisk = (): readonly PositionSeen[] =>
  positionsOnDisk().map((name) => seenPosition(name, readFileSync(positionAt(name), 'utf8')));

/** Les situations de départ commitées, par leur nom — ce que la page met dans son menu. */
export function positionsOnDisk(): readonly string[] {
  // ⚠️ **Aucun garde-fou sur l'existence du dossier**, contrairement à
  // `matchesOnDisk()`. `positions/` est **commité dans le paquet**, et
  // `positionsAt()` y retombe quand le détour n'en a pas : il est donc toujours
  // là. Un `if (!existsSync(…)) return []` serait une branche qu'aucun test ne
  // peut atteindre. Les parties, elles, n'existent pas avant la première.
  return readdirSync(positionsAt())
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.replace(/\.json$/, ''))
    .sort();
}
