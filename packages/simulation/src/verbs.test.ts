/**
 * **What keeps the page's memo from rusting** — story 4.1.3.
 *
 * The memo of `/simulation` is drawn from `MATCH_VERBS` and `REPLAY_VERBS`. A
 * memo written by hand goes stale in three weeks without anything turning red,
 * and that is precisely what we are trying to avoid: **the user copies its
 * examples**.
 *
 * Three guarantees, and the third one is the real one:
 *
 * 1. every verb is **named by the refusal** that lists the verbs;
 * 2. the actions of a camp are **the engine's**, never a copy;
 * 3. **every example is played for real**, and must not be refused by any of
 *    the sentences that say "I do not know that word".
 */
import { describe, expect, it } from 'vitest';
import { ACTIONS, type Rules } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import { cardsOnDisk } from './card-store';
import { type Context, type SavedMatch, answer, replayAnswer } from './saved-match';
import {
  CAMP_ACTIONS,
  ENGINE_WORDS,
  MATCH_VERBS,
  REPLAY_VERBS,
  VERBS,
  type Verb,
  orLast,
  orLastWithComma,
} from './verbs';

const RULES = defaultRules as Rules;
const STORE = cardsOnDisk();
const inPlay = { cards: ['archer', 'snare', 'bolt', 'pikeman'] };

/** A start written by hand, so that `start-game-from` has something to start from. */
const A_START = JSON.stringify({
  position: 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage',
  decks: { lower: ['snare', 'bolt'], upper: [] },
});

/**
 * A match built the way the command builds it, its deck handed over.
 *
 * ⚠️ **No move played on it, and that is deliberate.** `<camp> deck` only
 * holds **before the first move** — the command says so: *« the match has
 * begun: a deck is only given before the first move »*. A match already under
 * way would therefore have made a perfectly correct example fail. Found while
 * tightening this test.
 */
