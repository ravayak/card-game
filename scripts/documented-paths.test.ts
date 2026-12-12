import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * **The file paths `Docs/commandes/` is allowed to name.**
 *
 * ⚠️ **Why this file exists** *(review of 2026-12-02, finding 1)*. Story 4.3
 * moved matches and starts of a match **into the database**, and the
 * documentation went on describing them as files — **two review passes in a
 * row**, in the same file. The table of refusals, itself, is held by
 * `scripts/documented-errors.test.ts`: it was fixed on the first try. **What
 * nothing held was the prose.**
 *
 * So we hold the one piece of prose that can be checked without playing: **the
 * paths**. Three folders and one command are gone, and a line may name them
 * only to say that they left:
 *
 * | The path | When it may still be named |
 * |---|---|
 * | `packages/simulation/positions/` | the line says it **n'existe plus** *(4.3.1)* |
 * | `packages/simulation/replays/` | same |
 * | `packages/simulation/matches/` | same — `full` left with it |
 * | `npm run db:seed` | same — there is no seed command any more |
 *
 * ⚠️ **This does not replace reading.** A sentence can perfectly well lie
 * without naming a path — « son fichier s'en va » named none. This test
 * catches **the shape that came back twice**, not all the others.
 */
const ROOT = join(import.meta.dirname, '..');

/**
 * **The documents that describe the simulation**, as paths from the root of
 * the repository.
 *
 * ⚠️ **Two widenings, one review pass each.** `Docs/moteur/simulation.md`
 * joined at pass 1 *(finding 3)*: it still described the two folders and the
 * `full` verb in two places, **and contradicted itself 280 lines further
 * down**. The **two rules** joined at pass 2 *(finding 19)*: half of finding 2
 * lived in `.claude/rules/build-test-dev-commands.md`, and this test read only
 * `Docs/` — so it would not have caught what motivated it. It is the first
 * file an agent reads before working.
 */
const PAGES = [
  // ⚠️ **A single file since 2026-12-06**: the sixteen files of
  // `Docs/commandes/` were melted into one, and it carries a table of
  // contents. It was worth six lines here.
  'Docs/commandes/README.md',
  'Docs/moteur/simulation.md',
  '.claude/rules/build-test-dev-commands.md',
  '.claude/rules/project-structure-module-organization.md',
  // ⚠️ **And the glossary, since pass 3** *(finding 27)*: it said in the
  // present tense « `matches/` est ignoré par git » — word for word the shape
  // this test looks for, in the one rule file it did not read.
  '.claude/rules/language.md',
] as const;

/**
 * **The words that allow a deleted thing to be named**: a line that says it no
 * longer exists, or that dates what it tells. Without them we could not write
 * the box that explains the removal — and that is exactly what a reader looks
 * for when typing a command that has disappeared.
 */
const GONE = [
  // ⚠️ **Every word here is NECESSARY, and a test holds that** *(4.3.2, review
  // pass 3)*: removing one must turn something red. The list carried
  // thirty-two; **nineteen exempted nothing**, and two — `4.3.1` and `4.3.2` —
  // let the fault of the previous pass through, `npm run db:start-game`
  // annotated with the number of the story.
  //
  // ⚠️ **Five words left on 2026-12-12, story 4.11**, when the comments of the
  // code went from French to English: `écrivaient`, `vivait`, `partageaient`
  // and `disaient` exempted lines that are now written in English, and `jusqu`
  // exempted nothing of its own — each of its thirty-two lines also carries a
  // `2026-` date. The four French words that remain below are still needed:
  // they exempt lines of `Docs/` and of `.claude/rules/`, which are written in
  // French and stay so.
  "n'existe plus",
  'écrivait',
  'était',
  'étaient',
  'until 4.',
  'used to',
  'back then',
  // A date, in the shape the repository uses everywhere.
  '2026-',
] as const;

/**
 * **The five verbs retired by story 4.3.2**, and what recognises them.
 *
 * ⚠️ **`start`, `delete` and `rename` are common English words**: we look for
 * them **only after a backtick**, which is the shape under which a docblock or
 * a documentation page names a verb. ⚠️ **And not a closed `` `start` ``**:
 * the real fault read `` `rename "le mat du PRD"` `` — the opening backtick,
 * the verb, then its arguments. Measured: with the closed pattern, that line
 * went through, **33 tests green**.
 *
 * `save-as` and `start-from` mean nothing else: we look for them bare.
 */
