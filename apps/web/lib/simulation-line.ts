/**
 * **Quelles lignes portent l'identifiant de la partie ouverte** — et lesquelles
 * ne le portent pas.
 *
 * La simulation dans le navigateur garde une partie ouverte, donc elle met
 * son identifiant **devant** ce qu'on tape : `lower endTurn` part comme
 * `<partie> lower endTurn`, et on n'a pas à recopier une date à chaque ligne.
 * C'est tout l'agrément de la page par rapport au terminal.
 *
 * **Mais trois verbes n'en veulent pas**, et pour deux raisons différentes :
 *
 * | La ligne | Pourquoi aucun identifiant |
 * |---|---|
 * | `start-game <position>` | elle **crée** la partie ; il n'y en a pas encore |
 * | `start-game-from <nom>` | la même chose, depuis un début de partie |
 * | `replay …` | le rejeu **n'est pas une partie** : il porte son propre curseur, et `--from` dit lui-même de quelle partie il part |
 *
 * ⚠️ **Trouvé par une recette à la main, le 2026-10-25, et par rien d'autre.**
 * Tapé dans le navigateur avec une partie ouverte, `replay --from <partie>`
 * partait comme `<partie> replay --from <partie>` et répondait *« not a side:
 * replay (expected lower or upper) »* : **les verbes du rejeu étaient
 * inatteignables depuis la page**, alors que la story les promet. Aucun test ne
 * pouvait le voir — tous appellent `play()` avec les mots **déjà construits**,
 * jamais la ligne telle qu'un joueur la tape. Les boutons, eux, marchaient :
 * ils disaient déjà *« pas d'identifiant »* à la main.
 *
 * ⚠️ **Ce fichier n'importe rien**, et c'est la condition de son existence : le
 * composant tourne dans le navigateur, donc il ne peut pas lire `lib/simulation.ts`,
 * qui touche au disque. Même coupe que `lib/no-account.ts` pour le proxy. Et
 * `lib/simulation.ts` lit **ces** constantes plutôt que les siennes, pour que les
 * deux moitiés ne puissent pas se contredire.
 */

/** Le premier mot qui envoie la ligne au rejeu plutôt qu'à la partie. */
export const REPLAY = 'replay';

/** Commencer une partie sur une position écrite à la main. */
export const START_GAME = 'start-game';

/**
 * **Effacer une partie** — le verbe que la fenêtre de toutes vos parties
 * envoie, une fois par partie cochée *(4.3.4)*.
 *
 * ⚠️ **Écrit ici et pas importé du paquet** : ce fichier est le seul que le
 * navigateur puisse lire, et `@card/simulation` touche au disque et à la
 * base. Un test confronte ces mots à ceux du paquet, pour que les deux
 * listes ne puissent pas se séparer.
 */
export const DELETE_GAME = 'delete-game';

/** Commencer une partie sur un début de partie que la base garde. */
export const START_GAME_FROM = 'start-game-from';

/**
 * **Marquer une partie comme partie de démonstration**, et la démarquer
 * *(4.3.3)*. Les deux verbes que la fenêtre envoie, écrits ici pour la même
 * raison que `delete-game` : le navigateur ne lit pas `@card/simulation`, et
 * un test confronte ces mots à ceux du paquet.
 */
export const DEMO_GAME = 'demo-game';
export const UNDEMO_GAME = 'undemo-game';

/** Les deux verbes qui créent une partie. */
export const beginsAMatch = (words: readonly string[]): boolean => words[0] === START_GAME || words[0] === START_GAME_FROM;

/** Le mot que le mémo écrit là où la commande attend l'identifiant d'une partie. */
export const A_MATCH = '<match>';

/**
 * **Un exemple du mémo, tel qu'on le pose dans la ligne du bas.**
 *
 * ⚠️ **Son `<match>` de tête s'en va.** La page met l'identifiant de la partie
 * ouverte devant chaque ligne tapée : un exemple qui le réécrit repart comme
 * `<partie> <match> show board`, et rien ne marche. Neuf des quinze exemples
 * étaient dans ce cas — trouvé en écrivant le test du clic, le 2026-10-26.
 *
 * ⚠️ **De tête seulement.** `--from <match>` porte le mot
 * comme **argument**, et le rejeu ne reçoit aucun identifiant devant lui : on
 * y touche pas.
 */
export const asTyped = (example: string): string =>
  example.startsWith(`${A_MATCH} `) ? example.slice(A_MATCH.length + 1) : example;

/**
 * **Vrai quand la ligne ne doit PAS recevoir l'identifiant de la partie
 * ouverte** : elle en crée une, ou elle parle au rejeu.
 */
export const takesNoMatchId = (words: readonly string[]): boolean => beginsAMatch(words) || words[0] === REPLAY;

/**
 * **Les guillemets qui entourent un mot, retirés** — ceux que le shell aurait
 * mangés. Un guillemet au milieu reste : `a"b` est un mot comme un autre.
 */
export const unquoted = (word: string): string => {
  const first = word[0];
  const quoted = (first === '"' || first === "'") && word.length > 1 && word.endsWith(first);
  return quoted ? word.slice(1, -1) : word;
};

/** Un mot entre guillemets, ou une suite de caractères sans blanc. */
const WORD = /"[^"]*"|'[^']*'|\S+/g;

/**
 * **Les mots d'une ligne tapée, coupés comme un shell les coupe** : sur les
 * blancs, mais **les guillemets tiennent leurs espaces ensemble**.
 *
 * ⚠️ **Sans ça, aucune position ne pouvait être tapée.** Une position porte
 * plusieurs pièces séparées par des espaces, donc
 * `start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` arrivait en
 * **trois** mots : le verbe, la première pièce, puis la seconde — que la
 * commande lit comme le camp qui ouvre. Elle répondait *« not a side:
 * e8:mage@upper/hero:mage »*. Recette à la main du 2026-10-25.
 */
export const wordsOf = (line: string): readonly string[] => (line.match(WORD) ?? []).map(unquoted);

/**
 * **De quel groupe vient la partie rejouée** — la phrase que la barre du rejeu
 * ajoute à son identifiant (4.1.7).
 *
 * ⚠️ **Ici et non dans le composant.** La couverture ne mesure pas les
 * `.tsx` ; ce qui décide quelque chose vit donc dans `apps/web/lib/`, qui est
 * à 100 %. Le composant se contente de l'afficher.
 *
 * ⚠️ **Il ne reçoit pas un `Simulation`** : ce fichier n'importe rien, parce
 * que le composant qui le lit tourne dans le navigateur. Une liste d'objets
 * qui portent un `id` suffit, et c'est exactement ce que la page a en main.
 */
export const fromGroup = (shipped: readonly { readonly id: string }[], id: string): string =>
  shipped.some((one) => one.id === id) ? A_SHIPPED_MATCH : ONE_OF_YOURS;

/** Ce que la barre dit d'une partie que le jeu livre. */
export const A_SHIPPED_MATCH = 'une partie livrée avec le jeu';
/** Ce qu'elle dit d'une partie jouée sur cette machine. */
export const ONE_OF_YOURS = 'une des vôtres';
