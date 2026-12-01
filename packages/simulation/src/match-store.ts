/**
 * **Où les parties sont gardées** — la porte de la story 4.2.
 *
 * Le dépôt a déjà résolu cette question pour les cartes, à la story 4.1.4 :
 * `CardStore` est une porte, et derrière c'est un dossier aujourd'hui, une
 * table demain. **Aucun appelant ne construit de chemin de fichier.** C'est
 * l'[ADR-20](../../../Docs/architecture.md).
 *
 * On fait pareil pour les parties :
 *
 * ```
 *   npm run match  ·  /simulation  ·  demain le serveur
 *                       ↓
 *                  MatchStore
 *                  ↙        ↘
 *       des fichiers       la base
 * ```
 *
 * ## Pourquoi les fichiers restent derrière la porte
 *
 * Aujourd'hui `npm run match` et toute la suite de tests tournent **sans rien
 * installer**. Si la base devenait obligatoire, il faudrait Docker et
 * `supabase start` pour jouer un coup. La porte laisse le choix, et c'est ce
 * qui garde le dépôt jouable par n'importe qui — un agent compris.
 *
 * ## ⚠️ Pourquoi elle est asynchrone, là où `CardStore` est synchrone
 *
 * `CardStore` a été gardé synchrone exprès *(tranché le 2026-10-27)* : il
 * charge tout le catalogue au démarrage, et c'est ce qui laisse `answer()`
 * synchrone. **Une écriture en base, elle, ne peut pas l'être** : le client
 * Supabase rend une promesse, et aucune astuce ne la rend immédiate.
 *
 * Ça ne contamine pas `answer()`, parce que **ce n'est pas `answer()` qui
 * écrit**. L'enchaînement est celui que la story décrit : le programme répond
 * au joueur, **puis** il garde. L'écriture est hors du chemin de la réponse,
 * donc son attente ne se voit pas en jouant.
 *
 * ## Deux choses gardées, jamais une seule
 *
 * - **la mise en place**, écrite une fois à la naissance de la partie ;
 * - **un coup**, qui **s'ajoute**. Il ne réécrit rien, donc un programme coupé
 *   en plein coup garde tous les précédents.
 *
 * C'est la correction d'un défaut de Duelyst, mesuré dans
 * [l'étude](../../../planning-artifacts/etude-journalisation-jeu-deploye.md) :
 * ils n'enregistraient qu'à chaque **fin de tour**, donc un serveur qui tombait
 * perdait le tour entier.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { type LinePlayed, type MoveRecorded, checkedToAppend, moveRecorded, nextMoveNumber } from '@card/match-log';
import { matchesAt, matchesNamed } from './home';
import { type MatchListed, type SavedMatch, LOG, listedMatch } from './saved-match';
import { forgetMatch, keepMatch, matchesListedOnDisk, matchesOnDisk } from './on-disk';

/**
 * **La porte.** Sept questions, et pas une de plus — c'est tout ce dont jouer,
 * rejouer, lister et effacer ont besoin. *(Six jusqu'à la 4.2.2, qui ajoute
 * `listed` : sans elle, choisir la base ne changeait que l'écriture, et la
 * page proposait des parties qu'elle ne savait plus ouvrir.)*
 */
export type MatchStore = {
  /** **Garde la mise en place** d'une partie : sa naissance. */
  keep(saved: SavedMatch): Promise<void>;
  /**
   * **Ajoute un coup.** Son numéro doit être le suivant — ni un déjà pris, ni
   * un qui laisse un trou.
   */
  append(id: string, move: MoveRecorded): Promise<void>;
  /** **La partie**, ou rien si personne ne la garde. */
  read(id: string): Promise<SavedMatch | undefined>;
  /** **Ses coups**, dans l'ordre où ils ont été joués. */
  moves(id: string): Promise<readonly MoveRecorded[]>;
  /** **Les identifiants des parties gardées**, du plus ancien au plus récent. */
  list(): Promise<readonly string[]>;
  /**
   * **Les parties telles qu'une liste les montre** : leur nom libre, et
   * combien de coups elles portent — story 4.2.2.
   *
   * ⚠️ **Ce n'est pas `list()` plus une lecture par partie.** La base y répond
   * d'une seule requête, là où lire chaque partie en ferait une par ligne. Et
   * c'est la page qui en a besoin : sans elle, choisir la base ne changerait
   * rien à ce que la liste déroulante montre.
   */
  listed(): Promise<readonly MatchListed[]>;
  /** **Efface une partie, et ses coups avec elle.** */
  forget(id: string): Promise<void>;
};

/**
 * **Le fichier des coups**, à côté de la mise en place.
 *
 * ⚠️ **Un objet JSON par ligne, et le fichier s'ouvre en ajout.** Un tableau
 * JSON demanderait de relire tout le fichier, d'y pousser le coup et de le
 * réécrire en entier : un programme coupé pendant cette réécriture perdrait
 * **la partie entière**, qui est exactement ce que cette story veut éviter.
 * Une ligne ajoutée au bout ne touche pas celles d'avant.
 */
export const MOVES = 'moves.jsonl';