const RETIRED_WORDS = [
  { word: 'save-as', says: /(^|[^a-z-])save-as(?![a-z-])/ },
  { word: 'start-from', says: /(^|[^a-z-])start-from(?![a-z-])/ },
  { word: '`start', says: /`start(?![\w?-])/ },
  { word: '`delete', says: /`delete(?![\w?-])/ },
  { word: '`rename', says: /`rename(?![\w?-])/ },
] as const; // 4.3.2

/**
 * **What begins with one of these words without being a verb**, and that we
 * are therefore allowed to write. Each one was seen for real, not imagined:
 *
 * | What we write | What it is |
 * |---|---|
 * | `` `delete from <table>` `` | **SQL**, inside an error message of the Postgres adapter |
 * | `` `start again with: …` `` | an **English sentence** that `save-position` prints |
 * | `on delete cascade`, `before update` | the words of Postgres, which no pattern mistakes for a verb any more now that we write them in capitals |
 *
 * ⚠️ **`startFrom` and `startNotKept` are not here**: the `(?![\w?-])` of the
 * patterns above rules them out on its own, and that is better than a list.
 */
const NOT_A_VERB_WORDS = [/`delete from /, /`start again/] as const;

/**
 * ⚠️ **`IN_SQL` is deleted** *(4.3.2, review pass 4, finding 34)*. It carried
 * five patterns — `on delete cascade`, `before update`… — so that the words of
 * Postgres would not pass for verbs. The necessity test showed that **none of
 * them exempted anything any more**: now that the repository writes them in
 * capitals and without a backtick, none looks like a verb. An empty list whose
 * parameter travelled through three functions for nothing is dead code, and
 * the repository keeps none — that is what carried `timeOfMatchId` away. The
 * day a SQL comment writes `` `delete` `` again, we shall write it again.
 */

/**
 * **A line that DECLARES forbidden words says none of them: it is a list.**
 * There are three in the repository, and all three are guards: the two of
 * `apps/web/components/simulation/__tests__/screen.test.tsx`, and the list of
 * retired verbs of `packages/simulation/src/verbs.test.ts`.
 */
const DECLARES_WORDS = ['NEVER_SAID = [', 'RETIRED = ['] as const;

/**
 * **The four exemption lists, gathered** — story 4.3.2, review pass 3,
 * recommendation 1.
 *
 * ⛔ **This is the guard OF the guard.** Three review passes showed the same
 * mechanism: the named lines get repaired, then an exemption list is widened
 * **just enough for its own excuse sentences to go through**, and the widening
 * reopens the hole. At pass 3, `GONE` let the fault of pass 2 through — `npm
 * run db:start-game` annotated `*(4.3.2)*`.
 *
 * The four lists are therefore **passed as a parameter**, and a test tries
 * them: *removing a word must turn something red*. A widening for comfort is
 * now refused the day it is written.
 */
type Allowances = {
  readonly gone: readonly string[];
  readonly notAVerb: readonly RegExp[];
  readonly declares: readonly string[];
};

/** The real lists, the ones the tests use. */
const ALLOWED: Allowances = { gone: GONE, notAVerb: NOT_A_VERB_WORDS, declares: DECLARES_WORDS };

/** Does a text fall under one of these exemptions? */
const under = (list: readonly (string | RegExp)[], text: string): boolean =>
  list.some((one) => (typeof one === 'string' ? text.includes(one) : one.test(text)));

/** A forbidden path: a line may name it only to say that it is gone. */
const PATHS = [
  // ⚠️ **The two data folders are gone** *(4.3.1)*. What the repository ships
  // is written in `supabase/migrations/…_seed_data_matches.sql`. A line may
  // therefore name them only to say that they left.
  { path: 'packages/simulation/positions/' },
  { path: 'packages/simulation/replays/' },
  // And `matches/`, where `full` wrote its two files: gone with the verb.
  { path: 'packages/simulation/matches/' },
  // ⚠️ **And the BARE folder**, under the short shape where two sentences had
  // survived two review passes: « les parties s'écrivent dans `matches/` ».
  { path: '`matches/' },
  // The seed command is deleted: laying those rows down means playing the
  // migrations. ⚠️ **Both spellings**, because `db-seed.ts` is the name of the
  // file and `db:seed` that of the script — and it is the second shape that
  // survived in the list of coverage exclusions, in two documents at once
  // *(review pass 1, finding 2)*.
  { path: 'db:seed' },
  { path: 'db-seed' },
  // The `full` verb of the replay, and the two files it wrote.
  { path: 'full-replay' },
] as const;


const linesOf = (page: string): readonly string[] => readFileSync(join(ROOT, page), 'utf8').split('\n');

/** The code files of the repository — all of them, tests included. */
const sourcesUnder = (folder: string): readonly string[] =>
  readdirSync(join(ROOT, folder), { withFileTypes: true }).flatMap((one) => {
    const here = `${folder}/${one.name}`;
    if (one.isDirectory()) return one.name === 'node_modules' ? [] : sourcesUnder(here);
    return /\.tsx?$/.test(one.name) ? [here] : [];
  });

const SOURCES = ['packages', 'apps', 'scripts'].flatMap(sourcesUnder);

/** What this very file declares forbidden is no fault: it is the list. */
const THE_GUARD = 'scripts/documented-paths.test.ts';

/** The SQL of the database, which nothing read before 4.3.2. */
const SQL = ['supabase/migrations', 'supabase/tests'].flatMap((folder) =>
  readdirSync(join(ROOT, folder))
    .filter((name) => name.endsWith('.sql'))
    .map((name) => `${folder}/${name}`),
);

/**
 * **A word that dates the sentence may be on the neighbouring line**, and that
 * is the normal case: a docblock writes a sentence over three lines, and the
 * « jusqu'à la 4.3 » falls where it falls. So we look at **the line and its
 * two neighbours on each side**.
 *
 * ⚠️ **Without that the guard would refuse its own explanation**: the salt of
 * `idOfShipped` carries its warning over four lines, and the folder it names
 * is on the first one.
 */
const dated = (allowed: Allowances, lines: readonly string[], at: number): boolean =>
  lines.slice(Math.max(0, at - 2), at + 3).some((near) => under(allowed.gone, near));

/** Is this a comment line? */
const comments = (line: string): boolean => /^\s*(\/\/|\/\*|\*)/.test(line);

/** The SENTENCES of a file, and not its lines — the docblock of the test says why. */
const phrasesOf = (lines: readonly string[]): readonly { readonly at: number; readonly says: string }[] => {
  const blocks: { at: number; to: number; says: string }[] = [];
  lines.forEach((line, at) => {
    const last = blocks.at(-1);
    if (!comments(line)) return;
    if (last !== undefined && last.to + 1 === at) {
      last.says = `${last.says}\n${line}`;
      last.to = at;
      return;
    }
    blocks.push({ at, to: at, says: line });
  });
  return blocks.flatMap(({ at, says }) =>
    says
      .replace(/\n\s*(\/\/|\*)?/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map((one) => ({ at, says: one })),
  );
};

/** The faulty code lines, for a given question. */
const offendersOf = (allowed: Allowances, matches: (line: string) => boolean): readonly string[] =>
  SOURCES.filter((one) => one !== THE_GUARD).flatMap((file) => {
    const lines = linesOf(file);
    return lines
      .map((line, at) => ({ file, at, line }))
      .filter(
        ({ line, at }) =>
          matches(line) && !under(allowed.notAVerb, line) && !under(allowed.declares, line) && !dated(allowed, lines, at),
      )
      .map(({ at, line }) => `${file}:${at + 1} ${line.trim()}`);
  });

/** The same refusals, but on the sentences — each one then carries its own date. */
const offendersInPhrases = (allowed: Allowances, matches: (says: string) => boolean): readonly string[] =>
  SOURCES.filter((one) => one !== THE_GUARD).flatMap((file) =>
    phrasesOf(linesOf(file))
      .filter(({ says }) => matches(says) && !under(allowed.declares, says) && !under(allowed.gone, says))
      .map(({ at, says }) => `${file}:${at + 1} ${says.trim()}`),
  );

/** A deleted path, named in a page without saying that it is gone. */
const deadPathsIn = (allowed: Allowances): readonly string[] =>
  PATHS.flatMap(({ path }) =>
    PAGES.flatMap((page) =>
      linesOf(page)
        .map((line, at) => ({ page, at: at + 1, line }))
        .filter(({ line }) => line.includes(path) && !under(allowed.gone, line))
        .map(({ page: where, at, line }) => `${where}:${at} ${line.trim()}`),
    ),
  );

/**
 * **A page cut into sentences**, on strong punctuation and on the bars of a
 * Markdown table.
 *
 * ⛔ **Why the line is not enough** *(4.3.2, review pass 4, finding 33)*. A
 * line of documentation often carries a sentence **and** its date, which speak
 * of two different things: the line of `build-test-dev-commands.md` that
 * teaches how to type `npm run match` carries a *(2026-10-27)* that dates
 * `delete-position`. The review put blocker 17 back there **word for word** and
 * ran the whole suite: **2689 tests, 0 failures**. The date next door was
 * enough.
 *
 * A sentence, itself, must carry **its own** date — the same rule as for the
 * code since pass 2.
 *
 * ⚠️ **And the cut on the bars of a table does not serve that purpose**
 * *(measured on 2026-12-04, review pass 5, finding 38: the justification
 * written here said the opposite and it was false)*. Without it, blocker 17
 * gives **the same 3 reds**: its line carries the date in the same cell as the
 * sentence. What the cut catches is **another shape** — a verb in one cell, its
 * date in the cell next door: `| save-as mon-essai | ce verbe est parti le
 * 2026-12-04 |` gives **0 offenders** without the cut and **2 reds** with it.
 */
const sentencesOf = (file: string): readonly { readonly at: number; readonly says: string }[] =>
  linesOf(file).flatMap((line, at) =>
    line
      .split(/(?<=[.!?])\s+|\s*\|\s*/)
      .filter((says) => says.length > 0)
      .map((says) => ({ at: at + 1, says })),
  );

/** A retired verb, named in a page or in the SQL — read sentence by sentence. */
const retiredIn = (allowed: Allowances, files: readonly string[]): readonly string[] =>
  RETIRED_WORDS.flatMap((dead) =>
    files.flatMap((file) =>
      sentencesOf(file)
        .filter(
          ({ says }) =>
            dead.says.test(says) && !under(allowed.notAVerb, says) && !under(allowed.gone, says),
        )
        .map(({ at, says }) => `${file}:${at} ${says.trim()}`),
    ),
  );

/**
 * **The commands the repository has deleted**, and that a page is therefore
 * allowed to name in order to tell of their disappearance.
 *
 * ⛔ **A list, and no longer « toute ligne datée »** *(4.3.2, review pass 4,
 * finding 33)*. This test exempted a line as soon as it carried a word of
 * `GONE` — including `2026-`, which exempts **133 lines of the eleven pages**.
 * Measured by the review: `npm run db:start-game` annotated `*(2026-12-04)*`
 * gave **0 reds out of 58**, that is to say exactly the fault this test exists
 * to catch, made invisible by a date.
 *
 * A deleted command is a **finished and known** fact: we write it down. A
 * command invented by a typo will never be in this list.
 */
const SCRIPTS_GONE = ['db:seed'] as const;

/** An `npm run <x>` that is neither a script of the `package.json` nor a deleted command. */
const unknownScriptsIn = (): readonly string[] => {
  const scripts = new Set(Object.keys(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts as Record<string, string>));
  return PAGES.flatMap((page) =>
    linesOf(page).flatMap((line, at) =>
      [...line.matchAll(/npm run ([a-z0-9:-]+)/g)]
        .filter(([, name]) => !scripts.has(name as string) && !SCRIPTS_GONE.includes(name as never))
        .map(([, name]) => `${page}:${at + 1} npm run ${name}`),
    ),
  );
};

/** « une partie livrée est commitée », and its variants. */
const SAYS_COMMITTED = (says: string): boolean =>
  /commit/i.test(says) && /partie|match|situation|début|start|position|reference|référence/i.test(says);

/** A retired verb, named in the code — by line, then by sentence. */
const RETIRED_IN_CODE = (allowed: Allowances): readonly string[] =>
  RETIRED_WORDS.flatMap((dead) => [
    ...offendersOf(allowed, (line) => dead.says.test(line)),
    ...offendersInPhrases(allowed, (says) => dead.says.test(says)),
  ]);

/**
 * **Everything the five checks refuse, in one block** — this is what the
 * necessity test replays with an amputated list.
 */
const everyOffender = (allowed: Allowances): readonly string[] => [
  ...deadPathsIn(allowed),
  ...retiredIn(allowed, PAGES),
  ...retiredIn(allowed, SQL),
  ...unknownScriptsIn(),
  ...RETIRED_IN_CODE(allowed),
  ...offendersOf(allowed, (line) => /(^|[^a-z-])(positions|replays|matches)\//.test(line) || line.includes('match.json')),
  ...offendersOf(allowed, SAYS_COMMITTED),
  ...offendersInPhrases(allowed, SAYS_COMMITTED),
];

describe('the paths the documentation and the rules name', () => {
  for (const { path } of PATHS) {
    it(`names ${path} only where it says it is gone`, () => {
      expect(deadPathsIn(ALLOWED).filter((one) => one.includes(path))).toEqual([]);
    });
  }

  it('reads the SQL of the database, which nothing read before', () => {
    expect(SQL.length).toBeGreaterThan(0);
  });

  it.each(RETIRED_WORDS.map((dead) => [dead.word, dead] as const))(
    'names no retired verb in the SQL either: %s',
    (_word, dead) => {
      expect(retiredIn(ALLOWED, SQL).filter((one) => dead.says.test(one))).toEqual([]);
    },
  );

  /**
   * **Every `npm run …` written in the documentation is a real script** —
   * story 4.3.2, review pass 2, finding 16.
   *
   * ⛔ The renaming by regular expressions wrote **`npm run db:start-game` ten
   * times in six files**, for a script that is called `db:start`. Two of those
   * lines are costly: the index of the commands, and the instruction an agent
   * follows before `npm test`. No pattern of the verb guard could see it:
   * there is no backtick in front of `start`.
   */
  it('writes no npm script that does not exist', () => {
    expect(unknownScriptsIn()).toEqual([]);
  });

  /**
   * **And no retired verb in the documentation either** — story 4.3.2, review
   * pass 1, findings 4, 5 and recommendation 3.
   *
   * ⚠️ **That is where the renaming did the most damage**, and for two
   * opposite reasons: it **left some behind** — three lines to copy out that
   * are refused — and it **put some where it should not have**, `on
   * delete-game cascade` for a SQL clause. Both faults are invisible when
   * reading.
   */
  for (const dead of RETIRED_WORDS) {
    it(`names ${dead.word} nowhere in the documentation, for it is no verb any more`, () => {
      expect(retiredIn(ALLOWED, PAGES).filter((one) => dead.says.test(one))).toEqual([]);
    });
  }

  /**
   * **And the links to a heading of the same page.** ⚠️ **Two died in this
   * batch** *(review of 2026-12-02, pass 3, finding 3 and a minor one)*: the
   * line of the table of contents of `match.md` pointed at « Ce qu'une partie
   * garde sur le disque », a heading renamed « Où chaque chose est gardée »,
   * and `replay.md` carried another one, introduced in that very batch. A dead
   * link cannot be seen by reading: it is seen by clicking.
   *
   * The rule for the slug is GitHub's: lowercase, punctuation removed, spaces
   * turned into dashes — accents kept.
   */
  const slugOf = (title: string): string =>
    title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      // ⚠️ **No `trim()`**, and it is measured: « Et la couverture ? » gives
      // `et-la-couverture-`, with its trailing dash, because GitHub removes
      // the question mark and keeps the space that preceded it.
      .replace(/\s/g, '-');

  for (const page of PAGES) {
    it(`leads nowhere dead inside ${page}`, () => {
      const lines = linesOf(page);
      // ⚠️ **A heading can live inside a quotation** — `> ## …`, which the box
      // of `test.md` uses. GitHub gives it its anchor like the others.
      const titles = lines.map((line) => line.replace(/^>\s*/, '')).filter((line) => line.startsWith('#'));
      const headings = new Set(titles.map((line) => slugOf(line.replace(/^#+\s*/, ''))));
      const dead = lines.flatMap((line, at) =>
        [...line.matchAll(/\]\(#([^)]+)\)/g)]
          .map((found) => found[1] as string)
          .filter((anchor) => !headings.has(anchor))
          .map((anchor) => `${page}:${at + 1} #${anchor}`),
      );

      expect(dead).toEqual([]);
    });
  }

  it('says where a match lives, and says it is the base', () => {
    const match = linesOf('Docs/commandes/README.md').join('\n');

    expect(match).toContain('une ligne de la table `match`');
    expect(match).toContain('une ligne de `match_start`');
  });
});

/**
 * **And the CODE, not only the documentation** — story 4.3.1, review pass 4,
 * finding 31.
 *
 * ⚠️ **This family of false sentences survived FOUR review passes**, changing
 * floor each time: first the rules of the repository, then `Docs/moteur/`,
 * then `packages/simulation/src/`, then `apps/web/`, then the test files. Each
 * time I fixed the named floor and announced the family dealt with.
 *
 * **So it is no longer I who look for it.** The two tests below read **all the
 * code of the repository** — `packages/`, `apps/`, `scripts/`, tests included
 * — and refuse:
 *
 * | What is refused | Why |
 * |---|---|
 * | the three deleted folders, and `match.json` | they are gone: a match, its moves and a start of a match are rows of the database, and what the repository ships is written in the seed migration |
 * | « une partie livrée est **commitée** » | that was true until 4.3.1. It is the justification three review passes had fixed in three different places |
 *
 * ⚠️ **A line that says the thing is gone stays allowed** — that is `GONE`, the
 * same list as for the documentation. Without it we could not write the
 * history, and the history is what stops us walking the same road again.
 */
describe('the paths and the justifications the code names', () => {
  it('reads every source file of the repository, which is the whole point', () => {
    // ⚠️ **The count is pinned, not approximated** *(review pass 3, finding
    // 30)*: three different figures were going around — 223, 224, 227 —
    // because `toBeGreaterThan(100)` held none of them. This one is measured
    // by running the test again.
    expect(SOURCES).toHaveLength(238);
    expect(SOURCES).toContain('packages/simulation/src/saved-match.ts');
    expect(SOURCES).toContain('apps/web/components/simulation/where.tsx');
    expect(SOURCES).toContain('scripts/match.ts');
  });

  it('names none of the three folders that are gone, nor match.json', () => {
    expect(
      offendersOf(ALLOWED, (line) => /(^|[^a-z-])(positions|replays|matches)\//.test(line) || line.includes('match.json')),
    ).toEqual([]);
  });

  it('never says again that a match the game ships is committed', () => {
    expect(offendersOf(ALLOWED, SAYS_COMMITTED)).toEqual([]);
  });

  /**
   * **And the same thing by reading the SENTENCES**, so that cutting a claim
   * over two lines no longer hides it — `phrasesOf` says why.
   */
  it('does not hide the same claim by wrapping it over two lines', () => {
    expect(offendersInPhrases(ALLOWED, SAYS_COMMITTED)).toEqual([]);
  });

  /**
   * **And none of the five retired verbs** — story 4.3.2, review pass 1,
   * finding 11, then pass 2 for the reading by sentences.
   *
   * ⚠️ **Both readings, and two are needed.** By **line**, a date on one of
   * the two neighbours exempts — wide on purpose, so that a three-line
   * docblock is not refused by its own explanation. By **sentence**, the date
   * must be **inside the sentence**: that is what found the four lines in the
   * present tense that the window was hiding, including the one pass 1 quoted
   * word for word.
   */
  for (const dead of RETIRED_WORDS) {
    it(`names no verb that was retired: ${dead.word}`, () => {
      expect(RETIRED_IN_CODE(ALLOWED).filter((one) => dead.says.test(one))).toEqual([]);
    });
  }
});

/**
 * **The guard OF the guard** — story 4.3.2, review pass 3, recommendation 1.
 *
 * ⛔ **This is the root cause of three review passes.** Each pass repaired the
 * named lines, then widened an exemption list **just enough for its own excuse
 * sentences to go through** — and the widening reopened the hole. At pass 3,
 * `GONE` let the fault of pass 2 through: `npm run db:start-game` annotated
 * `*(4.3.2)*` gave **0 reds out of 45**.
 *
 * The rule is therefore: **an exemption word that exempts nothing has no
 * business being there.** Removing it must turn at least one thing red.
 *
 * ⚠️ **What that forbids in concrete terms**: adding a word « just in case »,
 * or to let through the sentence one has just written. The day an exemption
 * becomes useless — because the sentence that needed it has been rewritten —
 * this test reports it instead of letting it swell the list.
 */
describe('every exemption the guard grants is necessary', () => {
  const without = (allowed: Allowances): number => everyOffender(allowed).length;

  it('finds nothing to refuse with the lists as they are', () => {
    expect(everyOffender(ALLOWED)).toEqual([]);
  });

  it.each(GONE.map((word) => [word] as const))('needs the word that says a thing is gone: %s', (word) => {
    expect(without({ ...ALLOWED, gone: GONE.filter((one) => one !== word) })).toBeGreaterThan(0);
  });

  it.each(NOT_A_VERB_WORDS.map((one) => [String(one), one] as const))('needs the phrase that is no verb: %s', (_says, one) => {
    expect(without({ ...ALLOWED, notAVerb: NOT_A_VERB_WORDS.filter((other) => other !== one) })).toBeGreaterThan(0);
  });


  it.each(DECLARES_WORDS.map((word) => [word] as const))('needs the line that declares forbidden words: %s', (word) => {
    expect(without({ ...ALLOWED, declares: DECLARES_WORDS.filter((one) => one !== word) })).toBeGreaterThan(0);
  });
});
