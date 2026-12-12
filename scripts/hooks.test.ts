/**
 * **The two git hooks, run for real** — story 4.8.
 *
 * They are shell scripts: no coverage tool sees them, and `vitest` cannot call
 * them like a function. The only possible proof is to **run them**, inside a
 * throwaway git repository, and read what git answers.
 *
 * ⚠️ **Never in this repository.** Each test builds its own repository in a
 * temporary folder, with a bare one beside it standing in for the remote, and
 * points `core.hooksPath` at a copy. What is tried is the very file from
 * `.githooks/`, copied as it is.
 *
 * ⚠️ **And `npm` is a stand-in.** The real `npm run verify` takes a minute; a
 * fake one goes at the head of `PATH`, writes down that it was called, and
 * exits with the code the test wants. That is what proves **that** the hook
 * runs the checks, and **how many times**, without running them.
 */
import { spawn, spawnSync, type ChildProcess, type SpawnSyncReturns } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** The repository's own two hooks, as they are committed. */
const HOOKS = join(import.meta.dirname, '..', '.githooks');

/** What `npm run install-hooks` writes, and what one test reads back. */
const HOOKS_PATH = '.githooks';

/** Where the stand-in `npm` writes, one line per call. */
const CALLS = 'npm-calls.txt';

/**
 * **A server that answers, standing in for a local database that is up.**
 *
 * ⚠️ **In ANOTHER process, and there is no other way.** A server opened here
 * would never answer: `spawnSync` blocks this process's event loop while git
 * runs, so curl's connection would be waiting on its own caller. Measured —
 * the three green tests each failed on a five-second timeout.
 */
let base: ChildProcess;
let baseUrl: string;
let stranger: ChildProcess;
let strangerUrl: string;

/** Starts one stand-in, and answers with the address it listens on. */
const standIn = async (code: string): Promise<[ChildProcess, string]> =>
  new Promise((done) => {
    const born = spawn('node', ['-e', code]);
    born.stdout?.once('data', (said: Buffer) => done([born, `http://127.0.0.1:${said.toString().trim()}`]));
  });

const LISTENS = "s.listen(0,'127.0.0.1',()=>console.log(s.address().port))";

beforeAll(async () => {
  // **It answers like the real thing, and that is the whole point**: a live
  // local Supabase answers 404 at its root and 200 on `/rest/v1/` (measured
  // the 2026-12-10). A stand-in that said 200 everywhere would let a hook that
  // probes the root pass, and the real base would then refuse every push.
  [base, baseUrl] = await standIn(
    `const s=require('http').createServer((q,a)=>{if(q.url==='/rest/v1/'){a.end('ok')}else{a.statusCode=404;a.end()}});${LISTENS}`,
  );
  // Something listens, and it is not a database. 404 everywhere.
  [stranger, strangerUrl] = await standIn(
    `const s=require('http').createServer((_,a)=>{a.statusCode=404;a.end()});${LISTENS}`,
  );
});

afterAll(() => {
  base.kill();
  stranger.kill();
});

/** Every temporary folder made, wiped at the end — nothing is left behind. */
const made: string[] = [];

afterAll(() => {
  for (const one of made) rmSync(one, { recursive: true, force: true });
});

/**
 * Runs git in that repository, with the stand-in `npm` ahead of everything.
 *
 * `alone` cuts the real `PATH` off: what is left is the repository's own `bin`,
 * and nothing else. That is how a missing tool is tried — see `withoutCurl`.
 */
const git = (where: string, ...words: readonly string[]): SpawnSyncReturns<string> =>
  spawnSync('git', words, {
    cwd: where,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: alone.has(where) ? join(where, 'bin') : `${join(where, 'bin')}:${process.env.PATH ?? ''}`,
    },
  });

/** The repositories whose PATH holds nothing but their own `bin`. */
const alone = new Set<string>();

/** Where a tool really lives, so a curated `bin` can point at it. */
const whereIs = (tool: string): string =>
  spawnSync('sh', ['-c', `command -v ${tool}`], { encoding: 'utf8' }).stdout.trim();

