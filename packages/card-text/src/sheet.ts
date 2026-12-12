/**
 * **A card laid flat, as text** — what one reads to judge the language.
 *
 * Sentences are not judged at run time: they are read. Hence `cards.en.txt`
 * and `cards.fr.txt`, committed, which `every-card.test.ts` rebuilds on every
 * `npm test` and confronts with the repository's files. **A turn of phrase
 * that degrades is then visible in the commit's diff**, and not three weeks
 * later on a screen.
 *
 * It is also what `npm run check-cards` will use to print a card in plain
 * words next to its problem *(story 4.1.6 §8)*.
 */
import { type Card } from '@card/engine';

import { type Dictionary } from './dictionary';
import { cardText, type CardText, type Line } from './text';

const STEP = '  ';
const BETWEEN = ' · ';

/** A card, as one reads it in a terminal. */
export function cardSheet(card: Card, words: Dictionary, brought: readonly Card[] = []): string {
  const said = cardText(card, words, brought);
  const prices = said.cost.map((price) => price.says).join(' + ');
  const labels = [...said.stats, ...said.keywords];

  return [
    [`${said.name} (${said.id})`, said.type, ...(prices === '' ? [] : [prices])].join(' — '),
    ...(labels.length === 0 ? [] : [`${STEP}${labels.join(BETWEEN)}`]),
    ...said.text.map(written),
  ].join('\n');
}

/** Every card, in the order they are received, one section per card. */
export function cardsSheet(cards: readonly Card[], words: Dictionary): string {
  // ⚠️ **Every card receives the whole list** *(4.6, decision G)*: a card that
  // summons a named creature must state its damage and its armor, and for that
  // the named card has to be read. This is the only place that holds them all.
  return `${cards.map((card) => cardSheet(card, words, cards)).join('\n\n')}\n`;
}

/** A line: its indent states its depth, and nothing else decorates it. */
function written(line: Line): string {
  return `${STEP.repeat(line.depth + 1)}${line.says}`;
}

export type { CardText };
