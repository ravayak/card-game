/**
 * **Every comment of the code is in English** — the rule of
 * `.claude/rules/commentaires-en-anglais.md`, and the test that rule asked for.
 *
 * ⚠️ **Why it exists.** `language.md` has filed comments on the English side
 * since the first day of the project, and the rule was never held: on
 * 2026-12-11, 135 files out of 230 carried a French comment, 6064 lines out of
 * 14598. Nothing measured it, so nothing said so. The rule wrote it in plain
 * words: *« Sans test, cette règle se reperdra exactement comme la première
 * fois. »* This is that test.
 *
 * **What it allows, because the rule allows it:**
 *
 * - **a quotation of the user** — « … », "…" or *…* —, which stays in his words
 *   and may run over several lines;
 * - **a path or a title of a French document**, `Docs/…`, `STORY-4.9-…`;
 * - **anything inside a code span**, between backticks: a French identifier
 *   quoted as data is data, not prose.
 *
 * **How a line is judged French**: once quotations, code spans, links and file
 * names are blanked out, it carries a French accent, or at least two words that
 * exist in French and not in English. Both tests are deliberately coarse — this
 * one must never fail on an English comment, because a test that cries wolf
 * gets deleted, and that is exactly how the first rule was lost.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** The root of the repository, from this file's own place in it. */
const ROOT = join(import.meta.dirname, '..');

/** Folders no human writes in. */
const SKIPPED = new Set(['node_modules', '.next', '.git', 'dist', 'coverage', 'inspiration']);

/**
 * Words that exist in French and **not** in English. `plus`, `on`, `son`, `la`,
 * `en` and `par` are deliberately absent: each is an English word too, and each
 * one made this test accuse an English sentence while it was being written.
 */
const FRENCH_ONLY = [
  'le', 'les', 'dans', 'pour', 'qui', 'donc', 'jamais', 'chaque', 'une', 'des',
  'est', 'sur', 'pas', 'que', 'avec', 'aux', 'elle', 'cette', 'ses', 'tout',
  'fait', 'quand', 'sans', 'deux', 'ce', 'du', 'il', 'ne', 'mais', 'leur',
  'nous', 'vous', 'nest', 'cest',
] as const;

/** At least this many French-only words make a line French. One alone is a borrowing. */
const ENOUGH_FRENCH_WORDS = 2;

const ACCENTS = /[àâçéèêëîïôûùüÿœ]/;

/** The longest a `*…*` emphasis may run before we stop believing it is one. */
const LONGEST_EMPHASIS = 400;

/** A comment, and the line of the file it starts on. */
interface Comment {
  readonly text: string;
  readonly line: number;
}

