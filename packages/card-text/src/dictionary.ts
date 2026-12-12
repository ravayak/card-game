/**
 * **A language, as data.** No sentence of the game lives in the code.
 *
 * A language carries one template per word the engine can print on a card, the
 * glue that holds them into sentences, and one name per card. Every table whose
 * engine list is **closed** is closed here too: adding an effect to the engine
 * breaks the compilation of **every** language until someone has said what it
 * tells the player.
 *
 * Three tables stay **open**, for the reason that leaves them open in the
 * engine: the **colors** come from the settings (ADR-17), the **terrain names**
 * have been data since 3.16, and the **card names** are what the language adds.
 * A word with no sentence shows up in English, and the match goes on.
 */
import {
  type CardId,
  type ChangeType,
  type Does,
  type ItemKind,
  type MoveKind,
  type Must,
  type Shape,
  type When,
} from '@card/engine';

/**
 * The gender of a noun, because the words around it agree with it — « la case
 * choisie », « le minion choisi ».
 *
 * It belongs to the **language**, never to the card: the engine does not know
 * what a gender is, and English has none.
 */
export const FEMININE = 'f';
export const MASCULINE = 'm';
export const NEUTER = 'n';
export const GENDERS = Object.freeze([FEMININE, MASCULINE, NEUTER] as const);
export type Gender = (typeof GENDERS)[number];

/**
 * A noun: how it is named the first time, how it is referred back to
 * afterwards, and what it agrees with.
 *
 * ⚠️ **`again` is what kills « la cible 1 ».** A card that touches the same
 * thing twice names it, then says « cette unité » — never a number.
 */
export type Noun = {
  readonly says: string;
  readonly again: string;
  /** The bare noun, with no article — « chaque unité amie ». */
  readonly bare: string;
  /** The noun in the plural — « deux unites amies ». */
  readonly many: string;
  readonly gender: Gender;
};

/** A card's name, and its gender. No back-reference: a card names itself. */
export type CardName = {
  readonly says: string;
  readonly gender: Gender;
  /**
   * **A sentence of this card's own**, replacing the engine word's one, filed
   * under the word it replaces.
   *
   * ⚠️ **It exists because an engine word is generic and a language is not.**
   * `raise` holds for any card that raises a terrain into a creature, so its
   * template can say no better than *« se leve en X »*; French, on the other
   * hand, has a verb for the Animation — *« s'anime »* — and the user settled
   * it on 2026-11-05: *« on ne traduit pas litteralement »*. Same for
   * `unground`, which said *« perd son terrain »* where the card loses **its
   * force wall**.
   *
   * The engine's two lists share no word, so a single table is enough for an
   * effect as well as for a change.
   */
  readonly instead?: Readonly<Partial<Record<Does | ChangeType, string>>>;
  /**
   * **This card's spell, written by hand, in full** — one line per entry, all
   * at the same level.
   *
   * ⚠️ **Three cards need it.** Two for a reason of shape: the **Cycle**,
   * because — in the words of `Docs/moteur/lire-une-carte.md` —
   * **aucun mot du moteur ne dit « une copie »**, `like` being the number of a
   * choice, not a sentence —, and the **Animation**, which piled up a
   * twenty-word sentence before its verb. The engine's templates are correct in
   * both cases, and the whole is unreadable.
   *
   * ⚠️ **The Cycle's reason changed at story 4.7**, and these two lines still
   * stated the old one: it was *« la seule du dépôt dont une réaction pose une
   * réaction »*, and the **remade card no longer nests them**. **No card in the
   * repository does**, and `every-card.test.ts` says so — *« is the only card
   * whose reaction puts down a COPY… »*, whose first assertion is
   * `expect(nested).toEqual([])`. The third, the **Incendie**, because the user
   * **dictated two sentences** and his own verb — *« Brûlez ce bois »*, D9 —
   * and an `instead` returned them as a single line, without the choice's line.
   * A card with a single level — the Nécrose, the Vieille souche — reads very
   * well, and replaces **a single word** through `instead`.
   *
   * ⚠️ **The count is measured, it is not copied by hand**: it went wrong
   * **five times** in story 4.5 alone. The list that stands is pinned by
   * `every-card.test.ts`, *« names every card that writes its own sentence, and
   * every card that replaces one word »*.
   *
   * ⚠️ **It covers only `Card.spell`**, not the power of a piece on the board:
   * no power nests a reaction, so nothing calls for it.
   *
   * ⚠️ **The price of this field is that it can lie**: the sentence is not
   * recomputed when the card changes. It is the same price as `instead`, and it
   * is paid by the guard rails of `every-card.test.ts` — the figures in the
   * sentences, the creature the card prints, the words they assert about the
   * board, the shape that makes them necessary, and the list of the cards that
   * carry one. **They are named one by one, and counted, in a single place**:
   * [`Docs/moteur/lire-une-carte.md`](../../../Docs/moteur/lire-une-carte.md).
   *
   * The decision, its wording and the three rejected formulations are in
   * [STORY-4.5](../../../artifacts/stories/STORY-4.5-le-texte-des-cartes.md).
   */
  readonly spellSays?: readonly string[];
  /**
   * **What the creature this card lays down is called**, when it is not the
   * card itself that is named *(4.6, decision H)*.
   *
   * ⚠️ **Two cards carry one.** The Nécrose grows *« un spore »* and the
   * Vieille souche *« une souche »*: their sentences already use these words,
   * and the damage line picks them up again. The **Cycle**, for its part, lays
   * down a creature *« identique à celle-ci »* — no word to borrow, so it
   * carries none, and the line picks up the card's name.
   *
   * ⚠️ **When absent, `says` serves** — never the identifier. And a card that
   * NAMES another card has nothing to do here: the line then reads the named
   * card's name, the Arbre for the Animation.
   *
   * The decision and its wording are in
   * [STORY-4.6](../../../artifacts/stories/STORY-4.6-les-degats-et-la-carte-de-l-arbre.md).
   */
  readonly creature?: string;
};

