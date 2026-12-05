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
 * `scripts/match.ts`, qui ne porte aucune logique.
 *
 * ⚠️ **Et nulle part ailleurs** *(relecture du 2026-12-03, constat 30)* : ce
 * commentaire disait « et dans la route de `/simulation` », et c'était faux —
 * `grep pino apps/web` ne rend rien. La page ne journalise pas encore, et le
 * jour où elle le fera, c'est ce fichier-ci qui décidera quoi écrire.
 *
 * ⚠️ **Et ce fichier n'importe pas pino.** Il ne connaît que la forme d'une
 * ligne. C'est ce qui permet de le mesurer sans rien installer, et ce qui
 * laissera changer d'outil sans toucher à ce qui décide.
 */
import type { Answer } from './saved-match';
import { START_GAME, START_GAME_FROM } from './verbs';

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
 * qui ne dit pas de quoi elle parle ne sert à rien le jour où on cherche la
 * partie de x contre y parmi dix mille autres — c'est précisément la question
 * à laquelle cette story répond. Une ligne qui ne nomme **rien** n'est donc
 * pas écrite.
 *
 * ⚠️ **Mais une ligne peut parler d'un début de partie** *(4.3.1, relecture
 * passe 1, constat 7)*. Une écriture ratée est le seul `warn` de ce fichier, et
 * le seul échec qu'on sache provoquer aujourd'hui est `delete-position` sur un
 * début livré avec le jeu : la base le refuse. Tant que ce fichier ne
 * connaissait que `match`, cet échec ne laissait **aucune** ligne.
 *
 * **Alors il y a deux champs, et jamais aucun des deux** : `match` pour une
 * partie, `Note.start` pour un début. ⚠️ **Et pas un seul champ pour les deux**
 * *(tranché par la relecture, passe 2)* : un `match` qui vaudrait
 * `armies-deployed` ferait mentir la définition même de ce champ, et le dépôt
 * sépare `match` et `match_start` partout ailleurs — un concept, un mot. C'est
 * `says` qui dit ce qui s'est passé ; ce sont ces deux champs qui disent **de
 * quoi**.
 */
export type Note = {
  readonly level: Level;
  /** La partie dont la ligne parle. Absente **seulement** si `Note.start` est là. */
  readonly match?: string;
  /** Le début de partie dont la ligne parle (4.3.1). Absent **seulement** si `match` est là. */
  readonly start?: string;
  readonly says: string;
  /** La ligne tapée, quand il y en a une. */
  readonly typed?: string;
  /** Ce qui n'a pas marché, pour une ligne `warn`. */
  readonly why?: string;
};

/** Une partie vient de naître — `start-game` et `start-game-from`, et elles seules. */
export const BEGAN = 'match began';
export const PLAYED = 'match played';
/**
 * ⚠️ **Une ligne qui change la partie sans rien jouer** — `rename-game`, et le
 * déploiement d'une pioche. Le journal disait « match played » pour un
 * renommage *(relecture du 2026-11-30, constat 14)*, alors que ce fichier
 * promet « une partie a avancé ». Ce qui les sépare est une donnée : les coups
 * que la ligne a joués.
 */
export const CHANGED = 'match changed';
export const FORGOTTEN = 'match forgotten';
export const NOT_KEPT = 'match not kept';
/** **Et un début de partie qu'on n'a pas réussi à garder ou à effacer** (4.3.1). */
export const NOT_KEPT_START = 'start of a match not kept';

/**
 * **Ce qu'une ligne tapée laisse au journal** — rien, ou une ligne par fait.
 *
 * Elle lit la réponse, jamais le disque : c'est la réponse qui dit ce qui a
 * été décidé, et le point d'entrée n'a plus qu'à imprimer.
 *
 * **Quatre faits, et pas un de plus** : une partie est née, une partie a
 * avancé, une partie a changé sans avancer, une partie a été effacée.
 * *(Il y en avait cinq jusqu'à la 4.3.1 — « une partie a été gardée comme
 * référence », avec le verbe `keep-as`.)* **Un affichage n'en laisse aucune**
 * — `show` et `where` ne changent rien, et une ligne par consultation noierait
 * les autres.
 *
 * ⚠️ **Et elle n'écrit jamais `Note.start`** : un début de partie écrit ou effacé ne
 * laisse pas de ligne `info`, parce que la règle de la story est que le journal
 * sert à retrouver **une partie** parmi dix mille. Le seul endroit où `Note.start`
 * apparaît est le `warn` d'une écriture ratée — `startNotKept`.
 */
export function notesFor(words: readonly string[], done: Answer): readonly Note[] {
  const notes: Note[] = [];
  if (done.match !== undefined) {
    const says = began(words) ? BEGAN : nothingPlayed(done) ? CHANGED : PLAYED;
    notes.push({ level: INFO, match: done.match.id, says, typed: typedIn(words, done.match.id) });
  }
  if (done.removed !== undefined) notes.push({ level: INFO, match: done.removed, says: FORGOTTEN });
  return notes;
}

/** Les deux verbes qui créent une partie — les seuls. */
const began = (words: readonly string[]): boolean => words[0] === START_GAME || words[0] === START_GAME_FROM;

/** Cette ligne a-t-elle joué un coup ? Une liste vide est un « rien joué ». */
const nothingPlayed = (done: Answer): boolean => done.lines === undefined || done.lines.length === 0;

/**
 * **La ligne tapée, sans l'identifiant qui la commence.**
 *
 * Toute commande sauf `start-game` et `start-game-from` commence par l'identifiant de sa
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
export const notKept = (id: string, why: unknown): Note => ({ match: id, ...failed(NOT_KEPT, why) });

/**
 * **Un début de partie qu'on n'a pas réussi à garder ou à effacer** (4.3.1).
 *
 * Elle porte `Note.start`, jamais `Note.match` : ce sont deux choses différentes, dans
 * deux tables différentes. Le seul échec qu'on sache provoquer aujourd'hui est
 * `delete-position` sur un début livré avec le jeu, que la base refuse.
 */
export const startNotKept = (name: string, why: unknown): Note => ({ start: name, ...failed(NOT_KEPT_START, why) });

/** Ce que les deux `warn` ont en commun : la gravité, ce qui s'est passé, pourquoi. */
const failed = (says: string, why: unknown): Omit<Note, 'match' | 'start-game'> => ({
  level: WARN,
  says,
  why: why instanceof Error ? why.message : String(why),
});
