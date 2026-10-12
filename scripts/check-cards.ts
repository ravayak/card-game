/**
 * The entry point of `npm run check-cards`: it reads the arguments it is given,
 * it prints, and it says nothing else. Everything it draws is in
 * `card-report.ts`, which is measured (`project-structure-module-organization.md`).
 *
 * The arguments are the files of cards to read, and they default to the three
 * the repository holds. A test hands it a broken file, which is how the exit
 * code of a bad card gets proven (review 3.5).
 */
import { readFileSync } from 'node:fs';
import defaultRules from '@card/rules/default.json';
import { problemsWith } from '@card/engine';
import { type CardFile, cardsFrom, reportFor } from './card-report';

const ALL = [
  'packages/cards/generic.json',
  'packages/cards/hunter.json',
  'packages/cards/mage.json',
  'packages/cards/priest.json',
  'packages/cards/druid.json',
];
const given = process.argv.slice(2);
const files: CardFile[] = (given.length === 0 ? ALL : given).map((file) => {
  const cards: unknown = cardsFrom(readFileSync(file, 'utf8'), file);
  return { file, cards, problems: problemsWith(cards, defaultRules) };
});

const report = reportFor(files);
console.log(report.text);
process.exit(report.problems === 0 ? 0 : 1);
