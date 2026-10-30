/**
 * **La simulation, côté serveur** — story 4.1.1.
 *
 * Le navigateur ne lit pas le disque, et les parties sont des fichiers. Donc
 * la page envoie la ligne qu'on a tapée, et ce fichier-ci fait pour elle ce
 * que `scripts/match.ts` fait pour le terminal : il répond, et il garde.
 *
 * ⚠️ **Il n'écrit aucun verbe et aucune règle.** `answer()` et
 * `replayAnswer()` sont dans `@card/simulation`, et c'est le même code que la
 * ligne de commande appelle, à la lettre. Si une ligne de logique de jeu
 * apparaît ici, la story est ratée.
 *
 * ⚠️ **Il tourne sur le serveur, jamais dans le navigateur** : il touche au
 * disque, par le paquet. La route qui l'appelle est la frontière.
 */
import { randomInt } from 'node:crypto';
import {
  type MatchListed,
  type PositionSeen,
  type SavedMatch,
  type Standing,
  answer,
  checkedToWrite,
  contextOnDisk,
  forgetMatch,
  forgetPosition,
  keepCursor,
  keepFullReplay,
  keepMatch,
  keepPosition,
  keepReference,
  matchesListedOnDisk,
  matchesNamed,
  nameForNow,
  positionsSeenOnDisk,
  referencesListedOnDisk,
  replayAnswer,
  replayingOnDisk,
  replaysOnDisk,
  standingOnDisk,
} from '@card/simulation';
import { REPLAY, beginsAMatch } from './simulation-line';

/** Ce que la page reçoit à chaque échange : le texte, et de quoi se redessiner. */
export type Simulation = {
  /** Ce que la commande aurait imprimé — refus compris. */
  readonly text: string;
  /**
   * **Vrai quand la commande n'a pas pu prendre la ligne du tout** — ce qu'elle
   * aurait imprimé sur sa sortie d'erreur, avec un code de sortie 1 : un verbe
   * qu'elle ne connaît pas, une partie qui n'existe pas, un journal abîmé.
   *
   * ⚠️ **Le refus du MOTEUR n'est pas ça.** Jouer `upper endTurn` quand c'est
   * à `lower` sort en 0 au terminal, imprime `refused endTurn by upper: it is
   * not upper to play` suivi du plateau, **et la ligne est enregistrée dans le
   * journal de la partie** — mesuré le 2026-10-25. C'est une réponse, pas une
   * panne, et elle arrive donc dans `text` comme toutes les autres.
   */
  readonly failed: boolean;
  /** Les parties sur le disque, la plus récente en premier. */
  readonly matches: readonly MatchListed[];
  /**
   * **Les parties de référence du dépôt**, par leur nom (4.1.7) — on les
   * rejoue, on n'y joue pas.
   *
   * ⚠️ **Deux listes, et jamais un drapeau sur une liste commune.** La page en
   * fait deux cartes ; un drapeau obligerait chaque lecteur à refaire le tri,
   * et le premier qui l'oublierait montrerait les boutons d'écriture sur une
   * partie commitée.
   */
  readonly references: readonly MatchListed[];
  /**
   * Les situations de départ commitées, **résumées** — ce que la page montre au
   * survol. Tout y est calculé du fichier, rien n'y est écrit, et une situation
   * illisible porte la phrase de la commande au lieu de faire tomber la page.
   */
  readonly positions: readonly PositionSeen[];
  /**
   * **Où le rejeu en est** — absent quand aucun n'est ouvert, ce qui est l'état
   * normal. `at === 0` grise *back*, `at === played` grise *next* et *end*.
   */
  readonly replay?: Standing;
  /** La partie que la ligne a créée, s'il y en a une — la page l'ouvre. */
  readonly began?: string;
  /** La partie que la ligne a effacée, s'il y en a une — la page la referme. */
  readonly removed?: string;
  /** Le dossier des parties, pour que la page dise où elles vivent. */
  readonly where: string;
};

/**
 * L'état de la simulation, sans rien jouer — ce que la page demande en s'ouvrant.
 *
 * ⚠️ **Il ne compte et ne résume plus rien lui-même** (4.1.3). Lire un journal
 * sans lui faire confiance et compter les pièces d'une position sont le métier
 * du paquet, pas celui de l'application : la ligne de commande veut les mêmes
 * réponses.
 */
