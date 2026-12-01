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
  type HeldInMatch,
  type MatchListed,
  type PositionSeen,
  type SavedMatch,
  type Standing,
  answer,
  checkedToWrite,
  contextOnDisk,
  forgetPosition,
  heldInMatch,
  keepCursor,
  keepFullReplay,
  appendAll,
  matchesInFiles,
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
  /**
   * **La main et la pioche de chaque camp**, pour la partie dont la dernière
   * ligne a parlé — story 4.1.5. La page en fait des pastilles qu'on clique
   * pour ouvrir la carte.
   *
   * ⚠️ **Elles ne sont JAMAIS cherchées dans le texte imprimé.** Y retrouver
   * `snare` et `bolt` voudrait dire que la page apprenne la forme des phrases
   * du paquet : `bolt` se ferait attraper au milieu d'un refus ou d'un
   * identifiant de pièce, et le jour où une phrase change les pastilles
   * disparaîtraient **en silence**.
   *
   * ⚠️ **Et elles portent le nom de leur partie** : un rejeu ne parle pas de
   * celle que la page a ouverte.
   *
   * Absentes avant qu'une ligne ait été jouée, comme la fenêtre est vide avant
   * qu'une ligne ait été jouée.
   */
  readonly inHand?: HeldInMatch;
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
export async function play(words: readonly string[]): Promise<Simulation> {
  const now = simulationNow();
  if (words.length === 0) return { ...now, text: 'type a line, as in lower endTurn', failed: true };

  try {
    const done = words[0] === REPLAY ? onReplay(words.slice(1)) : await onMatch(words);
    return { ...simulationNow(), ...done };
  } catch (error) {
    // ⚠️ **Pas de second cas, et c'est voulu.** Tout ce qui est jeté ici est
    // une `Error` : le paquet n'en jette pas d'autre, et `JSON.parse` jette une
    // `SyntaxError`, qui en est une. Un `error instanceof Error ? … : …` ajoute
    // une branche qu'aucun test ne peut atteindre — du code mort, dans un dépôt
    // à 100 %. Et `String(error)` ne ferait pas l'affaire : il rendrait
    // « Error: there is no match called… », là où la commande imprime le
    // message nu, et la page doit répondre **mot pour mot** comme elle.
    return { ...now, text: (error as Error).message, failed: true, ...stillHeld(words, now) };
  }
}

/**
 * **Ce que le panneau des cartes garde quand la ligne a été refusée** (4.1.5).
 *
 * Une ligne refusée ne change aucune partie : celle dont elle parlait est
 * toujours là, et son panneau n'a aucune raison de clignoter. Sans ça, une
 * faute de frappe l'effaçait jusqu'à la ligne suivante — **trouvé à la recette
 * à la main du 2026-10-30**, en tapant `replay show`, qui veut `show board`.
 *
 * La partie est celle que la ligne nomme, et pour une ligne de rejeu celle que
 * le rejeu montre.
 */
function stillHeld(words: readonly string[], now: Simulation): { inHand?: HeldInMatch } {
  // **Et au coup où le rejeu s'est arrêté**, pas à la fin de la partie
  // *(2026-10-31)* : sans `at`, une faute de frappe pendant un rejeu faisait
  // sauter le panneau à la main de la dernière prise de main — treize cartes
  // au lieu de quatre, sous une étiquette juste. Vu contre le serveur.
  const replaying = words[0] === REPLAY ? now.replay : undefined;
  // `play` a déjà rendu la main sur une ligne sans aucun mot, donc il y en a un.
  const id = replaying?.id ?? (words[0] as string);
  const inHand = heldInMatch(id, contextOnDisk(nameForNow(), randomInt(0, 2 ** 32)), replaying?.at);
  return inHand === undefined ? {} : { inHand };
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
async function onMatch(words: readonly string[]): Promise<{
  text: string;
  began?: string;
  removed?: string;
  inHand?: HeldInMatch;
}> {
  const done = answer(words, contextOnDisk(nameForNow(), randomInt(0, 2 ** 32)));

  // **La même porte que `scripts/match.ts`, au même endroit** (4.1.7) : avant
  // la première écriture. En oublier une des deux laisserait le défaut
  // silencieux dans la moitié de l'application.
  checkedToWrite(words, done, replaysOnDisk());

  // ⚠️ **PAR LA PORTE, comme le terminal** (4.2, relecture du 2026-11-30,
  // constat 4). Avant, cette page écrivait la partie avec `keepMatch` et
  // n'ajoutait **aucun coup au témoin** : une partie commencée au terminal puis
  // continuée ici voyait son `moves.jsonl` décrocher en silence de
  // `match.json`, et le rejeu aurait crié au loup sur une partie saine.
  const store = matchesInFiles();
  if (done.match !== undefined) {
    await store.keep(done.match);
    if (done.lines !== undefined) await appendAll(store, done.match.id, done.lines, new Date().toISOString());
  }
  if (done.removed !== undefined) await store.forget(done.removed);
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
    ...(done.held === undefined ? {} : { inHand: done.held }),
  };
}

/** Une ligne de `npm run replay`, jouée et gardée. */
function onReplay(words: readonly string[]): { text: string; inHand?: HeldInMatch } {
  const done = replayAnswer(words, replayingOnDisk());
  if (done.wrote !== undefined) keepFullReplay(done.wrote.id, done.wrote.log, done.wrote.data);
  if (done.cursor !== undefined) keepCursor(done.cursor.id, done.cursor.at);
  return { text: done.text, ...(done.held === undefined ? {} : { inHand: done.held }) };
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
export type { HeldInMatch, MatchListed, PositionSeen, SavedMatch, Standing };
