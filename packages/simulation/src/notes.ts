/**
 * **Le journal technique** — ce qu'un programme qui joue imprime pour qu'on
 * puisse le dépanner, story 4.2.
 *
 * ## Ce que c'est, et ce que ce n'est pas
 *
 * Ce ne sont **pas les parties**. Une partie est une donnée : elle est gardée
 * sans limite, par `MatchStore`. Le journal technique est l'autre moitié, et
 * l'asymétrie est volontaire — c'est celle que
 * [l'étude](../../../planning-artifacts/etude-journalisation-jeu-deploye.md)
 * relève chez Duelyst :
 *
 * | | Combien de lignes | Combien de temps on les garde |
 * |---|---|---|
 * | **une partie** | une par coup | **sans limite** |
 * | **le journal technique** | cent fois plus | quelques jours |
 *
 * Donc le journal technique **s'imprime**, et l'hébergeur l'affiche. Il ne va
 * pas en base.
 *
 * ## ⚠️ Pourquoi ce fichier existe, alors que pino fait tout
 *
 * pino met en forme des lignes et les imprime. **Il ne décide pas quoi
 * écrire** — et c'est la seule chose qui demande à être jugée par un test.
 * Décider vit donc ici, dans un fichier mesuré ; appeler pino vit dans
 * `scripts/match.ts` et dans la route de `/simulation`, qui ne portent aucune
 * logique.
 *
 * ⚠️ **Et ce fichier n'importe pas pino.** Il ne connaît que la forme d'une
 * ligne. C'est ce qui permet de le mesurer sans rien installer, et ce qui
 * laissera changer d'outil sans toucher à ce qui décide.
 */
import type { Answer } from './saved-match';
import { START, START_FROM } from './verbs';

/** Les deux gravités. Un journal n'a pas besoin de plus. */
export const INFO = 'info';
export const WARN = 'warn';
export const LEVELS = [INFO, WARN] as const;
export type Level = (typeof LEVELS)[number];

/**
 * **Une ligne du journal technique.**
 *
 * ⚠️ **`match` n'est pas facultatif**, et c'est la règle que la story pose :
 * *« chaque message technique porte l'identifiant de la partie »*. Une ligne
 * qui ne dit pas de quelle partie elle parle ne sert à rien le jour où on
 * cherche la partie de x contre y parmi dix mille autres — c'est précisément
 * la question à laquelle cette story répond. Une ligne qui ne parle d'aucune
 * partie n'est donc **pas écrite**.
 */
export type Note = {
  readonly level: Level;
  readonly match: string;
  readonly says: string;
  /** La ligne tapée, quand il y en a une. */
  readonly typed?: string;
  /** Ce qui n'a pas marché, pour une ligne `warn`. */
  readonly why?: string;
};

/** Une partie vient de naître — `start` et `start-from`, et elles seules. */
export const BEGAN = 'match began';
export const PLAYED = 'match played';
/**
 * ⚠️ **Une ligne qui change la partie sans rien jouer** — `rename`, et le
 * déploiement d'une pioche. Le journal disait « match played » pour un
 * renommage *(relecture du 2026-11-30, constat 14)*, alors que ce fichier
 * promet « une partie a avancé ». Ce qui les sépare est une donnée : les coups
 * que la ligne a joués.
 */
export const CHANGED = 'match changed';
export const FORGOTTEN = 'match forgotten';
export const KEPT = 'match kept as a reference';
export const NOT_KEPT = 'match not kept';

/**
 * **Ce qu'une ligne tapée laisse au journal** — rien, ou une ligne par fait.
 *
 * Elle lit la réponse, jamais le disque : c'est la réponse qui dit ce qui a
 * été décidé, et le point d'entrée n'a plus qu'à imprimer.
 *
 * Cinq faits, et pas un de plus : une partie est née, une partie a avancé, une
 * partie a changé sans avancer, une partie a été effacée, une partie a été
 * gardée comme référence. **Un affichage n'en laisse aucune** — `show` et `where` ne
 * changent rien, et une ligne par consultation noierait les autres.
 */
export function notesFor(words: readonly string[], done: Answer): readonly Note[] {
  const notes: Note[] = [];
  if (done.match !== undefined) {
    const says = began(words) ? BEGAN : nothingPlayed(done) ? CHANGED : PLAYED;
    notes.push({ level: INFO, match: done.match.id, says, typed: typedIn(words, done.match.id) });
  }
  if (done.removed !== undefined) notes.push({ level: INFO, match: done.removed, says: FORGOTTEN });
  if (done.kept !== undefined) notes.push({ level: INFO, match: done.kept.id, says: KEPT });
  return notes;
}

/** Les deux verbes qui créent une partie — les seuls. */
const began = (words: readonly string[]): boolean => words[0] === START || words[0] === START_FROM;

/** Cette ligne a-t-elle joué un coup ? Une liste vide est un « rien joué ». */
const nothingPlayed = (done: Answer): boolean => done.lines === undefined || done.lines.length === 0;

/**
 * **La ligne tapée, sans l'identifiant qui la commence.**
 *
 * Toute commande sauf `start` et `start-from` commence par l'identifiant de sa
 * partie *(3.8.4)*. Le répéter dans la ligne alors que `match` le porte déjà
 * ferait deux fois le même mot dans chaque message.
 */
export const typedIn = (words: readonly string[], id: string): string =>
  (words[0] === id ? words.slice(1) : words).join(' ');

/**
 * **Une partie qu'on n'a pas réussi à garder** — dite au niveau `warn`.
 *
 * ⚠️ **Ce que « warn » veut dire dépend de qui écrit, et ce commentaire disait
 * le contraire de ce que le code fait** *(relecture du 2026-11-30, constat
 * 12)* :
 *
 * | Qui écrit | Ce qui se passe ensuite |
 * |---|---|
 * | **le serveur**, un jour | la partie continue : les deux joueurs ont déjà leur réponse, et leur retirer un coup qu'ils ont joué pour de bon serait pire |
 * | **une commande du terminal**, aujourd'hui | elle **échoue**, code de sortie 1. Personne n'a encore sa réponse, et un coup non écrit est un coup perdu que la commande suivante ne verrait pas |
 *
 * Dans les deux cas la ligne est la même : elle **dit** laquelle et pourquoi.
 * Ce qu'on fait après ne se décide pas ici.
 */
export const notKept = (id: string, why: unknown): Note => ({
  level: WARN,
  match: id,
  says: NOT_KEPT,
  why: why instanceof Error ? why.message : String(why),
});
