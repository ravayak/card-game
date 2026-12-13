/**
 * **A card, written for a player.**
 *
 * It receives **the card itself** — never a path, never a query — and **a
 * language as data**. It does not know where the card comes from: a file, a
 * database, or a card invented at run time. That is all « generic » means.
 *
 * ## The rule of comprehension — story 4.1.6, posed on 2026-11-03
 *
 * > **Does a player who has never seen this game understand this sentence, on
 * > his own?**
 *
 * A first version translated the **structure of the data**: `unit` + `spell`
 * gave « unité et sort », an effect carrying `to: 0` gave « la cible 1 », a
 * `watch` gave « surveille ». Exact, and unreadable.
 *
 * Six rules, taken from Hearthstone, Duelyst, and from the design documents of
 * this game:
 *
 * 1. **One sentence, one verb, in the imperative**, the verb first.
 * 2. **The target lives INSIDE the sentence** — « Tue un minion ennemi à
 *    portée 4 », never « choisis un minion · tue la cible 1 ».
 * 3. **No word of the code**: `watch`, `zone`, `hold`, « cible 1 » do not exist.
 * 4. **The characteristics are labels**, not sentences — the « 3/4 ».
 * 5. **A card that puts down a creature IS a creature**, its text below.
 * 6. **A keyword** when the game has one — « Obstacle ».
 *
 * ⚠️ **Nothing is concatenated here.** The code fills holes; it is the
 * template of the language that decides the order of the words. Two
 * exceptions, and they go through `Intl` or through the language: an
 * **enumeration** (`ListFormat`) and the **capital** of a sentence's start,
 * which the language allows or not.
 */
import {
  ARMOR,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  type Card,
  type CardId,
  type Change,
  DISCARD,
  type Effect,
  FACE,
  FROM_EVENT,
  FROM_SELF,
  GIVE_ACTIVATION,
  GROUND,
  type Ground,
  HAS_GROUND,
  HOLD,
  KILL,
  LAY,
  PUSH,
  RAISE,
  RANGE,
  RAZE,
  STAR,
  SQUARE,
  SUMMON,
  SWAP_PLACES,
  type Spell,
  type Must,
  type Target,
  TELEPORT,
  UNIT,
  type Trigger,
  type UnitTemplate,
  type What,
  WATCH,
  type Zone,
} from '@card/engine';

import { type CardName, type Dictionary, MASCULINE, type NounKey, type Phrase } from './dictionary';
import { fill, type Values } from './message';

/**
 * One line of the text of a card.
 *
 * `depth` is **data**, not a margin invented by a component: a card with
 * drawers — *Cycle* has two — is read as drawers.
 */
export type Line = {
  readonly says: string;
  readonly depth: number;
};

/** A price, colour by colour. */
export type Price = {
  readonly color: string;
  readonly count: number;
  readonly says: string;
};

/** A card, as a player reads it. */
export type CardText = {
  readonly id: CardId;
  readonly name: string;
  readonly cost: readonly Price[];
  /** « Créature » or « Sort » — never both. */
  readonly type: string;
  /** The labels of a creature: « Croix 1 », « Déplacement 1 », « Armure 1 ». */
  readonly stats: readonly string[];
  /** The keywords: « Obstacle ». Explained once elsewhere, not on the card. */
  readonly keywords: readonly string[];
  /** What the card does, in sentences. */
  readonly text: readonly Line[];
};

/** The language ready to write, and the name of the card being read. */
type Pen = {
  readonly words: Dictionary;
  readonly plural: Intl.PluralRules;
  readonly list: Intl.ListFormat;
  readonly card: CardName;
};

/**
 * The choices of ONE spell, and those already named.
 *
 * A nested spell opens its own: its choices are its own, and its numbers mean
 * nothing next door.
 */
type Scope = {
  readonly choices: readonly Target[];
  readonly named: Set<number>;
};

const NOTHING = '';

/** A range of zero: a single possible square, so no choice to make. */
const NO_RANGE = 0;
/** A ground that neither lifts nor hampers — bare earth. */
const NO_RANGE_BONUS = 0;
const MINUS = 'minus';
const NEIGHBOURS = 1;

/**
 * Reads a card in a language.
 *
 * `brought` — **the cards this one may name** *(4.6, decision G)*. A card that
 * summons a named creature must say **its damage and its armour**, and for
 * that the named card has to be read: this package does not know where the
 * cards live, so they are **given** to it, like the language.
 *
 * ⚠️ **Empty by default, and that has no consequence**: a card that names
 * nobody does not need it, and a card that names one which is not given reads
 * as before, without the line. The validator, for its part, demands that the
 * named card exist and be `brings`ed.
 */
