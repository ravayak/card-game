/**
 * What a unit controls — the squares the enemy hero may not step onto.
 *
 * The whole game rests on this one sentence, from PRD §4.1:
 *
 * > The enemy hero cannot set foot on a controlled square. That is the only
 * > effect control has on a hero — and it is the only thing that mates.
 *
 * **Control depends on the square the unit stands on**, never on the unit
 * alone. A hill gives one more square of range — **to a shooter or a caster
 * only, and it takes that piece's neighbouring squares away** (4.9, `given()`
 * and `elevates()` below); a marsh takes one away from **everybody**. So the
 * order is fixed (ADR-15):
 *
 *   1. effective characteristics = the card's values + the terrain underfoot
 *      (+ auras and spells, later — they will be added here and nowhere else);
 *   2. the mask, computed from the **effective** values, never from the card's;
 *   3. check and escapes (story 1.8);
 *   4. the mate, read on the position at the end of a turn (ADR-11) — nothing
 *      is simulated; the effective values of step 1 are what it reads.
 *
 * Step 4 is what forbids remembering anything on the unit: moving onto a marsh
 * changes the unit, so a control set kept from an earlier board would be wrong
 * — and wrong in silence.
 */
import { CASTER, type PieceKind, SHOOTER, kindOf, powerOf } from '../classes';
import { type Board, type Terrain, type Unit, facingOfSide } from './board';
import { type Coverage, coveredFrom, needsFacing } from './coverage';
import { neighbors } from './geometry';
import { SquareSet } from './square-set';

/** A range can be brought down to nothing, never below it. */
const NO_RANGE = 0;

/**
 * The unit's coverage once the square it stands on has had its say.
 *
 * Only the range moves: a hill does not turn a ray into a cone, nor spin a
 * shooter around. And the card's own values are never touched — this returns a
 * new coverage, the printed one stays as it is.
 */
export function effectiveCoverage(unit: Unit, board: Board): Coverage | undefined {
  const printed = reachOf(unit);
  if (printed === undefined) return undefined;

  // The terrain that counts is the one under the shooter, not the one under
  // what it is aiming at.
  const ground = board.terrainAt(unit.square);
  const range = Math.max(NO_RANGE, printed.range + given(ground, unit));

  return { ...printed, range };
}

/** A piece that strikes at arm's length gains nothing from high ground. */
const NO_BONUS = 0;

/**
 * **What the ground under this piece does to its range.**
 *
 * ⚠️ **The gate is on what a terrain GIVES, never on what it takes.** The
 * user's words are « la case qui doit être **donnée** est uniquement à celle
 * d'un jeteur de sort ou archer » — so a marsh goes on holding everybody back,
 * a pikeman included. Gating both ways quietly stopped a marsh from hampering
 * melee at all, which nobody asked for; two tests of story 1.5 caught it the
 * minute it was written.
 */
function given(ground: Terrain | undefined, unit: Unit): number {
  const bonus = ground?.rangeBonus ?? NO_BONUS;
  if (bonus <= NO_BONUS) return bonus;

  return shootsOrCasts(unit) ? bonus : NO_BONUS;
}

/**
 * **Does the ground's range go to this piece?** Only to one that shoots or
 * casts — settled by the user on 2026-12-10, of the Watchtower:
 *
 * > « si le minion est un frappeur, lui donner une case de portée de plus
 * > n'est pas cohérent, la case qui doit être donnée est uniquement à celle
 * > d'un jeteur de sort ou archer »
 *
 * **It reads the categories, and nothing else** (4.10). Until then a creature
 * was judged on its printed reach — `printed >= 2` — because no card wrote what
 * it was. That number was a game rule living in the engine, which ADR-04
 * forbids, and the review of story 4.9 left it standing as its only open
 * finding. Story 4.10 wrote the categories on the cards, and the number is
 * gone: `kindsOf` answers for a creature as it answers for a hero.
 */
function shootsOrCasts(unit: Unit): boolean {
  return kindsOf(unit).some((kind) => kind === SHOOTER || kind === CASTER);
}

/**
 * **What this piece is** — the one question, for a hero and for a creature
 * alike (4.10).
 *
 * A **hero** says it with his class: the Priest casts at reach **1**, so
 * reading a range would refuse him what he must gain. A **creature** says it
 * with the categories its card printed and `summoned()` copied onto it.
 *
 * ⚠️ **One reader, because there are two shapes.** A card carries a list — the
 * user wanted room for a hybrid creature — while a class carries one word. A
 * hero therefore answers with a list of one. Anything that asked `unit.kinds`
 * directly would be blind to every hero.
 *
 * It answers with an **empty list** for a piece that says nothing, and three
 * sorts of piece can be in that case:
 *
 * - a **hero with no class** — nothing answers for him;
 * - a piece of a **position written by hand** that leaves the word out, which
 *   the notation allows: the mate `checkmate-in-the-corner` that the game ships
 *   is written that way, and comes from no card;
 * - a unit a **test** builds by hand.
 *
 * ⚠️ **A piece that a card put on the board is NEVER one of them**, whether a
 * spell summoned it or a deployment placed it: both copy what the card prints,
 * and the validator refuses a card that prints nothing. That second path was
 * missing for a day — `unitOf()` of `match/setup.ts` did not copy the key, so
 * every deployed piece answered with nothing (review of story 4.10, finding 5).
 *
 * Such a piece neither shoots nor casts, so no high ground arms it.
 */
