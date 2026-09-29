/**
 * The entry point of `npm run check-cards`: it reads the one argument it takes,
 * it prints, and it says nothing else. Everything it draws is in
 * `card-report.ts`, which is measured (`project-structure-module-organization.md`).
 *
 * The argument is the file of cards to read, and it defaults to the one the
 * repository holds. A test hands it a broken file, which is how the exit code of
 * a bad card gets proven (review 3.5).
 */
import { readFileSync } from 'node:fs';
import defaultRules from '@card/rules/default.json';
import { type CardProblem, problemsWith } from '@card/engine';
import { cardsFrom, problemReport } from './card-report';

const [file = 'packages/cards/generic.json'] = process.argv.slice(2);
const cards: unknown = cardsFrom(readFileSync(file, 'utf8'), file);
const problems: readonly CardProblem[] = problemsWith(cards, defaultRules);

console.log(problemReport(problems, Array.isArray(cards) ? cards.length : 0));
process.exit(problems.length === 0 ? 0 : 1);