/** The tools the hook checks for itself, and names when one is missing. */
const CHECKED = ['sed', 'tail', 'tr', 'curl', 'npm'] as const;

/** What the hook needs besides those, to run at all. */
const NEEDED = ['bash', 'sh', 'git', 'cat'] as const;

/**
 * **Takes one tool away, and leaves every other the hook needs.**
 *
 * The repository's `bin` gets a link to each of the others, and its `PATH` is
 * cut down to that folder alone. It is the only honest way to try a missing
 * tool: a shim that fails is a tool that is *there*, which is a different bug.
 *
 * ⚠️ **`npm` is not linked but written** — `aRepository` already put a
 * stand-in there — so taking it away means deleting that file.
 */
function without(home: string, missing: string): void {
  for (const tool of [...NEEDED, ...CHECKED]) {
    if (tool === missing || tool === 'npm') continue;
    const found = whereIs(tool);
    if (found !== '') symlinkSync(found, join(home, 'bin', tool));
  }
  if (missing === 'npm') rmSync(join(home, 'bin', 'npm'));
  alone.add(home);
}

/**
 * A throwaway repository: its hooks in place, a bare remote, a stand-in `npm`.
 *
 * `npm` exits with `exits` and notes every call: it is what says whether the
 * four checks are green, and how many times the hook asked for them.
 */
function aRepository(options: { readonly envFile?: string; readonly exits?: number } = {}): string {
  const home = mkdtempSync(join(tmpdir(), 'hooks-'));
  made.push(home);

  mkdirSync(join(home, 'bin'));
  writeFileSync(
    join(home, 'bin', 'npm'),
    `#!/usr/bin/env bash\necho "$@" >> "${join(home, CALLS)}"\nexit ${options.exits ?? 0}\n`,
  );
  chmodSync(join(home, 'bin', 'npm'), 0o755);

  mkdirSync(join(home, HOOKS_PATH));
  for (const one of ['pre-commit', 'pre-push']) {
    copyFileSync(join(HOOKS, one), join(home, HOOKS_PATH, one));
    chmodSync(join(home, HOOKS_PATH, one), 0o755);
  }

  git(home, 'init', '--initial-branch', 'main');
  git(home, 'config', 'user.email', 'nobody@example.com');
  git(home, 'config', 'user.name', 'nobody');
  git(home, 'config', 'core.hooksPath', HOOKS_PATH);

  if (options.envFile !== undefined) writeFileSync(join(home, '.env.local'), options.envFile);

  const far = mkdtempSync(join(tmpdir(), 'far-'));
  made.push(far);
  spawnSync('git', ['init', '--bare'], { cwd: far, encoding: 'utf8' });
  git(home, 'remote', 'add', 'origin', far);

  // One first commit, around the hook: it would refuse, and a repository with
  // nothing to push cannot try the other hook.
  writeFileSync(join(home, 'a.txt'), 'one');
  git(home, 'add', '.');
  git(home, 'commit', '--no-verify', '-m', 'one');

  return home;
}

/** What the stand-in `npm` was asked to do, one call per line. */
const asked = (home: string): readonly string[] => {
  try {
    return readFileSync(join(home, CALLS), 'utf8').trim().split('\n').filter(Boolean);
  } catch {
    return [];
  }
};

/** A whole `.env.local`, naming the server that answers. */
const wholeEnv = (): string => `NEXT_PUBLIC_SUPABASE_URL=${baseUrl}\nSUPABASE_SERVICE_ROLE_KEY=a-key\n`;

describe('the pre-commit hook — a branch before writing (4.8)', () => {
  it('refuses a commit on main, and says how to carry the work onto a branch', () => {
    const home = aRepository();
    writeFileSync(join(home, 'b.txt'), 'two');
    git(home, 'add', '.');

    const refused = git(home, 'commit', '-m', 'two');

    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain('On ne commite pas sur main');
    // Refusing is not enough: it has to say what to type, or one goes looking,
    // and what one finds while looking is worse than git's own door.
    expect(refused.stderr).toContain('git switch -c');
    expect(refused.stderr).toContain('git commit --no-verify');
    // And the commit did not happen: the repository still holds just the one.
    expect(git(home, 'rev-list', '--count', 'HEAD').stdout.trim()).toBe('1');
  });

  it('lets the same commit through on any other branch', () => {
    const home = aRepository();
    git(home, 'switch', '-c', 'ma-modif');
    writeFileSync(join(home, 'b.txt'), 'two');
    git(home, 'add', '.');

    const passed = git(home, 'commit', '-m', 'two');

    expect(passed.status, passed.stderr).toBe(0);
    expect(git(home, 'rev-list', '--count', 'HEAD').stdout.trim()).toBe('2');
  });
});

