/**
 * **La simulation, côté serveur** — story 4.1.1.
 *
 * Ce que ce fichier prouve : chaque verbe, joué par `await play()`, fait ce qu'il
 * fait au terminal — et **la dernière section compare les deux textes**, suite
 * de lignes contre suite de lignes.
 *
 * ⚠️ **L'en-tête d'origine annonçait cette comparaison pour *chaque* test, et
 * c'était faux** (relecture 4.1.1, constat 6) : les assertions portaient sur
 * des morceaux de texte, pas sur l'égalité avec `answer()`. La comparaison
 * existe maintenant, elle est à sa place, et elle n'est annoncée que là.
 *
 * Tout se passe dans un dossier temporaire, par `CARD_SIMULATION` : rien
 * n'atterrit dans le dépôt.
 */
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import {
  keptInBase,
  CARDS_IN_PLAY,
  HOME_VARIABLE,
  answer,
  cardsOnDisk,
  contextOnDisk,
  type SavedMatch,
  LOCAL,
  PROD,
  SCOPES,
  RULES,
  matchesHeld,
  inHandOf,
  matchesInDatabase,
  idOfShipped,
  startsInDatabase,
  startsHeld,
} from '@card/simulation';
import { aNameOfItsOwn, forgetWhatWasWritten, theBase } from '@card/simulation/testing';
import { newMatchId } from '@card/match-log';
import type { MatchStore } from '@card/simulation';
import { REPLAY, cardsScope, cardsScopes, openedOr, play as playOn, simulationNow as nowOn } from '../simulation';

/**
 * **Ces tests jouent en mémoire** — story 4.3.
 *
 * ⚠️ **Il n'y a plus de support fichier.** Les parties vivent en base, et la
 * porte tenue en mémoire répond exactement comme elle : un test confronte les
 * supports entre eux, et le seed est éprouvé contre la **vraie** base dans
 * `packages/simulation/src/seed.test.ts`.
 *
 * Ce que ces tests-ci regardent est **ce que la page décide** — quel verbe
 * écrit quoi, ce qu'elle garde quand une ligne est refusée, ce que le rejeu
 * montre. Rien de ça ne dépend de qui range les lignes.
 *
 * Les deux enveloppes gardent les soixante-dix appels tels qu'ils étaient.
 */
/**
 * **Une heure de naissance écrite en clair** *(relecture du 2026-12-05,
 * constat 2)*. L'horloge de `matchesHeld` se donne, donc la date qu'une liste
 * porte se compare comme le reste au lieu d'être retirée de la comparaison.
 */
const BORN = '2026-12-05T09:14:20.778Z';
const held = (): MatchStore => matchesHeld([], () => BORN);
let store = held();
let starts = startsHeld();

const here = () => ({ scope: LOCAL, words: [] }) as const;
/**
 * ⚠️ **Les cartes sont DONNÉES** *(4.4)* : plus rien ne lit `packages/cards/`
 * à l'exécution. Ce test juge la page, pas la base, donc il les prend sur le
 * disque — ce que fait aussi `npm run check-cards`, qui juge le dossier.
 */
const CARDS = cardsOnDisk();
const play = async (words: readonly string[]) =>
  playOn(store, starts, inHandOf(await starts.all()), { scope: LOCAL, words }, CARDS);
const simulationNow = () => nowOn(store, starts, here(), CARDS);

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
/** La position du mat au coin, celle que `checkmate-in-the-corner` écrit. */
const MATE =
  'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage';
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'simulation-'));
  process.env[HOME_VARIABLE] = home;
  store = held();
  starts = startsHeld();
  writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare', 'bolt'] })}\n`);
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** Commence une partie et rend son identifiant. */
const begin = async (): Promise<string> => {
  const begun = await play(['start-game', BARE]);
  expect(begun.failed, begun.text).toBe(false);
  return begun.began as string;
};

/**
 * **Une partie sous l'identifiant qu'on choisit** — story 4.3.3, *relecture
 * passe 7, constat 30*.
 *
 * ⛔ **Deux `begin()` de suite ne se trient pas.** `newMatchId()` fabrique un
 * `uuid` de version 7 : ses 48 premiers bits sont la milliseconde, et le
 * reste est du hasard. Mesuré par le relecteur sur 2000 paires successives :
 * **1987 partagent la milliseconde**, et **1007 d'entre elles se trient à
 * l'envers**. Un test qui lit un ordre après deux `begin()` tire donc son
 * résultat à pile ou face — deux le faisaient, et les deux étaient commités.
 *
 * Ici les identifiants sont **écrits en clair**, donc l'ordre est un fait et
 * non un tirage. C'est ce que le dossier fait déjà neuf lignes plus bas, avec
 * `broken`.
 */
const beginAs = async (id: string): Promise<string> => {
  const begun = await play(['start-game', BARE]);
  expect(begun.failed, begun.text).toBe(false);
  const written = await store.read(begun.began as string);
  await store.forget(begun.began as string);
  await store.keep({ ...(written as NonNullable<typeof written>), id });
  return id;
};


describe('the simulation before anything is typed', () => {
  it('holds no match, the starts the store carries, and where the matches live', async () => {
    starts = startsHeld([{ name: 'checkmate-in-the-corner', written: { position: BARE, opening: 'lower' } }]);

    const now = await simulationNow();

    expect(now.matches).toEqual([]);
    expect(now.text).toBe('');
    expect(now.failed).toBe(false);
    // ⚠️ **Un début de partie n'est plus un nom mais ce qu'on en a lu** : le
    // nom, et les faits comptés dedans — jamais un champ qui pourrait mentir.
    const seen = now.positions.find((one) => one.name === 'checkmate-in-the-corner');
    expect(seen?.facts?.opening).toBe('lower');
    expect(seen?.facts?.pieces.lower).toBeGreaterThan(0);
    // Et la page dit que les parties vivent en base, pas dans un dossier.
    expect(now.where).toBe(`the database — ${LOCAL}`);
  });

  it('holds no start of a match when the store carries none', async () => {
    expect((await simulationNow()).positions).toEqual([]);
  });
});

