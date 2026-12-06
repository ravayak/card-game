import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import defaultRules from '@card/rules/default.json';
import { type Rules } from '@card/engine';
import { DEFAULT_VIEW, LOCAL, type SavedMatch, answer, cardsOnDisk, draw, keptInBase, replayAnswer, reportOf } from '@card/simulation';

/**
 * Each command has its own file in `Docs/commandes/`, and the four that refuse
 * something list every error message under the heading "Tous les messages
 * d'erreur", as tables of `| command | message |` rows. Nothing kept
 * those rows honest: a message added by story 1.7 had never been written down,
 * and the second review of story 1.8 caught this very checker skipping rows in
 * silence.
 *
 * Two directions, both needed:
 *
 *   - every row is run, and has to produce its message word for word;
 *   - every message the views can throw has to appear in one of those rows.
 *
 * **Run in this process, not as 21 commands.** Spawning `npx tsx` per row cost
 * about 320 ms each and took `npm test` from 1.9 s to 7.2 s. `show-board.ts`
 * does nothing but `draw(name, args)` and print, and the exit code of the real
 * command is already proven in `board-views.test.ts`.
 *
 * Only the error table is checked. The grids in that document are not: several
 * are deliberately shortened, or show two runs side by side, so they are not
 * what the command outputs, on purpose.
 */
/**
 * No position file at all. The sentences that speak of a **file's contents**
 * cannot be provoked from a command line, so they live in the table of file
 * refusals instead — the same place the unreadable log already lives.
 */
const noPosition = (): string => {
  throw new Error('no such file');
};

/**
 * **The cards these tests play with — their own list, not the simulation's.**
 *
 * The list a simulation is played with is a free choice: removing a line from
 * it must not redden `npm test`. It did — `snare` removed made 23 tests red
 * (M4, review 3.8.2) — because every test file read the real list and named its
 * cards. Only `saved-match.test.ts` reads it now, and it checks that no other
 * does. The definitions still come from `packages/cards/`, so nothing here is
 * invented.
 */
const inPlay = {
  cards: [
    'archer',
    'pikeman',
    'escort',
    'halberdier',
    'chamberlain',
    'confessor',
    'herald',
    'watchtower',
    'snare',
    'retreat',
    'second-wind',
    'force-wall',
    'dispel',
    'blink',
    'bolt',
  ],
};

/**
 * The error sections — one per command that refuses something.
 *
 * ⚠️ **One file since 2026-12-06.** The sixteen files of `Docs/commandes/`
 * were folded into a single one with a table of contents; each heading now
 * names its command, because four of them read `Tous les messages d'erreur`
 * and their anchors would have collided.
 */
const DOC = 'Docs/commandes/README.md';
const HEADINGS = [
  "### Tous les messages d'erreur de `show-board`",
  "### Tous les messages d'erreur de `match`",
  "### Tous les messages d'erreur de `replay`",
  "### Tous les messages d'erreur de `check-cards`",
];

