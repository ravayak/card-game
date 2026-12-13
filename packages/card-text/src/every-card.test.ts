import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { type Card } from '@card/engine';
import { cardsOnDisk } from '@card/simulation';
import { describe, expect, it } from 'vitest';

import type { Dictionary } from './dictionary';
import { LANGUAGES } from './languages';
import { cardSheet, cardsSheet } from './sheet';
import { cardText } from './text';

/**
 * **The 39 cards of the repository, rendered for real** — not a test card, not
 * a card made up for the occasion.
 *
 * The criterion is the user's, on 2026-10-28: *« langage humain
 * compréhensible »*. It cannot be measured, it is read — hence `cards.fr.txt`,
 * committed beside this package, which this test rebuilds and confronts with
 * the file. A turn of phrase that degrades shows up in the commit diff.
 */
const CARDS: readonly Card[] = cardsOnDisk().everything();

/** English is the base language, French the first translation. */
const EN = LANGUAGES[0] as Dictionary;
const FR = LANGUAGES[1] as Dictionary;

/** The sentences of a card, in one language — without its labels. */
const said = (id: string, words: Dictionary): readonly string[] =>
  cardText(CARDS.find((card) => card.id === id) as Card, words).text.map((line) => line.says);

describe.each(LANGUAGES.map((language) => [language.code, language] as const))('every card, in %s', (code, words) => {
  it('is read without a single hole left unfilled', () => {
    // A surviving `{` is the trace of a hole nobody filled, or of a key one
    // language does not have. This is the guard-rail that catches what the
    // completeness test cannot see: a key the reader asks for and that
    // `PHRASES` would have forgotten to list.
    const holes = CARDS.filter((card) => cardSheet(card, words).includes('{')).map((card) => card.id);

    expect(holes, `${code} leaves a hole on: ${holes.join(', ')}`).toEqual([]);
  });

  it('is read without an empty sentence anywhere', () => {
    const empty = CARDS.filter((card) => cardText(card, words).text.some((line) => line.says.trim() === ''));

    expect(empty.map((card) => card.id)).toEqual([]);
  });

  it('ends every sentence it writes, and starts it with a capital', () => {
    const wrong = CARDS.flatMap((card) =>
      cardText(card, words)
        .text.filter((line) => !/^[A-ZÀ-Þ]/u.test(line.says) || !/[.:]$/u.test(line.says))
        .map((line) => `${card.id}: ${line.says}`),
    );

    expect(wrong).toEqual([]);
  });

  it('carries a name and a price for every card', () => {
    for (const card of CARDS) {
      const said = cardText(card, words);
      expect(said.name, `${card.id} has no name in ${code}`).not.toBe(card.id);
      expect(said.cost.length, `${card.id} has no price`).toBe(Object.keys(card.cost).length);
    }
  });

  it('never says a word of the code to a player', () => {
    // The words of the JSON — « cible 1 », « surveille » — are exactly what
    // the first version said, and what got it refused on 2026-11-03.
    //
    // ⚠️ **« zone » was on this list, and it LEAVES it on 2026-12-08**: it is
    // no longer a word of the code alone, the user employs it himself as a
    // player's word, twice. *« LEs sorts de zone doivent préciser qu'ils
    // sont des sorts de zone sur la carte, c'est pourtant clair »*, and the
    // end of sentence he dictates: *« sur cette case et la zone représentée »*.
    // See STORY-4.5, decision **D8**. The six other words stay forbidden,
    // and the filter still looks for them.
    // ⚠️ **On the SENTENCES, never on the header**: the header carries the id
    // of the card, and `watchtower` contains `watch`.
    // ⚠️ **« portée 0 » is looked for WITHOUT its « jusqu'à »** — minor 17 of
    // the review of 2026-12-07. The filter had followed decision D3 and only
    // looked for « jusqu'à portée 0 »: a step back on `target.range` would
    // have brought « à portée 0 » back without it seeing anything. Range 0 is
    // the square itself, and no card must write it as a distance.
    const banned = /cible \d|surveille|unité et sort|\bwatch\b|portée 0|within 0/iu;
    const slips = CARDS.flatMap((card) =>
      cardText(card, words)
        .text.map((line) => line.says)
        .filter((says) => banned.test(says))
        .map((says) => `${card.id}: ${says}`),
    );

    expect(slips).toEqual([]);
  });
});

describe('a card with no price at all', () => {
  it('is written without a dangling dash', () => {
    // No card of the repository is free, and the validator would forbid it. The
    // line exists all the same, because a card is a value and one can be
    // received from elsewhere — that is the whole point of the package.
    expect(cardSheet({ id: 'archer', cost: {} }, LANGUAGES[0]!)).toBe('Archer (archer) — Spell');
  });
});

