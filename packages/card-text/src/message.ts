/**
 * **The small part of ICU MessageFormat this package writes, and nothing more.**
 *
 * Three shapes, and they are all a language ever needs to say what a card does:
 *
 * ```
 * la cible {n} gagne un jeton                      ← a named hole
 * {count, plural, one {un jeton} other {# jetons}} ← a plural, with # for the number
 * {gender, select, f {choisie} other {choisi}}     ← an agreement
 * ```
 *
 * ⚠️ **Why a template and never a concatenation** *(story 4.1.6, pitfall 1bis)*.
 * `` `à portée ${n} de ` + target `` reads well in French and breaks in the
 * first language that puts the complement somewhere else. A template leaves the
 * **order of the words to the language**, which is the only thing that survives
 * a second one.
 *
 * ⚠️ **And why no library.** This package runs in a terminal, in a browser and
 * tomorrow on the Colyseus server, and it is handed no bundler. `Intl.PluralRules`
 * is in the platform — it already knows that Russian has three plural forms —
 * and the rest is a substitution. So the package keeps its zero dependencies
 * *(story 4.1.6, pitfall 3)*.
 *
 * ⚠️ **But it is real ICU, not a format that looks like it** *(pitfall 3bis)*. The
 * day the application is translated *(story 4.9)*, it loads these files as they
 * are. A near-miss format would be the worst of both.
 *
 * **Nothing here ever throws.** A card is read on a screen: a template written
 * wrong must show badly, never take the page down with it.
 */

/** What a template is filled with — a number for a plural, a word for an agreement. */
export type Values = Readonly<Record<string, string | number>>;

/** The character ICU replaces with the number inside a plural. */
const THE_NUMBER = '#';

const OPENS = '{';
const CLOSES = '}';
const PLURAL = 'plural';
const SELECT = 'select';
/** The branch every `plural` and every `select` must carry: the one taken when no other is. */
const OTHER = 'other';
/** `=0 {personne}` — an exact count, which ICU lets a language prefer over its category. */
const EXACTLY = '=';

/**
 * Fills a template, start to finish.
 *
 * `plural` is the language's own `Intl.PluralRules`; it is passed in rather than
 * built here so that a dictionary carries its locale and this file knows no
 * language at all.
 */
export function fill(template: string, values: Values = {}, plural?: Intl.PluralRules): string {
  let said = '';
  let at = 0;

  while (at < template.length) {
    const opens = template.indexOf(OPENS, at);
    if (opens === -1) return said + template.slice(at);

    const closes = closing(template, opens);
    // An opening brace with no closing one is a template written wrong. It is
    // printed as it stands: whoever reads the card sees the mistake.
    if (closes === template.length) return said + template.slice(at);

    said += template.slice(at, opens) + filled(template.slice(opens + 1, closes), values, plural);
    at = closes + 1;
  }

  return said;
}

/** What one `{…}` says, once filled. */
function filled(body: string, values: Values, plural?: Intl.PluralRules): string {
  const parts = split(body);
  const name = (parts[0] as string).trim();
  const kind = parts[1]?.trim();
  const value = values[name];

  if (kind === undefined) return value === undefined ? OPENS + body + CLOSES : String(value);

  const branches = options(parts.slice(2).join(','));
  if (kind === PLURAL) {
    const count = Number(value);
    const chosen = branches[EXACTLY + String(count)] ?? branches[category(count, plural)] ?? branches[OTHER];
    return chosen === undefined ? '' : fill(chosen, values, plural).split(THE_NUMBER).join(String(count));
  }
  if (kind === SELECT) {
    const chosen = branches[String(value)] ?? branches[OTHER];
    return chosen === undefined ? '' : fill(chosen, values, plural);
  }

  // A kind this file does not know — `date`, `number`, a typo. Printed as it
  // stands, for the same reason an unclosed brace is.
  return OPENS + body + CLOSES;
}

/** `one`, `few`, `other`… — the language's own answer, or English's when none was given. */
function category(count: number, plural?: Intl.PluralRules): string {
  return plural === undefined ? (count === 1 ? 'one' : OTHER) : plural.select(count);
}

/** The commas of THIS brace — the ones inside a nested `{…}` belong to it, not to us. */
function split(body: string): readonly string[] {
  const parts: string[] = [];
  let depth = 0;
  let from = 0;

  for (let at = 0; at < body.length; at += 1) {
    const letter = body[at];
    if (letter === OPENS) depth += 1;
    else if (letter === CLOSES) depth -= 1;
    else if (letter === ',' && depth === 0) {
      parts.push(body.slice(from, at));
      from = at + 1;
    }
  }

  parts.push(body.slice(from));
  return parts;
}

/** `one {un jeton} other {# jetons}` → the branches, by their key. */
function options(written: string): Readonly<Record<string, string>> {
  const branches: Record<string, string> = {};
  let at = 0;

  while (at < written.length) {
    const opens = written.indexOf(OPENS, at);
    if (opens === -1) break;

    // ⚠️ **No guard here against a brace that never closes**: `written` is the
    // body of an **already balanced** brace, so any brace opened inside it
    // closes inside it. And were it never to close, `closing` returns the end
    // of the text, so the loop stops — it does not spin forever.
    const closes = closing(written, opens);
    const key = written.slice(at, opens).trim();
    if (key !== '') branches[key] = written.slice(opens + 1, closes);
    at = closes + 1;
  }

  return branches;
}

/**
 * Where the brace opened at `opens` closes again, nested ones counted.
 *
 * ⚠️ **Returns the end of the text when nothing closes it**, never `-1`: an
 * index that exists lets the caller move forward without a guard, where `-1`
 * would have made it move backward — and a loop that moves backward never stops.
 */
function closing(text: string, opens: number): number {
  let depth = 0;

  for (let at = opens; at < text.length; at += 1) {
    if (text[at] === OPENS) depth += 1;
    else if (text[at] === CLOSES) {
      depth -= 1;
      if (depth === 0) return at;
    }
  }

  return text.length;
}
