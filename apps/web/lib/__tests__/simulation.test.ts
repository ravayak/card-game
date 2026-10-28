/**
 * **La simulation, côté serveur** — story 4.1.1.
 *
 * Ce que ce fichier prouve : chaque verbe, joué par `play()`, fait ce qu'il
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
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import {
  CARDS_IN_PLAY,
  HOME_VARIABLE,
  LOG,
  MATCHES,
  POSITIONS,
  answer,
  contextOnDisk,
  keepMatch,
  nameForNow,
  type SavedMatch,
} from '@card/simulation';
import { REPLAY, play, simulationNow } from '../simulation';

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'simulation-'));
  process.env[HOME_VARIABLE] = home;
  writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare', 'bolt'] })}\n`);
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** Commence une partie et rend son identifiant. */
const begin = (): string => {
  const begun = play(['start', BARE]);
  expect(begun.failed, begun.text).toBe(false);
  return begun.began as string;
};

describe('the simulation before anything is typed', () => {
  it('holds no match, the committed positions, and where the matches live', () => {
    const now = simulationNow();

    expect(now.matches).toEqual([]);
    expect(now.text).toBe('');
    expect(now.failed).toBe(false);
    // Le dossier temporaire n'a pas de positions : ce sont celles du paquet.
    // Depuis la 4.1.3 une situation n'est plus un nom mais ce qu'on en a lu :
    // le nom, et les faits comptés dans le fichier.
    expect(now.positions.map((one) => one.name)).toContain('checkmate-in-the-corner');
    const seen = now.positions.find((one) => one.name === 'checkmate-in-the-corner');
    expect(seen?.facts?.opening).toBe('lower');
    expect(seen?.facts?.pieces.lower).toBeGreaterThan(0);
    expect(now.where).toContain(MATCHES);
  });

  it('prefers the diverted folder’s own positions when it holds some', () => {
    mkdirSync(join(home, POSITIONS), { recursive: true });
    writeFileSync(join(home, POSITIONS, 'only-this.json'), `${JSON.stringify({ position: BARE })}\n`);

    expect(simulationNow().positions.map((one) => one.name)).toEqual(['only-this']);
  });
});

