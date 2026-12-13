/**
 * What the engine knows of a card — which is very little, on purpose.
 *
 * A card has an id, a **cost by colour** (ADR-17: `{ generic: 3 }` for a grey
 * card, payable with any three crystals; `{ white: 4 }` for a white one, four
 * white crystals and nothing else) on the one scale every card shares (PRD 6.3,
 * settled 2026-09-20: one to ten in all), and the unit it puts on the board.
 * Nothing else yet: effects and targets are Epic 3, and they will be added to
 * this type, not around it.
 *
 * The engine never holds a list of cards. It is handed one, match by match,
 * the way it is handed the rules (ADR-04).
 */
import { type Coverage, type Unit } from '../board';
import { type HeroClassId, type PieceKind } from '../classes';
import { type Spell } from './effect';
import { type Trigger } from './trigger';

export type CardId = string;

/** The "colour" of a cost any crystal may pay — the grey of the common cards (ADR-17). */
export const GENERIC = 'generic';

/**
 * How many crystals of each colour a card asks for. The keys are colours the
 * rules list, or `generic`; a coloured cost has no generic part (ADR-17).
 */
export type Cost = Readonly<Record<string, number>>;

/**
 * The unit a card puts down, as printed — without a facing: that is chosen
 * when the unit is placed, because it depends on where it stands. An empty
 * object is a body that reaches nothing and does not move: the Pavise.
 */
export type UnitTemplate = {
  /**
   * **What the piece is** (4.10) — it strikes at arm's length, it shoots, it
   * casts spells. Copied onto the piece when it is put down, and read there
   * afterwards: `kindsOf()`, never this key.
   *
   * ⚠️ **Every card that prints a unit must say it**, settled by the user on
   * 2026-12-12: « Toujours obligatoire ». The **Pavise** included, which has no
   * reach at all and is `melee` — it strikes nothing because it has no reach,
   * not because it were of another nature.
   *
   * ⚠️ **The type leaves it optional, and the validator does not.** Requiring
   * it here would make `{}` — the Pavise, and every unit a test builds by hand
   * — impossible to write. What judges card data is `problemsWith`, which
   * refuses a printed unit that says nothing: `missingKey`.
   *
   * ⚠️ **A list, against my own recommendation.** No piece of the game is
   * hybrid; the user asked for the room all the same: « une liste ? si jamais
   * une créature est hybride, il faut pouvoir prévoir le cas ».
   */
  readonly kinds?: readonly PieceKind[];
  readonly coverage?: Omit<Coverage, 'facing'>;
  readonly speed?: number;
  readonly armor?: number;
  /**
   * **How many armour tokens its blow takes.** Absent means one, what every
   * blow has always taken; the Tree takes three (4.6).
   *
   * The user's word is « dégâts », and he settled it twice — see STORY-4.6.
   */
  readonly damage?: number;
  /** How it goes from square to square — the Rider's straight line (3.3). */
  readonly moves?: Unit['moves'];
  /** It holds no square on a turn it walked — the Scout (3.3). */
  readonly controlsNothingAfterMoving?: boolean;
  /** It may walk with its hero, for free, when the player says so — the Escort (3.3). */
  readonly followsHero?: boolean;
  /** It steps aside for its own hero when he is in check — the Escort (3.4). */
  readonly letsHeroThrough?: boolean;
  /**
   * What the piece gives while it stands there — the Banneret's square of
   * movement to its neighbours, the Jester's crystal to his camp (3.2). Read
   * again every time the question is asked, never written on anybody.
   */
  readonly gives?: Unit['gives'];
  /**
   * What the player may set off on this piece, once a turn and for free — the
   * Herald's activation, the Chamberlain's discard, the Confessor's freed square
   * (3.7). Its shape is a spell's: choices the player clicks, then effects.
   *
   * A choice of a power counts from the **piece**, not from the hero: `from:
   * 'self'`. And unlike a card, nothing is paid and no activation is spent —
   * what bounds it is once a turn.
   */
  readonly power?: Spell;
  /**
   * What the piece listens for while it stands there — « quand ceci arrive,
   * fais cela » (3.10). *Old Stump* grows a spore at every death.
   *
   * Read off the card every time, never written on anybody — the same way an
   * aura is, and the Chamberlain's question, and a power. A piece dies and what
   * it listened for stops on its own; nothing has to be remembered and nothing
   * can be left behind.
   *
   * A list, because a piece may listen for more than one thing, and they go off
   * **in the order printed**.
   */
  readonly triggers?: readonly Trigger[];
};

/**
 * A card puts a unit down, or it does something — and a card that does neither
 * is a card written wrong, which the validator of story 3.2 will refuse.
 *
 * A creature prints its `unit` and needs no `spell`: played from the hand, it
 * is summoned on an empty square of its own camp, inert for the turn (PRD 7.1).
 * A card that wants to be put down elsewhere says so by carrying a `spell` of
 * its own, with its choices — the printed unit is what `summon` puts down.
 */