export function kindsOf(unit: Pick<Unit, 'hero' | 'heroClass' | 'kinds'>): readonly PieceKind[] {
  if (unit.hero !== true) return unit.kinds ?? [];

  const kind = kindOf(unit);
  return kind === undefined ? [] : [kind];
}

/**
 * **High ground: a tower, a fortress.** Whoever stands there cannot strike what
 * is at his feet — settled by the user on 2026-12-10: « on part du principe
 * qu'en mélée on ne PEUT PAS taper d'une tour d'une forteresse ».
 *
 * ⚠️ **Read off the data, never off a name** (ADR-05): a terrain lifts its
 * occupant if it **shelters** or if it **gives range**. The Watchtower, the
 * fortress, the hill and the mountain obey together, and a card written
 * tomorrow that lifts will obey without this line knowing it exists.
 *
 * ⚠️ **Gives, strictly — a marsh is not a hill upside down.** `rangeBonus` is
 * also how ground that *takes* range is written (`range-down-1`), and reading
 * it as `!== 0` made a marsh lift whoever stood in it. Caught at once by two
 * tests of story 1.5, « controls three from a marsh » and « never goes below
 * zero ».
 */
function elevates(ground: Terrain | undefined): boolean {
  return ground?.protects === true || (ground?.rangeBonus ?? NO_BONUS) > NO_BONUS;
}

/**
 * **What this unit reaches, before the ground has its say.**
 *
 * A minion reaches what its card prints. **A hero reaches what his class
 * gives him** (3.13), and a shape written on a hero in a position is ignored:
 * his class answers, always.
 *
 * ⚠️ **And what a hero reaches is also what he holds** — like a king in chess
 * *(settled by the user 2026-10-15)*. That is the whole of the change: this
 * one line gives the hero a coverage, and control, check, the escapes and the
 * mate follow without a word written for him.
 *
 * Before this, a hero reached nothing and a shape written on him **did** hold
 * squares he could not strike: an archer-hero closed four squares he was
 * unable to reach. That was the defect story 3.13 was opened on.
 */
export function reachOf(unit: Unit): Coverage | undefined {
  // **Already folded**: `boardInForce` has composed the class, the auras and
  // the modifiers into this one answer. Asking the class again here would
  // throw the modifiers away — which is exactly what it did until the review
  // of 3.13 measured it: a hero silenced by a Dispel went on holding his
  // squares, and a hero given range went on reaching his own.
  if (unit.inForce === true) return unit.coverage;
  if (unit.hero !== true) return unit.coverage;

  const power = powerOf(unit);
  if (power === undefined) return undefined;

  // **The class gives the shape and the range; the hero carries the facing.**
  // A ray needs a direction — the Hunter's bow — and a direction is not a
  // property of the class: it is where this hero happens to be looking, and
  // he pays an activation to turn (`face`). So the two come from two places,
  // and the shape written beside the facing is ignored.
  //
  // **Never turned, his bow is aimed at the enemy**: a camp's own direction,
  // which falls out of the end of the board it deploys on. Without this a
  // Hunter hero put down with no direction written on him broke the match —
  // `coveredFrom` throws on a ray with no facing, and nothing is a refusal
  // there: the position itself could not be read.
  if (!needsFacing(power.reaches.shape)) return power.reaches;
  return { ...power.reaches, facing: unit.coverage?.facing ?? facingOfSide(unit.side) };
}

/**
 * The squares this unit controls, on this board.
 *
 * Takes the board and not a mask, because the terrain underfoot is part of the
 * answer. A unit with no coverage controls nothing.
 *
 * **From high ground, it holds nothing that touches it** (3.9, widened to
 * every lifting terrain at 4.9). A body whose whole reach is adjacent
 * therefore holds nothing at all and must step out to fight, while a shooter
 * still holds — and strikes — what lies beyond the wall. The same sentence
 * governs the blow, in `match/activation.ts`: a unit strikes where it holds
 * (PRD 6.2), and that stays true here.
 *
 * **And that geometry says, on its own, what the user asked for the Priest** —
 * « il gagne 1 de portée sur le lancement des sorts […] pas sur la mélée ».
 * On a tower he is star 1 **+1**, less his neighbours: he puts to sleep the
 * ring at distance 2, and nobody at his feet. No piece needs two reaches.
 */
export function controlOf(unit: Unit, board: Board): SquareSet {
  const coverage = effectiveCoverage(unit, board);
  if (coverage === undefined) return SquareSet.empty();

  const held = coveredFrom(board, unit.square, coverage);
  return elevates(board.terrainAt(unit.square)) ? held.minus(neighbors(unit.square)) : held;
}