/** Those sections alone, each from its heading to the next one, joined. */
const errorSection = (): string => {
  const text = readFileSync(DOC, 'utf8');
  return HEADINGS.map((heading) => {
    const start = text.indexOf(heading);
    if (start < 0) throw new Error(`${DOC} has no section titled "${heading}"`);
    return text.slice(start + heading.length).split(/\n#{1,3} /)[0] ?? '';
  }).join('\n');
};

/** The rows of that section: the command typed, and the message expected. */
const documentedErrors = (): Array<[string, string]> => {
  const rows: Array<[string, string]> = [];
  for (const line of errorSection().split('\n')) {
    const row = /^\| `(npm run (?:show-board|match|replay)[^`]*)` \| (.+?) \|$/.exec(line);
    if (row?.[1] !== undefined && row[2] !== undefined) rows.push([row[1], row[2]]);
  }
  return rows;
};

/**
 * The message half of **every** row of that section, runnable or not. Three
 * refusals speak of a **file** and no command line provokes them, so they have
 * a table of their own — and they are still checked against the sources.
 */
const everyDocumentedMessage = (): string =>
  errorSection()
    .split('\n')
    .map((line) => /^\|[^|]*\| (.+?) \|$/.exec(line)?.[1])
    .filter((message) => message !== undefined)
    .join('\n');

/** `npm run show-board a "b c"` becomes what `show-board.ts` hands to `draw`. */
const asShowBoardWould = (command: string): [string, string[]] => {
  const words = (command.replace('npm run show-board', '').match(/"[^"]*"|\S+/g) ?? []).map(
    (word) => (word.startsWith('"') ? word.slice(1, -1) : word),
  );
  const [name = DEFAULT_VIEW, ...args] = words;
  return [name, args];
};

/**
 * **Every file of `scripts/` that refuses something.** A fixed list, and the
 * reason it is a list of three rather than one: the action reader moved out of
 * `board-views.ts` into `actions.ts` on 2026-10-04, and **eleven refusals left
 * this test's sight without a sound**. A file added here is a file watched; a
 * file forgotten here is eleven sentences nobody checks (review 3.8.1).
 */
const REFUSING = [
  // Trois ont déménagé dans `packages/simulation/src/` à la story 4.1.1 ;
  // `card-report.ts` est resté, il parle des cartes et non de la simulation.
  'packages/simulation/src/board-views.ts',
  'packages/simulation/src/actions.ts',
  'packages/simulation/src/saved-match.ts',
  // ⚠️ **Ajouté le 2026-10-28, et il manquait** : la story 4.1.4 a écrit quatre
  // phrases de refus ici sans les faire entrer dans cette liste, donc sans que
  // rien ne vérifie qu'elles sont documentées. C'est exactement le défaut de la
  // relecture 3.8.1, une story plus tard (constat 2, relecture 4.1.4).
  'packages/simulation/src/card-store.ts',
  'scripts/card-report.ts',
];

/**
 * **How many files are watched, and how many sentences come out of them.**
 *
 * Both numbers are pinned, because the list did not defend itself: cutting
 * `REFUSING` from three files to one killed **no test**, left the suite green,
 * and quietly dropped forty-one checks (M3, review 3.8.2). That is the blocker
 * of review 3.8.1 reproducible to the letter. `ROWS_WRITTEN_DOWN` below was
 * already pinned; these two were not.
 *
 * Raise them when a file or a refusal is added — and say so, as this line asks.
 */
const FILES_WATCHED = 5; // 5 since 4.1.4: card-store.ts joined, with its four sentences
const SENTENCES_WATCHED = 80; // 80 depuis la 4.3.3 : `demo-game` et `undemo-game` en ajoutent quatre — mesuré

/**
 * The fixed halves of every `new Error(...)` in those files: a template string
 * cut wherever a value is inserted. **The longest piece of each throw** is
 * kept, not every piece above some length. A length threshold let `not a side:`
 * through, because it is eleven characters long and the threshold was twelve,
 * so that whole refusal went unchecked.
 */
const messageFragmentsOfTheViews = (): string[] => {
  const source = REFUSING.map((file) => readFileSync(file, 'utf8')).join('\n');
  const longest: string[] = [];
  for (const thrown of source.matchAll(/new Error\(\s*([\s\S]*?)\);/g)) {
    const pieces = (thrown[1] ?? '')
      .replace(/\$\{[^}]*\}/g, '\u0000')
      .split('\u0000')
      .map((piece) => piece.replace(/^[\s`'+]+|[\s`',+]+$/g, ''))
      .filter((piece) => piece.length > 0);
    const widest = [...pieces].sort((a, b) => b.length - a.length)[0];
    if (widest !== undefined) longest.push(widest);
  }
  return longest;
};

/** How many rows the document carries. Written down so one cannot vanish. */
const ROWS_WRITTEN_DOWN = 97; // 97 depuis la 4.3.3, qui ajoute trois lignes jouables — mesuré. ⚠️ Il compte les lignes QU'ON PEUT JOUER : le refus de la 4.3.4, comme celui d'une partie livrée, est tenu par une porte que l'entrée appelle, donc sa ligne n'a pas de commande et n'entre pas dans ce compte

describe(`every error message written in ${DOC}`, () => {
  const rows = documentedErrors();

  it('watches the number of files and of sentences it says it watches', () => {
    // Without these two, the list of files is a comment: shrinking it loses
    // checks in silence, which is exactly what happened (M3, review 3.8.2).
    expect(REFUSING, 'a file left REFUSING — say so here').toHaveLength(FILES_WATCHED);
    expect(
      messageFragmentsOfTheViews().length,
      'the number of sentences watched moved — raise or lower SENTENCES_WATCHED and say why',
    ).toBe(SENTENCES_WATCHED);
  });

  it('is the exact number of rows expected — one removed has to show', () => {
    // A "at least 20" threshold let a row be deleted without a sound. The
    // count is pinned instead, so removing a row OR adding one turns this red,
    // and whoever does it has to come here and say so.
    expect(rows.length).toBe(ROWS_WRITTEN_DOWN);
  });

  it.each(messageFragmentsOfTheViews())('covers what the views can throw: "%s"', (fragment) => {
    // Not "somewhere in the section": a refusal "documented" in a sentence of
    // prose, with no row to run, used to pass. It has to be in the message
    // half of a row — and every row is run by the test below.
    expect(everyDocumentedMessage()).toContain(fragment);
  });

  it.each(rows)('comes out of `%s`, word for word', (command, message) => {
    const said = command.startsWith('npm run match')
      ? whatMatchSays(command)
      : command.startsWith('npm run replay')
        ? whatReplaySays(command)
        : [whatShowBoardSays(command)];

    expect(said, `${command} did not refuse anything`).toContain(message);
  });
});