const aMatch = (): SavedMatch => {
  const base = context([]);
  const begun = answer(['start-game', 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage'], base).match as SavedMatch;
  return answer([begun.id, 'lower', 'deck', 'snare,bolt'], {
    ...base,
    read: () => JSON.stringify(begun),
  }).match as SavedMatch;
};

const context = (held: readonly string[], saved?: SavedMatch): Context => ({
  rules: RULES,
  store: STORE,
  inPlay,
  readPosition: (name: string) => {
    if (name !== 'checkmate-in-the-corner') throw new Error('no such file');
    return A_START;
  },
  positions: held, shippedPositions: [],
  read: (id: string) => {
    if (saved === undefined || id !== saved.id) throw new Error('no such file');
    return JSON.stringify(saved);
  },
  now: 'a-new-match',
  seed: 2026,
});

/** What a line says, whether it breaks or not. */
const says = (run: () => unknown): string => {
  try {
    run();
    return '';
  } catch (error) {
    return (error as Error).message;
  }
};

describe('the two ways of joining a list', () => {
  /**
   * Written out in full: these are **two** punctuations, and making them
   * uniform would change four lines pinned by `documented-errors.test.ts`.
   */
  it('are not the same one — the replay sentences carry a comma, the match ones do not', () => {
    expect(orLast(['a', 'b', 'c'])).toBe('a, b or c');
    expect(orLastWithComma(['a', 'b', 'c'])).toBe('a, b, or c');
    expect(orLast(['a', 'b'])).toBe('a or b');
    expect(orLastWithComma(['a', 'b'])).toBe('a, or b');
    expect(orLast(['a'])).toBe('a');
    expect(orLastWithComma(['a'])).toBe('a');
    expect(orLast([])).toBe('');
    expect(orLastWithComma([])).toBe('');
  });
});

describe('the catalogue of verbs', () => {
  /** A list that shrinks in silence is a list that lies. */
  it('says how long it is', () => {
    // 12 match verbs since 4.3.3, which adds `demo-game` and `undemo-game`.
    // There were 10 of them since 4.3.1: `keep-as` had gone out, and with it
    // the last verb that wrote a match into a folder.
    // 5 replay verbs: `full` went out for the same reason.
    expect(MATCH_VERBS).toHaveLength(12);
    expect(REPLAY_VERBS).toHaveLength(5);
    expect(VERBS).toHaveLength(17);
  });

  /**
   * ### The first guarantee
   *
   * The refusal that **lists** the verbs is composed from that very list. If a
   * verb enters it without the sentence quoting it, the sentence is no longer
   * reading the list — and the memo would then say something other than the
   * command.
   */
  it('is named, verb by verb, by the refusal that lists the verbs', () => {
    const asked = says(() => answer([], context([])));
    for (const verb of MATCH_VERBS) {
      expect(asked, `the refusal does not name « ${verb.words} »`).toContain(verb.words);
    }

    const replaying = says(() => replayAnswer([], { rules: RULES, store: STORE, read: () => '' }));
    for (const verb of REPLAY_VERBS) {
      expect(replaying, `the replay refusal does not name « ${verb.words} »`).toContain(verb.words);
    }
  });

  /** And what a line may write **after naming its match** is in there too. */
  it('is named again by the refusal a named match answers', () => {
    const saved = aMatch();
    const asked = says(() => answer([saved.id], context([], saved)));
    for (const verb of MATCH_VERBS.filter((one) => one.needsMatch)) {
      const named = verb.after ?? verb.words;
      expect(asked, `« ${named} » is missing from « <match> what? »`).toContain(named);
    }
  });

  /**
   * ### The second guarantee
   *
   * The actions are not copied over: this is **the engine's list**. The day it
   * renames `consecrate`, the memo says so without anybody touching it.
   *
   * ⚠️ **`toBe`, and not `toEqual`.** The title promises there is **no copy**;
   * `toEqual` compares values, so a hard-coded copy of the ten strings
   * satisfied it and the test passed while saying the opposite of what it
   * announces *(found by the seventh review pass of 4.1.3, on 2026-10-27,
   * which replaced the alias with a copy: 2,188 tests, 0 failure)*. Only
   * reference identity says « c'est la liste du moteur ».
   */
  it('takes the actions of a camp from the engine, never a copy', () => {
    expect(CAMP_ACTIONS).toBe(ACTIONS);
    // And the example of the `<camp> <action>` verb plays an action that exists.
    const [form] = MATCH_VERBS.filter((verb) => verb.after === 'an action')[0]?.forms ?? [];
    const action = (form?.example ?? '').split(' ')[2]?.split(':')[0];
    expect(ACTIONS, `« ${action} » is not an action of the engine`).toContain(action);
  });
});

/**
 * ### The third guarantee — **and it is the one that counts**
 *
 * Every example is **played**. An example that does not work is the one the
 * user will copy with a single click: it must therefore get through every
 * sentence that says "I do not know that word".
 *
 * ⚠️ **It must pass, not merely be understood.** My first version of this test
 * looked for a list of grammar sentences — "no such verb", "not a side"… — and
 * **a mutation got through it**: replacing the example of `save-as` (used to
 * be a verb) with `Mon_Essai` made it answer *« a position name holds
 * lowercase letters… »*, which was in none of those sentences. Zero red.
 *
 * ⚠️ **And "nothing was thrown" was not enough either.** A second version of
 * the same defect, found by the review: faked into `consecrate:purple`, the
 * example of an action **throws nothing** — an unknown colour is a **refusal**,
 * and `answer()` gives it back in its text: *« refused consecrate purple by
 * lower: nothing to consecrate »*. Zero red, again.
 *
 * The page's promise is simpler than all that: **you click the example, and
 * the line is played**. So both assertions are needed — nothing was thrown,
 * **and** the engine refused nothing.
 */

/** What a line produces: what it threw, or what it printed. */
const ran = (run: () => { readonly text: string }): { threw: string; text: string } => {
  try {
    return { threw: '', text: run().text };
  } catch (error) {
    return { threw: (error as Error).message, text: '' };
  }
};

/** What the engine prints when it refuses — never a throw, always text. */
const REFUSED = /^refused /m;

describe('every example of the memo', () => {
  it.each(MATCH_VERBS.flatMap((verb) => verb.forms.map((form) => [form.words, form.example] as const)))(
    'is a line `match` takes: "%s"',
    (_words, example) => {
      const saved = aMatch();
      const line = example.replace('<match>', saved.id);
      const words = (line.match(/"[^"]*"|\S+/g) ?? []).map((word) =>
        word.startsWith('"') && word.endsWith('"') ? word.slice(1, -1) : word,
      );
      // ⚠️ **Two situations, and two are needed**: `save-position` refuses a
      // name already taken, `delete-position` refuses a name that does not
      // exist. A single name would make one of the two examples fail whatever
      // we did. And neither of the two really exists in the database: a
      // clickable example that erases somebody's start would be a trap.
      const done = ran(() => answer(words, context(['armies-deployed', 'an-old-start'], saved)));
      expect(done.threw, `« ${line} » does not work`).toBe('');
      expect(done.text, `« ${line} » is refused by the engine`).not.toMatch(REFUSED);
    },
  );

  it.each(REPLAY_VERBS.flatMap((verb) => verb.forms.map((form) => [form.words, form.example] as const)))(
    'is a line `replay` takes: "%s"',
    (_words, example) => {
      const saved = aMatch();
      const words = example.replace('<match>', saved.id).split(' ');
      const done = ran(() =>
        replayAnswer(words, {
          rules: RULES,
          store: STORE,
          cursor: { id: saved.id, at: 0 },
          read: (id: string) => {
            if (id !== saved.id) throw new Error('no such file');
            return JSON.stringify(saved);
          },
        }),
      );
      expect(done.threw, `« ${example} » does not work`).toBe('');
      expect(done.text, `« ${example} » is refused by the engine`).not.toMatch(REFUSED);
    },
  );

  /**
   * **Every MANDATORY parameter is written somewhere** — in the form, or in
   * the example. Otherwise the panel explains a word nobody sees.
   *
   * ⚠️ **The optional ones, no**, and that is what defines them: `at <n>`
   * appears neither in `show board` nor in its example, since one can do
   * without it. Demanding the opposite was my first version of this test, and
   * it asked an option to be mandatory.
   */
  it.each(VERBS.flatMap((verb) => verb.forms.map((form) => [form.words, form] as const)))(
    'writes every parameter it needs: "%s"',
    (words, form) => {
      for (const one of form.needs) {
        expect(
          `${words} ${form.example}`,
          `« ${one.written} » is needed but written nowhere`,
        ).toContain(one.written);
      }
    },
  );
});

/**
 * **The memo names no retired verb** — story 4.3.2, review pass 1, finding 2.
 *
 * ⚠️ **What this test catches, and what nothing else was catching.** The memo
 * is **shown to the player**: the page renders `verb.does` and the `says` of
 * every parameter. After the five verbs were renamed, two of those sentences
 * still said *« réutilisable par `start-from` »* — a verb retired back then.
 * The examples themselves were correct and replayed one by one: **the prose
 * was the only place without a guard rail**, and that is exactly where the
 * fault stayed.
 *
 * ⚠️ **Why a list of dead words, and not "any word that looks like a verb".**
 * That is what the review recommended, and I wrote it:
 * `/\b[a-z]+(?:-[a-z]+)+\b/` catches `celle-ci` and `coup-là`, which are
 * French. Measured — two verbs red for that reason alone. A list of dead
 * words, on the other hand, is never wrong, and **it grows at the next
 * renaming**, in the same commit as it.
 */
/**
 * **Decision C of story 4.3.2, read off the data** — review pass 3, finding
 * 28.
 *
 * ⛔ **This boundary has been written wrong three times**: *« tout verbe, sans
 * exception »*, then *« les autres se tapent après l'identifiant »* — false
 * for the five replay verbs —, then the same thing in a docblock. Each time it
 * was judged by eye, because **nothing was holding it**.
 *
 * It is a claim about `MATCH_VERBS`, so it can be checked:
 *
 * > In `npm run match`, a verb written **at the head of the line**
 * > *(`needsMatch: false`)* names what it acts on — a match, or a start.
 *
 * ⚠️ **And the control case is in the test**: the replay verbs are written
 * alone too and name nothing. That is what proves the rule is **bounded to
 * `match`**, and not true everywhere — the error of the three previous
 * versions.
 */
describe('a verb that opens a line of `match` names what it acts on', () => {
  /** What a verb may aim at: a match, or a start. */
  const names = (verb: Verb): boolean => /game|position/.test(verb.words);

  const OPENS_A_LINE = MATCH_VERBS.filter((verb) => !verb.needsMatch);

  it('is the rule for every verb of match that opens a line', () => {
    expect(OPENS_A_LINE.map((verb) => verb.words)).toEqual(['start-game', 'start-game-from', 'delete-position']);
    for (const verb of OPENS_A_LINE) {
      expect(names(verb), `« ${verb.words} » opens a line and names nothing`).toBe(true);
    }
  });

  /**
   * **The control case.** The five replay verbs are written alone and name
   * nothing: the name of the command, `npm run replay`, has already said it.
   * If this test went green while naming what they act on, the rule would have
   * been widened — and it would be wrong a fourth time.
   */
  it('is NOT the rule for the verbs of replay, which name nothing', () => {
    expect(REPLAY_VERBS.every((verb) => !verb.needsMatch)).toBe(true);
    expect(REPLAY_VERBS.filter(names)).toEqual([]);
  });

  /** And there are seventeen of them in all since 4.3.3 — the number measured here, not copied. */
  it('counts seventeen verbs, twelve of match and five of replay', () => {
    expect(MATCH_VERBS).toHaveLength(12);
    expect(REPLAY_VERBS).toHaveLength(5);
    expect(VERBS).toHaveLength(17);
  });
});

describe('the prose of the memo', () => {
  /**
   * The retired verbs, and the story that retired them. **One more line at
   * every renaming**: that is the price, and it is paid once.
   */
  const RETIRED = ['save-as', 'start-from', 'start', 'delete', 'rename'] as const; // 4.3.2

  /** Everything the page shows of a verb: its sentence, and those of its parameters. */
  const proseOf = (verb: Verb): readonly string[] => [
    verb.words,
    verb.does,
    ...verb.forms.flatMap((form) => [form.words, form.does, ...form.needs.map((one) => one.says)]),
  ];

  it.each(VERBS.map((verb) => [verb.words, verb] as const))('names no verb that was retired: "%s"', (_words, verb) => {
    for (const says of proseOf(verb)) {
      for (const dead of RETIRED) {
        // ⚠️ **Surrounded by word boundaries**: the bare word must not turn
        // red inside the verb that succeeded it, nor inside delete-position.
        expect(says, `« ${dead} » is written in the memo and is no verb any more`).not.toMatch(
          new RegExp(`(^|[^a-z-])${dead}([^a-z-]|$)`),
        );
      }
    }
  });
});

describe('the words of the engine', () => {
  /**
   * The eighteen lists, measured. **They are not copied over here**: they are
   * the engine's, and `scripts/engine-reference.test.ts` reads the same table
   * to hold §8 of `Docs/moteur/reference.md`.
   */
  it('are eighteen lists, and none of them is empty', () => {
    expect(ENGINE_WORDS).toHaveLength(18);
    for (const list of ENGINE_WORDS) {
      expect(list.words.length, `« ${list.says} » is empty`).toBeGreaterThan(0);
      expect(list.says.length).toBeGreaterThan(0);
    }
  });

  /** 183 words in all — measured, never recounted: 4.7 added two of them. */
  it('hold 183 words between them', () => {
    expect(ENGINE_WORDS.reduce((sum, list) => sum + list.words.length, 0)).toBe(183);
  });
});
