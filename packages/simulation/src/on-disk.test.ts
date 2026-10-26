/**
 * **Le disque, lu et écrit** — story 4.1.1.
 *
 * Ce fichier est la seule chose qui touche aux fichiers de la simulation, donc
 * les deux commandes et la route web en dépendent toutes les trois. Chaque test
 * ici travaille dans un dossier temporaire, par `CARD_SIMULATION` : rien
 * n'atterrit dans le dépôt.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CARDS_IN_PLAY, HOME_VARIABLE, MATCHES, POSITIONS } from './home';
import { CURSOR, FULL_DATA, FULL_LOG, LOG, type SavedMatch, answer } from './saved-match';
import {
  KITS,
  RULES,
  contextOnDisk,
  fileOfMatch,
  keepCursor,
  keepFullReplay,
  keepMatch,
  matchesOnDisk,
  nameForNow,
  positionsOnDisk,
  replayingOnDisk,
} from './on-disk';

const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
const was = process.env[HOME_VARIABLE];
let home = '';

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), 'on-disk-'));
  process.env[HOME_VARIABLE] = home;
});

afterEach(() => {
  if (was === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = was;
  rmSync(home, { recursive: true, force: true });
});

/** Une partie gardée, la plus petite qui soit. */
const saveOne = (id: string): SavedMatch => {
  const saved = { id, position: BARE, opening: 'lower', decks: { lower: [], upper: [] }, played: [], seed: 1 } as unknown as SavedMatch;
  keepMatch(saved);
  return saved;
};

describe('the settings and the cards a simulation plays with', () => {
  it('are the PRD’s numbers and every card of the packages', () => {
    // Pas de recalcul : des faits qu'on lit. 10 est le plafond du PRD §6.3.
    expect(RULES.crystalCap).toBe(10);
    expect(KITS.map((card) => card.id)).toContain('archer');
    expect(KITS.map((card) => card.id)).toContain('bolt');
    // Aucun identifiant deux fois : les cinq fichiers ne se recouvrent pas.
    expect(new Set(KITS.map((card) => card.id)).size).toBe(KITS.length);
  });
});

describe('a match kept on the disk', () => {
  it('is written where the diverted folder says, and read back', () => {
    saveOne('a-match');

    expect(existsSync(join(home, MATCHES, 'a-match', LOG))).toBe(true);
    expect(JSON.parse(readFileSync(join(home, MATCHES, 'a-match', LOG), 'utf8')).id).toBe('a-match');
    expect(fileOfMatch('a-match', LOG)).toContain('a-match');
  });

  it('is nothing at all before the first one', () => {
    expect(matchesOnDisk()).toEqual([]);
    expect(fileOfMatch('a-match', LOG)).toBeUndefined();
  });

  it('is listed by name, oldest first, and a folder without a log is not one', () => {
    saveOne('2026-01-01T00-00-00-000Z');
    saveOne('2026-02-02T00-00-00-000Z');
    // Un dossier sans journal n'est pas une partie (blocage B2 de la 3.8.3).
    mkdirSync(join(home, MATCHES, 'not-a-match'), { recursive: true });
    // Et un fichier qui n'est pas un dossier non plus.
    writeFileSync(join(home, MATCHES, 'stray.txt'), 'x\n');

    expect(matchesOnDisk()).toEqual(['2026-01-01T00-00-00-000Z', '2026-02-02T00-00-00-000Z']);
  });
});

describe('the name a new match gets', () => {
  it('is the moment, and the moment with a number when it is taken', () => {
    const first = nameForNow();
    expect(first).toMatch(/^\d{4}-\d{2}-\d{2}T[\d-]+Z$/);

    saveOne(first);
    // La même milliseconde ne peut pas se reproduire à la demande : on garde
    // le nom pris, et on redemande — ce qui sort est un autre nom.
    expect(nameForNow()).not.toBe(first);
  });
});