describe('a line played on the simulation', () => {
  it('begins a match, keeps it in the store, and says which one it is', async () => {
    const id = await begin();

    // **Un `uuid` de version 7** (4.3) : c'est ce que la base porte, et il se
    // trie dans l'ordre des naissances.
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect((await store.read(id))?.position).toBe(BARE);
    expect((await simulationNow()).matches).toEqual([{ id, played: 0, born: BORN }]);
  });

  it('begins one from a start the store carries', async () => {
    starts = startsHeld([{ name: 'checkmate-in-the-corner', written: { position: BARE, opening: 'lower' } }]);

    const begun = await play(['start-game-from', 'checkmate-in-the-corner']);

    expect(begun.failed, begun.text).toBe(false);
    expect(begun.began).toBeDefined();
    expect(begun.text).toContain('checkmate-in-the-corner');
  });

  it('plays on the match the line names, and counts its lines', async () => {
    const id = await begin();

    const played = await play([id, 'lower', 'consecrate:white']);

    expect(played.failed, played.text).toBe(false);
    // Et c'est une suite, pas un coup isolé : la partie se reprend d'un appel
    // à l'autre, puisque la porte la garde entre les deux — en mémoire pour ce
    // test, en base en production. *(« Sur le disque » jusqu'au 2026-12-04,
    // constat 53 : le fait est vrai, le motif était faux, et ce fichier dit
    // juste un peu plus haut « les parties vivent en base ».)*
    expect(played.began).toBeUndefined();
    expect((await simulationNow()).matches).toEqual([{ id, played: 1, born: BORN }]);
    expect((await play([id, 'lower', 'endTurn'])).failed).toBe(false);
    expect((await simulationNow()).matches).toEqual([{ id, played: 2, born: BORN }]);
  });

  it('shows the board without playing anything', async () => {
    const id = await begin();

    const shown = await play([id, 'show', 'board']);

    expect(shown.failed, shown.text).toBe(false);
    expect(shown.text).toContain('a  b  c  d  e  f  g  h');
    // `show` ne joue rien : le compte des lignes n'a pas bougé.
    expect((await simulationNow()).matches).toEqual([{ id, played: 0, born: BORN }]);
  });

  /**
   * **Le refus du moteur est une réponse, pas une panne** — et la page le rend
   * comme le terminal l'imprime.
   *
   * Mesuré au terminal le 2026-10-25 : `upper endTurn` quand c'est à `lower`
   * sort en **0**, imprime `refused endTurn by upper: it is not upper to play`
   * suivi du plateau, **et la ligne est enregistrée dans le journal**. Donc
   * `failed` est faux ici, et le compte des lignes monte.
   */
  it('hands the engine’s refusal back like the terminal prints it', async () => {
    const id = await begin();

    const said = await play([id, 'upper', 'endTurn']);

    expect(said.failed).toBe(false);
    expect(said.text).toContain('refused endTurn by upper: it is not upper to play');
    // Le plateau est là, sous le refus — comme au terminal.
    expect(said.text).toContain('a  b  c  d  e  f  g  h');
    // Et la ligne est au journal : c'est ce que fait la commande.
    expect((await simulationNow()).matches).toEqual([{ id, played: 1, born: BORN }]);
  });

  /**
   * **Ce que `failed` dit, lui** : la commande n'a pas pu prendre la ligne du
   * tout — sortie d'erreur, code 1 au terminal. Et alors **rien n'est écrit**.
   */
  it('takes no line it cannot read at all, and writes nothing', async () => {
    const id = await begin();
    const before = JSON.stringify(await store.read(id));

    const said = await play([id, 'zzz']);

    expect(said.failed).toBe(true);
    expect(JSON.stringify(await store.read(id))).toBe(before);
    expect((await simulationNow()).matches).toEqual([{ id, played: 0, born: BORN }]);
  });

  it('refuses a match that does not exist, naming the folder', async () => {
    const said = await play(['nowhere', 'show', 'board']);

    expect(said.failed).toBe(true);
    expect(said.text).toContain('there is no match called nowhere');
  });

  it('refuses an empty line rather than guessing', async () => {
    const said = await play([]);

    expect(said.failed).toBe(true);
    expect(said.text).toBe('type a line, as in lower endTurn');
  });

  /**
   * ⚠️ **Les identifiants sont ÉCRITS**, et ce n'est pas du confort : avec
   * deux `begin()`, ce test échouait **2 fois sur 6** en exécution isolée —
   * la milliseconde partagée, et l'ordre tiré au sort. C'est une dette de la
   * story 4.3.4 que la 4.3.3 paie en passant, parce que **la cause est la
   * même que celle du test d'en dessous** et que la réparer pour un seul des
   * deux ne tiendrait rien *(relecture 4.3.3, passe 7, constat 30)*.
   */
  it('lists the newest match first, which is what the page opens', async () => {
    const older = await beginAs('01a20000-0000-7000-8000-000000000001');
    const newer = await beginAs('01a20000-0000-7000-8000-000000000002');

    expect(newer).not.toBe(older);
    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([newer, older]);
  });

  /**
   * **Et les démonstrations aussi, le plus récemment marquée en premier** —
   * story 4.3.3, *relecture passe 1, constat 1*. L'ordre était écrit en
   * commentaire et tenu par **rien** : le `.reverse()` retiré, zéro test
   * rouge. Le témoin était ce test-ci, sept lignes plus haut.
   *
   * ⚠️ **Les deux listes sont lues dans le même test**, parce que marquer une
   * partie la fait passer de l'une à l'autre : une implémentation qui la
   * laisserait dans les deux passerait un test qui n'en lirait qu'une.
   */
  it('lists the newest demonstration first too, and takes it out of your matches', async () => {
    // ⚠️ **Écrits, pour la même raison que le test du dessus** : deux
    // `begin()` partageaient la milliseconde, et celui-ci échouait **4 fois
    // sur 12** en exécution isolée.
    const older = await beginAs('01a20000-0000-7000-8000-00000000000a');
    const newer = await beginAs('01a20000-0000-7000-8000-00000000000b');
    await play([older, 'demo-game', 'la première']);
    await play([newer, 'demo-game', 'la seconde']);

    const said = await simulationNow();

    expect(said.demos.map((one) => one.id)).toEqual([newer, older]);
    expect(said.matches).toEqual([]);
  });

  /**
   * **Une partie dont les lignes ne sont pas une liste se compte à zéro**, et
   * reste dans la liste : c'est en l'ouvrant qu'on veut le message.
   */
  it('counts no line for a match whose lines are not a list, and still lists it', async () => {
    await store.keep({ id: 'broken', played: 'nope' } as unknown as Parameters<typeof store.keep>[0]);

    expect((await simulationNow()).matches).toEqual([{ id: 'broken', played: 0, born: BORN }]);
  });
});