export function cardText(card: Card, words: Dictionary, brought: readonly Card[] = []): CardText {
  const pen: Pen = {
    words,
    plural: new Intl.PluralRules(words.locale),
    list: new Intl.ListFormat(words.locale, { type: 'conjunction' }),
    card: words.cards[card.id] ?? { says: card.id, gender: MASCULINE },
  };

  return {
    id: card.id,
    name: pen.card.says,
    cost: priceOf(card, pen),
    type: say(pen, card.unit === undefined ? 'type.spell' : 'type.unit'),
    stats: card.unit === undefined ? [] : statsOf(card.unit, pen),
    keywords: card.unit === undefined ? [] : keywordsOf(card.unit, pen),
    text: [
      ...(card.unit === undefined ? [] : unitText(card.unit, pen)),
      // ⚠️ **A hand-written sentence replaces the whole spell**, when the
      // engine's templates pile up into something unreadable, or when the user
      // dictates the sentence. **The count is no longer written here**: it
      // lives in `every-card.test.ts`, *« names every card that writes its own
      // sentence, and every card that replaces one word »*, which pins the
      // list — copied by hand, it went wrong five times. See
      // `CardName.spellSays`, which says why each card carries one.
      ...(card.spell === undefined
        ? []
        : pen.card.spellSays === undefined
          ? spellText(card.spell, pen, 0)
          : pen.card.spellSays.map((says) => ({ says, depth: 0 }))),
      // ⚠️ **After the hand-written sentence, and that is wanted**: the line
      // is **generated**, read on the creature, so it cannot lie when that
      // creature changes — where a hand-written sentence can.
      ...summonsText(card, pen, brought),
    ],
  };
}

/**
 * **What a card says of the creature it puts down** — its damage and its
 * armour *(4.6, decisions G and H)*.
 *
 * ⚠️ **A single path for both kinds of card** *(decision H, settled by the
 * user on 2026-12-09)*. A card that **names** another card — Awaken names the
 * Tree — reads the numbers on it; a card that **prints its own unit** — the
 * Cycle, Necrosis, the Old stump — reads them on itself. Both write **the same
 * sentence**, with the same template: two pieces of code writing the same
 * sentence would contradict each other one day.
 *
 * ⚠️ **And the defaults of the game are said in plain words.** The three cards
 * that print their unit carry **neither `damage` nor `armor`**, so the line
 * says *« 1 dégât et aucune armure »* — what the engine applies. That was the
 * reason they had first been set aside: their labels were supposed to show
 * those numbers, and **they do not show them** *(review of 2026-12-09, finding
 * 22)*.
 *
 * ⚠️ **One line per creature, without a duplicate**: two effects that put down
 * the same creature say its numbers only once.
 *
 * ⚠️ **And a card that puts down a COPY says nothing of it** *(4.7)* — it
 * names no card and prints no unit, so `putsDown` returns nothing of it and no
 * line is written. **This is read on the data**, and that is what allowed the
 * `COPIES` list of story 4.6 to be removed: it existed because the data of the
 * Cycle said *« pose le corps que j'imprime »* when it meant *« une copie »*.
 * The `like` of 4.7 says it at last.
 */
function summonsText(card: Card, pen: Pen, brought: readonly Card[]): readonly Line[] {
  const said = new Set<CardId | undefined>();
  const lines: Line[] = [];

  for (const named of putsDown(card.spell)) {
    if (said.has(named)) continue;
    said.add(named);

    const laid = creatureLaid(named, card, pen, brought);
    if (laid === undefined) continue;

    lines.push({
      says: sentence(
        say(pen, 'summons.stats', {
          name: laid.name,
          damage: laid.unit.damage ?? ONE_TOKEN,
          armor: laid.unit.armor ?? NO_ARMOR,
        }),
        pen,
      ),
      depth: 0,
    });
  }
  return lines;
}

/**
 * **The creature an effect puts down, and its name.**
 *
 * `named` absent means *the unit the card prints*: its name is then the one
 * the language gives it — *« un spore »* — or, failing that, the name of the
 * card. A named card that was not given to us returns nothing: the line is not
 * written, rather than saying invented numbers.
 */
function creatureLaid(
  named: CardId | undefined,
  card: Card,
  pen: Pen,
  brought: readonly Card[],
): { readonly unit: UnitTemplate; readonly name: string } | undefined {
  if (named === undefined) {
    return card.unit === undefined ? undefined : { unit: card.unit, name: pen.card.creature ?? pen.card.says };
  }

  const other = brought.find((one) => one.id === named);
  if (other?.unit === undefined) return undefined;
  return { unit: other.unit, name: pen.words.cards[named]?.says ?? named };
}

/**
 * **What a spell puts down, wherever that may be** — powers and reactions
 * included.
 *
 * The identifier of a named card, or `undefined` for the unit the card prints
 * itself.
 */
function putsDown(value: unknown): readonly (CardId | undefined)[] {
  if (Array.isArray(value)) return value.flatMap((one) => putsDown(one));
  if (value === null || typeof value !== 'object') return [];

  const here = value as Record<string, unknown>;
  const mine =
    here.does === SUMMON || here.does === RAISE ? [typeof here.card === 'string' ? here.card : undefined] : [];
  return [...mine, ...Object.values(here).flatMap((one) => putsDown(one))];
}

