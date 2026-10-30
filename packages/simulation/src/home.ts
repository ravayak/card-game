/**
 * **Où vivent les fichiers de la simulation** — et le nom qu'on en imprime.
 *
 * Deux questions, et il faut les séparer (story 4.1.1) :
 *
 * - **le chemin qu'on OUVRE** : absolu, ancré sur ce paquet, donc le même
 *   d'où que la commande soit lancée. C'est ce qui permet à la route web de
 *   lire les mêmes parties que `npm run match` : le serveur Next tourne dans
 *   `apps/web`, et un chemin relatif l'enverrait chercher `apps/web/matches/` ;
 * - **le nom qu'on IMPRIME** : court et lisible. `there is no match called X:
 *   look in packages/simulation/matches/` se lit ; le même message avec
 *   `/home/…/packages/simulation/matches/` ne se lit plus.
 *
 * Avant cette story les deux étaient la même chaîne — `'matches'` — et c'est
 * précisément ce qui ne pouvait pas survivre au déménagement.
 */
import { existsSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';

/**
 * **La variable qui déplace la simulation ailleurs.**
 *
 * Elle existe pour **deux** usages, et pas un de plus :
 *
 * | Qui s'en sert | Pourquoi |
 * |---|---|
 * | **les tests** | ils jouent de vraies parties en sous-processus, et sans elle ils écriraient dans le vrai dossier de l'utilisateur |
 * | **un agent** | `.claude/rules/build-test-dev-commands.md` lui interdit de laisser une partie derrière lui |
 *
 * ⚠️ **Elle remplace le lien symbolique** que cette règle décrivait
 * (`ln -sfn <dépôt>/simulation simulation`). Le lien marchait parce que les
 * chemins étaient relatifs au dossier courant ; ils ne le sont plus.
 */
export const HOME_VARIABLE = 'CARD_SIMULATION';

/**
 * **Où ce paquet est, quand l'appelant doit le dire.**
 *
 * ⚠️ **`import.meta.dirname` vaut `undefined` dans un paquet compilé par
 * Next** — mesuré le 2026-10-25, sur le serveur de développement : la page
 * `/simulation` rendait une 500, *« The "path" argument must be of type string.
 * Received undefined »*. Le code est empaqueté, et le chemin de son fichier
 * source n'existe plus à l'exécution.
 *
 * C'est donc l'application qui le dit, **une fois**, dans son
 * `next.config.ts` : elle sait où elle est, et Next remplace cette lecture par
 * la chaîne au moment du build. Hors d'un bundle — la ligne de commande, les
 * tests — la variable n'existe pas, et `import.meta.dirname` répond.
 *
 * ⚠️ **Écrite en entier, jamais `process.env[UNE_CONSTANTE]`.** Next remplace
 * le **texte** `process.env.CARD_SIMULATION_PACKAGE` au moment du build ; une
 * lecture par clé calculée ne serait pas remplacée, vaudrait `undefined` dans
 * le bundle, et la page rendrait de nouveau une 500. C'est ce qui sépare cette
 * variable de `CARD_SIMULATION`, qui est lue à l'exécution et dont la clé peut,
 * elle, être calculée.
 *
 * ⚠️ **Et aucune constante ne porte ce nom.** Une `PACKAGE_VARIABLE` exportée a
 * existé une journée : personne ne la lisait, et elle invitait précisément à la
 * faute ci-dessus — relecture 4.1.1, constat 3. Ce que la ligne a de fragile est
 * tenu par un test qui **lit ce fichier en texte** (`home.test.ts`), sur le
 * modèle de celui qui tient la version dans `next.config.ts`.
 */

/** Ce paquet, sur le disque : `packages/simulation/`. */
const inThisPackage = (): string => process.env.CARD_SIMULATION_PACKAGE ?? join(import.meta.dirname, '..');

/**
 * **Le dépôt** : deux dossiers au-dessus de ce paquet, qui vit dans
 * `packages/simulation/`. Sert uniquement à **nommer** un chemin, jamais à en
 * ouvrir un.
 */
const theRepository = (): string => join(inThisPackage(), '..', '..');

/**
 * **Où la simulation vit** : la variable si elle est posée, sinon ce paquet.
 *
 * C'est là que les **parties** s'écrivent — un dossier détourné garde donc ses
 * parties pour lui, et c'est tout ce qu'un agent demande.
 */
export const simulationHome = (): string => process.env[HOME_VARIABLE] ?? inThisPackage();

/**
 * **Une donnée commitée** — les cartes, les positions : cherchée d'abord dans
 * le dossier détourné, **sinon dans le paquet**.
 *
 * C'est ce qui rend un dossier temporaire **vide** utilisable : il ne détourne
 * que ce qu'on écrit, et joue avec les vraies cartes et les vraies positions.
 * Et un test qui pose son propre `cards.json` dedans le voit passer devant —
 * ce qu'exigeait la relecture de la story 3.8.2, *« la liste de ces tests, pas
 * celle du dépôt »*.
 */
export function dataAt(...parts: readonly string[]): string {
  const detour = process.env[HOME_VARIABLE];
  if (detour !== undefined) {
    const there = join(detour, ...parts);
    if (existsSync(there)) return there;
  }
  return join(inThisPackage(), ...parts);
}

/** Où les parties s'écrivent, en entier. */
export const matchesAt = (...parts: readonly string[]): string => join(simulationHome(), MATCHES, ...parts);

/** Le dossier des positions, en entier. */
export const positionsAt = (): string => dataAt(POSITIONS);

/** Où une position se lit, en entier. */
export const positionAt = (name: string): string => dataAt(POSITIONS, `${name}.json`);

/**
 * **Où ÉCRIRE une situation de départ neuve** (4.1.3).
 *
 * ⚠️ **Ce n'est pas `positionAt()`, et ça ne peut pas l'être.** `dataAt()`
 * retombe sur le **paquet** quand le fichier n'existe pas encore — ce qui est
 * exactement le cas d'un fichier qu'on s'apprête à créer. Écrire par là ferait
 * tomber un test, ou un agent, dans `packages/simulation/positions/`, qui est
 * **commité**. Le détour, lui, est toujours respecté ici.
 */
export const positionsToWriteAt = (): string => join(simulationHome(), POSITIONS);

/** Le fichier d'une situation **qu'on s'apprête à créer** — voir l'avertissement ci-dessus. */
export const positionToWriteAt = (name: string): string => join(positionsToWriteAt(), `${name}.json`);

/**
 * **Les dossiers où les parties de référence se lisent, dans l'ordre où on les
 * regarde** (4.1.7).
 *
 * ⚠️ **Deux dossiers, pas un recours.** `dataAt()` choisit **un** dossier — le
 * détour s'il porte le fichier, sinon le paquet — et c'est juste pour un
 * fichier qu'on ouvre par son nom. Pour une **liste**, non : dès qu'un
 * `keep-as` a écrit une référence dans un bac à sable, le dossier du détour
 * existe, et les parties commitées du paquet **disparaîtraient de la liste**.
 * Les cartes posent le même problème et le règlent de la même façon
 * (`cardRoots()`, juste en dessous), version par version.
 */
export const replayRoots = (): readonly string[] => {
  const detour = process.env[HOME_VARIABLE];
  const inThePackage = join(inThisPackage(), REPLAYS);
  return detour === undefined ? [inThePackage] : [join(detour, REPLAYS), inThePackage];
};

/** Où une partie de référence se lit : le premier dossier qui la porte. */
export const replayAt = (...parts: readonly string[]): string => dataAt(REPLAYS, ...parts);

/**
 * **Où ÉCRIRE une partie de référence** (4.1.7).
 *
 * ⚠️ **Ce n'est pas `replayAt()`**, et c'est le piège déjà payé deux fois dans
 * ce paquet — `positionAt` / `positionToWriteAt`, `positionsNamed` /
 * `positionsToWriteNamed` : `dataAt()` retombe sur le **paquet** quand le
 * fichier n'existe pas encore, c'est-à-dire exactement le cas d'un fichier
 * qu'on crée. Écrire par là ferait tomber un agent dans
 * `packages/simulation/replays/`, qui est **commité**.
 */
export const replaysToWriteAt = (...parts: readonly string[]): string => join(simulationHome(), REPLAYS, ...parts);

/** Où la liste des cartes en jeu se lit. */
export const cardsInPlayAt = (): string => dataAt(CARDS_IN_PLAY);

/**
 * **Les dossiers où les cartes se lisent, dans l'ordre où on les regarde** (4.1.4).
 *
 * Les cartes vivent dans `packages/cards/`, un dossier par carte et un fichier
 * par version. Ce n'est **pas** un dossier de `packages/simulation`, donc
 * `dataAt()` ne peut pas s'en charger : c'est un paquet voisin.
 *
 * ⚠️ **Le détour s'applique quand même, et il est VERSION PAR VERSION.** Un
 * `cards/archer/2.json` posé dans le dossier détourné s'ajoute au `1.json` du
 * dépôt au lieu de cacher la carte entière — c'est ce qui permet d'écrire une
 * version neuve dans un bac à sable, et c'est la recette de la story. Le détour
 * passe devant à numéro égal.
 */
export const cardRoots = (): readonly string[] => {
  const detour = process.env[HOME_VARIABLE];
  const inTheRepository = join(inThisPackage(), '..', CARDS);
  return detour === undefined ? [inTheRepository] : [join(detour, CARDS), inTheRepository];
};

/** Le dossier des cartes, nommé pour être imprimé. */
export const cardsNamed = (): string => named(join(inThisPackage(), '..', CARDS));

/**
 * **Le nom qu'on imprime pour un chemin**, dans cet ordre : écrit depuis le
 * dossier courant s'il est dedans, sinon depuis le dépôt s'il est dedans,
 * sinon en entier.
 *
 * | D'où ça parle | Ce qui est imprimé |
 * |---|---|
 * | la commande, lancée du dépôt | `packages/simulation/matches` |
 * | la commande, lancée d'un dossier temporaire détourné | `matches` |
 * | **la page web**, servie depuis `apps/web` | `packages/simulation/matches` |
 * | un dossier hors du dépôt | le chemin entier |
 *
 * ⚠️ **La troisième ligne est la raison du deuxième recours** — relecture
 * 4.1.1, constat 11. Le serveur Next tourne dans `apps/web`, d'où les parties
 * ne s'écrivent qu'avec deux `..` ; sans ce recours la page imprimait le chemin
 * absolu, dossier personnel compris.
 *
 * Et `..` n'est jamais imprimé : `../../packages/simulation/matches` ne dit rien
 * à qui lit un message d'erreur.
 */
export const named = (where: string): string =>
  under(process.cwd(), where) ?? under(theRepository(), where) ?? where;

/**
 * **Le chemin écrit depuis ce dossier** — ou rien s'il n'est pas dedans.
 *
 * Le dossier lui-même n'est pas « dedans » : `relative()` en rend la chaîne
 * vide, et un message d'erreur qui cite un dossier par rien ne se lit pas.
 */
function under(folder: string, where: string): string | undefined {
  const here = relative(folder, where);
  return here === '' || here.startsWith('..') || isAbsolute(here) ? undefined : here;
}

/** Le dossier des parties, nommé pour être imprimé. */
export const matchesNamed = (): string => named(matchesAt());

/** Le dossier des positions, nommé pour être imprimé. */
export const positionsNamed = (): string => named(positionsAt());

/**
 * **Le dossier où une situation NEUVE est écrite, tel qu'on l'imprime** (4.1.3).
 *
 * ⚠️ **Ce n'est pas `positionsNamed()`**, et c'est le même piège qu'entre
 * `positionAt` et `positionToWriteAt` : celui-là est bâti sur le chemin de
 * **lecture**, qui retombe sur le paquet tant que le dossier détourné n'existe
 * pas. `save-as` imprimait donc `packages/simulation/positions/mon-essai.json`
 * pendant que le fichier partait ailleurs — et le dossier qu'il nommait à tort
 * est celui qui est **commité dans git**. Relevé à la relecture de la 4.1.3.
 */
export const positionsToWriteNamed = (): string => named(positionsToWriteAt());

/**
 * **Le dossier des parties de référence du dépôt, nommé pour être imprimé** (4.1.7).
 *
 * ⚠️ **Toujours celui du PAQUET**, jamais celui du détour : c'est là que les
 * parties commitées vivent, et c'est ce qu'on veut lire dans « look in … ». Le
 * dossier où l'on écrit, lui, a son nom à part, juste en dessous.
 */
export const replaysNamed = (): string => named(join(inThisPackage(), REPLAYS));

/** Le dossier où une référence NEUVE est écrite, tel qu'on l'imprime — voir l'avertissement de `replaysToWriteAt`. */
export const replaysToWriteNamed = (): string => named(replaysToWriteAt());

/** Le dossier d'une partie, dans les deux fichiers qu'une erreur cite. */
export const MATCHES = 'matches';
/** Les situations de départ, commitées. */
export const POSITIONS = 'positions';
/** Les parties de référence, commitées — on les rejoue, on n'y joue pas (4.1.7). */
export const REPLAYS = 'replays';
/** Les cartes qu'on veut dans la simulation, commitées. */
export const CARDS_IN_PLAY = 'cards.json';
/** Le paquet des cartes elles-mêmes — un dossier par carte, un fichier par version (4.1.4). */
export const CARDS = 'cards';
