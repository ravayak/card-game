/**
 * The entry point of `npm run check-cards`: it reads the arguments it is given,
 * it prints, and it says nothing else. Everything it draws is in
 * `card-report.ts`, which is measured (`project-structure-module-organization.md`).
 *
 * **With no argument it reads the whole catalogue through the store** (4.1.4):
 * one folder per card, one file per version, and the **current** version of
 * each. Given file names, it reads those instead — a test hands it a broken
 * file, which is how the exit code of a bad card gets proven (review 3.5).
 *
 * ⚠️ **The catalogue is checked in ONE go**, where it used to be five files
 * checked one by one. That is strictly better: `sameIdTwice` and what a card
 * `brings` are questions about the whole list, and across two files nothing
 * could see them.
 */
import { readFileSync } from 'node:fs';
import defaultRules from '@card/rules/default.json';
import { problemsWith } from '@card/engine';
import { cardsNamed, cardsOnDisk } from '@card/simulation';
import { type CardFile, cardsFrom, reportFor } from './card-report';

const given = process.argv.slice(2);
const files: CardFile[] =
  given.length === 0
    ? [{ file: `${cardsNamed()}/`, cards: cardsOnDisk().everything(), problems: [] }].map((one) => ({
        ...one,
        problems: problemsWith(one.cards, defaultRules),
      }))
    : given.map((file) => {
        const cards: unknown = cardsFrom(readFileSync(file, 'utf8'), file);
        return { file, cards, problems: problemsWith(cards, defaultRules) };
      });

const report = reportFor(files);
console.log(report.text);
process.exit(report.problems === 0 ? 0 : 1);