export function simulationNow(): Simulation {
  const replay = standingOnDisk();
  return {
    text: '',
    failed: false,
    matches: [...matchesListedOnDisk()].reverse(),
    // **Par leur nom, pas à l'envers** : un nom n'est pas une horloge, donc le
    // plus récent ne veut rien dire ici.
    references: [...referencesListedOnDisk()],
    positions: [...positionsSeenOnDisk()],
    ...(replay === undefined ? {} : { replay }),
    where: matchesNamed(),
  };
}

/**
 * **Une ligne, jouée.**
 *
 * Les mots sont ceux du terminal, à l'identique. Un refus n'est pas une panne :
 * la commande casse par une exception, et on rend son message comme la commande
 * l'imprime sur sa sortie d'erreur.
 */
export function play(words: readonly string[]): Simulation {
  const now = simulationNow();
  if (words.length === 0) return { ...now, text: 'type a line, as in lower endTurn', failed: true };

  try {
    const done =
      words[0] === REPLAY ? onReplay(words.slice(1)) : onMatch(words);
    return { ...simulationNow(), ...done };
  } catch (error) {
    // ⚠️ **Pas de second cas, et c'est voulu.** Tout ce qui est jeté ici est
    // une `Error` : le paquet n'en jette pas d'autre, et `JSON.parse` jette une
    // `SyntaxError`, qui en est une. Un `error instanceof Error ? … : …` ajoute
    // une branche qu'aucun test ne peut atteindre — du code mort, dans un dépôt
    // à 100 %. Et `String(error)` ne ferait pas l'affaire : il rendrait
    // « Error: there is no match called… », là où la commande imprime le
    // message nu, et la page doit répondre **mot pour mot** comme elle.
    return { ...now, text: (error as Error).message, failed: true };
  }
}

/**
 * **Les mots qui décident sont dans `lib/simulation-line.ts`**, que le composant lit
 * aussi — ce fichier-ci touche au disque, donc le navigateur ne peut pas
 * l'importer. Une liste, deux lecteurs.
 */
export { REPLAY } from './simulation-line';

/**
 * Une ligne de `npm run match`, jouée et gardée.
 *
 * ⚠️ **C'est ici qu'on touche au disque, et nulle part ailleurs.** `answer()`
 * est pure : elle dit ce qu'il faudrait écrire ou effacer, et ces trois lignes
 * le font — exactement comme `scripts/match.ts` les fait de son côté.
 */
function onMatch(words: readonly string[]): { text: string; began?: string; removed?: string } {
  const done = answer(words, contextOnDisk(nameForNow(), randomInt(0, 2 ** 32)));

  // **La même porte que `scripts/match.ts`, au même endroit** (4.1.7) : avant
  // la première écriture. En oublier une des deux laisserait le défaut
  // silencieux dans la moitié de l'application.
  checkedToWrite(words, done, replaysOnDisk());

  if (done.match !== undefined) keepMatch(done.match);
  if (done.removed !== undefined) forgetMatch(done.removed);
  if (done.wrote !== undefined) keepPosition(done.wrote.name, done.wrote.written);
  if (done.erased !== undefined) forgetPosition(done.erased);
  if (done.kept !== undefined) keepReference(done.kept);

  // Une partie neuve est celle que la ligne a nommée elle-même : `start` et
  // `start-from` sont les deux seuls verbes qui en créent une.
  const began = done.match !== undefined && beginsAMatch(words) ? done.match.id : undefined;
  return {
    text: done.text,
    ...(began === undefined ? {} : { began }),
    ...(done.removed === undefined ? {} : { removed: done.removed }),
  };
}

/** Une ligne de `npm run replay`, jouée et gardée. */
function onReplay(words: readonly string[]): { text: string } {
  const done = replayAnswer(words, replayingOnDisk());
  if (done.wrote !== undefined) keepFullReplay(done.wrote.id, done.wrote.log, done.wrote.data);
  if (done.cursor !== undefined) keepCursor(done.cursor.id, done.cursor.at);
  return { text: done.text };
}

/**
 * Ce que les types du paquet nomment, réexportés pour la route et pour la page.
 *
 * ⚠️ **Aucun n'est redéfini ici.** `MatchListed` portait un second nom —
 * `MatchOnTable` — jusqu'au renommage du 2026-10-27 : deux noms pour une
 * partie telle que la liste la montre, alors que `listedMatch` est le seul
 * lecteur et qu'il sert trois appelants, la liste, le compte que `delete`
 * imprime, et la page.
 */
export type { MatchListed, PositionSeen, SavedMatch, Standing };