describe('a line played on the simulation', () => {
  it('begins a match, keeps it on the disk, and says which one it is', () => {
    const id = begin();

    expect(id).toMatch(/^\d{4}-/);
    expect(JSON.parse(readFileSync(join(home, MATCHES, id, LOG), 'utf8')).position).toBe(BARE);
    expect(simulationNow().matches).toEqual([{ id, played: 0 }]);
  });

  it('begins one from a committed position too, which the folder does not hold', () => {
    const begun = play(['start-from', 'checkmate-in-the-corner']);

    expect(begun.failed, begun.text).toBe(false);
    expect(begun.began).toBeDefined();
    expect(begun.text).toContain('checkmate-in-the-corner.json');
  });

  it('plays on the match the line names, and counts its lines', () => {
    const id = begin();

    const played = play([id, 'lower', 'consecrate:white']);

    expect(played.failed, played.text).toBe(false);
    // Et c'est une suite, pas un coup isolé : la partie se reprend d'un appel
    // à l'autre, puisqu'elle vit sur le disque entre les deux.
    expect(played.began).toBeUndefined();
    expect(simulationNow().matches).toEqual([{ id, played: 1 }]);
    expect(play([id, 'lower', 'endTurn']).failed).toBe(false);
    expect(simulationNow().matches).toEqual([{ id, played: 2 }]);
  });

  it('shows the board without playing anything', () => {
    const id = begin();

    const shown = play([id, 'show', 'board']);

    expect(shown.failed, shown.text).toBe(false);
    expect(shown.text).toContain('a  b  c  d  e  f  g  h');
    // `show` ne joue rien : le compte des lignes n'a pas bougé.
    expect(simulationNow().matches).toEqual([{ id, played: 0 }]);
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
  it('hands the engine’s refusal back like the terminal prints it', () => {
    const id = begin();

    const said = play([id, 'upper', 'endTurn']);

    expect(said.failed).toBe(false);
    expect(said.text).toContain('refused endTurn by upper: it is not upper to play');
    // Le plateau est là, sous le refus — comme au terminal.
    expect(said.text).toContain('a  b  c  d  e  f  g  h');
    // Et la ligne est au journal : c'est ce que fait la commande.
    expect(simulationNow().matches).toEqual([{ id, played: 1 }]);
  });

  /**
   * **Ce que `failed` dit, lui** : la commande n'a pas pu prendre la ligne du
   * tout — sortie d'erreur, code 1 au terminal. Et alors **rien n'est écrit**.
   */
  it('takes no line it cannot read at all, and writes nothing', () => {
    const id = begin();
    const before = readFileSync(join(home, MATCHES, id, LOG));

    const said = play([id, 'zzz']);

    expect(said.failed).toBe(true);
    expect(readFileSync(join(home, MATCHES, id, LOG)).equals(before)).toBe(true);
    expect(simulationNow().matches).toEqual([{ id, played: 0 }]);
  });

  it('refuses a match that does not exist, naming the folder', () => {
    const said = play(['nowhere', 'show', 'board']);

    expect(said.failed).toBe(true);
    expect(said.text).toContain('there is no match called nowhere');
  });

  it('refuses an empty line rather than guessing', () => {
    const said = play([]);

    expect(said.failed).toBe(true);
    expect(said.text).toBe('type a line, as in lower endTurn');
  });

  it('lists the newest match first, which is what the page opens', () => {
    const older = begin();
    const newer = begin();

    expect(newer).not.toBe(older);
    expect(simulationNow().matches.map((one) => one.id)).toEqual([newer, older]);
  });

  /** Un journal abîmé reste dans la liste : c'est en l'ouvrant qu'on veut le message. */
  it('counts no line for a log it cannot read, and still lists it', () => {
    mkdirSync(join(home, MATCHES, 'broken'), { recursive: true });
    writeFileSync(join(home, MATCHES, 'broken', LOG), '{ not json\n');

    expect(simulationNow().matches).toEqual([{ id: 'broken', played: 0 }]);
    // Et pour un journal qui est du JSON sans liste de coups.
    writeFileSync(join(home, MATCHES, 'broken', LOG), '{"played":"nope"}\n');
    expect(simulationNow().matches).toEqual([{ id: 'broken', played: 0 }]);
  });
});

describe('a replay line, on the same files', () => {
  it('follows a match, steps through it, and writes the whole thing out', () => {
    const id = begin();
    expect(play([id, 'lower', 'consecrate:white']).failed).toBe(false);

    const from = play([REPLAY, '--from', id]);
    expect(from.failed, from.text).toBe(false);
    expect(from.text).toContain(id);

    const next = play([REPLAY, 'next']);
    expect(next.failed, next.text).toBe(false);

    const whole = play([REPLAY, 'full', id]);
    expect(whole.failed, whole.text).toBe(false);
    expect(whole.text).toContain('full-replay.log');
    expect(readFileSync(join(home, MATCHES, id, 'full-replay.log'), 'utf8').length).toBeGreaterThan(0);
  });

  it('says what the replay refuses', () => {
    const said = play([REPLAY, 'next']);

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
 * une fois par `play()`, ce que fait la page ; une fois par `answer()`, ce que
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

  it('is the same text, line after line, for the whole sequence', () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: [] })}\n`);

    // Côté page.
    const onPage = play(['start', BARE]);
    const pageId = onPage.began as string;
    const byPage = LINES.map((words) => without(pageId, play([pageId, ...words]).text));

    // Côté commande : le même code que `scripts/match.ts` appelle.
    const begun = answer(['start', BARE], contextOnDisk(nameForNow(), 1));
    keepMatch(begun.match as SavedMatch);
    const cliId = (begun.match as SavedMatch).id;
    const byCommand = LINES.map((words) => {
      const done = answer([cliId, ...words], contextOnDisk(nameForNow(), 1));
      if (done.match !== undefined) keepMatch(done.match);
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
 * En sous-processus, comme `scripts/replay.test.ts` le fait : c'est la seule
 * façon de prouver que les deux lisent vraiment les mêmes fichiers, et non deux
 * chemins qui se ressemblent.
 */
describe('a match begun at the terminal', () => {
  it('is listed, played on and finished by the page', { timeout: 120_000 }, () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare', 'bolt'] })}\n`);

    const begun = spawnSync('npx', ['tsx', join(ROOT, 'scripts/match.ts'), 'start-from', 'checkmate-in-the-corner'], {
      encoding: 'utf8',
      cwd: ROOT,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });
    expect(begun.status, begun.stderr).toBe(0);
    const id = (/saved (\S+)/.exec(begun.stdout) as RegExpExecArray)[1] as string;

    // La page la voit, sans rien avoir fait.
    expect(simulationNow().matches.map((one) => one.id)).toContain(id);

    // Et elle la mène jusqu'au mat.
    for (const words of [
      ['lower', 'consecrate:white'],
      ['lower', 'endTurn'],
      ['upper', 'consecrate:white'],
      ['upper', 'face:h1:w'],
    ]) {
      expect(play([id, ...words]).failed, words.join(' ')).toBe(false);
    }
    const last = play([id, 'upper', 'endTurn']);

    expect(last.failed, last.text).toBe(false);
    expect(last.text).toContain('over — upper wins by checkmate');
  });
});