/**
 * **The four nouns a choice is built on.** They are the words of the engine's
 * two lists: `WHATS` for a square or a unit, `ROLES` for a hero or a minion.
 */
export const NOUNS = Object.freeze(['square', 'unit', 'hero', 'minion'] as const);
export type NounKey = (typeof NOUNS)[number];

/**
 * **The glue** — every template the reader asks for that is not an engine word.
 *
 * A closed list, because the completeness test walks through it: a key the
 * reader calls for and that a language has not written would come out as `{…}`
 * on a card, and only on the one that uses it.
 */
export const PHRASES = Object.freeze([
  /** What the card IS — « Créature » or « Sort », never « unité et sort ». */
  'type.unit',
  'type.spell',
  /** A price, one line per color. */
  'cost',
  /** A creature's labels — Hearthstone's « 3/4 ». */
  'stat.reach',
  'stat.speed',
  'stat.armor',
  /**
   * **« Dégâts 3 »** — how many armor tokens its blow takes away (4.6).
   * Written only when the card says so: a blow takes **one** away without
   * writing it, and a label that repeats the rule says nothing.
   *
   * The word is **dégâts**, settled twice by the user — *« non on garde
   * degats »* — against « la force d'un coup » and « Coup 3 ».
   */
  'stat.damage',
  /**
   * **What a card summoning a NAMED creature says about it** — its damage and
   * its armor (4.6, decision G). *« Chaque Arbre a 3 dégâts et 3 jetons
   * d'armure. »*
   *
   * The user's words, on 2026-12-09: *« la carte indique qu'elle invoque des
   * arbres 3/3 3 attaque 3 armure. point final »*, and *« chaque fois qu'on
   * invoquera une créature via un sort on indiquera attaque/armure de cette
   * manière »*.
   *
   * ⚠️ **The line is GENERATED, read off the named card**, and it is appended
   * **after** a hand-written sentence: that is what keeps it from lying when
   * the creature changes. A card that prints its **own** unit does not need it
   * — its label already shows them.
   *
   * ⚠️ **The sword and shield icons he asks for belong to the SCREEN**, not
   * here: these sheets are text for a terminal, and no icon character is made
   * up in them. Epic 5.
   */
  'summons.stats',
  /** The keyword of a body that does nothing but occupy its square. */
  'keyword.obstacle',
  /** What a creature is, in one sentence, when it is not a label. */
  'unit.controlsNothingAfterMoving',
  'unit.followsHero',
  'unit.letsHeroThrough',
  'unit.moves',
  'unit.gives.speed',
  'unit.gives.crystalsIfHeroStayed',
  'unit.power',
  /** A target, as it reads INSIDE the sentence that touches it. */
  'target',
  'target.range',
  'target.at.hero',
  'target.at.self',
  'target.at.event',
  'target.at.target',
  'target.same',
  'target.two',
  'target.from.hero',
  'target.from.self',
  'target.from.event',
  'target.sight',
  'target.must',
  'target.ground',
  'target.named',
  /**
   * What an effect touches: **the zone, the centre included** — `squaresOfZone`
   * does `.with(around)`. Two turns of phrase, depending on whether the centre
   * is a square or a piece: « sur une case … et sur ses voisines » against
   * « sur la case d'un minion … et sur ses voisines ».
   */
  'zone.each',
  /** How the centre is named: a square as it is, a piece by its square. */
  'zone.centre.square',
  'zone.centre.unit',
  /**
   * And the preposition, which depends on what the zone **touches**: a unit is
   * **on** a square, a square is **among** the squares touched.
   */
  'zone.neighbours.square',
  'zone.neighbours.unit',
  'zone.shape.square',
  'zone.shape.unit',
  /** A reaction: when it fires, what holds it, and for how long. */
  'trigger.piece',
  'trigger.within',
  'watch.while',
  'watch.there',
  'watch.turns',
  /**
   * **How long a change holds, in a player's words.** `turns` counts hand-overs:
   * `2` covers your turn and the opponent's. One table, two uses — a duration
   * (« jusqu'à la fin … ») and a date (« à la fin … »), for a change that
   * happens only then.
   */
  'endOf',
  'duration',
  /** What a card lays down. */
  'hidden',
  'ground',
  'ground.blocksNobody',
  'ground.blocksEverybody',
  'ground.blocksEnemies',
  'ground.blocksSight',
  'ground.moveCost',
  /** What a ground LIFTS: shooters and casters only, and it costs the neighbours (4.9). */
  'ground.rangeBonus',
  /** What a ground HAMPERS, which is a different sentence: it hampers everybody. */
  'ground.rangeMalus',
  'ground.named',
  /** And the terrain that has no name: the language names it. */
  'ground.anonymous',
  'ground.traits',
  /** The safety net: a choice no effect names. */
  'choose',
] as const);
export type Phrase = (typeof PHRASES)[number];