describe.each(LANGUAGES.map((language) => [language.code, language] as const))(
  'the %s sheet committed beside this package',
  (code, words) => {
    const sheet = () => readFileSync(join(import.meta.dirname, '..', `cards.${code}.txt`), 'utf8');

    it('is what the reader produces today, card for card', () => {
      // If this test falls: read the difference, and if it is wanted, rewrite
      // the file. This is the review of the language, and it goes through a
      // commit diff.
      expect(cardsSheet(CARDS, words)).toBe(sheet());
    });

    it('holds the 39 cards of the repository', () => {
      expect(sheet().split('\n\n')).toHaveLength(CARDS.length);
    });
  },
);

describe('Cycle, the hardest card to read', () => {
  /**
   * **This test said the opposite of the truth until 2026-12-07.** It pinned
   * the three nested lines of the Cycle and concluded: *« si elle se lit, les
   * 37 autres se lisent »*. It did not read: the user refused it on reading it
   * again — his words are in STORY-4.5, decision **D4**:
   * *« Ca ne veut strictement rien dire … Personne n'est capable de
   * comprendre ce que fait cette carte »*. *(This reference said **D2** until
   * 2026-12-08; D2 is « les cartes sans portée n'en disent rien », and does
   * not carry those words — major 65 of pass 7.)*
   *
   * ⚠️ **This is a false test of the first kind** *(see
   * `build-test-dev-commands.md`)*: its assertion was **true** — the reader
   * did produce those three lines — but it bore on a fact **neighbouring**
   * what the title announced. Rendering three nested lines is not reading.
   *
   * What it pins now, in two halves:
   * the hand-written **sentence**, and the **shape of the card** that makes it
   * necessary — a reaction inside a reaction. If someone simplifies the
   * Cycle, the second half falls, and the sentence will have to be read again.
   */
  it('says the Cycle in two sentences, because its shape has two levels', () => {
    expect(cardSheet(CARDS.find((card) => card.id === 'cycle') as Card, LANGUAGES[1]!)).toBe(
      [
        // ⚠️ **A SPELL, and no longer a creature** *(4.7)*: the card was
        // remade. It printed a body it only used as a template, and everything
        // the player read on it described that template — « Portée croix 1 ·
        // Déplacement 1 » were the numbers of the copy.
        'Cycle (cycle) — Sort — 4 cristaux verts',
        '  Choisissez une case, à 4 cases ou moins de votre héros.',
        '  Jusqu’au début de votre tour suivant, chacune de vos créatures à mana vert qui meurt sur cette case ou sur une case voisine repousse aussitôt sur sa case.',
      ].join('\n'),
    );
  });

  /**
   * **What makes a hand-written sentence necessary: a reaction that puts down
   * a reaction.** Read on the card, not on serialised JSON — an `includes` on
   * the text counted two `watch` **side by side** as a nesting, and that was
   * major 11 of the review of 2026-12-07.
   *
   * If someone flattens the Cycle, this test falls, and its sentence is to be
   * read again.
   */
  it('is the only card whose reaction puts down a COPY, and it is the one that writes its own sentence', () => {
    // ⚠️ **The shape changed at story 4.7, and the reason with it.** Until
    // then the Cycle was *« la seule carte dont une réaction pose une
    // réaction »*, and that was what made the engine's templates unreadable.
    // The remade card no longer nests them: **no card of the repository does
    // it**, and this test says so. What makes its sentence necessary now is
    // that **no word of the engine says « une copie »** — `like` is a choice
    // number, not a sentence.
    const posesAWatch = (spell: Card['spell']): boolean =>
      (spell?.effects ?? []).some((effect) => effect.does === 'watch');
    const nested = CARDS.filter((card) =>
      (card.spell?.effects ?? []).some(
        (effect) => effect.does === 'watch' && posesAWatch(effect.trigger.does),
      ),
    ).map((card) => card.id);
    expect(nested).toEqual([]);

    const copies = CARDS.filter((card) =>
      (card.spell?.effects ?? []).some(
        (effect) =>
          effect.does === 'watch' &&
          (effect.trigger.does.effects ?? []).some((one) => one.does === 'summon' && one.like !== undefined),
      ),
    ).map((card) => card.id);

    expect(copies).toEqual(['cycle']);

    /**
     * ⚠️ **And the three files that explain this sentence say the right
     * reason** *(review of 2026-12-10, finding 26)*. Two of them carried the
     * old one — *« la seule du dépôt dont une réaction pose une réaction »* —
     * **while this test proved the opposite**, and my handover claimed to have
     * corrected them: the correction had been made in **one file out of
     * three**.
     *
     * **The assertion is POSITIVE, and that is wanted**: today's reason is
     * required, instead of yesterday's being forbidden. A file that went back
     * to the old one would have to erase this one, and it would go red.
     */
    const explaining = [
      join(import.meta.dirname, 'dictionary.ts'),
      join(import.meta.dirname, '..', '..', '..', '.claude', 'rules', 'language.md'),
      join(import.meta.dirname, '..', '..', '..', 'Docs', 'moteur', 'lire-une-carte.md'),
    ];
    for (const file of explaining) {
      expect(readFileSync(file, 'utf8'), `${file} does not say why the Cycle writes its own sentence`).toContain(
        'aucun mot du moteur ne dit « une copie »',
      );
    }
    // ⚠️ **And it really is THIS card that writes its sentence.** Without this
    // half, the test would speak of a shape without saying anything of what
    // was done with it. **Two lines since 4.7**: the card was remade, and it
    // says first what one chooses, then what happens.
    expect(FR.cards.cycle?.spellSays).toHaveLength(2);
    expect(EN.cards.cycle?.spellSays).toHaveLength(2);
  });

  /**
   * **Which card writes its sentence by hand, and which replaces a single
   * word** — both lists, pinned, because **three documents copy them**:
   * `Docs/moteur/lire-une-carte.md`, `.claude/rules/language.md` and
   * `STORY-4.5`.
   *
   * ⚠️ **Nothing held this count, and it went wrong three times in this one
   * story** — « deux cartes » then « une seule » for `instead`, « trois
   * tests » for `spellSays`. A number copied by hand into three files goes
   * wrong again at the next addition: this one goes red in its place.
   *
   * ⚠️ **And both languages carry the same cards.** A sentence written in one
   * language and forgotten in the other leaves the card speaking the generic
   * template on one side and its own sentence on the other, without anything
   * saying so — it happened three times in this batch, always on English.
   */
  /**
   * **The four cards that put down a creature, sorted by what they say of
   * it** — 4.6, decisions G and H, and the exception of the Cycle.
   *
   * ⚠️ **This test IS the measure.** The review asked for counting instead of
   * guessing, and a number retyped into a story is wrong at the first
   * addition. This one goes red in its place.
   *
   * | What the card does | Does it say the numbers? |
   * |---|---|
   * | it **names** the card put down *(Awaken names the Tree)* | yes, read on it |
   * | it **prints** the body it puts down *(Necrosis, the Old stump)* | yes, read on itself |
   * | it puts down a **copy** of another creature *(the Cycle)* | **no** — they are those of the copied one, unknown here |
   */
  /**
   * **The two labels, on EVERY creature of the repository** — 4.7, asked for by
   * the user on 2026-12-09: *« il y a plein de cartes qui n'affichent pas
   * encore leurs degats … il faut toute les faire »*, then *« ni leur armure
   * d'ailleurs »*.
   *
   * ⚠️ **This test IS the count.** The story announced it and it was missing
   * *(review of 2026-12-10, major 3)* — and the number written in its prose
   * was wrong: **eighteen**, not nineteen. The nineteenth was the Cycle, which
   * that same story stopped having print a unit. A count in a sentence goes
   * wrong again; this one goes red in its place.
   *
   * ⚠️ **And the two labels say the engine's default** when the card stays
   * silent: *« Dégâts 1 »*, *« Armure 0 »*. Without this test, removing a `??`
   * only made the two sheets go red, and they name no rule.
   */
  /**
   * **The numbers of `Docs/moteur/lire-une-carte.md`, confronted with the data.**
   *
   * ⚠️ **Posed on 2026-12-10, because that document was caught out eight times
   * in three stories** — four passes at 4.5, two at 4.6, two at 4.7. Each time
   * the same mechanism: a number right the day it is typed, wrong at the next
   * story. **Correcting the line corrected nothing**: what makes it rust is
   * that it **retypes by hand numbers that can be read in the data**, and that
   * **nothing checks them**.
   *
   * So they live in a table, in figures, and this test reads it. That is what
   * `scripts/engine-reference.test.ts` does with §8 of `reference.md`.
   */
  /**
   * **The seven guard-rails that `lire-une-carte.md` names are tests that
   * exist** — and each names only one.
   *
   * ⚠️ **Taken on the recommendation of the review of 2026-12-10**: *« un
   * test pourrait tenir une moitié de ce critère — lire les sept titres et
   * exiger que chacun soit le titre d'un test du fichier. Aujourd'hui,
   * renommer un de ces sept ne rougit rien. »* It was true: I renamed two of
   * those tests in this batch, and only a review saw it.
   *
   * ⚠️ **It does NOT hold the number seven**, and it must not be made to say
   * so: the table stays a **selection by subject**, and its criterion is read
   * again by hand. This test holds the other half — that the quoted titles are
   * real — and that is the half that rusts fastest.
   *
   * **The titles are read in the source of this very file.** This is not a
   * `grep` counting tests *(which the repository forbids, because a loop
   * generates some)*: it is the search for a literal, as
   * `caught-first.test.ts` reads the sentences the engine raises.
   */
  it('names seven guard-rails of lire-une-carte.md that really are tests of this file', () => {
    const here = join(import.meta.dirname, 'every-card.test.ts');
    const titles = [...readFileSync(here, 'utf8').matchAll(/\bit\('((?:[^'\\]|\\.)*)'/g)].map((found) => found[1] as string);
    const doc = readFileSync(join(import.meta.dirname, '..', '..', '..', 'Docs', 'moteur', 'lire-une-carte.md'), 'utf8');
    /**
     * The lines `| *« un titre »* | ce qu'il lit |` **of the guard-rail table,
     * and of no other**: the document carries others of the same shape, and
     * the first version of this test picked up eleven of them.
     */
    const after = doc.split('Chacun des sept lit une chose différente').at(1) ?? '';
    const rows = after.split('\n').filter((line) => line.startsWith('| '));
    const quoted = rows
      .map((line) => /^\| \*« (.+?) »\* \|/u.exec(line)?.[1]?.trim())
      .filter((said): said is string => said !== undefined);

    // ⚠️ **Seven, and that is the only thing this test says about the
    // number**: it reads the table as it stands, and if it grows someone will
    // have to come here.
    expect(quoted).toHaveLength(7);
    for (const said of quoted) {
      // A title may be shortened by an ellipsis, at either end.
      const bit = said.replace(/^…\s*/u, '').replace(/\s*…$/u, '');
      const found = titles.filter((title) => title.includes(bit));
      expect(found, `« ${bit} » names ${found.length} tests of this file`).toHaveLength(1);
    }
  });

  it('keeps the counts of lire-une-carte.md in step with the data', () => {
    const doc = readFileSync(join(import.meta.dirname, '..', '..', '..', 'Docs', 'moteur', 'lire-une-carte.md'), 'utf8');
    /**
     * `| ce qui est compté | 18 |` → 18.
     *
     * ⚠️ **A row of TWO columns whose second one is a bare number**, and not
     * merely a row that contains the label: the word `instead` appears in
     * three other tables of this document, and the first one met was not the
     * right one — measured while writing this test.
     */
    const counted = (what: string): number | undefined => {
      const rows = doc.split('\n').filter((line) => /^\| .* \| \d+ \|$/.test(line) && line.includes(what));
      const said = rows.length === 1 ? rows[0]?.split('|').at(-2)?.trim() : undefined;
      return said === undefined ? undefined : Number(said);
    };
    const carrying = (key: 'spellSays' | 'instead' | 'creature'): number =>
      Object.keys(FR.cards).filter((id) => FR.cards[id]?.[key] !== undefined).length;

    // ⚠️ **The table must exist**: a renamed label would give `undefined`,
    // and without this line the test would pass over nothing.
    for (const what of ['les cartes du dépôt', 'posent une créature', '`spellSays`', '`instead`', '`creature`']) {
      expect(counted(what), `no row says « ${what} »`).toBeDefined();
    }

    expect(counted('les cartes du dépôt')).toBe(CARDS.length);
    expect(counted('posent une créature')).toBe(CARDS.filter((card) => card.unit !== undefined).length);
    expect(counted('`spellSays`')).toBe(carrying('spellSays'));
    expect(counted('`instead`')).toBe(carrying('instead'));
    expect(counted('`creature`')).toBe(carrying('creature'));
    // ⚠️ **The number of tests of this file is NOT in the table**: a test
    // cannot count itself, and `grep` misses those a loop generates. It stays
    // measured by hand, with vitest, and the document says so.
  });

  it('writes the two numbers on every creature of the repository, defaults and all', () => {
    const creatures = CARDS.filter((card) => card.unit !== undefined);

    expect(creatures).toHaveLength(18);
    for (const card of creatures) {
      for (const words of [FR, EN]) {
        const stats = cardText(card, words, CARDS).stats.join(' · ');
        expect(stats, `${card.id} in ${words.code} says no damage`).toMatch(/Dégâts|Damage/);
        expect(stats, `${card.id} in ${words.code} says no armour`).toMatch(/Armure|Armour/);
      }
    }

    // **And the two defaults are said in plain words**: the Archer writes
    // neither of them on its card, and its line gives them all the same.
    const archer = CARDS.find((one) => one.id === 'archer') as Card;
    expect(archer.unit?.damage).toBeUndefined();
    expect(archer.unit?.armor).toBeUndefined();
    expect(cardText(archer, FR, CARDS).stats).toContain('Dégâts 1');
    expect(cardText(archer, FR, CARDS).stats).toContain('Armure 0');
    // The control case: the Tree, which writes both of them, says ITS numbers.
    expect(cardText(CARDS.find((one) => one.id === 'tree') as Card, FR, CARDS).stats).toContain('Dégâts 3');
  });

  it('counts the cards that pose a creature, and which of them says its numbers', () => {
    const poses = CARDS.filter((card) => JSON.stringify(card.spell ?? {}).includes('"summon"') || JSON.stringify(card.spell ?? {}).includes('"raise"'));
    const says = (card: Card): boolean =>
      cardText(card, FR, CARDS).text.some((line) => line.says.startsWith('Chaque '));

    expect(poses.map((card) => card.id).sort()).toEqual(['awaken', 'cycle', 'necrosis', 'old-stump']);
    // **Three say their numbers, one does not** — and it is the Cycle, by name.
    expect(poses.filter(says).map((card) => card.id).sort()).toEqual(['awaken', 'necrosis', 'old-stump']);
    expect(poses.filter((card) => !says(card)).map((card) => card.id)).toEqual(['cycle']);
  });

  it('names every card that writes its own sentence, and every card that replaces one word', () => {
    const carrying = (words: Dictionary, key: 'spellSays' | 'instead' | 'creature'): readonly string[] =>
      Object.keys(words.cards)
        .filter((id) => words.cards[id]?.[key] !== undefined)
        .sort();

    for (const words of [FR, EN]) {
      expect(carrying(words, 'spellSays')).toEqual(['awaken', 'cycle', 'wildfire']);
      // ⚠️ **THREE, and the documents announced ONE** — *« une seule carte
      // en porte une depuis le 2026-12-07, le Force Wall »*, written in
      // `language.md` **and** in `lire-une-carte.md`. It was false before this
      // batch: Necrosis and the Old stump carry one on `summon` since
      // 2026-11-05. **It is this test that found it**, the minute it was
      // written, and that is exactly what is asked of it.
      expect(carrying(words, 'instead')).toEqual(['force-wall', 'necrosis', 'old-stump']);
      // ⚠️ **And the name of the creature a card makes grow** *(4.6,
      // decision H)*. Two cards carry one — *« un spore »*, *« une souche »* —,
      // and the **Cycle carries none**: its creature is identical to itself,
      // so it is its own name that serves. Without this line, adding a third
      // one in a single language would make the same card say two different
      // words, and nothing would say so.
      expect(carrying(words, 'creature')).toEqual(['necrosis', 'old-stump']);
    }
  });

  /**
   * **The numbers of a hand-written sentence are confronted with the card** —
   * blocker 1 of the review of 2026-12-07, which measured it: by posing
   * `range: 3` on `awaken/2.json`, **none** of the 2780 tests fell, and the
   * two sentences went on announcing « portée 4 ».
   *
   * A hand-written sentence does not recompute itself: that is its price, and
   * this is where it is paid. Every number the card carries is pinned **on a
   * literal**, beside what the sentence says of it.
   */
  it('keeps the hand-written sentences in step with the numbers on their card', () => {
    const card = (id: string): Card => CARDS.find((one) => one.id === id) as Card;

    // Awaken: a single range, and both sentences say it.
    expect(card('awaken').spell?.choices[0]?.range).toBe(4);
    expect(said('awaken', FR).join(' ')).toContain('à 4 cases ou moins de votre héros');
    expect(said('awaken', EN).join(' ')).toContain('within 4 squares of your hero');

    // Wildfire: the same range, said by both hand-written sentences.
    expect(card('wildfire').spell?.choices[0]?.range).toBe(4);
    expect(said('wildfire', FR).join(' ')).toContain('à 4 cases ou moins de votre héros');
    expect(said('wildfire', EN).join(' ')).toContain('within 4 squares of your hero');

    // **The Cycle, remade at 4.7** — three numbers, and the sentence says all three.
    const watch = card('cycle').spell?.effects[0];
    // The range: how far the hero puts the zone down.
    expect(card('cycle').spell?.choices[0]?.range).toBe(4);
    expect(said('cycle', FR).join(' ')).toContain('à 4 cases ou moins de votre héros');
    expect(said('cycle', EN).join(' ')).toContain('within 4 squares of your hero');
    // The duration: two hand-overs, that is your turn and the opposing one —
    // « jusqu'au début de votre tour suivant ».
    expect(watch?.does === 'watch' ? watch.turns : undefined).toBe(2);
    expect(said('cycle', FR).join(' ')).toContain('début de votre tour suivant');
    expect(said('cycle', EN).join(' ')).toContain('start of your next turn');
    // The zone: the aimed square and its neighbours, so a distance of 1.
    expect(watch?.does === 'watch' ? watch.trigger.within : undefined).toBe(1);
    expect(said('cycle', FR).join(' ')).toContain('sur cette case ou sur une case voisine');
    expect(said('cycle', EN).join(' ')).toContain('on that square or next to it');
    // ⚠️ **And the colour, which is the whole card**: the sentence promises
    // « vos créatures à mana vert », so the choice must ask for it.
    //
    // ⚠️ **« à mana vert » and not « vertes »** — settled by the user on
    // 2026-12-09. It is not the creature that is green, it is **its price**,
    // and that is exactly what the engine reads: the colours of its card.
    expect(watch?.does === 'watch' ? watch.trigger.does.choices[0]?.color : undefined).toBe('green');
    expect(said('cycle', FR).join(' ')).toContain('créatures à mana vert');
    expect(said('cycle', EN).join(' ')).toContain('green-mana creatures');
  });

  /**
   * **And not only the spell: the CREATURE the card prints** — major 43 of
   * the review of 2026-12-07, which measured the hole: the three guard-rails
   * next door read `card.spell` and **none** reads `card.unit`. Yet both
   * hand-written sentences speak of the creature: *« des arbres qui
   * marchent »*, *« des créatures à vous »*. Removing a key from `unit` made
   * nobody go red.
   *
   * **What the sentence PROMISES of the creature, the card must print.** The
   * sentence of Awaken said trees *« qui marchent »* while `awaken/2.json`
   * printed **no** `speed` at all: its trees reached no square. The user
   * settled it on 2026-12-08 — *« les arbres peuvent marcher d'une case, c'est
   * un minion qui peut se déplacer »* —, so it is the **card** that changed,
   * and the sentence was telling the truth before it.
   */
  it('keeps the hand-written sentences in step with the CREATURE their card prints', () => {
    // ⚠️ **The creature of Awaken is no longer on Awaken** *(4.6)*: it
    // **names** the Tree, which is a card of its own, and that is the only way
    // another card — the fire one, PRD §12 — has a name to aim at. So this
    // guard-rail reads **the named card**, and it pins the link: if the effect
    // stopped naming it, or named another one, the sentence would speak of
    // nothing any more.
    const raise = (CARDS.find((one) => one.id === 'awaken') as Card).spell?.effects[0];
    expect(raise?.does === 'raise' ? raise.card : undefined).toBe('tree');
    expect((CARDS.find((one) => one.id === 'awaken') as Card).brings).toEqual(['tree']);
    const tree = (CARDS.find((one) => one.id === 'tree') as Card).unit;

    // « Portée croix 1 · Déplacement 1 · Armure 3 · Dégâts 3 »: the label of
    // the **Tree**'s card, and D5 says the numbers are not repeated in the
    // sentence because they are on a label.
    //
    // ⚠️ **The armour was worth 1, then 5, then 3**, in two days: the user
    // refused the price five tokens entailed and set his floor —
    // *« Un arbre doit être solide donc 3 armure minimum »*, D11.
    expect(tree).toEqual({ kinds: ['melee'], coverage: { shape: 'cross', range: 1 }, speed: 1, armor: 3, damage: 3 });
    // ⚠️ **The rule, and not only the data**: the sentence promises that the
    // trees **move and strike**, so the named card must print a speed, and
    // damage worth something. Without these lines, removing `speed` made the
    // sentence false in silence — and that is exactly what happened, for a
    // whole day.
    expect(said('awaken', FR).join(' ')).toContain('peuvent se déplacer et attaquer');
    expect(said('awaken', EN).join(' ')).toContain('creatures that can move and strike');
    expect(tree?.speed).toBeGreaterThan(0);
    expect(tree?.damage).toBeGreaterThan(1);
    // The verb the user gave — **animer** — and the **plural** he corrected on
    // 2026-12-08: *« animez vos bois »*, several trees rise.
    //
    // ⚠️ **And the sentence SAYS its zone** — *« … sur cette case et ses
    // voisines »*, decision **D8**: *every zone spell says its zone on the
    // card, no exception*. The guard-rail of the shape, just below, pins both
    // halves together. *(This line said « le complément qui décrivait la zone
    // est parti — decision D8 » for a whole day: D8 says the **opposite**, and
    // it is D8 that put it back — major 72 of pass 9.)*
    expect(said('awaken', FR).join(' ')).toContain('Animez vos bois');
    expect(said('awaken', EN).join(' ')).toContain('Bring your woods to life');

    // ⚠️ **The Cycle NO LONGER prints a creature** *(4.7)*, and this is the
    // guard-rail of its remade sentence: it speaks of no body of its own, it
    // speaks of what **grows back**. A `unit` coming back on this card would
    // make « Sort » false and would put the labels of the copy back on the
    // card — the very fault story 4.7 repaired.
    expect((CARDS.find((one) => one.id === 'cycle') as Card).unit).toBeUndefined();
    expect(said('cycle', FR).join(' ')).toContain('repousse aussitôt sur sa case');
    expect(said('cycle', EN).join(' ')).toContain('grows back on its own square at once');
  });

  /**
   * **And not only the numbers: the shape, the terrain, the occupation, the
   * side and the moment** — major 22 of the review of 2026-12-07, which
   * measured the hole: **nine** mutations of one key at a time, **0 red**
   * each. The worst was `shape: star → cross` on `awaken/2.json`, which takes
   * the zone from eight neighbours to four — 0 red on the whole suite.
   *
   * Every word the hand-written sentences assert of the board is therefore
   * pinned here, **on a literal**, beside what the sentence says of it.
   *
   * ⚠️ **And the shape is held TWICE.** By the sentence: decision **D8** wants
   * every zone spell to say its zone, and the end of this sentence depends on
   * the shape — *« et ses voisines »* for the star of 1, *« et la zone
   * représentée »* for any other. And by the **price**: the user settled it on
   * 2026-12-08, after having tried the opposite — *« retire la forme
   * de la croix finalement, il faut que ce soit une zone complète autour, on
   * réhaussera le prix de la carte s'il le faut »* *(**D11**, which revises
   * D7)*. He wants the **complete zone**, and accepts paying its price: the
   * star of 1 raises up to **nine** trees, measured on the engine, against
   * **five** for the cross.
   *
   * ⚠️ **This value changed three times in one day** — `star`, `cross`,
   * `star` — and that is precisely why it is pinned here: at pass 3,
   * `star → cross` made **none** of the 2783 tests go red.
   */
  it('keeps the hand-written sentences in step with the SHAPE and the words on their card', () => {
    const awaken = (CARDS.find((one) => one.id === 'awaken') as Card).spell;
    const zone = awaken?.effects[0]?.does === 'raise' ? awaken.effects[0].zone : undefined;

    // The star of 1: the square and its EIGHT neighbours, so up to **nine**
    // trees. ⚠️ **This is the zone, not the range of the trees** —
    // `unit.coverage` stays a cross of 1, and the guard-rail next door pins it.
    //
    // ⚠️ **And the sentence depends on it**: the user's template says *« sur
    // cette case et ses voisines (si ce sont toutes les cases voisines) ou sur
    // cette case et la zone représentée »*. A star of 1 **is** all the
    // neighbouring squares, so the card writes the first branch. Putting
    // `cross` here makes its sentence **false** — a cross touches only four
    // out of eight — and gives the card back the price D7 had set for it.
    expect(zone).toMatchObject({ what: 'square', shape: 'star', range: 1 });
    expect(said('awaken', FR).join(' ')).toContain('sur cette case et ses voisines');
    expect(said('awaken', EN).join(' ')).toContain('on that square and on its neighbours');
    // « les bois »: the terrain is named, and it is a wood.
    expect(zone?.name).toBe('wood');
    // « non occupés »: the zone demands a free square, and it carries terrain.
    expect(zone?.must).toEqual(['empty', 'hasGround']);
    // « de votre héros »: the distance starts from the hero, not from a piece.
    expect(awaken?.choices[0]).toMatchObject({ what: 'square', from: 'hero', range: 4 });

    // Wildfire: *« une case qui porte un bois »* and *« ce bois »*. Both refer
    // to what the card demands, and its sentence repeats it by hand.
    const wildfire = (CARDS.find((one) => one.id === 'wildfire') as Card).spell;
    expect(wildfire?.choices[0]).toMatchObject({ what: 'square', from: 'hero', range: 4, name: 'wood' });
    expect(wildfire?.choices[0]?.must).toEqual(['hasGround']);
    expect(wildfire?.effects[0]?.does).toBe('raze');
    expect(said('wildfire', FR).join(' ')).toContain('qui porte un bois');
    expect(said('wildfire', FR).join(' ')).toContain('Brûlez ce bois');
    expect(said('wildfire', EN).join(' ')).toContain('carrying a wood');
    expect(said('wildfire', EN).join(' ')).toContain('Burn that wood');

    // **The Cycle, remade at 4.7**: a zone put down on a square, a
    // resurrection, and no nested reaction any more.
    const cycle = (CARDS.find((one) => one.id === 'cycle') as Card).spell;
    // « Choisissez une case, à 4 cases ou moins de votre héros. »
    expect(cycle?.choices[0]).toMatchObject({ what: 'square', from: 'hero', range: 4 });
    const outer = cycle?.effects[0];
    const heard = outer?.does === 'watch' ? outer.trigger : undefined;
    // « chacune de VOS créatures à mana vert QUI MEURT »: the moment, the
    // side, the role and the colour — the four words of the sentence, each one
    // on the card.
    expect(heard?.when).toBe('killed');
    expect(heard?.does.choices[0]).toMatchObject({
      what: 'unit',
      whose: 'friend',
      role: 'minion',
      color: 'green',
      from: 'event',
      range: 0,
    });
    // « repousse AUSSITÔT »: the effect is a summoning, and not a second
    // reaction that would wait for the next turn — that is what version 1
    // did, and the sentence said so.
    expect(heard?.does.effects[0]).toMatchObject({ does: 'summon', where: 1, like: 0 });
    // « SUR SA CASE »: the one where it died, and only if it is free.
    expect(heard?.does.choices[1]).toMatchObject({ what: 'square', from: 'event', range: 0 });
    expect(heard?.does.choices[1]?.must).toEqual(['empty']);
  });
});