/** A blow takes one token without writing it, and no armour is written zero. */
const ONE_TOKEN = 1;
const NO_ARMOR = 0;

function priceOf(card: Card, pen: Pen): readonly Price[] {
  return Object.entries(card.cost).map(([color, count]) => ({
    color,
    count,
    says: say(pen, 'cost', { count, color: fill(pen.words.colors[color] ?? color, { count }, pen.plural) }),
  }));
}

// --- the creature a card prints ---------------------------------------------

/** The labels — what is read at a glance, and does not make a sentence. */
function statsOf(unit: UnitTemplate, pen: Pen): readonly string[] {
  // ⚠️ **The reach is a LABEL, and nothing else** *(settled by the user on
  // 2026-12-07)*. It had a sentence for a month — one per shape, inherited by
  // **every** creature —, and it is removed: none of the wordings tried was
  // understood. The card therefore says its reach as it says its movement and
  // its armour: a label, on the same line as the other two.
  return [
    ...(unit.coverage === undefined
      ? []
      : [say(pen, 'stat.reach', { shape: pen.words.shapes[unit.coverage.shape], range: unit.coverage.range })]),
    ...(unit.speed === undefined ? [] : [say(pen, 'stat.speed', { speed: unit.speed })]),
    // ⚠️ **Damage and armour are ALWAYS written, defaults included**
    // *(4.7, asked for by the user on 2026-12-09: « il y a plein de cartes
    // qui n'affichent pas encore leurs dégats … il faut toute les faire », then
    // « ni leur armure d'ailleurs »)*.
    //
    // **And they say what the engine applies** when the card stays silent: no
    // armour, one damage — *« Par défaut non 0 point d'armure mais
    // forcément 1 poitn de dégat »*. So nothing is written on the cards, and
    // 18 creatures gain their two labels without a file moving, and **it is a
    // test that holds this count** — « writes the two numbers on every
    // creature of the repository » —, because a number inside a sentence goes
    // wrong again: this one said 19 for a whole day.
    //
    // ⚠️ **This reverses a decision I took alone at 4.6**: the damage label
    // was written only if the card carried the number, on the grounds that a
    // « Dégâts 1 » label would repeat the rule. **It does not repeat it, it
    // teaches it** to a player who has no other way of knowing it — and
    // « Armure 0 » tells him the creature dies on the first blow.
    say(pen, 'stat.damage', { damage: unit.damage ?? ONE_TOKEN }),
    say(pen, 'stat.armor', { armor: unit.armor ?? NO_ARMOR }),
  ];
}

/**
 * **Obstacle** — a creature that prints nothing at all: it occupies its square,
 * it stops rays, it closes the way, and it will never do anything else. The
 * Pavise, the spore. A keyword rather than a sentence, because a keyword is
 * explained once for every card.
 *
 * ⚠️ **`kinds` does not count, since story 4.10.** It was `Object.keys(unit)`
 * empty, and every card now says what its creature is — so the spore and the
 * Pavise stopped reading « Obstacle » the moment the key was written. What
 * makes an obstacle is printing nothing it can DO; saying what it is says
 * nothing it can do.
 */
function keywordsOf(unit: UnitTemplate, pen: Pen): readonly string[] {
  const doings = Object.keys(unit).filter((key) => key !== 'kinds');
  return doings.length === 0 ? [say(pen, 'keyword.obstacle')] : [];
}

function unitText(unit: UnitTemplate, pen: Pen): readonly Line[] {
  const lines: Line[] = [];
  const add = (says: string): number => lines.push({ says: sentence(says, pen), depth: 0 });

  // ⚠️ **No reach sentence** *(2026-12-07)*: it is a label, in `statsOf`, and
  // the six `reach.*` templates are **removed** from both languages and from
  // `PHRASES` along with it — keeping templates nobody prints would be dead
  // code that the completeness test would pass off as alive.

  if (unit.moves !== undefined) add(say(pen, 'unit.moves', { moves: pen.words.moves[unit.moves] }));
  if (unit.controlsNothingAfterMoving === true) add(say(pen, 'unit.controlsNothingAfterMoving'));
  if (unit.followsHero === true) add(say(pen, 'unit.followsHero'));
  if (unit.letsHeroThrough === true) add(say(pen, 'unit.letsHeroThrough'));
  if (unit.gives?.speed !== undefined) add(say(pen, 'unit.gives.speed', { speed: unit.gives.speed }));
  if (unit.gives?.crystalsIfHeroStayed !== undefined) {
    add(say(pen, 'unit.gives.crystalsIfHeroStayed', { crystals: unit.gives.crystalsIfHeroStayed }));
  }
  if (unit.power !== undefined) {
    add(say(pen, 'unit.power'));
    lines.push(...spellText(unit.power, pen, 1));
  }
  for (const trigger of unit.triggers ?? []) lines.push(...reactionLines(trigger, pen, 0, NOTHING));

  return lines;
}

// --- what a card does -------------------------------------------------------

