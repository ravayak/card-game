/**
 * **What the card index decides** — story 4.1.5.
 *
 * Asked for by the user on 2026-10-28, in two steps:
 *
 * > *« juste un lien qui ouvre la carte et affiche de manière brute ce que
 * > présente la carte dans le json. […] Présenté de façon un peu plus
 * > présentable. »*
 *
 * > *« un index de toutes les cartes qui s'affichent dans une autre page […] je
 * > veux avoir un visuel par classe et par carte avec un dépliant pour chacune
 * > des cartes »*
 *
 * **Nothing is translated here.** Writing a card in French is story 4.1.6, and
 * the user put it after this one in these words: *« ca on peut le faire dans la
 * prochaine story et le moteur d'avant dans une story plus tardive »*. This
 * story shows the data, full stop.
 *
 * ⚠️ **And everything that decides is here, not in a component**: coverage does
 * not measure `.tsx` files *(see `.claude/rules/build-test-dev-commands.md`)*.
 * The sorting by class, the summary of a price and the cutting of the JSON into
 * coloured pieces therefore live in this file, which is at 100%. The component
 * receives lists and draws them.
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
 * **A card as the page shows it**: the card, and the number of its version
 * (4.1.4).
 *
 * ⚠️ **The number does not live on `Card`** — the engine receives a card and
 * has no reason to know where it comes from. It is `CardStore` that says it,
 * and it is here that we put it alongside.
 */
export type CardShown = {
  readonly card: Card;
  readonly v: number;
};

/**
 * **The catalogue, each card with the number of its current version.**
 *
 * ⚠️ **It goes through `CardStore` and builds no file path** (ADR-20): a folder
 * today, a table tomorrow, and this page does not move. `latest()` is what
 * returns the numbers; `everything()` does not carry them, because it returns
 * cards and a card does not know its number.
 */
export function shownCards(store: CardStore): readonly CardShown[] {
  const cards = store.everything();
  const versions = new Map(store.latest(cards.map((one) => one.id)).map((ref) => [ref.id, ref.v]));
  // Every identifier has just been asked for, so each has its answer: it is
  // `latest()` that would throw, and for a card the catalogue does not carry.
  return cards.map((card) => ({ card, v: versions.get(card.id) as number }));
}

/** A section of the index: its title, and the cards that go in it. */
export type CardsSection = {
  readonly title: string;
  readonly cards: readonly CardShown[];
};

/** The title of the section for cards that name no class. */
export const COMMON = 'Cartes communes';

/**
 * **The name of each class, written for a human.**
 *
 * ⚠️ **The keys are the engine's constants**, never the words spelled out
 * *(`.claude/rules/language.md`, « Pas de chaîne de caractères en dur »)*: a
 * renamed class renames itself here, and a class added to `HERO_CLASSES`
 * **breaks compilation** until somebody gives it a name.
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
 * **The sections of the index**: the common cards first, then one per class, in
 * the order `HERO_CLASSES` gives.
 *
 * ⚠️ **All the classes are named, even empty ones.** The Warrior and the Thief
 * have no card as of 2026-10-30, and a page that hid them would let people
 * believe the game counts four.
 *
 * ⚠️ **The list of classes is received**, not read here: it is the engine that
 * holds it, and retyping it would make a second list to keep up to date.
 */
export function cardsByClass(
  cards: readonly CardShown[],
  classes: readonly HeroClassId[],
): readonly CardsSection[] {
  const sorted = [...cards].sort((a, b) => a.card.id.localeCompare(b.card.id));
  return [
    // A card that names no class is **common** — that is what `generic` means
    // everywhere else (4.1.4).
    { title: COMMON, cards: sorted.filter((one) => one.card.heroClass === undefined) },
    ...classes.map((heroClass) => ({
      title: CALLED[heroClass],
      cards: sorted.filter((one) => one.card.heroClass === heroClass),
    })),
  ];
}

/** What a card is: it puts down a piece, it does something, or both. */
export const whatItIs = (card: Card): string =>
  card.unit !== undefined && card.spell !== undefined
    ? 'unité et sort'
    : card.unit !== undefined
      ? 'unité'
      : 'sort';

