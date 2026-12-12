/**
 * **Where the cards come from** — the layer story 4.1.4 calls the "DAL".
 *
 * A single interface, and it does not know where the data comes out of: a
 * folder yesterday, a Supabase table **since story 4.4**. What changed then is
 * one implementation of `CardStore`, and **nothing else in the repository** —
 * no caller builds a file path.
 *
 * ## The rule, and everything follows from it
 *
 * > **We never modify a card. We write a new version of it.**
 *
 * A match writes the cards it uses **with their number**. We fix the Archer
 * tomorrow, that makes an `archer/2.json`; yesterday's match still points at
 * `{ id: 'archer', v: 1 }` and replays exactly the same.
 *
 * ## Synchronous, and everything loaded up front
 *
 * Settled by the user on 2026-10-27: *« le store reste synchrone et charge
 * tout le catalogue au démarrage. Une carte change quand on déploie, pas
 * pendant une partie »*. That is what keeps `answer()` synchronous —
 * otherwise the command line, the web route and all their tests would have
 * become asynchronous.
 *
 * ⚠️ **What that commits us to**: **an already opened store** does not see a
 * new card: what it read when it opened does not change any more. That is not
 * a defect as long as a card comes in through a deployment, which is the rule;
 * the day a program keeps a store between two requests — the Colyseus server
 * of Epic 5 —, a `refresh()` method is added without touching the shape of
 * the other three.
 *
 * ⚠️ **And it is NOT "an already running server"**, which is what this comment
 * wrote up to 2026-12-07 — story 4.4, review pass 8, finding 37. Both pages
 * are `force-dynamic` and **reopen a store on every request**, so a running
 * server sees a new card right away. Measured on both sides, and the correct
 * sentence is held by a test: `card-store-db.test.ts`, "is a snapshot".
 *
 * ⚠️ **And this file cannot live in the engine.** `packages/engine` imports
 * nothing — neither `node:fs` nor Supabase —, and a test pins that down. The
 * engine goes on receiving ready-made cards; it merely receives fewer of them,
 * and it is the store that decided which.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Brings, type BringsFilter, type Card, type CardId, fits } from '@card/engine';
import { cardRoots } from './home';

/**
 * **A card at a version**: what a kept match writes, and the only key that
 * identifies a card — in a file name as in a table.
 *
 * ⚠️ **The number does not live on `Card`.** The engine receives a `Card` and
 * has no reason to know where it comes from; adding `v` to it would bring a
 * notion of storage into the domain. The version is a word of
 * `packages/simulation`.
 */
export type CardRef = { readonly id: CardId; readonly v: number };

export type CardStore = {
  /**
   * **The current version of each named card, and of everything they bring
   * along** — what a NEW match pins down when it is given its decks.
   */
  latest(ids: readonly CardId[]): readonly CardRef[];
  /** **Those cards, at exactly those versions** — what a REPLAY asks for. */
  read(refs: readonly CardRef[]): readonly Card[];
  /** **The whole catalogue**, at its current version — what `check-cards` needs. */
  everything(): readonly Card[];
};

/** Every version of every card, as they were loaded. */
export type Catalogue = ReadonlyMap<CardId, ReadonlyMap<number, Card>>;

/** The highest number of a card, which is its current version — read, never stored. */
const newest = (versions: ReadonlyMap<number, Card>): number => Math.max(...versions.keys());

/**
 * **A catalogue from a list of cards**, each at version 1.
 *
 * What whoever already has the cards in hand and wants a store reads: a test,
 * and tomorrow the reading of a table where the bodies are already loaded.
 */
export function catalogueOf(cards: readonly Card[]): Catalogue {
  const catalogue = new Map<CardId, Map<number, Card>>();
  for (const card of cards) catalogue.set(card.id, new Map([[1, card]]));
  return catalogue;
}

/**
 * **The store, over an already loaded catalogue.** Without a disk: that is
 * what makes the three methods measurable without writing a file, and what
 * `cardsInDatabase()` reuses as is **since 4.4**: both backing stores
 * therefore answer through the same code, and a test can confront them.
 */