describe('the pre-push hook — the suite before a push (4.8)', () => {
  it('runs the four checks and lets the push through when they are green', () => {
    const home = aRepository({ envFile: wholeEnv() });

    const pushed = git(home, 'push', 'origin', 'main');

    expect(pushed.status, pushed.stderr).toBe(0);
    expect(asked(home)).toEqual(['run verify']);
  });

  it('refuses the push when one of the four is red, and says where to look', () => {
    const home = aRepository({ envFile: wholeEnv(), exits: 1 });

    const refused = git(home, 'push', 'origin', 'main');

    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain('Une des quatre vérifications a échoué');
    expect(refused.stderr).toContain('npm run verify');
    expect(refused.stderr).toContain('git push --no-verify');
  });

  /**
   * **The witness against a loop.** git writes one line per pushed reference on
   * the hook's standard input; a `while read` over it would run the suite twice
   * for this one push. The hook never reads its input, and this test says so.
   */
  it('works once, however many references the push carries', () => {
    const home = aRepository({ envFile: wholeEnv() });
    git(home, 'branch', 'another');

    const pushed = git(home, 'push', 'origin', 'main', 'another');

    expect(pushed.status, pushed.stderr).toBe(0);
    expect(asked(home)).toHaveLength(1);
  });
});

describe('the pre-push hook names what is missing, instead of 38 red tests (4.8)', () => {
  it('names the env file when it is not there, and never asks npm for anything', () => {
    const home = aRepository();

    const refused = git(home, 'push', 'origin', 'main');

    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain('.env.local');
    expect(refused.stderr).toContain('npm run db:start');
    // The heart of the rule: it stops BEFORE the checks. Running them would
    // give 38 failures that say nothing about the code.
    expect(asked(home)).toEqual([]);
  });

  it('names the two variables when the file is there but empty', () => {
    const home = aRepository({ envFile: 'SOMETHING_ELSE=1\n' });

    const refused = git(home, 'push', 'origin', 'main');

    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain('NEXT_PUBLIC_SUPABASE_URL');
    expect(refused.stderr).toContain('SUPABASE_SERVICE_ROLE_KEY');
    expect(asked(home)).toEqual([]);
  });

  /**
   * **Something answering is not a database answering.** The probe used to
   * take any HTTP code for an answer, so a web server that knows nothing of
   * Supabase was read as "the base is up" — and the push went through to 38
   * red tests. Found by the review, pass 1, minor 1.
   */
  it('names the database when something answers that is not one', () => {
    const home = aRepository({
      envFile: `NEXT_PUBLIC_SUPABASE_URL=${strangerUrl}\nSUPABASE_SERVICE_ROLE_KEY=a-key\n`,
    });

    const refused = git(home, 'push', 'origin', 'main');

    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain('La base locale ne répond pas');
    expect(asked(home)).toEqual([]);
  });

  it('names the database when nothing answers at that address', () => {
    // A closed port: nothing listens, which is exactly a database that is down.
    const home = aRepository({
      envFile: 'NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:1\nSUPABASE_SERVICE_ROLE_KEY=a-key\n',
    });

    const refused = git(home, 'push', 'origin', 'main');

    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain('La base locale ne répond pas');
    expect(refused.stderr).toContain('npm run db:start');
    expect(asked(home)).toEqual([]);
  });
});