/**
 * The text of a spell: **its effects, and nothing else**.
 *
 * Choices are not announced — they are read **inside** the sentence that
 * touches them. A choice no effect names, on the other hand, is stated all the
 * same: it exists, so the player will have to make it.
 */
function spellText(spell: Spell, pen: Pen, depth: number, open?: Scope): readonly Line[] {
  const scope: Scope = open ?? { choices: spell.choices, named: new Set() };
  // ⚠️ **A LONG choice is stated in a sentence of its own** — settled by the
  // user on 2026-12-07, on two cards he judged unreadable: *Hardwood* chained
  // **two distances** inside one group, *Snare* put **27 words** before its
  // verb. Announced first, the choice is then referred back to by « ce
  // minion », « cette case » — what `Noun.again` knows how to say.
  //
  // **Long means two things, and they are read off the data**: a choice whose
  // distance **another choice** counts from, or a choice carrying **more than
  // one** condition. It was already the shape of the Old Stump, which read
  // well, and that is why it served as the model.
  const announced = spell.choices.flatMap((choice, at) =>
    scope.named.has(at) ||
    !(spell.choices.some((other) => other.from === at) || (choice.must ?? []).length > 1)
      ? []
      : [{ says: sentence(say(pen, 'choose', { target: targetSays(at, pen, scope) }), pen), depth }],
  );
  const lines = spell.effects.flatMap((effect) => effectLines(effect, pen, scope, depth));
  const forgotten = spell.choices.flatMap((_choice, at) =>
    scope.named.has(at)
      ? []
      : [{ says: sentence(say(pen, 'choose', { target: targetSays(at, pen, scope) }), pen), depth }],
  );

  return [...announced, ...forgotten, ...lines];
}

function effectLines(effect: Effect, pen: Pen, scope: Scope, depth: number): readonly Line[] {
  // The language decides on elision: the code only tells it whether what it
  // has just written starts with a vowel, according to ITS OWN list.
  const vowel = (said: string): string => (pen.words.vowels.includes(said.charAt(0).toLowerCase()) ? 'yes' : 'no');
  const line = (values: Values = {}): Line => ({
    says: sentence(fill(pen.card.instead?.[effect.does] ?? pen.words.does[effect.does], values, pen.plural), pen),
    depth,
  });
  // With a zone, WHAT IS TOUCHED is the zone, and the target is only its
  // centre: « les cases voisines d'un minion ami », not « un minion ami, ainsi
  // que les cases voisines ». The first version said the opposite.
  const at = (n: number): string => targetSays(n, pen, scope);
  // ⚠️ **A zone is stated in TWO sentences**, and that is the shape of the
  // design documents: *« Choisis une case : chaque bois sur cette case et sur
  // ses voisines se lève »* — `Docs/classes/druid.md`. All in one go, the
  // Awaken ran 24 words before its verb *(review of 2026-11-03, 2nd pass)*.
  const around = (n: number, zone?: Zone): string =>
    zone === undefined ? at(n) : zoneSays(zone, pen, at(n), scope.choices[n]?.what ?? SQUARE);
  const naming = (n: number, zone?: Zone): readonly Line[] =>
    zone === undefined || scope.named.has(n) || scope.choices[n] === undefined
      ? []
      : [{ says: sentence(say(pen, 'choose', { target: at(n) }), pen), depth }];

  switch (effect.does) {
    case SUMMON:
    case RAISE: {
      const first = naming(effect.where, effect.zone);
      return [...first, line({ name: pen.card.says, where: around(effect.where, effect.zone) })];
    }
    case RAZE: {
      const first = naming(effect.where, effect.zone);
      const where = around(effect.where, effect.zone);
      return [...first, line({ where, vowel: vowel(where) })];
    }
    case GROUND:
      return [
        ...naming(effect.where, effect.zone),
        line({ where: around(effect.where, effect.zone), ground: groundSays(effect.ground, pen) }),
      ];
    case LAY:
      return [
        line({
          where: at(effect.where),
          item: pen.words.items[effect.item],
          hidden: effect.hidden === true ? say(pen, 'hidden') : NOTHING,
        }),
      ];
    case ARMOR:
      return [...naming(effect.to, effect.zone), line({ to: around(effect.to, effect.zone), count: effect.count })];
    case KILL:
      return [line({ what: at(effect.what) })];
    case TELEPORT:
      return [line({ to: at(effect.to) })];
    case PUSH:
    case FACE:
      return [line({ who: at(effect.who) })];
    case SWAP_PLACES: {
      // Two choices written identically are stated as « deux unites amies »,
      // not « une unite amie et une unite amie » — it is the wording of the
      // design documents, and it is what a player reads on a swap.
      const twins = same(scope.choices[effect.a], scope.choices[effect.b]);
      if (twins) scope.named.add(effect.b);
      if (twins) return [line({ same: 'yes', a: twoSays(effect.a, pen, scope) })];
      const [a, b] = [at(effect.a), at(effect.b)];
      return [line({ same: 'no', a, b, aVowel: vowel(a), bVowel: vowel(b) })];
    }
    case GIVE_ACTIVATION:
      return [line({ to: at(effect.to), count: effect.count })];
    case HOLD:
      return [line({ on: at(effect.on), change: changeSays(effect.change, effect.turns, pen) })];
    case DISCARD:
      return [line()];
    case WATCH: {
      const held = effect.on ?? effect.where;
      // ⚠️ **The piece is NAMED first, then referred back to** — « Choisis un
      // minion ami. Tant que ce minion est en vie, … ». It is the turn of
      // phrase of the design documents, and it avoids elision (« tant que un »).
      // ⚠️ **A range of 0 is NOT a choice**: there is only one possible square
      // — the one it is counted from. Announcing it with « Choisissez une case
      // où se tient cette unité » made the player believe he decides something,
      // and the next line then referred back to it: that is what made the Cycle
      // unreadable *(the user, on 2026-11-13: « ça ne dit pas ce que la carte
      // fait, c'est très mal exprimé »)*.
      //
      // The Old Stump, for its part, keeps its line: its minion really is
      // chosen, within 4 squares of the hero.
      const forced = held !== undefined && scope.choices[held]?.range === NO_RANGE;
      const names =
        held === undefined || forced || scope.named.has(held)
          ? []
          : [{ says: sentence(say(pen, 'choose', { target: at(held) }), pen), depth }];
      return [...names, ...reactionLines(effect.trigger, pen, depth, hangsOn(effect, pen, scope))];
    }
  }
}