/**
 * A language.
 *
 * `locale` goes to `Intl.PluralRules` and `Intl.ListFormat`, which already know
 * that French has two plural forms and Russian three. Nothing here counts them.
 *
 * `capitalizes` says whether a sentence takes a capital on its first word. That
 * is **typography**, and it belongs to the language: Latin scripts say yes, a
 * caseless script would say no.
 */
export type Dictionary = {
  readonly code: string;
  readonly locale: string;
  readonly capitalizes: boolean;
  /**
   * The letters before which this language elides. The code does not know what
   * elision is: it only says whether the inserted word starts with one of them,
   * and it is the template that draws « de » or « d' » from it. Empty: the
   * language never elides, as English does not.
   */
  readonly vowels: string;
  readonly does: Readonly<Record<Does, string>>;
  readonly musts: Readonly<Record<Must, string>>;
  /**
   * **The conditions that stick to the noun**, with no conjunction — « une case
   * libre ». The others are clauses and take « et » between them. A language
   * that has none leaves the list empty.
   */
  readonly attaches: readonly Must[];
  readonly changes: Readonly<Record<ChangeType, string>>;
  readonly whens: Readonly<Record<When, string>>;
  readonly shapes: Readonly<Record<Shape, string>>;
  readonly moves: Readonly<Record<MoveKind, string>>;
  readonly items: Readonly<Record<ItemKind, string>>;
  readonly says: Readonly<Record<Phrase, string>>;
  readonly nouns: Readonly<Record<NounKey, Noun>>;
  /** Open: the settings list the colors, the engine knows none of them. */
  readonly colors: Readonly<Record<string, string>>;
  /** Open: a terrain is named by the card that lays it, since 3.16. */
  readonly grounds: Readonly<Record<string, string>>;
  /** One per card of the repository — the completeness test accepts no hole. */
  readonly cards: Readonly<Record<CardId, CardName>>;
};