export function cardStore(catalogue: Catalogue): CardStore {
  const everything = (): readonly Card[] =>
    [...catalogue.entries()].map(([, versions]) => versions.get(newest(versions)) as Card);

  const latestOf = (id: CardId): CardRef => {
    const versions = catalogue.get(id);
    // ⚠️ **It no longer says WHERE to look** *(4.4, review pass 1, finding
    // 8)*. It used to send people digging through `packages/cards/`; now that
    // the catalogue comes from the database, that is the wrong place — and
    // sending somebody digging through a folder for a card that lives
    // elsewhere makes them doubt an identifier that is correct. It is the
    // defect named at 4.3 for `keptIn`, to the letter. The store does not know
    // where it comes from, and that is the point.
    if (versions === undefined) throw new Error(`no card is called ${id}`);
    return { id, v: newest(versions) };
  };

  return {
    everything,
    latest(ids) {
      // ⚠️ **The cascade stops by construction**: a card already seen is not
      // reopened. A cycle — A brings B, B brings A — therefore does not spin
      // this loop forever; `check-cards` refuses it on top of that, so that
      // the author learns of it before it is written into a match.
      const taken = new Map<CardId, CardRef>();
      const left = [...ids];
      while (left.length > 0) {
        const id = left.shift() as CardId;
        if (taken.has(id)) continue;
        const ref = latestOf(id);
        taken.set(id, ref);
        const card = (catalogue.get(id) as ReadonlyMap<number, Card>).get(ref.v) as Card;
        left.push(...broughtBy(card.brings, everything()));
      }
      return [...taken.values()];
    },
    read(refs) {
      return refs.map(({ id, v }) => {
        const card = catalogue.get(id)?.get(v);
        // The only way to break a replay, and it is said in plain words
        // rather than crashing: a version is never deleted, so if one is
        // missing, somebody did it.
        if (card === undefined) throw new Error(`${id} v${v} is gone: a version is never deleted`);
        return card;
      });
    },
  };
}

/**
 * **What a card brings along**: the names it gives, or the cards its filter
 * catches.
 *
 * ⚠️ **The filter is resolved HERE, once**, at the moment the deck is dealt —
 * never during the match. Resolving it at draw time would make replays wrong
 * from the very first card added to the catalogue: yesterday's match would
 * draw from today's, in silence.
 */
function broughtBy(brings: Brings | undefined, catalogue: readonly Card[]): readonly CardId[] {
  if (brings === undefined) return [];
  if (Array.isArray(brings)) return brings as readonly CardId[];
  const filter = brings as BringsFilter;
  return catalogue.filter((card) => fits(card, filter)).map((card) => card.id);
}

/**
 * **The catalogue, read from the disk**:
 * `packages/cards/<card>/<version>.json`.
 *
 * The version number **is the file name**, and nothing else: writing it in the
 * JSON as well would make two places that can contradict each other.
 *
 * The folders are looked at in the order `cardRoots()` gives, and **the first
 * one that carries a version keeps it** — which lets a sandbox add an
 * `archer/2.json` to the repository's `1.json`.
 */
export function cardsOnDisk(): CardStore {
  const catalogue = new Map<CardId, Map<number, Card>>();
  for (const root of cardRoots()) {
    for (const id of foldersIn(root)) {
      const versions = catalogue.get(id) ?? new Map<number, Card>();
      catalogue.set(id, versions);
      for (const v of versionsIn(join(root, id), id)) {
        if (!versions.has(v)) versions.set(v, JSON.parse(readFileSync(join(root, id, `${v}.json`), 'utf8')) as Card);
      }
      if (versions.size === 0) throw new Error(`${id} has no version: a card is a folder of numbered files`);
    }
  }
  return cardStore(catalogue);
}

/**
 * **EVERY version of every card on the disk** — story 4.4.
 *
 * ⚠️ **And that is what separates it from `everything()`**, which returns only
 * the **current** version of each card. The seed must lay down both: a
 * replayed match asks for `{ id: 'archer', v: 1 }` long after an
 * `archer/2.json` has been written, and a table that only had v2 would break
 * that replay — *« a version is never deleted »*.
 *
 * A single caller: `npm run write-card-seed`. It lives here because reading
 * `packages/cards/` is the business of this file, and of it alone.
 */
export function everyVersionOnDisk(): readonly { readonly id: CardId; readonly v: number; readonly card: Card }[] {
  const found: { id: CardId; v: number; card: Card }[] = [];
  const seen = new Set<string>();
  for (const root of cardRoots()) {
    for (const id of foldersIn(root)) {
      for (const v of versionsIn(join(root, id), id)) {
        // The first folder that carries a version keeps it, like
        // `cardsOnDisk()` — a sandbox takes precedence over the repository.
        if (seen.has(`${id}/${v}`)) continue;
        seen.add(`${id}/${v}`);
        found.push({ id, v, card: JSON.parse(readFileSync(join(root, id, `${v}.json`), 'utf8')) as Card });
      }
    }
  }
  return found.sort((one, two) => one.id.localeCompare(two.id) || one.v - two.v);
}

/** The folders in a folder — nothing at all if the folder is not there. */
function foldersIn(root: string): readonly string[] {
  try {
    return readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

/** The version numbers of a card — and a file that is not one is reported. */
function versionsIn(folder: string, id: CardId): readonly number[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith(JSON_FILE))
    .map((name) => {
      const v = name.slice(0, -JSON_FILE.length);
      if (!/^[1-9][0-9]*$/.test(v)) throw new Error(`${id}/${name} is not a version: a version is a whole number`);
      return Number(v);
    });
}

const JSON_FILE = '.json';