describe('a replay line, on the same files', () => {
  it('follows a match, steps through it, and writes the whole thing out', async () => {
    const id = await begin();
    expect((await play([id, 'lower', 'consecrate:white'])).failed).toBe(false);

    const from = await play([REPLAY, '--from', id]);
    expect(from.failed, from.text).toBe(false);
    expect(from.text).toContain(id);

    const next = await play([REPLAY, 'next']);
    expect(next.failed, next.text).toBe(false);

    const back = await play([REPLAY, 'back']);
    expect(back.failed, back.text).toBe(false);
  });

  it('says what the replay refuses', async () => {
    const said = await play([REPLAY, 'next']);

    expect(said.failed).toBe(true);
    expect(said.text.length).toBeGreaterThan(0);
  });
});

/** La racine du dépôt, d'où vitest lance tout. */
const ROOT = process.cwd();

/**
 * **La page répond mot pour mot comme la ligne de commande** — le test que la
 * story demandait et qui manquait (relecture 4.1.1, constat 6a).
 *
 * La **même** suite de lignes est jouée deux fois, sur deux parties séparées :
 * une fois par `await play()`, ce que fait la page ; une fois par `answer()`, ce que
 * fait `scripts/match.ts`. Les deux textes doivent être **identiques**.
 *
 * ⚠️ **Deux parties, pas une** : la ligne porte l'identifiant, et jouer deux
 * fois la même suite sur une seule partie donnerait un refus à la seconde.
 * Les identifiants sont donc retirés des deux textes avant de les comparer —
 * c'est la seule chose qui puisse différer, et c'est dit ici.
 */
