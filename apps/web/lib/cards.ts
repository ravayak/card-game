/**
 * **Ce que l'index des cartes décide** — story 4.1.5.
 *
 * Demandé par l'utilisateur le 2026-10-28, en deux temps :
 *
 * > *« juste un lien qui ouvre la carte et affiche de manière brute ce que
 * > présente la carte dans le json. […] Présenté de façon un peu plus
 * > présentable. »*
 *
 * > *« un index de toutes les cartes qui s'affichent dans une autre page […] je
 * > veux avoir un visuel par classe et par carte avec un dépliant pour chacune
 * > des cartes »*
 *
 * **Rien n'est traduit ici.** Écrire une carte en français est la story 4.1.6,
 * et l'utilisateur l'a mise après celle-ci en ces mots : *« ca on peut le faire
 * dans la prochaine story et le moteur d'avant dans une story plus tardive »*.
 * Cette story-ci montre la donnée, point.
 *
 * ⚠️ **Et tout ce qui décide est ici, pas dans un composant** : la couverture ne
 * mesure pas les `.tsx` *(voir `.claude/rules/build-test-dev-commands.md`)*.
 * Le rangement par classe, le résumé d'un prix et le découpage du JSON en
 * morceaux colorés vivent donc dans ce fichier, qui est à 100 %. Le composant
 * reçoit des listes et les dessine.
 */
import {
  type Card,
  type Cost,
  DRUID,
  type HeroClassId,
  HUNTER,
  MAGE,
  PRIEST,
  THIEF,
  WARRIOR,
} from '@card/engine';
import type { CardStore, Scope } from '@card/simulation';

/**
 * **Une carte telle que la page la montre** : la carte, et le numéro de sa
 * version (4.1.4).
 *
 * ⚠️ **Le numéro ne vit pas sur `Card`** — le moteur reçoit une carte et n'a
 * aucune raison de savoir d'où elle sort. C'est `CardStore` qui le dit, et
 * c'est ici qu'on le pose à côté.
 */
export type CardShown = {
  readonly card: Card;
  readonly v: number;
};

/**
 * **Le catalogue, chaque carte avec le numéro de sa version courante.**
 *
 * ⚠️ **Il passe par `CardStore` et ne construit aucun chemin de fichier**
 * (ADR-20) : un dossier aujourd'hui, une table demain, et cette page ne bouge
 * pas. `latest()` est ce qui rend les numéros ; `everything()` ne les porte
 * pas, parce qu'il rend des cartes et qu'une carte ne connaît pas son numéro.
 */
export function shownCards(store: CardStore): readonly CardShown[] {
  const cards = store.everything();
  const versions = new Map(store.latest(cards.map((one) => one.id)).map((ref) => [ref.id, ref.v]));
  // Chaque identifiant vient d'être demandé, donc chacun a sa réponse : c'est
  // `latest()` qui jetterait, et pour une carte que le catalogue ne porte pas.
  return cards.map((card) => ({ card, v: versions.get(card.id) as number }));
}

/** Une section de l'index : son titre, et les cartes qui s'y rangent. */
export type CardsSection = {
  readonly title: string;
  readonly cards: readonly CardShown[];
};

/** Le titre de la section des cartes qui ne nomment aucune classe. */
export const COMMON = 'Cartes communes';

/**
 * **Le nom de chaque classe, écrit pour un humain.**
 *
 * ⚠️ **Les clés sont les constantes du moteur**, jamais les mots en clair
 * *(`.claude/rules/language.md`, « Pas de chaîne de caractères en dur »)* : une
 * classe renommée se renomme ici toute seule, et une classe ajoutée à
 * `HERO_CLASSES` **casse la compilation** jusqu'à ce que quelqu'un lui donne un
 * nom.
 */
const CALLED: Readonly<Record<HeroClassId, string>> = {
  [WARRIOR]: 'Guerrier',
  [MAGE]: 'Mage',
  [HUNTER]: 'Chasseur',
  [THIEF]: 'Voleur',
  [PRIEST]: 'Prêtre',
  [DRUID]: 'Druide',
};

/**
 * **Les sections de l'index** : les cartes communes d'abord, puis une par
 * classe, dans l'ordre que `HERO_CLASSES` donne.
 *
 * ⚠️ **Toutes les classes sont nommées, même vides.** Le Guerrier et le Voleur
 * n'ont aucune carte au 2026-10-30, et une page qui les cacherait laisserait
 * croire que le jeu en compte quatre.
 *
 * ⚠️ **La liste des classes est reçue**, pas lue ici : c'est le moteur qui la
 * tient, et la retaper en ferait une seconde liste à mettre à jour.
 */
export function cardsByClass(
  cards: readonly CardShown[],
  classes: readonly HeroClassId[],
): readonly CardsSection[] {
  const sorted = [...cards].sort((a, b) => a.card.id.localeCompare(b.card.id));
  return [
    // Une carte qui ne nomme aucune classe est **commune** — c'est ce que
    // `generic` veut dire partout ailleurs (4.1.4).
    { title: COMMON, cards: sorted.filter((one) => one.card.heroClass === undefined) },
    ...classes.map((heroClass) => ({
      title: CALLED[heroClass],
      cards: sorted.filter((one) => one.card.heroClass === heroClass),
    })),
  ];
}