/**
 * **A reaction: its sentence, then what it does.**
 *
 * ⚠️ **A trigger's first choice is not a choice of the player's**: if it counts
 * from the event, it is the event's **filter** — « chaque fois qu'un minion
 * ennemi meurt », not « chaque fois qu'une pièce meurt · choisis un minion
 * ennemi là où ça vient de se passer ». So it goes into the trigger's sentence,
 * and nowhere else.
 */
function reactionLines(trigger: Trigger, pen: Pen, depth: number, hangs: string): readonly Line[] {
  const scope: Scope = { choices: trigger.does.choices, named: new Set() };
  const first = trigger.does.choices[0];
  const onTheEvent = first?.from === FROM_EVENT;
  // ⚠️ A filter that designates a SQUARE does not say what dies: old-stump
  // announced « chaque fois qu'une case meurt ». Only a filter designating a
  // piece replaces « une piece » in the trigger's sentence.
  const describes = onTheEvent && (first?.what === UNIT || first?.role !== undefined);
  if (onTheEvent && !describes) scope.named.add(0);

  return [
    {
      says: sentence(
        fill(
          pen.words.does[WATCH],
          {
            hangs,
            // The moment is filled BEFORE entering the sentence: a hole laid
            // down by a value is not read again, and it would come out as is.
            when: fill(
              pen.words.whens[trigger.when],
              { what: describes ? targetSays(0, pen, scope, true) : say(pen, 'trigger.piece') },
              pen.plural,
            ),
            within: within(trigger, pen),
          },
          pen.plural,
        ),
        pen,
      ),
      depth,
    },
    ...spellText(trigger.does, pen, depth + 1, scope),
  ];
}

/**
 * What holds a reaction a spell has laid down: a piece, or a duration.
 *
 * ⚠️ **« surveille depuis la cible 1 » means nothing.** Hooked to a piece, the
 * reaction holds **as long as that piece is alive**; dated, it holds **for N
 * turns**. That is what has to be said.
 */
function hangsOn(
  effect: { readonly on?: number; readonly where?: number; readonly turns?: number },
  pen: Pen,
  scope: Scope,
): string {
  // Hooked to a PIECE, the reaction holds as long as it lives; laid on a
  // SQUARE, it holds for the printed time: a square does not die.
  if (effect.on !== undefined) return say(pen, 'watch.while', { target: targetSays(effect.on, pen, scope) });
  const lasting = (turns: number): string => say(pen, 'duration', { endOf: endOf(turns, pen) });
  if (effect.where !== undefined && effect.turns !== undefined) {
    return say(pen, 'watch.there', { target: targetSays(effect.where, pen, scope), duration: lasting(effect.turns) });
  }
  return effect.turns === undefined ? NOTHING : say(pen, 'watch.turns', { duration: lasting(effect.turns) });
}

/**
 * **How long a change holds, in a player's words.**
 *
 * ⚠️ **`turns` counts HAND-OVERS**, not turns of play: `turns: 2` covers your
 * turn and the opponent's, and `turns: 4` two of your turns. Printing them as
 * they stand announced durations **twice too long** — found by the review of
 * 2026-11-03, and the repository had decided it six times, among them
 * `Docs/classes/mage.md`: *« ACTÉ le 2026-09-26 : "2 tours" se lit ainsi, et
 * pas "deux tours pleins", qui en ferait quatre »*.
 *
 * A single table, two uses: a **duration** — « jusqu'à la fin du tour d'en
 * face » — and a **date** — « à la fin du tour d'en face », for a change that
 * only starts at that moment.
 */