export type Card = {
  readonly id: CardId;
  /**
   * **Whose class this card belongs to** (4.1.4) — absent means it is one of
   * the common cards, which is what `generic` means everywhere else.
   *
   * ⚠️ **The engine never reads it.** It used to be carried by the name of the
   * file a card sat in — `mage.json` — and a folder per card took that away, so
   * it had to be written on the card. It is here to be *kept*, the way an id
   * is, not to be acted on: no rule branches on it.
   */
  readonly heroClass?: HeroClassId;
  /**
   * **What this card may bring with it that is not in a deck** (4.1.4).
   *
   * A match is handed the cards of its two decks, and nothing else. A card that
   * summons *another card* — a Wolf that no deck holds — must say so, or the
   * engine would be asked for a card it was never given.
   *
   * Either the cards by name, or a filter to draw from. **The engine neither
   * resolves nor reads it**: `packages/simulation` loads what it names when a
   * deck is given, and writes the result into the match. Here it is a key that
   * is checked, so a card cannot name a card that does not exist.
   */
  readonly brings?: Brings;
  readonly cost: Cost;
  readonly unit?: UnitTemplate;
  readonly spell?: Spell;
};

/**
 * **What a card brings**: the cards by name, or the shape of the cards it may
 * draw from — « une carte au hasard parmi les cartes du Mage à 3 ou moins ».
 *
 * A filter is resolved **once**, when the deck is given, and the result is
 * written down: that is what keeps a replay faithful when the catalogue grows
 * later (4.1.4 §3).
 */
export type Brings = readonly CardId[] | BringsFilter;

/** The shape of the cards a card may draw from — every key given must match. */
export type BringsFilter = {
  /** What it may cost, all colours added up — `totalCost`. */
  readonly cost?: { readonly min?: number; readonly max?: number };
  /** Whose class — absent means it does not care, not « the common ones ». */
  readonly heroClass?: HeroClassId;
};

/** Does this card answer that filter? Read by `packages/simulation`, never by the engine. */
export function fits(card: Card, filter: BringsFilter): boolean {
  if (filter.heroClass !== undefined && card.heroClass !== filter.heroClass) return false;
  const cost = totalCost(card);
  if (filter.cost?.min !== undefined && cost < filter.cost.min) return false;
  return !(filter.cost?.max !== undefined && cost > filter.cost.max);
}

/** The card with that id, or nothing — the engine is handed the list, it does not own one. */
export function cardCalled(id: CardId, cards: readonly Card[]): Card | undefined {
  return cards.find((card) => card.id === id);
}

/**
 * **The card a piece was made from** — its id, then its id without its number,
 * because a piece put down is numbered: `herald-1` comes from `herald`.
 *
 * ⚠️ **Nothing is written on the piece to say so**, and this is why: a piece
 * carries its characteristics, never its identity *(see `Unit.colors`)*. The id
 * is the only thread back to the card, and it is a thread the engine should
 * pull as rarely as possible — here, and in the reactions a piece carries.
 */
export function cardOfUnit(id: string, cards: readonly Card[]): Card | undefined {
  return cardCalled(id, cards) ?? cardCalled(id.replace(/-\d+$/, ''), cards);
}

/** All the crystals a card asks for, whatever their colour — what the grey stock pays at setup. */
export function totalCost(card: Card): number {
  return Object.values(card.cost).reduce((sum, count) => sum + count, 0);
}

/**
 * **The colours a cost is made of, sorted** (4.7) — what gets written on a
 * piece when it is put down, and what `same` and `other` compare.
 *
 * ⚠️ **Sorted where they are born.** A canonical position is unique, so a
 * piece's colours must have one order and not the order its cost happened to
 * be written in. Sorting here means the notation, the journal of a match and a
 * deep comparison in a test all see the same thing.
 *
 * ⚠️ **A colour whose count is zero is not a colour** — `{ green: 0 }` is a
 * card that asks for no green. The validator refuses it on a card, but a cost
 * built by hand may still say it, and a piece must not come out green for it.
 *
 * ⚠️ **And `generic` is NOT a colour** — grey is the absence of one *(the
 * glossary: « gris / incolore »)*, and the rules list the colours without it.
 * So a common card's creature carries no colour at all, exactly like the hero,
 * and `same` and `other` never match it. An Archer is not green, not white: it
 * is grey, which is to say nothing.
 */
export function colorsOf(cost: Cost): readonly string[] {
  return Object.entries(cost)
    .filter(([color, count]) => color !== GENERIC && count > 0)
    .map(([color]) => color)
    .sort();
}
