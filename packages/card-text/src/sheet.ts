/**
 * **Une carte mise à plat, en texte** — ce qu'on lit pour juger la langue.
 *
 * Les phrases ne se jugent pas à l'exécution : elles se lisent. D'où
 * `cards.en.txt` et `cards.fr.txt`, commités, que `every-card.test.ts`
 * refabrique à chaque `npm test` et confronte aux fichiers du dépôt. **Une
 * tournure qui se dégrade se voit alors dans le diff du commit**, et pas trois
 * semaines plus tard sur un écran.
 *
 * C'est aussi ce dont `npm run check-cards` se servira pour imprimer une carte
 * en clair à côté de son problème *(story 4.1.6 §8)*.
 */
import { type Card } from '@card/engine';

import { type Dictionary } from './dictionary';
import { cardText, type CardText, type Line } from './text';

const STEP = '  ';
const BETWEEN = ' · ';

/** Une carte, telle qu'on la lit dans un terminal. */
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

/** Toutes les cartes, dans l'ordre où on les reçoit, une section par carte. */
export function cardsSheet(cards: readonly Card[], words: Dictionary): string {
  // ⚠️ **Chaque carte reçoit la liste entière** *(4.6, décision G)* : une carte
  // qui invoque une créature nommée doit dire ses dégâts et son armure, et il
  // faut pour ça lire la carte nommée. C'est le seul endroit qui les a toutes.
  return `${cards.map((card) => cardSheet(card, words, cards)).join('\n\n')}\n`;
}

/** Une ligne : son retrait dit sa profondeur, et rien d'autre ne la décore. */
function written(line: Line): string {
  return `${STEP.repeat(line.depth + 1)}${line.says}`;
}

export type { CardText };