function endOf(turns: number, pen: Pen): string {
  return say(pen, 'endOf', { turns });
}

function changeSays(change: Change, turns: number, pen: Pen): string {
  const values: Values = { duration: say(pen, 'duration', { endOf: endOf(turns, pen) }), endOf: endOf(turns, pen) };
  const written = pen.card.instead?.[change.does] ?? pen.words.changes[change.does];
  if (change.does !== RANGE) return fill(written, values, pen.plural);
  return fill(written, { ...values, sign: change.by < 0 ? MINUS : NOTHING, amount: Math.abs(change.by) }, pen.plural);
}

function within(trigger: Trigger, pen: Pen): string {
  return trigger.within === undefined ? NOTHING : say(pen, 'trigger.within', { within: trigger.within });
}

// --- the target, INSIDE the sentence that touches it ------------------------

/**
 * **The first time it is named, afterwards it is referred back to.**
 *
 * « Donne un jeton d'armure à une unité amie à portée 4 », then « cette
 * unité ». Never « la cible 1 »: a number is a detail of the JSON.
 */
function targetSays(at: number, pen: Pen, scope: Scope, asFilter = false): string {
  const target = scope.choices[at];
  if (target === undefined) return NOTHING;

  const noun = pen.words.nouns[(target.role ?? target.what) as NounKey];
  if (scope.named.has(at)) return noun.again;
  scope.named.add(at);

  const names = target.name !== undefined;
  const carries = names && (target.must ?? []).includes(HAS_GROUND);

  // ⚠️ **`whose` and `gender` go RAW into the template**, never rendered here:
  // French puts the adjective after the noun and makes it agree — « une unité
  // amie » —, English puts it before and picks the article — « an enemy
  // minion ». Only the language can decide both, and it does so with a `select`.
  // A square at range zero from another square IS that square. Without that,
  // Cycle said « une case libre ou se tient cette case ».
  if (target.range === 0 && typeof target.from === 'number' && bothSquares(target, scope)) {
    return say(pen, 'target.same', { from: targetSays(target.from, pen, scope), must: mustSays(target, pen, carries) });
  }

  return say(pen, 'target', {
    noun: noun.says,
    whose: target.whose ?? NOTHING,
    gender: noun.gender,
    // A trigger's filter does NOT repeat where the thing happened: the
    // trigger's sentence already says it. « chaque fois qu'un minion ennemi
    // meurt », not « ... un minion ennemi la ou ca vient de se passer meurt ».
    where: asFilter ? NOTHING : whereSays(target, pen, scope),
    sight: target.sight === true ? say(pen, 'target.sight') : NOTHING,
    must: mustSays(target, pen, carries),
    ground: !names || carries ? NOTHING : say(pen, 'target.named', { name: groundName(target.name as string, pen) }),
  });
}

/** Two choices written exactly alike — so interchangeable for the player. */
function same(a: Target | undefined, b: Target | undefined): boolean {
  return a !== undefined && b !== undefined && JSON.stringify(a) === JSON.stringify(b);
}

/** « deux unites amies » — the plural noun, its adjective agreed by the language. */
function twoSays(at: number, pen: Pen, scope: Scope): string {
  const target = scope.choices[at] as Target;
  scope.named.add(at);
  const noun = pen.words.nouns[(target.role ?? target.what) as NounKey];
  return say(pen, 'target.two', { noun: noun.many, whose: target.whose ?? NOTHING, gender: noun.gender });
}

/** Do both designate a square? Then range zero merges them into one. */
function bothSquares(target: Target, scope: Scope): boolean {
  const from = scope.choices[target.from as number];
  return target.role === undefined && target.what === SQUARE && from?.what === SQUARE && from.role === undefined;
}

/**
 * ⚠️ **A range of zero is not stated as « à portée 0 »**: it is the square
 * itself. Without that, *Cycle* gave « à portée 0 de là où ça vient de se
 * passer ».
 */
function whereSays(target: Target, pen: Pen, scope: Scope): string {
  if (target.range === undefined) return NOTHING;
  if (target.range > 0) {
    // A range counted from ANOTHER TARGET does not take the same turn of
    // phrase as from the hero: in French « de ton heros » but « d'une unite
    // amie ». Elision belongs to the language, so to two templates, not to a
    // rule.
    // ⚠️ **A single template, and no more elision** *(2026-12-07)*. There were
    // two, picked on « does the distance start from another target? » — true
    // as long as another target was written « une unité amie ». Since a long
    // choice is announced separately and referred back to by « ce minion »,
    // **none of the origins starts with a vowel**: neither « votre héros », nor
    // « cette pièce », nor « là où ça vient de se passer », nor any
    // back-reference. The second template was therefore a branch nothing could
    // reach, and the coverage said so.
    return say(pen, 'target.range', { range: target.range, from: fromSays(target.from, pen, scope) });
  }

  // A range of zero is stated **differently depending on where it starts
  // from**: another target's square is « où se tient … », an event's is « là
  // où ça vient de se passer ». A single turn of phrase for both would be
  // wrong in one of the two.
  const from = target.from;
  if (typeof from === 'number') return say(pen, 'target.at.target', { from: targetSays(from, pen, scope) });
  if (from === FROM_SELF) return say(pen, 'target.at.self');
  if (from === FROM_EVENT) return say(pen, 'target.at.event');
  return say(pen, 'target.at.hero');
}

