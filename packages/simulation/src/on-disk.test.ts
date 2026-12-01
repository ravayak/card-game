/**
 * **Le disque, lu et écrit** — story 4.1.1.
 *
 * Ce fichier est la seule chose qui touche aux fichiers de la simulation, donc
 * les deux commandes et la route web en dépendent toutes les trois. Chaque test
 * ici travaille dans un dossier temporaire, par `CARD_SIMULATION` : rien
 * n'atterrit dans le dépôt.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CARDS_IN_PLAY, HOME_VARIABLE, MATCHES, POSITIONS, REPLAYS, replaysToWriteAt } from './home';
import { CURSOR, FULL_DATA, FULL_LOG, LOG, type SavedMatch, answer } from './saved-match';
import {
  theCards,
  RULES,
  contextOnDisk,
  fileOfMatch,
  forgetMatch,
  forgetPosition,
  keepCursor,
  keepFullReplay,
  keepMatch,
  keepPosition,
  matchesListedOnDisk,
  matchesOnDisk,
  cursorAt,
  keepReference,
  nameForNow,
  positionsOnDisk,
  referencesListedOnDisk,
  replaysOnDisk,
  positionsSeenOnDisk,
  replayingOnDisk,
  standingOnDisk,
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
  // `cards: []` et `rules` ne sont pas décoratifs : `checkedLog` les exige
  // tous les deux, donc sans eux cette partie n'est pas une partie et tout ce
  // qui lit son journal — le rejeu, son état — répond « rien ». Attrapé par
  // le test de `standingOnDisk`, les deux fois : `cards` à la 4.1.4, `rules`
  // à la 4.2, où retirer cette clé a fait échouer deux tests de ce fichier.
  const saved = { id, position: BARE, opening: 'lower', rules: RULES, decks: { lower: [], upper: [] }, cards: [], played: [], seed: 1 } as unknown as SavedMatch;
  keepMatch(saved);
  return saved;
};

describe('the settings and the cards a simulation plays with', () => {
  it('are the PRD’s numbers and every card of the packages', () => {
    // Pas de recalcul : des faits qu'on lit. 10 est le plafond du PRD §6.3.
    expect(RULES.crystalCap).toBe(10);
    const held = theCards().everything();
    expect(held.map((card) => card.id)).toContain('archer');
    expect(held.map((card) => card.id)).toContain('bolt');
    // Aucun identifiant deux fois : un dossier par carte, donc un id par carte.
    expect(new Set(held.map((card) => card.id)).size).toBe(held.length);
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

  /**
   * **Un rejeu à la fois, et plus rien à effacer** (4.1.7).
   *
   * ⚠️ **Et il ne va plus dans le dossier de la partie.** C'est la raison
   * d'être du déménagement : le dossier d'une partie de référence est
   * **commité**, donc un signet dedans salirait `git status` à chaque
   * `replay --from`.
   */
  it('is one file at the root, which the next cursor writes over', () => {
    saveOne('one');
    saveOne('two');
    keepCursor('one', 1);
    expect(existsSync(join(home, CURSOR))).toBe(true);
    expect(existsSync(join(home, MATCHES, 'one', CURSOR))).toBe(false);

    keepCursor('two', 3);

    expect(replayingOnDisk().cursor).toEqual({ id: 'two', at: 3 });
    expect(existsSync(join(home, MATCHES, 'two', CURSOR))).toBe(false);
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
    expect(positionsOnDisk()).toContain('armies-deployed');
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
    expect(positionsOnDisk()).toContain('armies-deployed');
  });
});

// --------------------------------------------------------------- story 4.1.3

