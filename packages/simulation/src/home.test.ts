/**
 * **Where the simulation's files live** — story 4.1.1.
 *
 * This is the new rule of that story, and it looks like nothing: **the paths no
 * longer depend on the folder the command was launched from.** They were
 * relative back then, and two `matches/` folders could coexist and diverge;
 * and the Next server, which runs inside `apps/web`, would have looked for
 * `apps/web/matches/` back then.
 *
 * ⚠️ **The expected paths are written out in full**, never recomputed with the
 * function under test: an assertion that calls `cardsNamed()` again would be
 * true whatever the function gives back. Vitest runs from the root of the
 * repository — its own configuration says so — so the expected path is known.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';
import {
  CARDS_IN_PLAY,
  HOME_VARIABLE,
  cardsInPlayAt,
  cardsNamed,
  dataAt,
  named,
  simulationHome,
} from './home';

/** The root of the repository: the folder vitest launches everything from. */
const ROOT = process.cwd();
/** The package, written out in full — this is what the paths must aim at. */
const PACKAGE = join(ROOT, 'packages', 'simulation');

const detour = (where: string | undefined): void => {
  if (where === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = where;
};

afterEach(() => detour(undefined));

describe('where the simulation lives', () => {
  it('is this package, and the path is absolute', () => {
    expect(simulationHome()).toBe(PACKAGE);
    // An implementation relative to the current folder would give a relative path.
    expect(dataAt(CARDS_IN_PLAY)).toBe(join(PACKAGE, CARDS_IN_PLAY));
  });

  it('points at files that are really there', () => {
    // A correct path that leads nowhere is useless: the simulation's only
    // committed datum — its list of cards — must be at the end of it.
    expect(existsSync(cardsInPlayAt())).toBe(true);
    expect(cardsInPlayAt()).toBe(join(PACKAGE, CARDS_IN_PLAY));
  });

  it('moves where it writes when the variable says so', () => {
    detour('/elsewhere');

    expect(simulationHome()).toBe('/elsewhere');
    // And the replay bookmark, the only file the simulation still writes, goes
    // with it: `dataAt` falls back on the package, `simulationHome` does not.
    expect(simulationHome()).not.toBe(PACKAGE);
  });

  /**
   * **What the diverted folder does not hold is read in the package.**
   *
   * That is what makes an **empty** temporary folder usable: it only diverts
   * what we write, and we play with the real cards.
   * *(« Et les vraies positions » dropped out on 2026-12-03, finding 43: a
   * position is no longer a file since 4.3.)*
   */
  it('reads a datum from the package when the diverted folder has none', () => {
    detour('/elsewhere');

    expect(dataAt(CARDS_IN_PLAY)).toBe(join(PACKAGE, CARDS_IN_PLAY));
  });

  /**
   * **And what it does hold comes first** — what the review of story 3.8.2
   * demanded: *« la liste de ces tests, pas celle du dépôt »*.
   */
  it('takes the diverted folder’s own datum first', () => {
    // The package itself makes a diverted folder that holds its own data: so
    // the path given back is the detour's, and it exists.
    detour(PACKAGE);

    expect(dataAt(CARDS_IN_PLAY)).toBe(join(PACKAGE, CARDS_IN_PLAY));

    // And with a detour that holds a datum the package does not have, the
    // detour is indeed what answers: `package.json` is at the root of the
    // repository, not in the package.
    detour(ROOT);
    expect(dataAt('package.json')).toBe(join(ROOT, 'package.json'));
  });
});

describe('the name a path is printed under', () => {
  it('is relative to where the command was launched, when it is inside', () => {
    expect(named(join(ROOT, 'packages', 'cards'))).toBe('packages/cards');
    expect(cardsNamed()).toBe('packages/cards');
  });

  it('stays absolute when the path is outside, rather than climbing out with ..', () => {
    // `../../tmp/x` says nothing to whoever reads an error message.
    expect(named('/tmp/elsewhere/matches')).toBe('/tmp/elsewhere/matches');
    // And the current folder itself is named in full rather than by nothing.
    expect(named(ROOT)).toBe(ROOT);
  });

  /**
   * **What the web page prints** — review 4.1.1, finding 11.
   *
   * The Next server runs inside `apps/web`, from where the matches can only be
   * written with two `..`. Without the fallback on the repository, the page
   * printed the absolute path, **home folder included**; with it, it says the
   * same thing as the command.
   *
   * ⚠️ **The handover first dismissed this finding** by claiming that vitest
   * did not allow changing the current folder. That is false, and measured
   * false: `process.chdir()` works here — vitest 4 forks. The reason was
   * false, so the branch is written.
   */
  it('is written from the repository when the command speaks from somewhere else inside it', () => {
    const was = process.cwd();
    try {
      process.chdir(join(ROOT, 'apps', 'web'));

      expect(cardsNamed()).toBe('packages/cards');
      // And never a `..`, which is what the current folder alone would give.
      expect(cardsNamed()).not.toContain('..');
    } finally {
      process.chdir(was);
    }
  });

  /**
   * **And the current folder comes before the repository**, in that order.
   *
   * Launched **from the package**, the command says `matches` and not
   * `packages/simulation/matches`: both fallbacks answer, and the shorter one
   * wins. **That is the only case where the order shows** — elsewhere only one
   * of the two answers, and swapping them would change nothing.
   */
  it('prefers the folder the command was launched from, when both can answer', () => {
    const was = process.cwd();
    try {
      process.chdir(join(ROOT, 'packages'));

      expect(cardsNamed()).toBe('cards');
    } finally {
      process.chdir(was);
    }
  });

  /**
   * **A diverted folder outside the repository is named by itself**: that is
   * what an agent reads when it plays inside a temporary folder, as
   * `.claude/rules/build-test-dev-commands.md` asks it to.
   */
  it('names a diverted folder outside the repository from that folder', () => {
    const was = process.cwd();
    const temporary = mkdtempSync(join(tmpdir(), 'named-'));
    try {
      // Diverted to the current folder as the system gives it back, so that
      // the test does not depend on how `/tmp` is mounted.
      process.chdir(temporary);
      detour(process.cwd());

      // The cards folder is outside the current folder: it is named in full.
      expect(named(process.cwd())).toBe(process.cwd());
    } finally {
      process.chdir(was);
      rmSync(temporary, { recursive: true, force: true });
    }
  });
});

/**
 * **The most fragile line of the package, held by a test** — review 4.1.1,
 * finding 3.
 *
 * `inThisPackage()` reads `process.env.CARD_SIMULATION_PACKAGE` **written out
 * in full**, because Next replaces that very text at build time. Turned into
 * `process.env[A_CONSTANT]`, it is no longer replaced, is `undefined` in the
 * bundle, and the `/simulation` page gives a **500** — which happened once, on
 * 2026-10-25.
 *
 * ⚠️ **And no command of the repository sees it**: under vitest and under
 * `tsx`, `import.meta.dirname` answers, so the fallback hides the fault.
 * Measured at the review: **0 red test, `tsc` green**.
 *
 * So we read the file **as text**, exactly as `game.test.ts` reads
 * `next.config.ts` for the version. This is the pattern the repository already
 * had, and that the handover claimed not to have found.
 */
describe('the one line a compiled bundle depends on', () => {
  /**
   * ⚠️ **The comments are stripped before searching** — review 4.1.1, second
   * pass.
   *
   * `home.ts` **explains** this fragility in a sentence, and that sentence
   * contains `process.env.CARD_SIMULATION_PACKAGE`. A `toContain` over the
   * whole file was satisfied by it: with the read deleted, the test stayed
   * green thanks to the comment that describes it. Exactly the *« une
   * assertion qui regarde à côté »* shape of
   * `.claude/rules/build-test-dev-commands.md`.
   */
  const code = (source: string): string =>
    source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  const SOURCE = code(readFileSync(join(ROOT, 'packages/simulation/src/home.ts'), 'utf8'));
  const CONFIG = code(readFileSync(join(ROOT, 'apps/web/next.config.ts'), 'utf8'));

  it('reads the variable written out in full, so Next can replace it', () => {
    expect(SOURCE).toContain('process.env.CARD_SIMULATION_PACKAGE');
    // And never through a computed key: that is the shape Next does not replace.
    expect(SOURCE).not.toMatch(/process\.env\[[^\]]*CARD_SIMULATION_PACKAGE/);
    expect(SOURCE).not.toMatch(/process\.env\[\s*PACKAGE_VARIABLE/);
  });

  it('is the variable the application sets, under that very name', () => {
    // Both halves must carry the same word, otherwise nothing is replaced.
    expect(CONFIG).toContain('CARD_SIMULATION_PACKAGE:');
    expect(CONFIG).toContain("join(import.meta.dirname, '../../packages/simulation')");
  });

  /**
   * ⚠️ **`CARD_SIMULATION`, on the other hand, is read through a computed key
   * — and that is correct.** It is never replaced at build time: the server
   * reads it at run time. The two variables are not to be confused.
   */
  it('keeps the other variable a runtime one, read by a computed key', () => {
    expect(SOURCE).toContain('process.env[HOME_VARIABLE]');
    expect(CONFIG).not.toContain('CARD_SIMULATION:');
  });
});