describe('the context a line is answered with', () => {
  it('reads the cards, the positions and the matches of the diverted folder', () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare'] })}\n`);
    mkdirSync(join(home, POSITIONS), { recursive: true });
    writeFileSync(join(home, POSITIONS, 'here.json'), `${JSON.stringify({ position: BARE })}\n`);
    saveOne('a-match');

    const context = contextOnDisk('a-name', 7);

    expect(context.now).toBe('a-name');
    expect(context.seed).toBe(7);
    expect(context.inPlay).toEqual({ cards: ['snare'] });
    expect(context.readPosition('here')).toContain(BARE);
    expect(context.read('a-match')).toContain('a-match');
  });

  it('answers a real line, end to end', () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: [] })}\n`);

    const begun = answer(['start', BARE], contextOnDisk('a-match', 1));
    expect(begun.match?.id).toBe('a-match');
    keepMatch(begun.match as SavedMatch);

    const played = answer(['a-match', 'lower', 'consecrate:white'], contextOnDisk('ignored', 1));
    expect(played.match?.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
  });
});

describe('a replay on the disk', () => {
  it('shows no cursor before the first one, and the one written after', () => {
    saveOne('a-match');
    expect(replayingOnDisk().cursor).toBeUndefined();

    keepCursor('a-match', 2);

    expect(replayingOnDisk().cursor).toEqual({ id: 'a-match', at: 2 });
    expect(replayingOnDisk().read('a-match')).toContain('a-match');
    expect(replayingOnDisk().rules.crystalCap).toBe(10);
  });

  /** **Un rejeu à la fois** : écrire un curseur retire celui des autres. */
  it('takes the other cursors away when one is written', () => {
    saveOne('one');
    saveOne('two');
    keepCursor('one', 1);
    expect(existsSync(join(home, MATCHES, 'one', CURSOR))).toBe(true);

    keepCursor('two', 3);

    expect(existsSync(join(home, MATCHES, 'one', CURSOR))).toBe(false);
    expect(replayingOnDisk().cursor).toEqual({ id: 'two', at: 3 });
  });

  it('writes the two files of a whole replay', () => {
    keepFullReplay('a-match', 'the log\n', { moves: [] });

    expect(readFileSync(join(home, MATCHES, 'a-match', FULL_LOG), 'utf8')).toBe('the log\n');
    expect(JSON.parse(readFileSync(join(home, MATCHES, 'a-match', FULL_DATA), 'utf8'))).toEqual({ moves: [] });
  });
});

describe('the positions on the disk', () => {
  it('are the committed ones when the diverted folder holds none', () => {
    // Le dossier temporaire n'a pas de `positions/` : ce sont celles du paquet.
    expect(positionsOnDisk()).toContain('checkmate-in-the-corner');
    expect(positionsOnDisk()).toContain('sample-game');
    // Nommées sans leur extension, et triées.
    expect(positionsOnDisk()).toEqual([...positionsOnDisk()].sort());
  });

  it('are the diverted folder’s own when it holds some', () => {
    mkdirSync(join(home, POSITIONS), { recursive: true });
    writeFileSync(join(home, POSITIONS, 'only-this.json'), '{}\n');
    // Un fichier qui n'est pas du JSON n'est pas une position.
    writeFileSync(join(home, POSITIONS, 'notes.md'), 'x\n');

    expect(positionsOnDisk()).toEqual(['only-this']);
  });

  /**
   * ⚠️ **Le titre dit ce que le test fait, et pas ce qu'on aimerait prouver.**
   *
   * Il s'appelait *« are nothing at all when there is no folder to read »*, et
   * son assertion disait l'inverse : elle trouvait les positions du paquet
   * (relecture 4.1.1, constat 5). **La liste vide n'est pas éprouvée, et elle ne
   * peut pas l'être** : `positions/` est commité dans le paquet, donc la
   * retombée y mène toujours — c'est exactement pourquoi `positionsOnDisk()` ne
   * porte aucun garde-fou sur l'existence du dossier.
   *
   * Ce que le test prouve, lui, est utile et n'est prouvé nulle part ailleurs :
   * un détour qui **n'existe pas du tout** retombe sur le paquet, là où le test
   * d'au-dessus détourne vers un dossier qui existe et qui est vide.
   */
  it('fall back to the package even when the diverted folder does not exist', () => {
    process.env[HOME_VARIABLE] = join(home, 'nowhere');

    expect(positionsOnDisk()).toContain('checkmate-in-the-corner');
    expect(positionsOnDisk()).toContain('sample-game');
  });
});