/**
 * ⚠️ **When absent, it is the hero** — `Target.from` says so: « left out with a
 * range, the range is counted from the hero all the same ».
 */
function fromSays(from: Target['from'], pen: Pen, scope: Scope): string {
  if (typeof from === 'number') return targetSays(from, pen, scope);
  if (from === FROM_SELF) return say(pen, 'target.from.self');
  if (from === FROM_EVENT) return say(pen, 'target.from.event');
  return say(pen, 'target.from.hero');
}

/**
 * **A square's conditions, and how they attach.**
 *
 * ⚠️ **They are not all joined by « et ».** « libre » is an adjective: it
 * sticks to the noun — *une case libre*. « qui contient un bois » is a clause:
 * it follows, and two clauses take « et » between them. Joining them all the
 * same way gave *« chaque case libre ET qui contient un bois »* — pointed out
 * by the user on 2026-11-13.
 *
 * **Which ones attach is knowledge of the LANGUAGE**, not of the composer:
 * `Dictionary.attaches` says so, and a language with no adjective leaves the
 * list empty.
 */
function mustSays(target: { readonly name?: string; readonly must?: readonly Must[] }, pen: Pen, carries: boolean): string {
  const said = (must: Must): string =>
    carries && must === HAS_GROUND
      ? say(pen, 'target.ground', { name: groundName(target.name as string, pen) })
      : pen.words.musts[must];
  const all = target.must ?? [];
  const attached = all.filter((must) => pen.words.attaches.includes(must)).map(said);
  const clauses = all.filter((must) => !pen.words.attaches.includes(must)).map(said);
  const together = [...attached, ...(clauses.length === 0 ? [] : [pen.list.format(clauses)])];
  return together.length === 0 ? NOTHING : say(pen, 'target.must', { must: together.join(' ') });
}

/**
 * **A star of range 1 is the neighbouring squares**, and that is how it is
 * said.
 *
 * ⚠️ **It is the only zone shape in the repository** — measured on 2026-12-08:
 * the **four** files with a zone carry `star 1`, namely `awaken/1.json`,
 * `awaken/2.json`, `bark/1.json` and `grove/1.json`. The other branch —
 * `zone.shape.*` — is therefore reached by **no data at all**, and it is a test
 * that holds it *(STORY-4.5, mineur 53 de la passe 5)*.
 *
 * ⚠️ **This line said the opposite for a whole day**: `awaken/2.json` carried a
 * **cross** of 1 for a few hours, while the user tried to shrink the zone to
 * hold the price, then came back to the full zone *(STORY-4.5, **D7 revised by
 * D11**)*.
 */
/**
 * **What a zone touches: its own conditions, AND the centre square.**
 *
 * ⚠️ `squaresOfZone` does `.with(around)` — `cards/target.ts` — so the centre
 * **is part of it**, and the zone carries `whose`, `role`, `must` and `name`
 * like a choice. Throwing them away announced the Bark's armor to **every**
 * neighbouring unit when the card gives it only to the **friendly** ones, and
 * kept quiet that the chosen square is served too *(review of 2026-11-03)*.
 *
 * ⚠️ **And it does state its geometry — EVERY zone spell states its zone on the
 * card, without exception.** That is decision **D8** of 2026-12-08, and his
 * words: *« LEs sorts de zone doivent préciser qu'ils sont des sorts de zone
 * sur la carte, c'est pourtant clair »*. It was removed from here for an hour,
 * and he refused it twice: *« c'est un sort de zone !!! »*, then *« ca cible
 * rien »* when the plan was to except only the Awaken.
 *
 * ⚠️ **And the end of the sentence depends on the shape**: *« et ses
 * voisines »* for the star of 1, *« et la zone représentée »* for any other,
 * where *« ses voisines »* would be false. See STORY-4.5, decision **D8**.
 */
function zoneSays(zone: Zone, pen: Pen, around: string, centre: What): string {
  // The centre may be named — « une case » — or recalled — « ce minion »: one
  // elides, the other does not. The language settles it, as everywhere else.
  const vowel = pen.words.vowels.includes(around.charAt(0).toLowerCase()) ? 'yes' : 'no';
  const noun = pen.words.nouns[(zone.role ?? zone.what) as NounKey];
  const what = say(pen, 'zone.each', {
    noun: noun.bare,
    whose: zone.whose ?? NOTHING,
    gender: noun.gender,
    must: mustSays(zone, pen, named(zone)),
  });
  // ⚠️ **Two questions, not one.** The CENTRE says how it is named — a square
  // is named as it is, a piece by the square it stands on. What the zone
  // TOUCHES says the preposition: a unit is **on** a square, a square is not
  // « on » a square, it is **among** the squares touched. Picking both from the
  // centre gave « chaque case sur cette case » *(review of 2026-11-03, 3rd
  // pass)*.
  const middle = say(pen, centre === SQUARE ? 'zone.centre.square' : 'zone.centre.unit', { around, vowel });
  const touches = zone.what === SQUARE ? 'square' : 'unit';

  if (zone.shape === STAR && zone.range === NEIGHBOURS) return say(pen, `zone.neighbours.${touches}`, { what, middle });
  // ⚠️ **Neither the shape nor the range is passed**: the user's pattern
  // refers to what the screen draws *(D8)*, not to a shape's name. They were
  // passed until 2026-12-08.
  return say(pen, `zone.shape.${touches}`, { what, middle });
}

