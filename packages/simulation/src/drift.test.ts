/**
 * **Le rejeu redonne-t-il ce qui s'est passé ?** — story 4.2, critère de fin
 * n° 3.
 *
 * ⚠️ **Ces tests existent parce que la relecture du 2026-11-30 a trouvé que
 * `driftOf` et `theyAgree` n'étaient appelés par personne** (constats 4 et 7) :
 * la story promettait que la duplication des lignes tapées était « gardée par
 * un test », et rien ne la gardait.
 */
import type { Card, Event } from '@card/engine';
import type { MoveRecorded } from '@card/match-log';
import { describe, expect, it } from 'vitest';

import { NO_HOUR, driftIn, replayedMoves } from './drift';
import { cardsOfMatch, type SavedMatch } from './saved-match';
import { cardsOnDisk } from './card-store';
import { RULES } from './on-disk';

const STORE = cardsOnDisk();

/** Une partie de deux coups, jouée pour de vrai sur le moteur. */
const PLAYED: SavedMatch = {
  id: 'a-match',
  position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero',
  opening: 'lower',
  rules: RULES,
  decks: { lower: [], upper: [] },
  cards: [],
  played: [
    { by: 'lower', action: 'consecrate:white' },
    { by: 'lower', action: 'endTurn' },
  ],
  seed: 7,
};

const CARDS: readonly Card[] = cardsOfMatch(PLAYED, STORE);

describe('a match replayed, move by move', () => {
  it('gives what the engine answers today, numbered from 1', () => {
    const now = replayedMoves(PLAYED, CARDS);

    expect(now.map((one) => [one.n, one.side, one.typed])).toEqual([
      [1, 'lower', 'lower consecrate:white'],
      [2, 'lower', 'lower endTurn'],
    ]);
    // Le contenu, pas le compte : ce sont les événements du moteur.
    expect(now[0]?.events.map((e) => e.type)).toContain('consecrated');
  });

  it('carries no hour at all, because the engine does not know the hour', () => {
    // Et c'est pour ça que la comparaison l'ignore : deux rejeux ne tombent
    // jamais à la même milliseconde.
    expect(replayedMoves(PLAYED, CARDS).map((one) => one.at)).toEqual([NO_HOUR, NO_HOUR]);
  });

  it('gives nothing for a match where nothing was played', () => {
    expect(replayedMoves({ ...PLAYED, played: [] }, CARDS)).toEqual([]);
  });
});

/** Le témoin, tel qu'il aurait été écrit le jour où la partie a été jouée. */
const recordedOf = (saved: SavedMatch): readonly MoveRecorded[] =>
  replayedMoves(saved, CARDS).map((one) => ({ ...one, at: '2026-11-29T14:00:00.000Z' }));

describe('what we say when a match is reopened', () => {
  it('says nothing at all when the replay gives back exactly what happened', () => {
    // ⚠️ **Le silence est la bonne réponse.** Une ligne « tout va bien » à
    // chaque rejeu serait du bruit.
    expect(driftIn(PLAYED, CARDS, recordedOf(PLAYED))).toEqual([]);
  });

  it('says nothing for a match that carries no witness', () => {
    // Toute partie écrite avant cette story n'en a pas, et les parties que le
    // jeu livre non plus — le fichier de seed écrit leurs lignes tapées, jamais
    // un coup par coup. Crier au loup sur elles serait crier au loup sur les
    // seules parties que le dépôt livre.
    expect(driftIn(PLAYED, CARDS, [])).toEqual([]);
  });

  it('names the move where the engine no longer answers the same thing', () => {
    // ⚠️ **Le cas que la story demande** : une partie dont un événement a été
    // changé à la main est signalée **au bon coup**.
    const recorded = recordedOf(PLAYED);
    const meddled = [...recorded];
    meddled[1] = {
      ...(recorded[1] as MoveRecorded),
      events: [{ type: 'moved', side: 'lower' } as unknown as Event],
    };

    const said = driftIn(PLAYED, CARDS, meddled);

    expect(said.length).toBe(1);
    expect(said[0]).toContain('the engine no longer answers what it answered');
    expect(said[0]).toContain('move 2');
    expect(said[0]).toContain('lower endTurn');
  });

  it('says the two halves no longer line up when the witness lost a move', () => {
    // Comparer les événements n'aurait alors aucun sens : on comparerait deux
    // coups différents. C'est exactement le défaut que la relecture a mesuré en
    // base — quatre commandes, un coup gardé.
    const said = driftIn(PLAYED, CARDS, recordedOf(PLAYED).slice(0, 1));

    expect(said.length).toBe(1);
    expect(said[0]).toContain('no longer line up');
    expect(said[0]).toContain('2 lines of its own, 1 moves recorded');
  });

  it('says the two halves no longer line up when the witness names another line', () => {
    const recorded = recordedOf(PLAYED);
    const other = [...recorded];
    other[0] = { ...(recorded[0] as MoveRecorded), typed: 'lower consecrate:black' };

    expect(driftIn(PLAYED, CARDS, other)[0]).toContain('no longer line up');
  });
});