describe('erasing a match from the disk', () => {
  it('takes its whole folder — the log, the cursor and the two replay files', () => {
    const saved = saveOne('a-match');
    keepCursor(saved.id, 1);
    keepFullReplay(saved.id, 'a log', { moves: [] });
    expect(existsSync(join(home, MATCHES, 'a-match', FULL_LOG))).toBe(true);

    forgetMatch('a-match');

    expect(existsSync(join(home, MATCHES, 'a-match'))).toBe(false);
    for (const file of [LOG, CURSOR, FULL_LOG, FULL_DATA]) {
      expect(existsSync(join(home, MATCHES, 'a-match', file))).toBe(false);
    }
  });

  it('leaves its neighbours exactly where they were', () => {
    saveOne('a-match');
    saveOne('another-match');

    forgetMatch('a-match');

    expect(matchesOnDisk()).toEqual(['another-match']);
  });

  /**
   * **La porte étroite, par le disque cette fois.** Un nom qui n'est pas dans
   * la liste n'efface rien — et le dossier qu'il désignait est toujours là
   * après coup, ce qui est la seule preuve qui vaille.
   */
  it.each(['..', '.', 'nowhere', 'a-match/..'])('refuses « %s » and erases nothing', (hostile) => {
    saveOne('a-match');

    expect(() => forgetMatch(hostile)).toThrow(`there is nothing to delete called ${hostile}`);
    expect(matchesOnDisk()).toEqual(['a-match']);
    expect(existsSync(home)).toBe(true);
  });
});

describe('writing a starting situation', () => {
  it('poses it in the diverted home, where start-from finds it again', () => {
    keepPosition('a-start-of-mine', { position: BARE, opening: 'upper', seed: 7 });

    expect(positionsOnDisk()).toContain('a-start-of-mine');
    expect(JSON.parse(readFileSync(join(home, POSITIONS, 'a-start-of-mine.json'), 'utf8'))).toEqual({
      position: BARE,
      opening: 'upper',
      seed: 7,
    });
  });

  /**
   * ⚠️ **Et jamais dans le dépôt.** `positionAt()` retombe sur le paquet quand
   * le fichier n'existe pas encore — ce qui est le cas de tout fichier qu'on
   * s'apprête à créer. Écrire par là ferait atterrir ce test dans
   * `packages/simulation/positions/`, qui est **commité**.
   */
  it('never writes into the package, even for a name the package does not hold', () => {
    keepPosition('a-start-of-mine', { position: BARE });

    expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(true);
    expect(existsSync(join(import.meta.dirname, '..', POSITIONS, 'a-start-of-mine.json'))).toBe(false);
  });

  /** **La ceinture** : refuser est le travail de `answer`, mais rien ne passe outre. */
  it('refuses to write over one that is already there', () => {
    keepPosition('a-start-of-mine', { position: BARE });

    expect(() => keepPosition('a-start-of-mine', { position: 'a1:king@lower/hero' })).toThrow();
    expect(JSON.parse(readFileSync(join(home, POSITIONS, 'a-start-of-mine.json'), 'utf8')).position).toBe(BARE);
  });
});

/**
 * **Effacer une situation de départ** — demandé le 2026-10-27, contre
 * l'arbitrage du 2026-10-25 *(« non — git s'en occupe »)*, par l'utilisateur
 * lui-même et après usage. Les deux phrases sont dans la story, annexe 3.
 */
describe('erasing a starting situation', () => {
  it('takes the file away, and the list with it', () => {
    keepPosition('a-start-of-mine', { position: BARE });

    forgetPosition('a-start-of-mine');

    expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(false);
    expect(positionsOnDisk()).not.toContain('a-start-of-mine');
  });

  /** **La première porte** : un nom que le dossier ne liste pas n'efface rien. */
  it.each(['..', '.', 'nowhere', 'a-start-of-mine/..'])('refuses « %s » and erases nothing', (hostile) => {
    keepPosition('a-start-of-mine', { position: BARE });

    expect(() => forgetPosition(hostile)).toThrow(`there is no position to delete called ${hostile}`);
    expect(positionsOnDisk()).toEqual(['a-start-of-mine']);
  });

  /**
   * ### ⚠️ **La seconde porte, et c'est celle qui protège le dépôt**
   *
   * `positionsAt()` retombe sur le **paquet** quand le dossier détourné n'a
   * pas de `positions/`. Sans cette porte, un agent qui travaille sous
   * `CARD_SIMULATION` effacerait une situation **commitée** — exactement ce que
   * le détour existe pour rendre impossible.
   */
  it('refuses one that belongs to the package while this run writes elsewhere', () => {
    // Pas de `positions/` dans le détour : la liste est celle du paquet.
    expect(positionsOnDisk()).toContain('armies-deployed');

    expect(() => forgetPosition('armies-deployed')).toThrow('it belongs to the package, and this run writes elsewhere');
    expect(existsSync(join(import.meta.dirname, '..', POSITIONS, 'armies-deployed.json'))).toBe(true);
  });
});