// --------------------------------------------------------------- story 4.1.3

describe('a match deleted from the page', () => {
  it('goes from the list and from the disk, in one line', () => {
    const id = begin();
    expect(existsSync(join(home, MATCHES, id))).toBe(true);

    const done = play([id, 'delete']);

    expect(done.failed, done.text).toBe(false);
    expect(done.removed).toBe(id);
    expect(done.matches).toEqual([]);
    expect(existsSync(join(home, MATCHES, id))).toBe(false);
  });

  it('leaves the others alone', () => {
    const first = begin();
    const second = begin();

    play([first, 'delete']);

    expect(simulationNow().matches.map((one) => one.id)).toEqual([second]);
  });

  /** Et un rejeu ouvert sur elle ne laisse **aucun** état périmé derrière lui. */
  it('takes the replay that was open on it with it', () => {
    const id = begin();
    play([id, 'lower', 'consecrate:white']);
    play([REPLAY, '--from', id]);
    expect(simulationNow().replay).toEqual({ id, at: 0, played: 1 });

    play([id, 'delete']);

    expect(simulationNow().replay).toBeUndefined();
  });

  it('says plainly when there is no such match', () => {
    const done = play(['nowhere', 'delete']);

    expect(done.failed).toBe(true);
    // Le dossier détourné est nommé tel quel : c'est là qu'il faut aller voir.
    expect(done.text).toBe(`there is no match called nowhere: look in ${join(home, MATCHES)}/`);
  });
});

describe('a match named from the page', () => {
  it('keeps its name, which the list then shows', () => {
    const id = begin();

    const done = play([id, 'rename', 'le mat du PRD']);

    expect(done.failed, done.text).toBe(false);
    expect(done.matches).toEqual([{ id, played: 0, name: 'le mat du PRD' }]);
    // Et le nom est sur le disque, pas seulement dans la réponse.
    expect(JSON.parse(readFileSync(join(home, MATCHES, id, LOG), 'utf8')).name).toBe('le mat du PRD');
  });

  it('keeps its id, which is still the folder', () => {
    const id = begin();

    play([id, 'rename', 'mine']);

    expect(existsSync(join(home, MATCHES, id, LOG))).toBe(true);
  });
});

describe('a starting situation written from the page', () => {
  it('appears among the situations in the very same answer', () => {
    const id = begin();

    const done = play([id, 'save-as', 'a-start-of-mine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.positions.map((one) => one.name)).toContain('a-start-of-mine');
    expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(true);
  });

  /** Et elle se rejoue : c'est l'inverse exact de `start-from`. */
  it('can be begun from, without a reload', () => {
    const id = begin();
    play([id, 'save-as', 'a-start-of-mine']);

    const again = play(['start-from', 'a-start-of-mine']);

    expect(again.failed, again.text).toBe(false);
    expect(again.began).toBeDefined();
  });

  /** Et elle s'efface — demandé le 2026-10-27, voir l'annexe 3 de la story. */
  it('is erased from the page, and leaves the list in the same answer', () => {
    const id = begin();
    play([id, 'save-as', 'a-start-of-mine']);

    const done = play(['delete-position', 'a-start-of-mine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.positions.map((one) => one.name)).not.toContain('a-start-of-mine');
    expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(false);
  });

  it('refuses a name already taken, and writes nothing', () => {
    const id = begin();
    play([id, 'save-as', 'a-start-of-mine']);
    const before = readFileSync(join(home, POSITIONS, 'a-start-of-mine.json'), 'utf8');

    const done = play([id, 'save-as', 'a-start-of-mine']);

    expect(done.failed).toBe(true);
    expect(done.text).toContain('there is already a position called a-start-of-mine');
    expect(readFileSync(join(home, POSITIONS, 'a-start-of-mine.json'), 'utf8')).toBe(before);
  });
});

describe('where the replay stands, as the page reads it', () => {
  it('is nothing at all until a replay is opened', () => {
    begin();

    expect(simulationNow().replay).toBeUndefined();
  });

  it('moves with next, back and end, in the same answer', () => {
    const id = begin();
    play([id, 'lower', 'consecrate:white']);
    play([id, 'lower', 'endTurn']);

    expect(play([REPLAY, '--from', id]).replay).toEqual({ id, at: 0, played: 2 });
    expect(play([REPLAY, 'next']).replay).toEqual({ id, at: 1, played: 2 });
    expect(play([REPLAY, 'end']).replay).toEqual({ id, at: 2, played: 2 });
    expect(play([REPLAY, 'back']).replay).toEqual({ id, at: 1, played: 2 });
  });
});