/** The « carries terrain » condition and that terrain's name are said together. */
function named(of: { readonly name?: string; readonly must?: readonly Must[] }): boolean {
  return of.name !== undefined && (of.must ?? []).includes(HAS_GROUND);
}

// --- the terrain a card lays down -------------------------------------------

function groundSays(ground: Ground, pen: Pen): string {
  // A terrain's traits are a LIST, and it is the language that joins it —
  // « un terrain que personne ne traverse et qui arrete les tirs ». Stuck end
  // to end, it gave a sentence with nowhere to breathe.
  const traits = [
    ...(ground.blocksMovement === undefined ? [] : [say(pen, blocks(ground.blocksMovement))]),
    ...(ground.blocksSight === true ? [say(pen, 'ground.blocksSight')] : []),
    ...(ground.moveCost === undefined ? [] : [say(pen, 'ground.moveCost', { moveCost: ground.moveCost })]),
    // ⚠️ **Lifting and hampering are two sentences** (4.9): a ground that
    // lifts reaches shooters and casters only and takes the neighbours away,
    // one that hampers hampers everybody — and the plural of a negative
    // number would read « -1 cases » besides. No card of the repository
    // prints a negative one, but `problemsWith` takes any whole number, and a
    // card is a value that may come from anywhere (review pass 8, minor 48).
    ...(ground.rangeBonus === undefined
      ? []
      : [
          ground.rangeBonus > NO_RANGE_BONUS
            ? say(pen, 'ground.rangeBonus', { rangeBonus: ground.rangeBonus })
            : say(pen, 'ground.rangeMalus', { rangeBonus: -ground.rangeBonus }),
        ]),
  ];

  return say(pen, 'ground', {
    // ⚠️ **A named terrain is stated BY ITS NAME** — « un bois qui arrête les
    // tirs », and not « un terrain appelé un bois qui arrête les tirs », which
    // the user pointed out on 2026-11-13: *« devient un bois, plus court et
    // plus clair »*. With no name, the terrain is anonymous and the language
    // names it.
    named:
      ground.name === undefined
        ? say(pen, 'ground.anonymous')
        : say(pen, 'ground.named', { name: groundName(ground.name, pen) }),
    traits: traits.length === 0 ? NOTHING : say(pen, 'ground.traits', { traits: pen.list.format(traits) }),
  });
}

function blocks(whom: Ground['blocksMovement']): Phrase {
  if (whom === BLOCKS_NOBODY) return 'ground.blocksNobody';
  return whom === BLOCKS_EVERYBODY ? 'ground.blocksEverybody' : 'ground.blocksEnemies';
}

/** A terrain's name has been data since 3.16: with no sentence, it is said as it is. */
function groundName(name: string, pen: Pen): string {
  return pen.words.grounds[name] ?? name;
}

// --- the pen -----------------------------------------------------------------

/**
 * The capital at the start of a sentence.
 *
 * It is **typography**, and it belongs to the language: `capitalizes` says so.
 * A sentence often starts with its target — « une unité ennemie ne peut plus
 * marcher » —, so the template cannot carry it itself.
 */
function sentence(said: string, pen: Pen): string {
  // ⚠️ **A set-off clause falling at the end of a sentence closes on the full
  // stop, not on its comma** *(2026-12-07)*. A target's distance is written
  // between two commas — « une case libre, à 3 cases ou moins de votre héros,
  // que … » —, and the second has no reason to be there when nothing follows.
  // It is **typography**, so it lives here, in a single place, and not in every
  // template that could end on a set-off clause.
  //
  // ⚠️ **And it is the FULL STOP that eats that comma, not an end-of-string
  // rule.** A `.replace(/,$/u, '')` lived here for a day: the review proved it
  // never ran — not one sentence of the 39 cards ends on a bare comma, because
  // `sentence()` always receives the full stop. It is removed. See STORY-4.5,
  // decision D3 quater.
  const tidy = said.replace(/,(\s*[.,;:])/gu, '$1');
  return pen.words.capitalizes ? tidy.charAt(0).toLocaleUpperCase(pen.words.locale) + tidy.slice(1) : tidy;
}

function say(pen: Pen, phrase: Phrase, values: Values = {}): string {
  return fill(pen.words.says[phrase], values, pen.plural);
}