describe('what the disk says of the matches and the replay', () => {
  it('lists the matches with their name and how far they were played', () => {
    const saved = saveOne('a-match');
    keepMatch({ ...saved, id: 'another-match', name: 'mine', played: [{ by: 'lower', action: 'endTurn' }] } as SavedMatch);

    expect(matchesListedOnDisk()).toEqual([
      { id: 'a-match', played: 0 },
      { id: 'another-match', played: 1, name: 'mine' },
    ]);
  });

  it('says where the replay stands, and nothing at all when none is open', () => {
    const saved = saveOne('a-match');
    keepMatch({ ...saved, played: [{ by: 'lower', action: 'endTurn' }] } as SavedMatch);

    expect(standingOnDisk()).toBeUndefined();

    keepCursor('a-match', 1);

    expect(standingOnDisk()).toEqual({ id: 'a-match', at: 1, played: 1 });
  });

  /** Effacer la partie rejouée ne laisse **aucun** état périmé derrière lui. */
  it('says nothing at all once the replayed match is gone', () => {
    saveOne('a-match');
    keepCursor('a-match', 0);
    expect(standingOnDisk()).toEqual({ id: 'a-match', at: 0, played: 0 });

    forgetMatch('a-match');

    expect(standingOnDisk()).toBeUndefined();
  });

  it('summarises the committed situations, and survives one it cannot read', () => {
    mkdirSync(join(home, POSITIONS), { recursive: true });
    keepPosition('a-start-of-mine', { position: BARE, decks: { lower: ['snare'] } });
    writeFileSync(join(home, POSITIONS, 'broken.json'), 'not json at all');

    const seen = positionsSeenOnDisk();

    expect(seen.map((one) => one.name)).toEqual(['a-start-of-mine', 'broken']);
    expect(seen[0]?.facts?.decks).toEqual({ lower: 1, upper: 0 });
    expect(seen[1]?.facts).toBeUndefined();
    expect(seen[1]?.wrong).toContain('is not readable JSON');
  });
});

// --------------------------------------------------------------- story 4.1.7

/**
 * **Les parties de référence** : un dossier commité, lu **en plus** du bac à
 * sable, et dans lequel seul `keep-as` écrit.
 */