/** What `show-board` says when that command is typed — one state, one answer. */
function whatShowBoardSays(command: string): string {
  const [name, args] = asShowBoardWould(command);
  try {
    draw(name, args);
  } catch (error) {
    return reportOf(error);
  }
  return `${command} did not refuse anything`;
}

/**
 * What `match` says when that line is typed — **tried against three states**,
 * because the same line says different things depending on where the match
 * stands: no match at all, one just begun, and one a move has been played on.
 * The row is honest when its sentence comes out of at least one of them.
 */
function whatMatchSays(command: string): string[] {
  const words = wordsOf(command, 'match');
  const base = {
    rules: defaultRules as Rules,
    store: cardsOnDisk(),
    inPlay,
    readPosition: noPosition,
    // The starts of a match the game ships: `save-position` refuses a name taken
    // among these, and one row of the document leans on that.
    positions: ['checkmate-in-the-corner', 'armies-deployed', 'from-the-mate'],
    // **Et ceux que le jeu livre** *(recette du 2026-12-03)* : `delete-position`
    // les refuse, et une ligne du document s'appuie dessus.
    shippedPositions: ['checkmate-in-the-corner', 'armies-deployed'],
    read: noPosition,
    seed: 2026,
    // The name the rows of the document use: the match they speak of is this one.
    now: DOCUMENTED_MATCH,
    // Là où les parties vivent (4.3) : la phrase qu'un refus imprime quand il
    // envoie regarder ailleurs. En production elle vient de `overStore`.
    keptIn: keptInBase(LOCAL),
  };
  const bare = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
  const begun = answer(['start-game', bare], base).match as SavedMatch;
  const moved = answer([DOCUMENTED_MATCH, 'lower', 'consecrate:white'], { ...base, read: reading(begun) }).match as SavedMatch;

  return [undefined, begun, moved].map((open) => {
    try {
      answer(words, { ...base, read: open === undefined ? noPosition : reading(open) });
    } catch (error) {
      return reportOf(error);
    }
    return 'nothing was refused';
  });
}

/** The match the rows of `Docs/commandes/match.md` name — the one `whatMatchSays` makes. */
const DOCUMENTED_MATCH = '01a236b4-d344-7e64-9c42-0a029cb48228';

/** A reader that knows that one log and no other, the way the disk would. */
const reading = (saved: SavedMatch) => (id: string) => {
  if (id !== saved.id) throw new Error('no such file');
  return JSON.stringify(saved);
};

/**
 * The words of a `npm run match` or `npm run replay` line, as the shell splits
 * them — **`--scope local` retiré** (4.3).
 *
 * ⚠️ **Pourquoi le retirer ici.** C'est `storeChosen(argv)` qui lit cette
 * option, dans le point d'entrée, et `answer()` ne la voit jamais. La ligne du
 * document la porte parce qu'un lecteur qui la recopie sans elle se fait
 * refuser pour une autre raison que celle de la ligne.
 */
function wordsOf(command: string, which: string): string[] {
  const words = (command.replace(`npm run ${which}`, '').replace(/^\s*--\s*/, '').match(/"[^"]*"|\S+/g) ?? []).map(
    (word) => (word.startsWith('"') ? word.slice(1, -1) : word),
  );
  const at = words.indexOf('--scope');
  return at < 0 ? words : [...words.slice(0, at), ...words.slice(at + 2)];
}

/**
 * What `replay` says when that line is typed — **tried with and without a
 * replay in progress**, because the same line says different things either way.
 */
function whatReplaySays(command: string): string[] {
  const words = wordsOf(command, 'replay');
  const base = { rules: defaultRules as Rules, store: cardsOnDisk(), inPlay, readPosition: noPosition, positions: [], shippedPositions: [], read: noPosition, seed: 2026, now: 'a-match', keptIn: keptInBase(LOCAL) };
  const bare = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
  const begun = answer(['start-game', bare], base).match as SavedMatch;
  const saved = answer([begun.id, 'lower', 'consecrate:white'], { ...base, read: reading(begun) }).match as never;
  const read = (id: string) => {
    if (id !== (saved as { id: string }).id) throw new Error('no such file');
    return JSON.stringify(saved);
  };

  return [undefined, { id: (saved as { id: string }).id, at: 1 }].map((cursor) => {
    try {
      replayAnswer(words, { rules: defaultRules as Rules, store: cardsOnDisk(), read, keptIn: keptInBase(LOCAL), ...(cursor === undefined ? {} : { cursor }) });
    } catch (error) {
      return reportOf(error);
    }
    return 'nothing was refused';
  });
}