/** A price pill: the colour, how many, and the sentence to write. */
export type Pill = {
  readonly color: string;
  readonly count: number;
  readonly says: string;
};

/**
 * **The price of a card, pill by pill.**
 *
 * ⚠️ **The colour is written with the card's own word**, not translated. The
 * list of colours **is not closed**: it comes from the settings, and the engine
 * knows none of them *(`.claude/rules/language.md`)*. A table of French names
 * in the application would go stale in silence at the first colour added — and
 * this page exists precisely to show the data as it is written.
 */
export const priceOf = (cost: Cost): readonly Pill[] =>
  Object.entries(cost).map(([color, count]) => ({ color, count, says: `${count} ${color}` }));

/** What a piece of JSON is — what decides its colour. */
export const KEY = 'key';
export const TEXT = 'text';
export const NUMBER = 'number';
export const WORD = 'word';
export const PLAIN = 'plain';
export const MORSELS = Object.freeze([KEY, TEXT, NUMBER, WORD, PLAIN] as const);
export type Morsel = (typeof MORSELS)[number];

/** A piece of JSON, and what it is made of. */
export type Piece = {
  readonly text: string;
  readonly is: Morsel;
};

/**
 * **The JSON of a card, indented with two spaces** — and it is the file
 * character for character: a test in `packages/cards/` holds that equality,
 * card by card.
 */
export const jsonOf = (card: Card): string => JSON.stringify(card, undefined, 2);

/** A string, a number, or one of the three words JSON writes bare. */
const TOKEN = /"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/g;

/**
 * **The JSON cut into pieces, each one knowing what it is** — enough to colour
 * it without ever building any HTML.
 *
 * ⚠️ **A function, not a library.** Cutting JSON up fits in twenty lines and
 * can be tested; a full syntax colouriser would be one more dependency for a
 * single format.
 *
 * ⚠️ **And nothing is lost**: gluing the pieces back together gives the
 * starting JSON, character for character. That is what a test checks — but it
 * only proves that, so the pieces are also checked **one by one, by name**:
 * that a key is recognised as a key is a different question from losing
 * nothing.
 */
export function piecesOf(json: string): readonly Piece[] {
  const pieces: Piece[] = [];
  let at = 0;
  for (const found of json.matchAll(TOKEN)) {
    const text = found[0];
    const from = found.index;
    // Everything that separates two tokens — the braces, the commas, the
    // spaces of the indentation — goes out as it is.
    if (from > at) pieces.push({ text: json.slice(at, from), is: PLAIN });
    at = from + text.length;
    pieces.push({ text, is: morselOf(text, json, at) });
  }
  if (at < json.length) pieces.push({ text: json.slice(at), is: PLAIN });
  return pieces;
}

/**
 * What a token is made of.
 *
 * ⚠️ **A key is recognised by what FOLLOWS it**, not by itself: `"id"` and
 * `"sentinel"` are the same kind of string to JSON, and only the colon that
 * comes after makes the first one a key.
 */
const morselOf = (text: string, json: string, after: number): Morsel => {
  if (!text.startsWith('"')) return /^[a-z]/.test(text) ? WORD : NUMBER;
  return json.startsWith(':', after) ? KEY : TEXT;
};

/**
 * **One of the two environments, as the cards page shows it** — story 4.4,
 * decision of the user on 2026-12-07.
 *
 * ⚠️ **The type lives HERE, and not in `lib/simulation.ts`**: it is the index
 * component that reads it, and it runs in the **browser**. `lib/cards.ts` is
 * the only one of the two it can import — the other touches the database, and
 * letting it in has already brought the server down once.
 *
 * **What the list carries, and nothing more**: the word, the address, and
 * which one is open. The component has no decision to take.
 *
 * ⚠️ **`scope` is a `Scope`, not a string** *(review pass 6)*: the list of
 * environments is closed, and a `string` would let someone build a link to a
 * word the page would then refuse. The type is imported like `CardStore` just
 * above — `import type`, which is erased at compilation: that is what allows
 * naming a type from `@card/simulation` without letting a line of it into the
 * browser.
 */
export type ScopeLink = { readonly scope: Scope; readonly href: string; readonly active: boolean };
