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
import { type LinePlayed, type MoveRecorded, checkedToAppend, moveRecorded, nextMoveNumber } from '@card/match-log';
import { idOfShipped } from './match-store-db';
import { type MatchListed, type SavedMatch, listedMatch } from './saved-match';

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
  /**
   * **Les parties livrées avec le jeu** — story 4.3. Elles sont finies, on
   * les regarde coup par coup, et rien ne peut y jouer : la base le refuse.
   *
   * ⚠️ **Deux listes, jamais un drapeau sur une liste commune.** La page en
   * fait deux cartes ; un drapeau obligerait chaque lecteur à refaire le tri,
   * et le premier qui l'oublierait montrerait les boutons d'écriture sur une
   * partie qu'on ne joue pas.
   */
  shipped(): Promise<readonly MatchListed[]>;
  /**
   * **Les parties de démonstration** — story 4.3.3. Marquées depuis la page,
   * dans cet environnement : on les regarde, on n'y joue plus.
   *
   * ⚠️ **Une question à elle, et pas `shipped()`.** Les deux listes se
   * montrent dans la même carte, mais ce qu'on en fait diffère : une
   * démonstration se démarque, se renomme et s'efface ; une partie livrée,
   * non. Les mélanger dans la porte obligerait chaque appelant à refaire le
   * tri — et le premier qui l'oublierait proposerait d'effacer la partie du
   * §11 du PRD.
   */
  demos(): Promise<readonly MatchListed[]>;
  /** **Efface une partie, et ses coups avec elle.** */
  forget(id: string): Promise<void>;
};

/**
 * **Tous les noms déjà portés** — les parties qu'on joue **et** les
 * démonstrations.
 *
 * ⚠️ **Elle existe à cause d'une régression** *(4.3.3, relecture passe 2,
 * constat 10)*. `listed()` écarte les démonstrations depuis cette story, et
 * c'est elle que `checkedToRename` recevait : le refus de nom en double,
 * posé à la 4.3.4, était devenu **aveugle aux démonstrations** — renommer une
 * partie du nom d'une démonstration passait. Mesuré sur la vraie base.
 *
 * ⚠️ **Deux requêtes, et seulement pour les deux verbes qui posent un nom** —
 * `rename-game` et `demo-game`. Les deux points d'entrée ne l'appellent que
 * là, parce que `show board` n'a que faire de la liste.
 */
export async function everyNameTaken(store: MatchStore): Promise<readonly MatchListed[]> {
  const [yours, shown] = await Promise.all([store.listed(), store.demos()]);
  return [...yours, ...shown];
}

/**
 * ### ⚠️ **`MOVES`, `movesIn` et `moveWritten` sont partis le 2026-12-01**
 * *(4.3, relecture constat 8)*
 *
 * Ils lisaient et écrivaient `moves.jsonl`, un objet JSON par ligne. Le
 * fichier n'existe plus : un coup est une ligne de `match_move`. Les trois
 * n'avaient plus d'appelant qu'en test — du code qui ne prouvait plus que
 * lui-même.
 */

/**
 * ### ⚠️ **Le support FICHIER a été retiré le 2026-12-01** — story 4.3
 *
 * `matchesInFiles()` vivait ici. L'utilisateur l'a tranché : *« on va
 * transférer les parties dans la base je ne veux plus de fichier en local »*.
 *
 * Ce qu'on y perd, dit franchement : **jouer un coup demande maintenant que la
 * base tourne**, donc Docker. C'était la raison d'être de ce support à la
 * story 4.2, et on revient dessus sciemment.
 *
 * Restent deux supports : la **base**, et la **mémoire** — qui n'est pas un
 * faux-semblant pour les tests, mais le support d'une partie en cours côté
 * serveur.
 */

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
export function matchesHeld(
  comesWithTheGame: readonly SavedMatch[] = [],
  /**
   * **L'horloge, et on peut la donner** *(relecture du 2026-12-05, constat
   * 2)*. Sans ce paramètre, la date de naissance ne pouvait être comparée à
   * aucune valeur écrite en clair : la comparaison des deux supports l'écartait
   * donc, et plus rien ne disait qu'ils y mettent la même chose. Une horloge
   * donnée rend la date comparable, et les deux supports se confrontent entier.
   */
  now: () => string = () => new Date().toISOString(),
): MatchStore {
  const kept = new Map<string, SavedMatch>();
  // **Quand chaque partie est née** — la base le sait par `created_at`, et
  // cette porte doit répondre comme elle *(4.3.4)*.
  const born = new Map<string, string>();
  // **Ce que le jeu apporte** (4.3) : gardé à part, comme la base le garde à
  // part — `listed()` montre vos parties, `shipped()` celles-là.
  const given = new Map(comesWithTheGame.map((one) => [one.id, one]));
  // ⚠️ **Une partie livrée porte une date aussi** *(relecture du 2026-12-05,
  // constat 8)* : la base la lit dans `created_at` de sa ligne, et cette porte
  // répondait sans date — donc la carte « partie de démonstration » montrait
  // une date avec la base et aucune avec la mémoire.
  for (const one of comesWithTheGame) born.set(one.id, now());
  const played = new Map<string, MoveRecorded[]>();

  return {
    async keep(saved) {
      if (!born.has(saved.id)) born.set(saved.id, now());
      kept.set(saved.id, saved);
    },
    async append(id, move) {
      const moves = played.get(id) ?? [];
      checkedToAppend(move, moves.length);
      moves.push(move);
      played.set(id, moves);
    },
    async read(id) {
      // ⚠️ **Une partie livrée se lit aussi par son nom** *(recette du
      // 2026-12-03)*, parce que c'est ce qu'on tape — `--from mate-in-nine`.
      // La base le fait depuis le 2026-12-01, par `asked()` ; cette porte-ci
      // ne le faisait pas, alors que son métier est de **répondre comme la
      // base**. Un test de la page ne pouvait donc pas ouvrir une partie
      // livrée comme un joueur l'ouvre.
      return kept.get(id) ?? given.get(id) ?? given.get(idOfShipped(id));
    },
    async moves(id) {
      return played.get(id) ?? [];
    },
    async list() {
      return [...kept.keys()].sort();
    },
    async listed() {
      // ⚠️ **Les démonstrations n'y sont pas** (4.3.3) : elles ont leur
      // question, comme les parties livrées ont la leur.
      return [...kept.keys()]
        .filter((id) => kept.get(id)?.demo !== true)
        .sort()
        .map((id) => listedMatch(id, JSON.stringify({ ...kept.get(id), born: born.get(id) })));
    },
    async demos() {
      return [...kept.keys()]
        .filter((id) => kept.get(id)?.demo === true)
        .sort()
        .map((id) => listedMatch(id, JSON.stringify({ ...kept.get(id), born: born.get(id) })));
    },
    async shipped() {
      return [...given.values()].map((one) => listedMatch(one.id, JSON.stringify({ ...one, born: born.get(one.id) })));
    },
    async forget(id) {
      if (!kept.has(id)) throw new Error(`no match is called ${id}`);
      kept.delete(id);
      born.delete(id);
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