/** Every `.ts` and `.tsx` file a human writes in. */
function sources(folder: string): readonly string[] {
  return readdirSync(folder).flatMap((name) => {
    if (SKIPPED.has(name)) return [];
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

/**
 * **Where the comments are** — found with a scanner that knows string literals,
 * so the `//` of a `'https://…'` is never taken for a comment.
 *
 * Consecutive `//` lines come back as **one** comment: a quotation of the user
 * runs over several of them, and reading them one by one would cut it in two and
 * accuse the line that closes it. That was the first version's defect.
 */
export function commentsOf(source: string): readonly Comment[] {
  const spans: [number, number][] = [];
  let i = 0;
  while (i < source.length) {
    const c = source[i] as string;
    if (c === "'" || c === '"' || c === '`') {
      i += 1;
      while (i < source.length) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === c) {
          i += 1;
          break;
        }
        if (c !== '`' && source[i] === '\n') break;
        i += 1;
      }
      continue;
    }
    if (c === '/' && source[i + 1] === '/') {
      const end = source.indexOf('\n', i);
      const stop = end < 0 ? source.length : end;
      const last = spans[spans.length - 1];
      if (last !== undefined && source.slice(last[1], i).trim() === '' && source.startsWith('//', last[0])) {
        last[1] = stop;
      } else {
        spans.push([i, stop]);
      }
      i = stop;
      continue;
    }
    if (c === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      const stop = end < 0 ? source.length : end + 2;
      spans.push([i, stop]);
      i = stop;
      continue;
    }
    i += 1;
  }
  return spans.map(([a, b]) => ({
    text: source.slice(a, b),
    line: source.slice(0, a).split('\n').length,
  }));
}

/** Blanks a stretch of text, keeping its length and its line breaks. */
function blank(text: string): string {
  return text.replace(/[^\n]/g, ' ');
}

/**
 * **What is left of a comment once nothing quoted and nothing code is prose.**
 *
 * It works on the **whole** comment and keeps every line break, so a quotation
 * that opens on one line and closes three lines later is blanked over all four.
 * Reading line by line is what made the first version accuse the closing line.
 */
export function proseOf(comment: string): string {
  const markers = comment.replace(/\/\*+|\*\/|\/\/+|^[ \t]*\*/gm, (m) => blank(m));
  return markers
    .replace(/«[^»]*»?/gs, blank)
    .replace(/`[^`]*`?/gs, blank)
    .replace(/"[^"\n]*"/g, blank)
    .replace(new RegExp(`\\*[^*\\n]{1,${LONGEST_EMPHASIS}}\\*`, 'g'), blank)
    .replace(/\]\([^)]*\)|https?:\/\/\S+/g, blank)
    .replace(/[A-Za-z0-9_§.\-/]*\.(?:md|ts|tsx|json|sql|jsonl|toml|yml)\b/g, blank)
    .replace(/\bSTORY-[\d.]+[\w-]*/g, blank)
    .replace(/\bDocs\/\S+/g, blank);
}

/** Is this line of prose French? */
function judge(prose: string): boolean {
  if (ACCENTS.test(prose)) return true;
  const words = new Set(prose.toLowerCase().match(/[a-z']+/g) ?? []);
  return FRENCH_ONLY.filter((word) => words.has(word)).length >= ENOUGH_FRENCH_WORDS;
}

/** Is this comment — one line or many — French? Exported for its own test below. */
export function isFrench(comment: string): boolean {
  return proseOf(comment)
    .split('\n')
    .some((line) => judge(line));
}

/** `path:line` for every comment line of the repository written in French. */
function frenchComments(): readonly string[] {
  return sources(ROOT).flatMap((path) => {
    const source = readFileSync(path, 'utf8');
    return commentsOf(source).flatMap(({ text, line }) =>
      proseOf(text)
        .split('\n')
        .flatMap((prose, n) =>
          judge(prose)
            ? [`${path.slice(ROOT.length + 1)}:${line + n}  ${(text.split('\n')[n] ?? '').trim()}`]
            : [],
        ),
    );
  });
}

describe('the comments of the code', () => {
  /**
   * **The debt is zero, and it stays zero.** It was 6064 lines on 2026-12-11;
   * the sweep of story 4.11 brought it to nothing, and this assertion is what
   * keeps a French comment from coming back in.
   *
   * When it turns red, the message names the file and the line. Two answers, and
   * only two: write the comment in English, or — if it is the user's words —
   * leave it between « … », where the rule allows it.
   */
  it('are all in English, except where the rule allows the user to be quoted', () => {
    expect(frenchComments()).toEqual([]);
  });

  /**
   * ⚠️ **A test that cannot fail proves nothing.** This one pins the judge
   * itself: were `isFrench` to answer no to everything, the assertion above
   * would stay green on a repository written entirely in French.
   */
  it('judges a French comment French, and an English one English', () => {
    expect(isFrench('// il faut que chaque case soit lue dans le plateau')).toBe(true);
    expect(isFrench('// la portée est donnée par le terrain')).toBe(true);
    expect(isFrench('/* Un `div` et non un `span`, donc un élément de flux */')).toBe(true);
    expect(isFrench('// the four dealt, plus the one drawn on the lower camp turn')).toBe(false);
    expect(isFrench("// the user's word is *dégâts*, and he settled it twice")).toBe(false);
    expect(isFrench('// of the match, "le mat du §11 du PRD"')).toBe(false);
    expect(isFrench('// see `artifacts/stories/STORY-4.9-la-forteresse-s-expose.md`')).toBe(false);
  });

  /** A quotation that runs over several lines is the user's words to its last line. */
  it('leaves a quotation alone, opening line and closing line alike', () => {
    expect(isFrench("// the user, on 2026-12-10: *« il marche une seconde fois pour\n// s'éloigner »*. The rule is in the story.")).toBe(false);
    expect(isFrench("// the user asked for it: « la case qui doit être donnée est\n// uniquement à celle d'un jeteur de sort »")).toBe(false);
  });

  /** The scanner must not take the `//` of a URL inside a string for a comment. */
  it('does not read the slashes of a string literal as a comment', () => {
    expect(commentsOf("const u = 'https://exemple.fr/le-chemin';\n")).toEqual([]);
    expect(commentsOf('// one\n// two\nconst a = 1; // three\n').map((c) => c.text)).toEqual([
      '// one\n// two',
      '// three',
    ]);
    expect(commentsOf('const a = 1;\n// here\n').map((c) => c.line)).toEqual([2]);
  });
});
