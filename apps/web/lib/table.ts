/**
 * **La table de jeu, côté serveur** — story 4.1.1.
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
  answer,
  contextOnDisk,
  keepCursor,
  keepFullReplay,
  keepMatch,
  matchesNamed,
  matchesOnDisk,
  nameForNow,
  positionsOnDisk,
  replayAnswer,
  replayingOnDisk,
  type SavedMatch,
} from '@card/simulation';
import { REPLAY, beginsAMatch } from './table-line';

/** Une partie, telle que la liste de la page la montre. */
export type MatchOnTable = {
  readonly id: string;
  /** Combien de lignes y ont été jouées — ce que la liste affiche à droite. */
  readonly played: number;
};

/** Ce que la page reçoit à chaque échange : le texte, et de quoi se redessiner. */
export type Table = {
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
  readonly matches: readonly MatchOnTable[];
  /** Les situations de départ commitées, pour le menu du bouton. */
  readonly positions: readonly string[];
  /** La partie que la ligne a créée, s'il y en a une — la page l'ouvre. */
  readonly began?: string;
  /** Le dossier des parties, pour que la page dise où elles vivent. */
  readonly where: string;
};

/** Combien de lignes une partie gardée porte, sans faire confiance à son contenu. */
function playedIn(id: string): number {
  try {
    const held = JSON.parse(readLog(id)) as { played?: readonly unknown[] };
    return Array.isArray(held.played) ? held.played.length : 0;
  } catch {
    // Un journal abîmé reste dans la liste : c'est en l'ouvrant qu'on veut le
    // message du moteur, pas en affichant la liste.
    return 0;
  }
}

/** Le journal d'une partie, par le même chemin que la commande. */
const readLog = (id: string): string => contextOnDisk('', 0).read(id);

/** L'état de la table, sans rien jouer — ce que la page demande en s'ouvrant. */
export function tableNow(): Table {
  const matches = [...matchesOnDisk()].reverse().map((id) => ({ id, played: playedIn(id) }));
  return { text: '', failed: false, matches, positions: [...positionsOnDisk()], where: matchesNamed() };
}

/**
 * **Une ligne, jouée.**
 *
 * Les mots sont ceux du terminal, à l'identique. Un refus n'est pas une panne :
 * la commande casse par une exception, et on rend son message comme la commande
 * l'imprime sur sa sortie d'erreur.
 */
export function play(words: readonly string[]): Table {
  const now = tableNow();
  if (words.length === 0) return { ...now, text: 'type a line, as in lower endTurn', failed: true };

  try {
    const done =
      words[0] === REPLAY ? onReplay(words.slice(1)) : onMatch(words);
    return { ...tableNow(), ...done };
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
 * **Les mots qui décident sont dans `lib/table-line.ts`**, que le composant lit
 * aussi — ce fichier-ci touche au disque, donc le navigateur ne peut pas
 * l'importer. Une liste, deux lecteurs.
 */
export { REPLAY } from './table-line';

/** Une ligne de `npm run match`, jouée et gardée. */
function onMatch(words: readonly string[]): { text: string; began?: string } {
  const done = answer(words, contextOnDisk(nameForNow(), randomInt(0, 2 ** 32)));
  if (done.match === undefined) return { text: done.text };

  keepMatch(done.match);
  // Une partie neuve est celle que la ligne a nommée elle-même : `start` et
  // `start-from` sont les deux seuls verbes qui en créent une.
  const began = beginsAMatch(words) ? done.match.id : undefined;
  return began === undefined ? { text: done.text } : { text: done.text, began };
}

/** Une ligne de `npm run replay`, jouée et gardée. */
function onReplay(words: readonly string[]): { text: string } {
  const done = replayAnswer(words, replayingOnDisk());
  if (done.wrote !== undefined) keepFullReplay(done.wrote.id, done.wrote.log, done.wrote.data);
  if (done.cursor !== undefined) keepCursor(done.cursor.id, done.cursor.at);
  return { text: done.text };
}

/** Ce que le type `SavedMatch` nomme, réexporté pour la route. */
export type { SavedMatch };
