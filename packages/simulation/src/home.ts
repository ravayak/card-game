/**
 * **Où vivent les fichiers de la simulation** — et le nom qu'on en imprime.
 *
 * Deux questions, et il faut les séparer (story 4.1.1) :
 *
 * - **le chemin qu'on OUVRE** : absolu, ancré sur ce paquet, donc le même
 *   d'où que la commande soit lancée. C'est ce qui permet à la route web de
 *   lire les mêmes cartes que `npm run match` : le serveur Next tourne dans
 *   `apps/web`, et un chemin relatif l'enverrait chercher `apps/web/cards.json` ;
 * - **le nom qu'on IMPRIME** : court et lisible. `check-cards` l'écrit en
 *   tête de ce qu'il a lu — `packages/cards/` se lit, là où
 *   `/home/…/packages/cards/` ne se lit plus. *(L'exemple d'avant était le
 *   refus `no card is called X: look in packages/cards/` ; il n'envoie plus
 *   fouiller aucun dossier depuis la 4.4, puisque les cartes sont en base.)*
 *
 * Avant la story 4.1.1 les deux étaient la même chaîne, et c'est précisément ce
 * qui ne pouvait pas survivre au déménagement.
 *
 * ⚠️ **Il ne reste que deux fichiers** *(4.3.1)* : la liste des cartes en jeu,
 * et le signet du rejeu. Les parties, leurs coups et les débuts de partie sont
 * des lignes de la base.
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
 * ⛔ **Ce dossier ne met AUCUNE partie à l'abri** *(récrit le 2026-12-04,
 * constat 46 : il disait l'inverse, et c'était dangereux)*. Son seul appelant
 * de production est `cursorAt()` — `on-disk.ts` —, qui nomme `replay.json`, le
 * signet du rejeu : **le seul fichier que la simulation écrive encore**. Les
 * parties sont des lignes de la base depuis la 4.3, et **cette variable ne
 * détourne pas la base**.
 *
 * ⚠️ **Donc un agent qui travaille sous `CARD_SIMULATION` écrit quand même
 * dans les parties de l'utilisateur**, et il doit effacer celles qu'il crée.
 * C'est la règle, et elle a été récrite pour le dire :
 * `.claude/rules/build-test-dev-commands.md`, *« un agent efface les parties
 * qu'il a créées »*. Ce commentaire-ci la contredisait mot pour mot.
 */
export const simulationHome = (): string => process.env[HOME_VARIABLE] ?? inThisPackage();

/**
 * **Une donnée commitée** — aujourd'hui **les cartes, et elles seules** :
 * cherchée d'abord dans le dossier détourné, **sinon dans le paquet**.
 *
 * ⚠️ *(Récrit le 2026-12-03, constat 43 : ce commentaire nommait aussi « les
 * positions », et elles ne sont plus une donnée du disque depuis la 4.3 — un
 * début de partie est une ligne de `match_start`.)* `cardsInPlayAt()` est donc
 * le seul appelant, et cette fonction reste générale parce que la question
 * qu'elle pose — le détour d'abord, le paquet ensuite — ne dépend pas de ce
 * qu'on cherche.
 *
 * C'est ce qui rend un dossier temporaire **vide** utilisable : il ne détourne
 * que ce qu'on écrit, et joue avec les vraies cartes. Et un test qui pose son
 * propre `cards.json` dedans le voit passer devant — ce qu'exigeait la
 * relecture de la story 3.8.2, *« la liste de ces tests, pas celle du dépôt »*.
 */
export function dataAt(...parts: readonly string[]): string {
  const detour = process.env[HOME_VARIABLE];
  if (detour !== undefined) {
    const there = join(detour, ...parts);
    if (existsSync(there)) return there;
  }
  return join(inThisPackage(), ...parts);
}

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
 * | la commande, lancée du dépôt | `packages/cards` |
 * | la commande, lancée de `packages/` | `cards` |
 * | **la page web**, servie depuis `apps/web` | `packages/cards` |
 * | un dossier hors du dépôt | le chemin entier |
 *
 * ⚠️ **La troisième ligne est la raison du deuxième recours** — relecture
 * 4.1.1, constat 11. Le serveur Next tourne dans `apps/web`, d'où ce dossier ne
 * s'écrit qu'avec deux `..` ; sans ce recours la page imprimait le chemin
 * absolu, dossier personnel compris.
 *
 * Et `..` n'est jamais imprimé : `../../packages/cards` ne dit rien à qui lit un
 * message d'erreur.
 *
 * ⚠️ **Un seul appelant depuis la 4.3.1** : `cardsNamed()`, dans le refus
 * « aucune carte ne s'appelle X ». Les quatre autres sont partis avec leurs
 * dossiers — voir la nécrologie plus bas.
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

// ⚠️ **Les fonctions qui nommaient un dossier sont toutes parties** — en deux
// fois. `positionsNamed` et `replaysNamed` le 2026-12-01 *(4.3)*, parce qu'un
// début de partie était devenu une ligne de la base et qu'aucun refus
// n'envoyait plus fouiller un dossier. Puis `matchesNamed`, `matchesAt`,
// `positionAt`, `replayAt` et `replaysToWriteAt` le 2026-12-02 *(4.3.1)*, avec
// les dossiers eux-mêmes. Il ne reste que les deux noms de fichiers ci-dessous.

/** La liste des cartes qu'on veut dans la simulation — un fichier commité. */
export const CARDS_IN_PLAY = 'cards.json';
/** Le paquet des cartes elles-mêmes — un dossier par carte, un fichier par version (4.1.4). */
export const CARDS = 'cards';