describe('the cards that do not say it the way the engine would', () => {
  /**
   * **A language is not generic, and a word of the engine is.** `unground`
   * holds for any terrain that goes away, so it can only say *« perd son
   * terrain »*; `summon` holds for any card that summons, so it can only say
   * *« invoque X »*. Hence `CardName.instead`: a sentence of a card's own,
   * filed under the word of the engine it replaces.
   *
   * ⚠️ **And the Force wall said something FALSE, not merely something
   * clumsy**: the engine keeps what the wall covered and puts it back at the
   * sweep *(`restores`, `end-of-turn.ts`)*, so a square that carried a wood
   * « loses » nothing — it gets its wood back.
   *
   * ⚠️ **Awaken carries one no longer** *(2026-12-07)*: replacing a word was
   * not enough, it is its whole sentence that was refused. It now writes its
   * entire spell, like the Cycle, and both are pinned below **on literals**.
   */

  it('makes the Druid’s woods awaken, in both languages', () => {
    expect(said('awaken', FR)).toEqual([
      'Choisissez une case, à 4 cases ou moins de votre héros.',
      'Animez vos bois sur cette case et ses voisines.',
      'Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer.',
    ]);
    expect(said('awaken', EN)).toEqual([
      'Choose a square, within 4 squares of your hero.',
      'Bring your woods to life on that square and on its neighbours.',
      'The trees are now creatures that can move and strike.',
    ]);
  });

  it('makes the Mage’s wall lose the WALL, not “its terrain”', () => {
    expect(said('force-wall', FR)).toContain('Cette case perd son mur de force à la fin du tour adverse.');
    expect(said('force-wall', EN)).toContain('That square loses its force wall at the end of the opposing turn.');
  });

  it('keeps a card with no sentence of its own on the engine’s template', () => {
    // The Grove puts down terrain as Awaken raises it, and it has no sentence
    // of its own: it stays on the generic template.
    //
    // ⚠️ **This test holds the FALLBACK, not the walling-off card by card** —
    // and its first title, *« leaves every other card on the engine's own
    // words »*, promised the second. Measured on 2026-11-05, by breaking the
    // line of `text.ts`:
    //
    // | The broken line | What goes red |
    // |---|---|
    // | the fallback points at another word of the engine | **46**, including this one by its name |
    // | the sentence of Awaken is applied to every card | **1**, and it is not this one: it is *« each read as one imperative sentence »*, in `text.test.ts` |
    //
    // The walling-off is therefore held, but elsewhere — and the title now
    // says what this test proves.
    expect(said('grove', FR)).toContain(
      'Chaque case libre parmi la case de ce minion et ses voisines devient un bois qui arrête les tirs.',
    );
  });
});