describe('the reference matches of the repository', () => {
  /** Celle que le dépôt livre — elle est là quoi que le détour contienne. */
  const SHIPPED = 'mate-in-nine';

  it('lists the ones the package ships, even from an empty sandbox', () => {
    // ⚠️ **C'est tout l'intérêt des DEUX dossiers.** Avec le seul recours de
    // `dataAt()`, un dossier détourné vide verrait celles du paquet — mais il
    // les perdrait **toutes** dès la première qu'on y écrit.
    expect(replaysOnDisk()).toContain(SHIPPED);
  });

  it('adds the ones the sandbox holds WITHOUT hiding the ones the package ships', () => {
    keepReference(saveOne('an-essay'));

    expect(replaysOnDisk()).toContain('an-essay');
    expect(replaysOnDisk()).toContain(SHIPPED);
    // Triées par leur nom : un nom n'est pas une horloge, donc « la plus
    // récente » ne veut rien dire ici.
    expect([...replaysOnDisk()].sort()).toEqual(replaysOnDisk());
  });

  it('ignores a folder of replays/ that carries no match.json', () => {
    mkdirSync(join(home, REPLAYS, 'not-a-match'), { recursive: true });

    expect(replaysOnDisk()).not.toContain('not-a-match');
  });

  it('writes a reference where THIS run writes, and never over one that is there', () => {
    keepReference(saveOne('an-essay'));

    expect(existsSync(join(home, REPLAYS, 'an-essay', LOG))).toBe(true);
    // `flag: 'wx'` — la ceinture qu'aucun appelant ne contourne, parce que ces
    // fichiers sont commités. Le refus propre, lui, est dans `checkedToWrite`.
    expect(() => keepReference(saveOne('an-essay'))).toThrow(/EEXIST/);
  });

  it('shows them as a list does, with their free name and their count of moves', () => {
    keepReference({ ...saveOne('an-essay'), name: 'un essai' });

    expect(referencesListedOnDisk()).toContainEqual({ id: 'an-essay', played: 0, name: 'un essai' });
    // Et celle du dépôt porte le nom qu'elle a été renommée, avec ses 54 coups.
    expect(referencesListedOnDisk()).toContainEqual({
      id: SHIPPED,
      played: 54,
      name: 'le mat du §11 du PRD',
    });
  });

  /**
   * **Une partie se lit dans l'un ou dans l'autre dossier**, et `matches/`
   * passe devant : une partie à soi ne doit jamais être masquée par une du
   * dépôt.
   */
  it('reads a match out of either folder, the sandbox first', () => {
    keepReference({ ...saveOne('a-reference'), position: BARE });
    rmSync(join(home, MATCHES, 'a-reference'), { recursive: true });

    // Elle n'est plus dans `matches/`, donc c'est `replays/` qui répond.
    expect(contextOnDisk('now', 1).read('a-reference')).toContain('a-reference');
    expect(replayingOnDisk().read('a-reference')).toContain('a-reference');
    // Et la partie que le paquet livre se lit de la même façon.
    expect(JSON.parse(contextOnDisk('now', 1).read(SHIPPED)).played).toHaveLength(54);
  });

  it('lets a match of ones own win over a reference of the same name', () => {
    keepReference({ ...saveOne('twice'), name: 'the reference' });
    // `saveOne` a écrit la partie dans `matches/` ; la référence porte le même
    // nom. C'est la première qui doit répondre.
    expect(JSON.parse(contextOnDisk('now', 1).read('twice')).name).toBeUndefined();
  });
});

/**
 * **Le curseur de rejeu est ignoré par git** — et c'est la question qui compte,
 * parce qu'il a déménagé **pour ça** (4.1.7).
 *
 * ⚠️ **Ce test demande à git, pas à `.gitignore`.** Une recherche de texte dans
 * le fichier dirait seulement qu'une ligne y ressemble ; `git check-ignore`
 * répond à la seule question qu'on se pose vraiment, et il répond pareil si
 * quelqu'un remplace la ligne par un motif plus large.
 *
 * ⚠️ **Et sans détour.** Les autres tests de ce fichier tournent sous
 * `CARD_SIMULATION`, où le curseur tombe dans un dossier temporaire — hors du
 * dépôt, donc `git status` ne le verrait jamais. **C'est exactement pour ça que
 * la recette à la main n'a rien vu**, et pourquoi la règle du dépôt dit qu'une
 * règle neuve se teste avant d'être vérifiée à la main.
 */
describe('the replay cursor, against git itself', () => {
  it('is ignored by git where the package writes it, with no detour', () => {
    delete process.env[HOME_VARIABLE];
    const where = cursorAt();

    const asked = spawnSync('git', ['check-ignore', where], { cwd: process.cwd(), encoding: 'utf8' });

    expect(asked.status, `git does not ignore ${where} — git status goes dirty at every replay`).toBe(0);
  });

  /**
   * **Le cas témoin.** Sans lui, le test ci-dessus passerait aussi avec un
   * `.gitignore` qui ignore le dépôt entier : il faut qu'un fichier voisin,
   * lui, ne soit PAS ignoré.
   */
  it('and the committed reference match beside it is NOT ignored', () => {
    delete process.env[HOME_VARIABLE];
    const kept = replaysToWriteAt('mate-in-nine', LOG);

    const asked = spawnSync('git', ['check-ignore', kept], { cwd: process.cwd(), encoding: 'utf8' });

    expect(asked.status, `${kept} is ignored by git — it would never be committed`).toBe(1);
  });
});