/**
 * **Une partie dérivée** — repartie d'un coup antérieur.
 *
 * ⚠️ **Elle porte dans `played` les lignes de sa mère**, ce qui est exactement
 * ce qui justifie la colonne. Mais elles ont été jouées sous un AUTRE
 * identifiant, donc son témoin ne les porte pas.
 *
 * Sans ce décalage, **toute dérivée qui avait joué un coup était signalée**
 * comme ayant décroché — relecture du 2026-11-30, seconde passe.
 */
describe('a match derived from another one', () => {
  /** Les deux lignes de la mère, plus une à elle. */
  const BRANCH: SavedMatch = {
    ...PLAYED,
    id: 'a-branch',
    derivedFrom: { id: 'a-match', atMove: 2 },
    played: [...PLAYED.played, { by: 'upper', action: 'consecrate:black' }],
  };

  it('counts only the moves it played itself, from 1', () => {
    const now = replayedMoves(BRANCH, CARDS);

    expect(now.map((one) => [one.n, one.typed])).toEqual([[1, 'upper consecrate:black']]);
  });

  it('says nothing when its witness holds exactly those moves', () => {
    // ⚠️ **Le témoin est écrit à la main, jamais fabriqué par la fonction que
    // ce test juge.** Le construire avec `replayedMoves` faisait glisser les
    // deux côtés ensemble : casser le décalage ne faisait plus rougir ce
    // test-là — mesuré, une seule ligne rouge au lieu de deux.
    const witness: readonly MoveRecorded[] = [
      {
        n: 1,
        at: '2026-11-30T14:00:00.000Z',
        side: 'upper',
        typed: 'upper consecrate:black',
        events: replayedMoves(BRANCH, CARDS)[0]?.events as readonly Event[],
      },
    ];

    expect(driftIn(BRANCH, CARDS, witness)).toEqual([]);
  });

  it('says it decoupled when the witness holds its MOTHER’s lines too', () => {
    // ⚠️ **Le cas que le défaut produisait.** Compter depuis la première ligne
    // de la mère donne trois lignes pour un témoin d'un seul coup.
    const witness: readonly MoveRecorded[] = [
      { n: 1, at: 'x', side: 'lower', typed: 'lower consecrate:white', events: [] },
      { n: 2, at: 'x', side: 'lower', typed: 'lower endTurn', events: [] },
      { n: 3, at: 'x', side: 'upper', typed: 'upper consecrate:black', events: [] },
    ];

    expect(driftIn(BRANCH, CARDS, witness)[0]).toContain('1 lines of its own, 3 moves recorded');
  });

  it('still says it when ITS own moves no longer line up', () => {
    // Le cas témoin : le décalage ne doit pas rendre la comparaison aveugle.
    const witness: readonly MoveRecorded[] = [
      { n: 1, at: 'x', side: 'upper', typed: 'upper consecrate:white', events: [] },
    ];

    expect(driftIn(BRANCH, CARDS, witness)[0]).toContain('no longer line up');
  });

  it('counts from the first line when it was derived from nothing', () => {
    expect(replayedMoves(PLAYED, CARDS).length).toBe(2);
  });
});

/**
 * **La comparaison traverse les trois supports** — et c'est ce qui manquait.
 *
 * ⚠️ **Le défaut de la seconde passe était invisible en fichiers.** Un fichier
 * garde l'ordre d'écriture des clés d'un événement ; une colonne `jsonb` les
 * réordonne. La comparaison se faisait sur du texte, donc **toute** partie de
 * la base avait l'air d'avoir dérivé — et aucun test ne pouvait le voir, parce
 * qu'aucun ne faisait passer le témoin par la base.
 */
describe('the comparison, with the witness coming back from each support', () => {
  const AT = '2026-11-30T14:00:00.000Z';

  /** Ce que la base rend : les mêmes événements, les clés rangées autrement. */
  const asJsonbWould = (moves: readonly MoveRecorded[]): readonly MoveRecorded[] =>
    moves.map((one) => ({
      ...one,
      at: AT,
      events: one.events.map((event) => {
        const keys = Object.keys(event as object).sort().reverse();
        return Object.fromEntries(keys.map((key) => [key, (event as unknown as Record<string, unknown>)[key]]));
      }) as unknown as readonly Event[],
    }));

  it('says nothing when the witness came back from a jsonb column', () => {
    const witness = asJsonbWould(replayedMoves(PLAYED, CARDS));

    // Les deux textes DIFFÈRENT, et c'est tout le piège.
    expect(JSON.stringify(witness[0]?.events)).not.toBe(JSON.stringify(replayedMoves(PLAYED, CARDS)[0]?.events));
    expect(driftIn(PLAYED, CARDS, witness)).toEqual([]);
  });

  it('still sees a real drift when the witness came back from a jsonb column', () => {
    // Le cas témoin : la correction ne doit pas rendre la comparaison aveugle.
    const witness = [...asJsonbWould(replayedMoves(PLAYED, CARDS))];
    witness[1] = { ...(witness[1] as MoveRecorded), events: [{ type: 'moved' } as unknown as Event] };

    expect(driftIn(PLAYED, CARDS, witness)[0]).toContain('the engine no longer answers');
  });
});