/**
 * **Les coups lus dans un texte** — et une ligne illisible se dit, avec son
 * numéro de ligne.
 *
 * Pure, donc mesurable sans écrire un fichier : c'est elle que les deux
 * supports partagent, et c'est elle qui décide ce qu'un fichier de coups est.
 */
export function movesIn(text: string | undefined): readonly MoveRecorded[] {
  if (text === undefined) return [];
  return text
    .split('\n')
    .map((line, i) => ({ line: line.trim(), at: i + 1 }))
    .filter(({ line }) => line.length > 0)
    .map(({ line, at }) => {
      try {
        return JSON.parse(line) as MoveRecorded;
      } catch {
        throw new Error(`line ${at} of ${MOVES} is not a move: a move is one JSON object per line`);
      }
    });
}

/** Une ligne, telle qu'on l'écrit. */
export const moveWritten = (move: MoveRecorded): string => `${JSON.stringify(move)}\n`;

/**
 * **La porte, tenue par des fichiers** : `matches/<id>/match.json` pour la mise
 * en place, `matches/<id>/moves.jsonl` pour les coups.
 *
 * Elle réemploie ce que le dépôt écrivait déjà avant cette story — `keepMatch`,
 * `matchesOnDisk`, `forgetMatch` — pour qu'une partie gardée par la porte soit
 * **le même fichier** que celle qu'une commande écrivait hier. Sans ça les
 * parties d'avant la 4.2 ne se liraient plus.
 */
export function matchesInFiles(): MatchStore {
  const movesOf = (id: string): readonly MoveRecorded[] =>
    movesIn(existsSync(matchesAt(id, MOVES)) ? readFileSync(matchesAt(id, MOVES), 'utf8') : undefined);

  return {
    async keep(saved) {
      keepMatch(saved);
    },
    async append(id, move) {
      checkedToAppend(move, movesOf(id).length);
      mkdirSync(matchesAt(id), { recursive: true });
      appendFileSync(matchesAt(id, MOVES), moveWritten(move));
    },
    async read(id) {
      if (!existsSync(matchesAt(id, LOG))) return undefined;
      return JSON.parse(readFileSync(matchesAt(id, LOG), 'utf8')) as SavedMatch;
    },
    async moves(id) {
      return movesOf(id);
    },
    async list() {
      return matchesOnDisk();
    },
    async listed() {
      return matchesListedOnDisk();
    },
    async forget(id) {
      forgetMatch(id);
    },
  };
}

/**
 * **La porte, tenue en mémoire** — sans disque et sans base.
 *
 * ⚠️ **Ce n'est pas un faux-semblant pour les tests.** C'est ce qui rend la
 * porte mesurable sans rien installer, et c'est le support du serveur quand une
 * partie est en cours : la story
 * [« les parties en cours survivent au serveur »](../../../implementation-artifacts/STORY-les-parties-en-cours-survivent-au-serveur.md)
 * part de là.
 *
 * Elle refuse exactement ce que les deux autres refusent, et c'est le point :
 * trois supports qui se comportent pareil, ou la porte ne sert à rien.
 */
export function matchesHeld(): MatchStore {
  const kept = new Map<string, SavedMatch>();
  const played = new Map<string, MoveRecorded[]>();

  return {
    async keep(saved) {
      kept.set(saved.id, saved);
    },
    async append(id, move) {
      const moves = played.get(id) ?? [];
      checkedToAppend(move, moves.length);
      moves.push(move);
      played.set(id, moves);
    },
    async read(id) {
      return kept.get(id);
    },
    async moves(id) {
      return played.get(id) ?? [];
    },
    async list() {
      return [...kept.keys()].sort();
    },
    async listed() {
      return [...kept.keys()].sort().map((id) => listedMatch(id, JSON.stringify(kept.get(id))));
    },
    async forget(id) {
      if (!kept.has(id)) throw new Error(`no match is called ${id}: look in ${matchesNamed()}/`);
      kept.delete(id);
      played.delete(id);
    },
  };
}

/**
 * **Les coups d'une ligne tapée, ajoutés à la partie** — numérotés ici, à
 * l'heure que l'hôte donne.
 *
 * ⚠️ **Le comptage vit à UN seul endroit.** Il faut, pour chaque coup, un
 * numéro d'un de plus que ce qui est gardé ; le faire dans chaque point
 * d'entrée donnerait deux comptages qui peuvent se décaler, et un décalage
 * laisse un trou que rien ne signale au rejeu.
 *
 * ⚠️ **Et l'heure est la même pour tous les coups d'une ligne.** Celle du
 * moment où la ligne a été tapée : `consecrate:white,endTurn` est **un** geste
 * du joueur, et prétendre que les deux coups sont arrivés à deux
 * millisecondes serait une précision inventée.
 */
export async function appendAll(
  store: MatchStore,
  id: string,
  lines: readonly LinePlayed[],
  at: string,
): Promise<void> {
  let kept = (await store.moves(id)).length;
  for (const line of lines) {
    kept = nextMoveNumber(kept);
    await store.append(id, moveRecorded(line, kept, at));
  }
}