describe('what the page answers, against what the command answers', () => {
  const LINES = [
    ['lower', 'consecrate:white'],
    ['show', 'board'],
    ['lower', 'endTurn'],
    ['upper', 'consecrate:white'],
    ['show', 'board', 'upper'],
    // Et un refus du moteur, qui est une réponse comme une autre.
    ['lower', 'endTurn'],
  ];

  /** Le même texte, l'identifiant de la partie effacé. */
  const without = (id: string, text: string): string => text.split(id).join('<match>');

  it('is the same text, line after line, for the whole sequence', async () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: [] })}\n`);

    // Côté page.
    const onPage = await play(['start-game', BARE]);
    const pageId = onPage.began as string;
    const byPage: string[] = [];
    for (const words of LINES) byPage.push(without(pageId, (await play([pageId, ...words])).text));

    // Côté commande : le même code que `scripts/match.ts` appelle — avec la
    // partie posée par l'appelant, comme le point d'entrée la pose depuis la
    // base (4.3).
    const begun = answer(['start-game', BARE], contextOnDisk(newMatchId(), 1, CARDS));
    let held = begun.match as SavedMatch;
    const cliId = held.id;
    const byCommand = LINES.map((words) => {
      const done = answer([cliId, ...words], { ...contextOnDisk(newMatchId(), 1, CARDS), read: () => JSON.stringify(held) });
      if (done.match !== undefined) held = done.match;
      return without(cliId, done.text);
    });

    expect(byPage).toEqual(byCommand);
    // Et la suite a bien tourné : le refus du moteur est dedans.
    expect(byPage.join('\n')).toContain('refused endTurn by lower');
  });
});

/**
 * **Une partie commencée au TERMINAL s'ouvre dans la page** — l'autre test que
 * la story demandait et qui manquait (relecture 4.1.1, constat 6b).
 *
 * ⚠️ **Contre la VRAIE base, et en sous-processus** : c'est la seule façon de
 * prouver que les deux bouts parlent au même endroit, et non à deux endroits
 * qui se ressemblent. Depuis la 4.3, cet endroit est la base.
 */
describe('a match begun at the terminal', () => {
  it('is listed, played on and finished by the page', { timeout: 120_000 }, async () => {
    const real = matchesInDatabase(theBase(), LOCAL, '0.0.0');
    const started = startsInDatabase(theBase(), LOCAL);
    const name = aNameOfItsOwn();
    await started.keep({ name, written: { position: MATE, opening: 'lower', decks: { lower: ['snare', 'bolt'], upper: [] } } });

    const begun = spawnSync('npx', ['tsx', join(ROOT, 'scripts/match.ts'), '--scope', LOCAL, 'start-game-from', name], {
      encoding: 'utf8',
      cwd: ROOT,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });
    expect(begun.status, begun.stderr).toBe(0);
    const id = (/saved (\S+)/.exec(begun.stdout) as RegExpExecArray)[1] as string;

    try {
      // La page la voit, sans rien avoir fait : c'est la même base.
      const seen = () => nowOn(real, started, { scope: LOCAL, words: [] }, CARDS);
      expect((await seen()).matches.map((one) => one.id)).toContain(id);

      // Et elle la mène jusqu'au mat.
      const onIt = async (words: readonly string[]) =>
        playOn(real, started, inHandOf(await started.all()), { scope: LOCAL, words }, CARDS);
      for (const words of [
        ['lower', 'consecrate:white'],
        ['lower', 'endTurn'],
        ['upper', 'consecrate:white'],
        ['upper', 'face:h1:w'],
      ]) {
        expect((await onIt([id, ...words])).failed, words.join(' ')).toBe(false);
      }
      const last = await onIt([id, 'upper', 'endTurn']);

      expect(last.failed, last.text).toBe(false);
      expect(last.text).toContain('over — upper wins by checkmate');
    } finally {
      await forgetWhatWasWritten(theBase(), { starts: [name], matches: [id] });
    }
  });
});

// --------------------------------------------------------------- story 4.1.3

describe('a match deleted from the page', () => {
  it('goes from the list and from the disk, in one line', async () => {
    const id = await begin();
    expect(await store.read(id)).toBeDefined();

    const done = await play([id, 'delete-game']);

    expect(done.failed, done.text).toBe(false);
    expect(done.removed).toBe(id);
    expect(done.matches).toEqual([]);
    expect(await store.read(id)).toBeUndefined();
  });

  it('leaves the others alone', async () => {
    const first = await begin();
    const second = await begin();

    await play([first, 'delete-game']);

    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([second]);
  });

  /** Et un rejeu ouvert sur elle ne laisse **aucun** état périmé derrière lui. */
  it('takes the replay that was open on it with it', async () => {
    const id = await begin();
    await play([id, 'lower', 'consecrate:white']);
    await play([REPLAY, '--from', id]);
    expect((await simulationNow()).replay).toEqual({ id, at: 0, played: 1 });

    await play([id, 'delete-game']);

    expect((await simulationNow()).replay).toBeUndefined();
  });

  it('says plainly when there is no such match', async () => {
    const done = await play(['nowhere', 'delete-game']);

    expect(done.failed).toBe(true);
    // Le dossier détourné est nommé tel quel : c'est là qu'il faut aller voir.
    // **Et celui des parties de référence avec lui** (4.1.7) : une partie se
    // lit la base, et la phrase nomme l'environnement : c'est tout ce qu'il y a
    // à dire à qui cherche une partie qui n'est pas là.
    expect(done.text).toBe(
      `there is no match called nowhere: look in the database — ${LOCAL}`,
    );
  });
});

describe('a match named from the page', () => {
  it('keeps its name, which the list then shows', async () => {
    const id = await begin();

    const done = await play([id, 'rename-game', 'le mat du PRD']);

    expect(done.failed, done.text).toBe(false);
    expect(done.matches).toEqual([{ id, played: 0, name: 'le mat du PRD', born: BORN }]);
    // Et le nom est sur le disque, pas seulement dans la réponse.
    expect((await store.read(id))?.name).toBe('le mat du PRD');
  });

  it('keeps its id, which is still the folder', async () => {
    const id = await begin();

    await play([id, 'rename-game', 'mine']);

    expect(await store.read(id)).toBeDefined();
  });

  /**
   * ⚠️ **C'est l'APPEL de la porte que ce test tient** *(relecture du
   * 2026-12-05, constat 4)*. `checkedToRename` était éprouvée dans le paquet,
   * et son appel ici ne l'était par rien : on pouvait la rendre aveugle —
   * `words[1] === RENAME_GAME ? [] : []` — sans qu'un seul test rougisse.
   */
  it('refuses a name another match already carries', async () => {
    const first = await begin();
    await play([first, 'rename-game', 'essai']);
    const second = await begin();

    const done = await play([second, 'rename-game', 'essai']);

    expect(done.failed).toBe(true);
    expect(done.text).toBe('there is already a match called essai: pick another name');
    // Et la seconde partie n'a pas pris le nom au passage.
    expect((await store.read(second))?.name).toBeUndefined();
  });

  /**
   * **Et le nom d'une partie de DÉMONSTRATION est pris aussi** — story 4.3.3,
   * *relecture passe 2, constat 10*.
   *
   * ⛔ **C'était une régression sur la 4.3.4, close la veille.** `listed()`
   * écarte les démonstrations depuis cette story, et c'est elle que
   * `checkedToRename` recevait : le refus était devenu aveugle à la moitié
   * des parties. Mesuré sur la vraie base par le relecteur.
   */
  it('refuses a name a demonstration carries, as much as one of your matches', async () => {
    const shown = await begin();
    await play([shown, 'demo-game', 'la démonstration']);
    const mine = await begin();

    const done = await play([mine, 'rename-game', 'la démonstration']);

    expect(done.failed).toBe(true);
    expect(done.text).toBe('there is already a match called la démonstration: pick another name');
    expect((await store.read(mine))?.name).toBeUndefined();
  });

  /**
   * **Et on ne marque pas deux démonstrations du même nom** — tranché par
   * l'utilisateur le 2026-12-06 : *« Ça ne doit pas être possible… »*.
   *
   * ⚠️ **Le cas témoin est dans le même test** : le même `demo-game`, sous un
   * nom libre, passe. Sans lui, un refus qui tomberait pour une autre raison
   * — la partie déjà marquée, par exemple — passerait pour une réussite.
   */
  it('refuses to keep a second demonstration under a name already taken', async () => {
    const first = await begin();
    await play([first, 'demo-game', 'le mat du PRD']);
    const second = await begin();

    const done = await play([second, 'demo-game', 'le mat du PRD']);

    expect(done.failed).toBe(true);
    expect(done.text).toBe('there is already a match called le mat du PRD: pick another name');
    expect((await store.read(second))?.demo).not.toBe(true);
    // Le témoin : sous un autre nom, la même ligne passe.
    expect((await play([second, 'demo-game', 'un autre nom'])).failed).toBe(false);
  });
});

describe('a starting situation written from the page', () => {
  it('appears among the situations in the very same answer', async () => {
    const id = await begin();

    const done = await play([id, 'save-position', 'a-start-of-mine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.positions.map((one) => one.name)).toContain('a-start-of-mine');
    expect((await starts.all()).map((one) => one.name)).toContain('a-start-of-mine');
  });

  /** Et elle se rejoue : c'est l'inverse exact de `start-game-from`. */
  it('can be begun from, without a reload', async () => {
    const id = await begin();
    await play([id, 'save-position', 'a-start-of-mine']);

    const again = await play(['start-game-from', 'a-start-of-mine']);

    expect(again.failed, again.text).toBe(false);
    expect(again.began).toBeDefined();
  });

  /** Et elle s'efface — demandé le 2026-10-27, voir l'annexe 3 de la story. */
  it('is erased from the page, and leaves the list in the same answer', async () => {
    const id = await begin();
    await play([id, 'save-position', 'a-start-of-mine']);

    const done = await play(['delete-position', 'a-start-of-mine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.positions.map((one) => one.name)).not.toContain('a-start-of-mine');
    expect((await starts.all()).map((one) => one.name)).not.toContain('a-start-of-mine');
  });

  it('refuses a name already taken, and writes nothing', async () => {
    const id = await begin();
    await play([id, 'save-position', 'a-start-of-mine']);
    const before = JSON.stringify(await starts.all());

    const done = await play([id, 'save-position', 'a-start-of-mine']);

    expect(done.failed).toBe(true);
    expect(done.text).toContain('there is already a start of a match called a-start-of-mine');
    expect(JSON.stringify(await starts.all())).toBe(before);
  });
});

describe('where the replay stands, as the page reads it', () => {
  it('is nothing at all until a replay is opened', async () => {
    await begin();

    expect((await simulationNow()).replay).toBeUndefined();
  });

  it('moves with next, back and end, in the same answer', async () => {
    const id = await begin();
    await play([id, 'lower', 'consecrate:white']);
    await play([id, 'lower', 'endTurn']);

    expect((await play([REPLAY, '--from', id])).replay).toEqual({ id, at: 0, played: 2 });
    expect((await play([REPLAY, 'next'])).replay).toEqual({ id, at: 1, played: 2 });
    expect((await play([REPLAY, 'end'])).replay).toEqual({ id, at: 2, played: 2 });
    expect((await play([REPLAY, 'back'])).replay).toEqual({ id, at: 1, played: 2 });
  });
});

// --------------------------------------------------------------- story 4.1.7

/**
 * **Les parties de référence, vues de la page** — deux listes, jamais une
 * liste commune avec un drapeau dessus.
 */
describe('the matches shipped with the game, from the page', () => {
  /** Une partie finie, comme le seed en pose une en base. */
  const DEMO = {
    // **Son identifiant est l'empreinte de son nom**, comme en base : c'est ce
    // que `idOfShipped()` calcule, et c'est sous ce nom-là qu'on la tape.
    id: idOfShipped('mate-in-nine'),
    position: BARE,
    opening: 'lower',
    rules: RULES,
    decks: { lower: [], upper: [] },
    cards: [],
    played: [{ by: 'lower', action: 'consecrate:white' }],
    seed: 7,
    name: 'le mat du §11 du PRD',
  } as unknown as SavedMatch;

  beforeEach(() => {
    store = matchesHeld([DEMO], () => BORN);
  });

  it('shows them in a list of their own, never mixed with yours', async () => {
    const now = await simulationNow();

    expect(now.shipped.map((one) => one.name)).toEqual(['le mat du §11 du PRD']);
    expect(now.matches).toEqual([]);
  });

  it('refuses to play on one, and keeps it whole', async () => {
    const said = await play([DEMO.id, 'lower', 'endTurn']);

    expect(said.failed).toBe(true);
    expect((await simulationNow()).shipped.map((one) => one.id)).toEqual([DEMO.id]);
    // Et elle n'a pas atterri dans vos parties en passant.
    expect((await simulationNow()).matches).toEqual([]);
  });

  it('refuses to rename or to delete one', async () => {
    expect((await play([DEMO.id, 'rename-game', 'le mien'])).failed).toBe(true);
    expect((await play([DEMO.id, 'delete-game'])).failed).toBe(true);

    expect((await simulationNow()).shipped.map((one) => one.name)).toEqual(['le mat du §11 du PRD']);
  });

  /**
   * ⚠️ **Trouvé par une recette à la main, le 2026-12-03.** Une partie livrée
   * a deux noms qu'on peut taper ; la page comparait le signet du rejeu à la
   * liste des parties livrées, qui ne porte que l'empreinte. Ouverte par son
   * nom, la partie du §11 s'affichait donc *« mate-in-nine · une des
   * vôtres »* — l'étiquette de l'autre liste, sur la seule distinction que la
   * story 4.3.1 a construite.
   */
  it('calls it a match shipped with the game, whichever of its two names was typed', async () => {
    const byName = await play([REPLAY, '--from', 'mate-in-nine']);
    const byId = await play([REPLAY, '--from', DEMO.id]);

    expect(byName.failed, byName.text).toBe(false);
    expect(byName.replay?.id).toBe(DEMO.id);
    expect(byName.replay).toEqual(byId.replay);
    expect(byName.inHand?.id).toBe(DEMO.id);
  });

  it('replays one, like any other match', async () => {
    const seen = await play([REPLAY, '--from', DEMO.id]);

    expect(seen.failed, seen.text).toBe(false);
    expect(seen.replay).toEqual({ id: DEMO.id, at: 0, played: 1 });
  });

  it('keeps its position as a start of a match, which is the one thing it may write', async () => {
    const wrote = await play([DEMO.id, 'save-position', 'from-the-mate']);

    expect(wrote.failed, wrote.text).toBe(false);
    expect((await starts.all()).map((one) => one.name)).toEqual(['from-the-mate']);
  });
});

/**
 * **La main et la pioche, rendues à la page** — story 4.1.5, demandée en ces
 * mots le 2026-10-28 : *« ce qui serait fantastique c'est de rajouter un lien
 * par carte dans l'affichage (ou on voir snare, bolt etc) qui ouvre une popup
 * et affiche les caractéristiques de la carte en question »*.
 *
 * ⚠️ **La page ne cherche aucun nom de carte dans le texte** : elle reçoit les
 * listes. C'est ce que ces tests tiennent — par la valeur, jamais par la
 * longueur.
 */
describe('the cards each camp holds, as the page receives them', () => {
  it('are absent before anything is typed, like the window is empty', async () => {
    expect((await simulationNow()).inHand).toBeUndefined();
  });

  it('come back with the answer, named camp by camp, and say which match', async () => {
    const id = await begin();

    const done = await play([id, 'lower', 'deck', 'snare,bolt']);

    expect(done.failed, done.text).toBe(false);
    expect(done.inHand?.id).toBe(id);
    expect(done.inHand?.sides.lower).toEqual({ hand: ['snare', 'bolt'], deck: [] });
    expect(done.inHand?.sides.upper).toEqual({ hand: [], deck: [] });
  });

  it('say in a sentence what the camp was given, before the board', async () => {
    const id = await begin();

    const done = await play([id, 'lower', 'deck', 'snare,bolt']);

    expect(done.text.split('\n')[0]).toBe('lower got 2 cards — 2 in hand, 0 in deck');
  });

  it('come back on a line that writes nothing, like a drawing', async () => {
    const id = await begin();
    await play([id, 'lower', 'deck', 'snare']);

    const shown = await play([id, 'show', 'board']);

    expect(shown.inHand?.sides.lower.hand).toEqual(['snare']);
  });

  /**
   * ⚠️ **Un rejeu parle de SA partie, au coup où il s'arrête** — pas de celle
   * que la page a ouverte, et pas de la fin. La partie de référence du dépôt
   * commence avec deux pioches données : à son premier coup, les deux camps ont
   * déjà leur main.
   *
   * ⚠️ **Les deux mains sont écrites en clair, et mesurées** *(corrigé le
   * 2026-10-30)*. La première version comparait les deux avec un
   * `.not.toEqual` : elle passait aussi quand `inHand` était **absent**, parce
   * qu'`undefined` n'est égal à aucune liste. C'est la forme que
   * `build-test-dev-commands.md` appelle « une assertion qui regarde à côté ».
   *
   * Les deux listes viennent du rejeu de `mate-in-nine`, relevées coup par
   * coup : **au quatrième coup, le camp bas a pioché `push-back`**, et c'est la
   * grandeur que la règle change.
   */
  it('follow a replay: its own match, at the move it stopped on', async () => {
    // **Une partie de démonstration du store**, celle que le seed poserait.
    const demo = {
      id: '01a23000-0000-7000-8000-00000000d3m0',
      position: BARE,
      opening: 'lower',
      rules: RULES,
      decks: { lower: ['snare', 'bolt', 'archer'], upper: [] },
      cards: [],
      played: [{ by: 'lower', action: 'consecrate:white' }],
      seed: 7,
    } as unknown as SavedMatch;
    store = matchesHeld([demo], () => BORN);

    const done = await play([REPLAY, '--from', demo.id]);

    expect(done.failed, done.text).toBe(false);
    expect(done.inHand?.id).toBe(demo.id);
    // ⚠️ **Par la valeur, jamais par la longueur** : c'est la main que la
    // partie donne au camp bas, et c'est la grandeur que la règle change.
    expect(done.inHand?.sides.lower.hand).toEqual(['snare', 'bolt', 'archer']);

    const after = await play([REPLAY, 'next']);

    expect(after.replay?.at).toBe(1);
    expect(after.inHand?.id).toBe(demo.id);
  });

  /**
   * **Une ligne refusée ne fait pas clignoter le panneau** — trouvé à la
   * recette à la main du 2026-10-30, en tapant `replay show`, qui veut
   * `show board`.
   *
   * Une ligne refusée ne change aucune partie : celle dont elle parlait est
   * toujours là, et ses cartes avec.
   */
  it('survive a line the command refuses, on a match and on a replay alike', async () => {
    const id = await begin();
    await play([id, 'lower', 'deck', 'snare,bolt']);

    const refused = await play([id, 'lower', 'deck']);

    expect(refused.failed).toBe(true);
    expect(refused.inHand?.sides.lower.hand).toEqual(['snare', 'bolt']);

    // Et sur une ligne de rejeu, c'est la partie que le rejeu montre —
    // **au coup où il s'est arrêté**, pas à la fin de la partie.
    const demo = {
      id: '01a23000-0000-7000-8000-00000000d3m0',
      position: BARE,
      opening: 'lower',
      rules: RULES,
      decks: { lower: ['snare', 'bolt', 'archer'], upper: [] },
      cards: [],
      played: [{ by: 'lower', action: 'consecrate:white' }],
      seed: 7,
    } as unknown as SavedMatch;
    store = matchesHeld([demo], () => BORN);
    await play([REPLAY, '--from', demo.id]);

    const wrong = await play([REPLAY, 'show']);

    expect(wrong.failed).toBe(true);
    expect(wrong.inHand?.id).toBe(demo.id);
    // ⚠️ **Au coup 0**, donc la main du départ. Sans `at`, c'était la main de
    // la dernière prise de main — **treize** cartes sous une étiquette juste,
    // vu contre le serveur le 2026-10-31.
    expect(wrong.inHand?.sides.lower.hand).toEqual(['snare', 'bolt', 'archer']);
  });

  /** Et une ligne de rejeu refusée **sans aucun rejeu ouvert** ne garde rien. */
  it('stay absent when a refused replay line has no replay open', async () => {
    const wrong = await play([REPLAY, 'show']);

    expect(wrong.failed).toBe(true);
    expect(wrong.replay, 'no cursor on a fresh home').toBeUndefined();
    expect(wrong.inHand).toBeUndefined();
  });

  /** Et rien à garder quand la ligne ne nomme aucune partie lisible. */
  it('stay absent when the refused line names no match at all', async () => {
    const refused = await play(['start-game']);

    expect(refused.failed).toBe(true);
    expect(refused.inHand).toBeUndefined();
  });

  it('are absent after a delete: the folder has just gone', async () => {
    const id = await begin();

    const done = await play([id, 'delete-game']);

    expect(done.failed, done.text).toBe(false);
    expect(done.inHand).toBeUndefined();
  });
});

/**
 * **La page écrit le témoin, par la même porte que le terminal** — story 4.2,
 * relecture du 2026-11-30, constat 4.
 *
 * ⚠️ **Avant, elle n'en écrivait aucun.** Elle gardait la partie et ajoutait
 * zéro coup : une partie commencée au terminal puis continuée ici voyait son
 * `moves.jsonl` **décrocher en silence** de `match.json`, et le rejeu aurait
 * crié au loup sur une partie saine.
 */
describe('the witness the page writes', () => {
  const movesOf = async (id: string) => store.moves(id);

  it('adds one entry per move, numbered from 1, with what the engine answered', async () => {
    const id = (await play(['start-game', BARE])).began as string;

    await play([id, 'lower', 'consecrate:white']);
    await play([id, 'lower', 'endTurn']);

    const kept = await movesOf(id);
    expect(kept.map((one) => [one.n, one.side, one.typed])).toEqual([
      [1, 'lower', 'lower consecrate:white'],
      [2, 'lower', 'lower endTurn'],
    ]);
    // Le contenu, pas le compte : ce sont les événements du moteur.
    expect(kept[0]?.events.map((event) => event.type)).toContain('consecrated');
  });

  it('writes nothing for a line that plays nothing', async () => {
    const id = (await play(['start-game', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);

    await play([id, 'show', 'board']);

    expect((await movesOf(id)).length).toBe(1);
  });

  it('keeps a refusal too, with the reason the engine gave', async () => {
    const id = (await play(['start-game', BARE])).began as string;

    await play([id, 'upper', 'endTurn']);

    const [only] = (await movesOf(id)) as readonly { typed: string; events: readonly { type: string }[] }[];
    expect(only?.typed).toBe('upper endTurn');
    expect(only?.events.map((event) => event.type)).toEqual(['refused']);
  });

  it('carries on the witness of a match the terminal began', async () => {
    // ⚠️ **Le cas que le constat 4 nomme** : les deux moitiés ne doivent pas
    // décrocher quand on passe du terminal à la page.
    const id = (await play(['start-game', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);
    const first = (await movesOf(id)).length;

    await play([id, 'lower', 'endTurn']);

    expect(first).toBe(1);
    expect((await movesOf(id)).map((one) => one.n)).toEqual([1, 2]);
  });
});

/**
 * **Ce que la page décide, sur la porte qu'on lui donne** — story 4.2.2,
 * récrite à la 4.3 quand le choix du support a disparu.
 */
describe('what the page decides about the matches it keeps', () => {
  it('gives a new match a uuid, because that is what the base holds', async () => {
    const begun = (await play(['start-game', BARE])).began as string;

    expect(begun).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('lists what the store holds, and nothing else', async () => {
    const begun = (await play(['start-game', BARE])).began as string;

    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([begun]);
  });

  it('plays a second move on a match the store already holds', async () => {
    const id = (await play(['start-game', BARE])).began as string;

    const played = await play([id, 'lower', 'consecrate:white']);

    expect(played.failed, played.text).toBe(false);
    expect((await store.moves(id)).map((one) => one.typed)).toEqual(['lower consecrate:white']);
  });

  it('says it cannot find a match the store does not hold, naming the base', async () => {
    const said = await play(['01a23000-0000-7000-8000-000000000000', 'lower', 'consecrate:white']);

    expect(said.failed).toBe(true);
    expect(said.text).toContain(`look in the database — ${LOCAL}`);
    expect(said.text).not.toContain('matches');
  });

  it('replays a match of the store, from its first move to its last', async () => {
    const id = (await play(['start-game', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);

    const seen = await play([REPLAY, '--from', id]);
    expect(seen.failed, seen.text).toBe(false);
    expect(seen.replay).toEqual({ id, at: 0, played: 1 });

    // ⚠️ **`--from` est le seul verbe du rejeu qui nomme une partie**, depuis
    // que `full` est supprimé (4.3.1) : les autres repartent du signet.
    const end = await play([REPLAY, 'end']);
    expect(end.failed, end.text).toBe(false);
    expect(end.text).toContain('1 move');
  });

  it('says where the matches live, and it is the base', async () => {
    expect((await simulationNow()).where).toBe(`the database — ${LOCAL}`);
  });
});

describe('the starts of a match, kept by the page', () => {
  it('shows what the store holds, summed up from what each one says', async () => {
    starts = startsHeld([
      { name: 'armies-deployed', written: { position: BARE, opening: 'lower', decks: { lower: [], upper: [] } } },
    ]);

    const seen = (await simulationNow()).positions;

    expect(seen.map((one) => one.name)).toEqual(['armies-deployed']);
    expect(seen[0]?.facts?.opening).toBe('lower');
  });

  it('begins a match from one, and the match is a new one', async () => {
    starts = startsHeld([{ name: 'a-start', written: { position: BARE, opening: 'lower' } }]);

    const begun = await play(['start-game-from', 'a-start']);

    expect(begun.failed, begun.text).toBe(false);
    expect(begun.began).toBeDefined();
  });

  it('says there is no such start, rather than looking for a file', async () => {
    const said = await play(['start-game-from', 'nowhere']);

    expect(said.failed).toBe(true);
    expect(said.text).toContain('nowhere');
  });

  it('keeps one from a match in play, and erases it again', async () => {
    const id = (await play(['start-game', BARE])).began as string;

    const wrote = await play([id, 'save-position', 'mine']);
    expect(wrote.failed, wrote.text).toBe(false);
    expect((await starts.all()).map((one) => one.name)).toEqual(['mine']);

    const erased = await play(['delete-position', 'mine']);
    expect(erased.failed, erased.text).toBe(false);
    expect(await starts.all()).toEqual([]);
  });
});

/**
 * **Ce que la page écrit encore sur le DISQUE** — story 4.3, réduit à la 4.3.1.
 *
 * Les parties sont en base. **Il ne reste qu'un fichier** *(4.3.1)* : le signet
 * du rejeu, qui ne porte qu'un identifiant et un numéro de coup, et qui est
 * propre à la machine où l'on regarde.
 */
describe('what the page still writes on the disk', () => {
  /**
   * ⚠️ **`full` est supprimé** *(4.3.1)*. Il écrivait la partie entière dans
   * deux fichiers d'un dossier supprimé depuis, et l'utilisateur a tranché : *« ça
   * ne sert à rien »*. Ce test est ce qui l'empêche de revenir en silence.
   */
  it('refuses full, and writes nothing but the bookmark', async () => {
    const id = (await play(['start-game', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);
    await play([REPLAY, '--from', id]);

    const gone = await play([REPLAY, 'full', id]);

    expect(gone.failed).toBe(true);
    expect(gone.text).toContain('no such verb: full');
    expect(existsSync(join(home, 'matches'))).toBe(false);
    expect(existsSync(join(home, 'replay.json'))).toBe(true);
  });


  it('keeps no cards panel when the line names a match nothing holds', async () => {
    // Le chemin où la partie demandée n'existe pas : la ligne est refusée, et
    // il n'y a pas de panneau à garder.
    const said = await play(['01a23000-0000-7000-8000-00000000nope'.replace('nope', 'dead'), 'lower', 'endTurn']);

    expect(said.failed).toBe(true);
    expect(said.inHand).toBeUndefined();
  });
});

/**
 * **Le panneau des cartes d'une partie que la porte ne rend pas** — 4.3.
 *
 * ⚠️ **Deux façons de n'avoir pas de partie, et elles se distinguent** : un
 * identifiant que la base ne porte pas, et une partie qu'elle porte mais que
 * le moteur ne sait pas relire. La première rend `undefined` sans casser ; la
 * seconde est attrapée par `heldInMatch`, qui répond `undefined` plutôt que de
 * faire tomber la page.
 */
describe('the cards panel when the match cannot be read', () => {
  it('shows none for an id the store does not hold', async () => {
    const said = await play(['01a23000-0000-7000-8000-0000000000ff', 'lower', 'endTurn']);

    expect(said.failed).toBe(true);
    expect(said.inHand).toBeUndefined();
  });

  it('shows none for a match the store holds but the engine cannot read', async () => {
    // Une ligne qui est là, et qui n'est pas une partie : `heldInMatch` ne
    // devine pas, il se tait.
    const id = '01a23000-0000-7000-8000-0000000000aa';
    await store.keep({ id, position: '' } as unknown as Parameters<typeof store.keep>[0]);

    const said = await play([id, 'lower', 'deck']);

    expect(said.failed).toBe(true);
    expect(said.inHand).toBeUndefined();
  });
});

/**
 * **Ce qui tient la page debout quand la base est éteinte** — relecture 4.3,
 * constat 15. Le `catch` vivait dans `apps/web/app/simulation/page.tsx`, qui
 * n'est pas mesuré ; il est dans `openedOr` maintenant, et éprouvé ici.
 */
describe('opening the page when the base cannot be reached', () => {
  it('shows the sentence the command would print, and does not fall', async () => {
    const { opening: said, cards } = await openedOr(() => {
      throw new Error('the database needs SUPABASE_SERVICE_ROLE_KEY: set it and try again');
    }, here());

    expect(said.failed).toBe(true);
    expect(said.text).toBe('the database needs SUPABASE_SERVICE_ROLE_KEY: set it and try again');
    // ⚠️ **Et la page dit quand même OÙ les parties vivent** : sans ça son
    // en-tête serait vide, et le lecteur ne saurait pas quel environnement a
    // échoué.
    expect(said.where).toBe(keptInBase(LOCAL));
    expect(said.matches).toEqual([]);
    expect(said.positions).toEqual([]);
    // ⚠️ **Et un catalogue vide, pas rien** *(4.4)* : la page montre les
    // cartes de cette même ouverture, donc elle a besoin d'un store même
    // quand la base n'a pas répondu. Sans lui elle relisait la table une
    // seconde fois, par un second client.
    expect(cards.everything()).toEqual([]);
  });

  it('gives the whole simulation and its cards when the base answers', async () => {
    const { opening: said, cards } = await openedOr(async () => ({ store, starts, cards: CARDS }), here());

    expect(said.failed).toBe(false);
    expect(said.text).toBe('');
    expect(said.where).toBe(keptInBase(LOCAL));
    // **Les mêmes cartes**, celles de l'ouverture : c'est ce qui évite la
    // seconde lecture.
    expect(cards).toBe(CARDS);
  });
});
/**
 * **L'environnement que la page des cartes ouvre** — story 4.4, *relecture
 * passe 2, bloquant 14*.
 *
 * ⛔ **La page a rendu 500 une journée.** Elle passait le paramètre tel quel
 * à la relecture du terminal, qui refuse un environnement absent, et **une
 * adresse sans paramètre doit ouvrir quelque chose** — un signet, une adresse
 * tapée. Le défaut est venu de la correction d'un autre défaut, et il n'avait
 * été rouvert sur aucun serveur.
 */
/**
 * **Les deux liens de la page des cartes** — story 4.4, tranché par
 * l'utilisateur le 2026-12-07 : *« Deux liens en haut »*.
 *
 * La règle qu'ils posent : *une page qui lit un environnement dit lequel, et
 * on en change depuis la page.* Sans eux, `/cards` s'ouvrait sur `local`
 * **sans le dire**, et les lignes `prod` que le seed pose n'étaient lues par
 * personne.
 */
describe('the two links the cards page shows', () => {
  it('gives one per environment, each with its address', () => {
    expect(cardsScopes(LOCAL).map((one) => one.scope)).toEqual([...SCOPES]);
    expect(cardsScopes(LOCAL).map((one) => one.href)).toEqual(['/cards?scope=local', '/cards?scope=prod']);
  });

  /**
   * ⚠️ **Un seul est actif, et c'est celui qu'on lit** — les deux sens dans le
   * même test : sans ça, une liste qui marquerait **tout** passerait.
   */
  it('marks the one being read, and only it', () => {
    expect(cardsScopes(LOCAL).filter((one) => one.active).map((one) => one.scope)).toEqual([LOCAL]);
    expect(cardsScopes(PROD).filter((one) => one.active).map((one) => one.scope)).toEqual([PROD]);
  });
});

describe('the environment the cards page opens', () => {
  it('is local when nothing is asked, because nobody types an address to look at an archer', () => {
    expect(cardsScope(undefined)).toEqual({ scope: 'local' });
  });

  /** Et c'était tout l'objet du constat 4 : les lignes `prod` sont lisibles. */
  it('is the one asked for, so the prod rows the seed lays are read by someone', () => {
    expect(cardsScope('prod')).toEqual({ scope: 'prod' });
    expect(cardsScope('local')).toEqual({ scope: 'local' });
  });

  /**
   * ⚠️ **Une phrase, pas un 500**, et c'est celle du terminal, mot pour mot :
   * les deux refusent la même chose de la même façon.
   */
  it('gives the sentence the command prints when the word means nothing', () => {
    const said = cardsScope('nowhere');

    expect(said).toEqual({ wrong: 'nowhere is not scope: pick local or prod' });
  });
});
