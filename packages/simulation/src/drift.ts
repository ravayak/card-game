/**
 * **Le rejeu redonne-t-il ce qui s'est passé ?** — story 4.2.
 *
 * C'est la question pour laquelle le témoin existe. `packages/match-log` sait
 * **comparer** deux listes de coups ; ce fichier-ci sait **rejouer** une partie
 * gardée pour en fabriquer la seconde.
 *
 * ## Les deux choses qu'on confronte, et elles ne disent pas la même
 *
 * | | Ce qu'on compare | Ce qu'un désaccord veut dire |
 * |---|---|---|
 * | `theyAgree` | les lignes tapées de la partie **contre** celles du témoin | les deux moitiés de l'enregistrement ont décroché : il manque des coups au témoin, ou il en porte d'autres |
 * | `driftOf` | ce que le moteur **avait** répondu **contre** ce qu'il répond **aujourd'hui** | **le moteur a changé de comportement**, et le premier coup qui diffère est le défaut |
 *
 * ⚠️ **Sans cet appel, les deux fonctions étaient du code mort** — et la story
 * affirmait pourtant que la duplication des lignes tapées était « gardée par un
 * test ». Elle ne l'était pas : relecture du 2026-11-30, constats 4 et 7.
 */
import type { Card } from '@card/engine';
import { type LinePlayed, type MoveRecorded, driftOf, driftSays, moveRecorded, theyAgree } from '@card/match-log';

import { type SavedMatch, whatLineDid } from './saved-match';

/**
 * **L'heure d'un coup rejoué : aucune.**
 *
 * ⚠️ **On ne la connaît pas, et on ne l'invente pas.** Le moteur ne connaît pas
 * l'heure — c'est ce qui le garde déterministe —, donc rejouer ne la redonne
 * pas. `driftOf` l'ignore exprès : deux rejeux ne tombent jamais à la même
 * milliseconde, et si l'heure comptait, **toute** partie aurait l'air d'avoir
 * dérivé.
 */
export const NO_HOUR = '';

/**
 * **À partir de quelle ligne cette partie a joué ses propres coups.**
 *
 * ⚠️ **Une partie DÉRIVÉE porte les lignes de sa mère** — c'est ce qui justifie
 * la colonne `played`, et la story l'écrit. Mais elles ont été jouées sous un
 * **autre identifiant**, donc son témoin ne les porte pas : il commence au
 * premier coup qu'elle a joué elle-même.
 *
 * Sans ce décalage, **toute partie dérivée qui avait joué un coup était
 * signalée** comme ayant décroché de son témoin — relecture du 2026-11-30,
 * seconde passe.
 *
 * ⚠️ **Mais ce décalage n'était que la moitié du défaut**, et la phrase qui
 * tenait ici disait le contraire : *« le défaut était dans la comparaison, pas
 * dans les données »*. La quatrième passe a montré l'autre moitié, et elle
 * **était** dans les données — la branche qui dérive une partie laissait tomber
 * ce que le moteur venait de répondre, donc une dérivée était gardée avec zéro
 * coup dans son témoin. Corrigé à la racine, dans `saved-match.ts`
 * *(`lines: played.lines`)*, et non ici.
 *
 * ## ⚠️ Ce que la comparaison cesse de vérifier, et pourquoi c'est sans danger
 *
 * **Les événements des coups de la mère ne sont jamais confrontés sur la
 * dérivée.** Elle les rejoue — il faut bien les traverser pour arriver aux
 * siens — mais elle n'a aucun témoin à quoi les comparer : ils ont été
 * enregistrés sous l'identifiant de la mère.
 *
 * **Un défaut écarté, avec sa raison** : ces coups-là sont vérifiés **sur la
 * mère**, où leur témoin se trouve, et les deux parties se rouvrent de la même
 * façon. Aller lire le témoin d'une autre partie pour contrôler celle-ci
 * demanderait qu'une dérivée ne se rejoue plus seule — et sa mère **peut avoir
 * été effacée**, ce qui est permis sur les deux supports : la fille garde son
 * lien et se rouvre en silence *(c'est pour ça que `derived_from` ne porte
 * aucune clé étrangère — constat 25)*.
 *
 * Ce qui n'est donc **pas** couvert : une dérivée dont la mère a disparu ne
 * fait plus contrôler ses premiers coups par personne.
 */
export const itsOwnFrom = (saved: SavedMatch): number => saved.derivedFrom?.atMove ?? 0;

/**
 * **La partie rejouée, coup par coup, telle que le moteur répond aujourd'hui.**
 *
 * Elle rejoue **toute** la partie depuis ses lignes tapées — il faut bien
 * traverser celles de sa mère pour arriver aux siennes — et ne rend que
 * **les coups qui sont les siens**, numérotés à partir de 1 comme son témoin
 * les numérote.
 */
export function replayedMoves(saved: SavedMatch, cards: readonly Card[]): readonly MoveRecorded[] {
  const from = itsOwnFrom(saved);
  return saved.played.slice(from).map((line, at) => {
    const done = whatLineDid(saved, cards, from + at);
    const played: LinePlayed = { side: line.by, typed: `${line.by} ${line.action}`, events: done.events };
    return moveRecorded(played, at + 1, NO_HOUR);
  });
}

/**
 * **Ce qu'on imprime quand on revoit une partie** — rien du tout si tout va
 * bien.
 *
 * ⚠️ **Le silence est la bonne réponse.** Une ligne « tout va bien » à chaque
 * rejeu serait du bruit, et c'est au désaccord qu'on veut faire lever les yeux.
 *
 * ⚠️ **Et une partie sans témoin ne dit rien non plus.** Toute partie écrite
 * avant cette story n'en a pas, et les parties que **le jeu livre** non plus —
 * le fichier de seed écrit leurs lignes tapées, jamais un coup par coup : les
 * traiter comme ayant dérivé crierait au loup sur les seules parties que le
 * dépôt livre.
 */
export function driftIn(
  saved: SavedMatch,
  cards: readonly Card[],
  recorded: readonly MoveRecorded[],
): readonly string[] {
  if (recorded.length === 0) return [];

  // **La source et le témoin d'abord.** Si les deux moitiés de
  // l'enregistrement ont décroché, comparer les événements n'aurait aucun sens :
  // on comparerait deux coups différents.
  const its = saved.played.slice(itsOwnFrom(saved));
  if (!theyAgree(its, recorded)) {
    return [
      `⚠ this match and what was recorded of it no longer line up:` +
        ` ${its.length} lines of its own, ${recorded.length} moves recorded`,
    ];
  }

  const drift = driftOf(recorded, replayedMoves(saved, cards));
  return drift === undefined ? [] : [`⚠ the engine no longer answers what it answered — ${driftSays(drift)}`];
}