/** Ce qu'une carte est : elle pose une pièce, elle fait quelque chose, ou les deux. */
export const whatItIs = (card: Card): string =>
  card.unit !== undefined && card.spell !== undefined
    ? 'unité et sort'
    : card.unit !== undefined
      ? 'unité'
      : 'sort';

/** Une pastille de prix : la couleur, combien, et la phrase à écrire. */
export type Pill = {
  readonly color: string;
  readonly count: number;
  readonly says: string;
};

/**
 * **Le prix d'une carte, pastille par pastille.**
 *
 * ⚠️ **La couleur s'écrit avec le mot de la carte**, pas traduite. La liste des
 * couleurs **n'est pas fermée** : elle vient des réglages, et le moteur n'en
 * connaît aucune *(`.claude/rules/language.md`)*. Une table de noms français
 * dans l'application se périmerait en silence à la première couleur ajoutée —
 * et cette page-ci existe justement pour montrer la donnée telle qu'elle est
 * écrite.
 */
export const priceOf = (cost: Cost): readonly Pill[] =>
  Object.entries(cost).map(([color, count]) => ({ color, count, says: `${count} ${color}` }));

/** Ce qu'un morceau de JSON est — ce qui décide de sa couleur. */
export const KEY = 'key';
export const TEXT = 'text';
export const NUMBER = 'number';
export const WORD = 'word';
export const PLAIN = 'plain';
export const MORSELS = Object.freeze([KEY, TEXT, NUMBER, WORD, PLAIN] as const);
export type Morsel = (typeof MORSELS)[number];

/** Un morceau de JSON, et de quoi il est fait. */
export type Piece = {
  readonly text: string;
  readonly is: Morsel;
};

/**
 * **Le JSON d'une carte, indenté à deux espaces** — et c'est le fichier au
 * caractère près : un test de `packages/cards/` tient cette égalité, carte par
 * carte.
 */
export const jsonOf = (card: Card): string => JSON.stringify(card, undefined, 2);

/** Une chaîne, un nombre, ou un des trois mots que JSON écrit nus. */
const TOKEN = /"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/g;

/**
 * **Le JSON découpé en morceaux, chacun sachant ce qu'il est** — de quoi le
 * colorer sans jamais fabriquer de HTML.
 *
 * ⚠️ **Une fonction, pas une bibliothèque.** Découper du JSON tient en vingt
 * lignes et se teste ; un coloriseur syntaxique complet serait une dépendance
 * de plus pour un seul format.
 *
 * ⚠️ **Et rien ne se perd** : recoller les morceaux rend le JSON de départ,
 * caractère pour caractère. C'est ce qu'un test vérifie — mais il ne prouve que
 * ça, donc les morceaux sont aussi vérifiés **un par un, nommément** : qu'une
 * clé soit reconnue comme une clé est une autre question que de ne rien perdre.
 */
export function piecesOf(json: string): readonly Piece[] {
  const pieces: Piece[] = [];
  let at = 0;
  for (const found of json.matchAll(TOKEN)) {
    const text = found[0];
    const from = found.index;
    // Tout ce qui sépare deux jetons — les accolades, les virgules, les
    // espaces de l'indentation — part tel quel.
    if (from > at) pieces.push({ text: json.slice(at, from), is: PLAIN });
    at = from + text.length;
    pieces.push({ text, is: morselOf(text, json, at) });
  }
  if (at < json.length) pieces.push({ text: json.slice(at), is: PLAIN });
  return pieces;
}

/**
 * De quoi un jeton est fait.
 *
 * ⚠️ **Une clé se reconnaît à ce qui la SUIT**, pas à elle-même : `"id"` et
 * `"sentinel"` sont la même chaîne pour JSON, et seuls les deux points qui
 * viennent après font de la première une clé.
 */
const morselOf = (text: string, json: string, after: number): Morsel => {
  if (!text.startsWith('"')) return /^[a-z]/.test(text) ? WORD : NUMBER;
  return json.startsWith(':', after) ? KEY : TEXT;
};

/**
 * **Un des deux environnements, tel que la page des cartes le montre** —
 * story 4.4, décision de l'utilisateur du 2026-12-07.
 *
 * ⚠️ **Le type vit ICI, et pas dans `lib/simulation.ts`** : c'est le composant
 * de l'index qui le lit, et il tourne dans le **navigateur**. `lib/cards.ts`
 * est le seul des deux qu'il puisse importer — l'autre touche à la base, et
 * l'y faire entrer a déjà fait tomber le serveur une fois.
 *
 * **Ce que la liste porte, et rien de plus** : le mot, l'adresse, et lequel
 * est ouvert. Le composant n'a aucune décision à prendre.
 *
 * ⚠️ **`scope` est un `Scope`, pas une chaîne** *(relecture passe 6)* : la
 * liste des environnements est fermée, et un `string` laisserait fabriquer un
 * lien vers un mot que la page refuserait ensuite. Le type s'importe comme
 * `CardStore` juste au-dessus — `import type`, qui s'efface à la
 * compilation : c'est ce qui permet de nommer un type de `@card/simulation`
 * sans en faire entrer une ligne dans le navigateur.
 */
export type ScopeLink = { readonly scope: Scope; readonly href: string; readonly active: boolean };