describe('the pre-push hook checks its own tools first (4.8)', () => {
  /**
   * **A missing tool used to print a FALSE sentence.** Without `curl`, bash
   * exits 127, the probe read that as a refusal, and the hook said *« la base
   * locale ne répond pas »* — sending the reader to Docker for nothing, and
   * then to `--no-verify`. Found by the review, pass 1, major 1.
   */
  // **Every one of the five, one at a time.** Only `curl` was tried until the
  // review's second pass asked for the rest, and a list cut down to two turned
  // no test red.
  for (const tool of CHECKED) {
    it(`names ${tool} when it is missing, instead of blaming the database`, () => {
      const home = aRepository({ envFile: wholeEnv() });
      without(home, tool);

      const refused = git(home, 'push', 'origin', 'main');

      expect(refused.status).not.toBe(0);
      // ⚠️ **The hook's own sentence, never just the tool's name.** Until the
      // review's third pass this read `toContain(tool)`, and it was a FALSE
      // test: bash prints `ligne 54: sed: commande introuvable` all by itself,
      // which already holds the word. Taking the whole check away left four of
      // these five green.
      expect(refused.stderr).toContain('Ce hook a besoin de');
      expect(refused.stderr).toContain(tool);
      // The witness: it must NOT say what it used to say.
      expect(refused.stderr).not.toContain('La base locale ne répond pas');
      expect(asked(home)).toEqual([]);
    });
  }

  /**
   * **`git` and `bash` are NOT checked, and cannot be.** It is git that runs
   * this file, through a shebang that needs bash: neither can be missing by
   * the time a line of the hook runs. The entry that checked `git` was dead
   * code — removing it turned no test red (review pass 2, minor 1).
   */
  it('does not pretend to check the two tools that started it', () => {
    const said = readFileSync(join(HOOKS, 'pre-push'), 'utf8');

    expect(said).toContain('for TOOL in sed tail tr curl npm; do');
    expect(said).not.toContain('for TOOL in git');
  });
});

describe('npm run verify is the four checks, and stays them (4.8)', () => {
  /**
   * **What the hook runs is one word; what that word means is a setting.**
   *
   * `pre-push` calls `npm run verify` and nothing else, so the whole of
   * decision E — *the four checks* — lives in one line of `package.json` and
   * was held by nothing: cutting it down to `npm test` turned **0 tests red
   * out of 2880** (review pass 4). Three documents would have gone on claiming
   * four. And the one it would have dropped first is `typecheck`, which is the
   * very reason decision E asked for more than the suite: what broke Ecalis's
   * production three times in September 2026 was a type error, not a red test.
   */
  it('runs the suite, both typechecks and the linter — in that line, not in prose', () => {
    const said = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'package.json'), 'utf8')) as {
      readonly scripts: Readonly<Record<string, string>>;
    };

    expect(said.scripts.verify).toBe('npm test && npm run typecheck && npm run typecheck:engine && npm run lint');
  });

  /**
   * And the hook calls that one word, not the four — see the test above.
   *
   * ⚠️ **The line that RUNS it, not the word anywhere in the file.** Written
   * as `toContain('npm run verify')` this passed even with the call replaced
   * by `npm test`, because the refusal message names the command too. Measured
   * the 2026-12-11, in the same breath as the review's major: the same shape
   * of false test, caught on myself this time.
   */
  it('is what the pre-push hook asks for', () => {
    expect(readFileSync(join(HOOKS, 'pre-push'), 'utf8')).toContain('if ! npm run verify; then');
  });
});

describe('the hooks are installed on this machine (4.8)', () => {
  /**
   * **A hook that is not installed says nothing**, and that is precisely when
   * one believes oneself protected: `core.hooksPath` is a local setting, which
   * cloning does not write.
   *
   * ⚠️ **On a fresh machine this fails before the install**, and that is
   * accepted — question D of the story. Hence the message: a test that fails
   * without saying how to fix it teaches people to ignore it.
   */
  it('core.hooksPath points at .githooks — otherwise run npm run install-hooks', () => {
    const found = spawnSync('git', ['config', 'core.hooksPath'], {
      cwd: join(import.meta.dirname, '..'),
      encoding: 'utf8',
    });

    expect(
      found.stdout.trim(),
      'les hooks ne sont pas installés sur cette machine : npm run install-hooks',
    ).toBe(HOOKS_PATH);
  });
});
