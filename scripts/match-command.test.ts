/**
 * **`npm run match`, lancé pour de vrai** — le point d'entrée, et lui seul.
 *
 * Ce que la commande **calcule** est éprouvé dans `packages/simulation`, sur
 * des fonctions. Ce fichier-ci prouve l'autre moitié, celle qu'aucune mesure
 * de couverture ne voit : la lecture de `process.argv`, l'écriture des
 * fichiers, ce qui part sur la sortie d'erreur, et le code de sortie.
 *
 * ⚠️ **Il joue dans un dossier temporaire, par `CARD_SIMULATION`** (story
 * 4.1.1). Avant, chaque test posait un `simulation/` et un `matches/` dans son
 * propre dossier courant, et la commande les trouvait parce que ses chemins
 * étaient relatifs. Ils ne le sont plus : ils sont ancrés sur le paquet, et
 * c'est la variable qui les détourne.
 *
 * **Le dossier ne porte que `cards.json`.** Les positions ne sont pas copiées :
 * ce que la variable ne contient pas est lu dans le paquet, et c'est voulu.
 * La liste de cartes, elle, est écrite — sinon retirer une ligne de la vraie
 * rougirait ces tests, ce que la relecture de la 3.8.2 interdit.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';
import { SIDES } from '@card/engine';
import {
  AT,
  CAMP_ACTIONS,
  CARDS_IN_PLAY,
  HOME_VARIABLE,
  LOG,
  MATCHES,
  MATCH_VERBS,
  MOVES,
  POSITIONS,
  SCOPE_OPTION,
  STORE_OPTION,
  type SavedMatch,
} from '@card/simulation';

/** A hero each side, far apart: the position every test starts from. */
const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';

/**
 * **Les cartes de CES tests, pas celles du dépôt.**
 *
 * Juste ce que leurs lignes nomment. Copier la vraie liste faisait dépendre
 * chaque test en sous-processus d'un fichier qui est un terrain de jeu (M4,
 * relecture 3.8.2) — et `checkmate-in-the-corner`, la seule position qu'ils
 * démarrent, ne demande que les deux premières.
 */
const inPlay = { cards: ['snare', 'bolt', 'archer', 'pikeman', 'escort'] };

/**
 * **Every test here spawns `npx tsx`, and that is slow.**
 *
 * They had no explicit timeout, so vitest's default of 5 000 ms applied — and
 * the slowest of them spends about 3 658 ms on a quiet machine. Under load it
 * went over, and a whole suite run came back with one red where the truth was
 * zero. Seen once in ten passes by the review of 3.9; the delay is written down
 * here so a measurement never has to be doubted again.
 */
const SLOW = { timeout: 120_000 };

/**
 * Un dossier à lui, qui ne porte que la liste de cartes. `matches/` y est créé
 * par la commande elle-même, et c'est la moitié de ce qu'on prouve.
 */
const sandbox = (): string => {
  const home = mkdtempSync(join(tmpdir(), 'match-'));
  writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify(inPlay)}\n`);
  return home;
};

describe('the command itself', () => {
  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), ...args], {
      encoding: 'utf8',
      // `cwd` ne sert plus à trouver les fichiers — il ne décide plus que du
      // nom court que la commande imprime dans ses messages.
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  /** The name `start` prints: every other line begins with it (3.8.4). */
  const idOf = (said: { stdout: string }): string => (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;

  it('starts from a position written down, in one call, and plays the mate out', SLOW, () => {
    // The whole point of `start-from`: one line where three were typed, and
    // the match that comes out of it is the one the complete case plays.
    const home = sandbox();
    try {
      const begun = run(home, 'start-from', 'checkmate-in-the-corner');

      expect(begun.status, begun.stderr).toBe(0);
      // Le dossier temporaire ne porte aucune position : celle-ci vient du
      // paquet, et c'est la règle neuve de cette story.
      expect(begun.stdout).toContain('checkmate-in-the-corner.json');
      expect(begun.stdout).toContain('hand snare, bolt · deck 0');
      const id = idOf(begun);
      for (const line of [
        ['lower', 'consecrate:white'],
        ['lower', 'endTurn'],
        ['upper', 'consecrate:white'],
        ['upper', 'face:h1:w'],
      ]) {
        expect(run(home, id, ...line).status, line.join(' ')).toBe(0);
      }
      const last = run(home, id, 'upper', 'endTurn');

      expect(last.status).toBe(0);
      expect(last.stdout).toContain('over — upper wins by checkmate');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('shows a deck and refuses `show` nu, through the real command', SLOW, () => {
    // Two verbs went through no real command at all, though the story says
    // "all of them do now" (minor 15, review 3.8.2).
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start-from', 'checkmate-in-the-corner'));

      const deck = run(home, id, 'show', 'deck', 'lower');
      expect(deck.status, deck.stderr).toBe(0);
      expect(deck.stdout).toContain('hand    snare v1, bolt v1');

      const nu = run(home, id, 'show');
      expect(nu.status).toBe(1);
      expect(nu.stderr).toContain('show knows board and deck: say which, as in show board');

      // And one word too many is refused on BOTH halves of the verb (minor 21).
      // ⚠️ `show board lower` is **not** one word too many since 3.14: it is
      // the board as that camp sees it.
      expect(run(home, id, 'show', 'board', 'lower').status).toBe(0);
      expect(run(home, id, 'show', 'board', 'lower', 'extra').status).toBe(1);
      const extra = run(home, id, 'show', 'deck', 'lower', 'extra');
      expect(extra.status).toBe(1);
      expect(extra.stderr).toContain('show deck takes nothing after the camp');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('says there is no such position, and sets the exit code to 1', SLOW, () => {
    const home = sandbox();
    try {
      const said = run(home, 'start-from', 'nope');

      expect(said.status).toBe(1);
      expect(said.stderr).toContain('there is no position called nope: look in ');
      expect(said.stderr).toContain(`${POSITIONS}/`);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('starts a saved, keeps it, and replays the mate across six calls', SLOW, () => {
    const home = sandbox();
    try {
      const mate =
        'a1:king@lower/move-1/hero a3:bow@upper/ray:1:s c3:pike@upper/star:1 h1:rook@upper/ray:7:n e8:queen@upper/move-1/hero';
      const id = idOf(run(home, 'start', mate));
      for (const line of [
        ['lower', 'consecrate:white'],
        ['lower', 'endTurn'],
        ['upper', 'consecrate:white'],
        ['upper', 'face:h1:w'],
      ]) {
        expect(run(home, id, ...line).status, line.join(' ')).toBe(0);
      }
      const last = run(home, id, 'upper', 'endTurn');

      expect(last.status).toBe(0);
      expect(last.stdout).toContain('over — upper wins by checkmate');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('writes the file for `deck` too, and answers `show` and `where` on a real match', SLOW, () => {
    // Two verbs out of five went through the entry point before (review 3.8.1),
    // and `deck` is the other one that writes a file.
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start', BARE));
      expect(run(home, id, 'lower', 'deck', 'snare,bolt,archer,pikeman,escort').status).toBe(0);

      // The deck was written and read back: the hand holds its first four.
      const shown = run(home, id, 'show', 'board');
      expect(shown.status).toBe(0);
      expect(shown.stdout).toContain('hand snare, bolt, archer, pikeman');
      expect(shown.stdout).toContain('deck 1');

      const asked = run(home, id, 'lower', 'where', 'snare');
      expect(asked.status).toBe(0);
      expect(asked.stdout).toContain('snare — choice 1 of 1');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('exits 1 on a file it cannot read, naming it', SLOW, () => {
    const home = sandbox();
    try {
      mkdirSync(join(home, MATCHES, 'broken'), { recursive: true });
      writeFileSync(join(home, MATCHES, 'broken', LOG), '{ not json\n');
      const { status, stderr } = run(home, 'broken', 'show', 'board');

      expect(status).toBe(1);
      expect(stderr).toContain(`${MATCHES}/broken/${LOG} is not readable`);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **The rule the story is about, through the real command** (review 3.8.4,
   * M1): two matches on the disk, a move on the OLDER one by its name. A
   * command that went back to "the newest" turns this red.
   */
  it('plays on the match named, while a newer one exists — and leaves the newer one alone', SLOW, () => {
    const home = sandbox();
    try {
      const older = idOf(run(home, 'start', BARE));
      const newer = idOf(run(home, 'start', BARE));
      expect(newer > older).toBe(true);
      const newerLog = join(home, MATCHES, newer, LOG);
      const before = readFileSync(newerLog);

      const moved = run(home, older, 'lower', 'consecrate:white');
      expect(moved.status, moved.stderr).toBe(0);

      const log = (id: string) => JSON.parse(readFileSync(join(home, MATCHES, id, LOG), 'utf8')) as SavedMatch;
      expect(log(older).played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
      expect(readFileSync(newerLog).equals(before)).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** A folder copied under another name (review 3.8.4, M2): the move lands in the copy. */
  it('writes into the folder named, even when its log was copied from another', SLOW, () => {
    const home = sandbox();
    try {
      const original = idOf(run(home, 'start', BARE));
      const originalLog = join(home, MATCHES, original, LOG);
      mkdirSync(join(home, MATCHES, 'copy'));
      writeFileSync(join(home, MATCHES, 'copy', LOG), readFileSync(originalLog));
      const before = readFileSync(originalLog);

      expect(run(home, 'copy', 'lower', 'consecrate:white').status).toBe(0);

      const copy = JSON.parse(readFileSync(join(home, MATCHES, 'copy', LOG), 'utf8')) as SavedMatch;
      expect(copy.id).toBe('copy');
      expect(copy.played).toHaveLength(1);
      expect(readFileSync(originalLog).equals(before)).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('exits 1 and says so when the line names no match, or one that does not exist', SLOW, () => {
    const home = sandbox();
    try {
      const { status, stderr } = run(home, 'show', 'board');

      expect(status).toBe(1);
      expect(stderr).toContain('name the match first');

      const nowhere = run(home, 'nowhere', 'show', 'board');
      expect(nowhere.status).toBe(1);
      expect(nowhere.stderr).toContain(`there is no match called nowhere: look in ${MATCHES}/`);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});

/**
 * **Les trois règles neuves de la story 4.1.1, par la commande elle-même.**
 *
 * Elles ne portent pas sur ce que le moteur répond : elles portent sur **où la
 * commande va chercher ses fichiers**. Aucune ne pouvait exister avant, parce
 * que les chemins étaient relatifs au dossier courant — c'est-à-dire que la
 * réponse à « où ? » était « ça dépend d'où tu tapes ».
 */
describe('where the command looks for its files', () => {
  const run = (from: string, home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), ...args], {
      encoding: 'utf8',
      cwd: from,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  const idOf = (said: { stdout: string }): string => (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;

  /**
   * **La règle de la story, et la seule qui ne tient par rien d'autre.**
   *
   * La partie est créée depuis un dossier, le coup est joué depuis un **autre**
   * — et c'est la même partie. Avec des chemins relatifs au dossier courant, le
   * second appel ne trouvait rien du tout.
   */
  it('plays on the same match from two different directories', SLOW, () => {
    const home = sandbox();
    const elsewhere = mkdtempSync(join(tmpdir(), 'from-'));
    try {
      const id = idOf(run(home, home, 'start', BARE));

      // Le même `CARD_SIMULATION`, un dossier courant tout autre.
      const played = run(elsewhere, home, id, 'lower', 'consecrate:white');
      expect(played.status, played.stderr).toBe(0);

      const log = JSON.parse(readFileSync(join(home, MATCHES, id, LOG), 'utf8')) as SavedMatch;
      expect(log.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
      // Et rien n'a été écrit dans le dossier d'où l'on a tapé.
      expect(existsSync(join(elsewhere, MATCHES))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
      rmSync(elsewhere, { recursive: true, force: true });
    }
  });

  /**
   * **Et rien n'atterrit dans le paquet** — c'est tout ce qu'un agent demande,
   * et c'est ce que `.claude/rules/build-test-dev-commands.md` lui impose.
   */
  it('writes nothing into the package when the variable diverts it', SLOW, () => {
    const home = sandbox();
    const inThePackage = join(process.cwd(), 'packages', 'simulation', MATCHES);
    const before = existsSync(inThePackage) ? readdirSync(inThePackage).sort() : undefined;
    try {
      const id = idOf(run(home, home, 'start', BARE));

      expect(existsSync(join(home, MATCHES, id, LOG))).toBe(true);
      const after = existsSync(inThePackage) ? readdirSync(inThePackage).sort() : undefined;
      expect(after).toEqual(before);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **Un dossier vide joue quand même** : ce qu'il ne contient pas est lu dans
   * le paquet. Il ne détourne que ce qu'on **écrit**.
   */
  it('plays from an empty folder, reading the cards of the package', SLOW, () => {
    // Vide : pas même un `cards.json`. La commande en lit un à chaque appel,
    // donc si elle démarre, c'est qu'elle a lu celui du paquet.
    const home = mkdtempSync(join(tmpdir(), 'empty-'));
    try {
      const begun = run(home, home, 'start', BARE);

      expect(begun.status, begun.stderr).toBe(0);
      expect(existsSync(join(home, MATCHES, idOf(begun), LOG))).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **Et la liste du dossier détourné passe devant celle du paquet.**
   *
   * C'est ce qu'exigeait la relecture de la story 3.8.2 — *« la liste de ces
   * tests, pas celle du dépôt »* — et sans ça, retirer une ligne de la vraie
   * liste rougirait des tests qui ne parlent pas d'elle.
   *
   * ⚠️ **Prouvé par un REFUS**, et il n'y a pas d'autre façon : une carte que
   * la liste du test nomme est forcément dans celle du paquet aussi, puisque
   * les deux ne nomment que des cartes de `packages/cards/`. La seule
   * différence observable est donc une carte que le test **n'a pas** et que le
   * paquet **a**.
   */
  it('plays the diverted folder’s own card list, not the package’s', SLOW, () => {
    const home = mkdtempSync(join(tmpdir(), 'own-list-'));
    try {
      // Une liste à laquelle il manque `escort` — que la vraie, elle, contient.
      writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare', 'bolt'] })}\n`);
      const id = idOf(run(home, home, 'start', BARE));

      const refused = run(home, home, id, 'lower', 'deck', 'escort');
      expect(refused.status, 'escort should be unknown to this folder').toBe(1);
      expect(refused.stderr).toContain('escort');

      // Et une carte que la liste du dossier nomme passe, elle.
      expect(run(home, home, id, 'lower', 'deck', 'snare').status).toBe(0);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **Et les positions aussi viennent du paquet** quand le détour n'en a pas.
   *
   * ⚠️ Le dossier porte **sa propre** liste de cartes : la position commitée
   * nomme `snare` et `bolt`, et dépendre de la vraie liste pour ça rougirait le
   * jour où quelqu'un en retire une ligne — ce que la relecture de la 3.8.2
   * interdit.
   */
  it('starts from a committed position the diverted folder does not hold', SLOW, () => {
    const home = sandbox();
    try {
      const begun = run(home, home, 'start-from', 'checkmate-in-the-corner');

      expect(begun.status, begun.stderr).toBe(0);
      expect(begun.stdout).toContain('checkmate-in-the-corner.json');
      expect(begun.stdout).toContain('hand snare, bolt · deck 0');
      // Le dossier n'a jamais porté de positions, et il n'en porte toujours pas.
      expect(existsSync(join(home, POSITIONS))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});

// --------------------------------------------------------------- story 4.1.3

describe('the three verbs of 4.1.3, run for real', () => {
  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), ...args], {
      encoding: 'utf8',
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  const idOf = (said: { stdout: string }): string => (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;

  /**
   * **Le dossier part pour de bon**, et c'est le point d'entrée qui l'efface :
   * `answer()` dit seulement ce qu'il faudrait faire. Aucune mesure de
   * couverture ne voit cette ligne-là.
   */
  it('deletes a match, folder and all', SLOW, () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start', BARE));
      expect(existsSync(join(home, MATCHES, id, LOG))).toBe(true);

      const said = run(home, id, 'delete');

      expect(said.status).toBe(0);
      expect(said.stdout).toContain(`deleted ${id}`);
      expect(existsSync(join(home, MATCHES, id))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('writes a name into the log, and keeps the folder where it was', SLOW, () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start', BARE));

      const said = run(home, id, 'rename', 'le mat du PRD');

      expect(said.status).toBe(0);
      expect(said.stdout).toContain('renamed');
      const held = JSON.parse(readFileSync(join(home, MATCHES, id, LOG), 'utf8')) as SavedMatch;
      expect(held.name).toBe('le mat du PRD');
      expect(held.id).toBe(id);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** **Et la situation gardée se rejoue** : c'est l'inverse exact de `start-from`. */
  it('keeps a position, which start-from then plays back', SLOW, () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start', BARE));

      const kept = run(home, id, 'save-as', 'a-start-of-mine');
      expect(kept.status).toBe(0);
      expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(true);

      // ⚠️ **La phrase doit nommer le fichier qui existe**, et non le dossier
      // de LECTURE. Elle passait par `positionsNamed()`, bâti sur le chemin qui
      // retombe sur le paquet tant que le détour n'a pas de `positions/` : la
      // commande imprimait `packages/simulation/positions/…` pendant que le
      // fichier partait dans le bac à sable — c'est-à-dire qu'elle nommait un
      // dossier COMMITÉ dans git. Relevé à la relecture de la 4.1.3.
      const printed = (/saved (\S+\.json)/.exec(kept.stdout) as RegExpExecArray)[1] as string;
      expect(printed).not.toContain('packages/simulation');
      expect(existsSync(resolve(home, printed)), `${printed} ne nomme aucun fichier`).toBe(true);

      const again = run(home, 'start-from', 'a-start-of-mine');

      expect(again.status).toBe(0);
      expect(idOf(again)).not.toBe(id);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * ### ⚠️ **`delete-position` efface POUR DE VRAI** — relecture du 2026-10-27
   *
   * La ligne `forgetPosition(done.erased)` de `scripts/match.ts` n'était tenue
   * par rien : la retirer ne faisait rougir **aucun** des 2 184 tests. Ses
   * trois frères — `keepMatch`, `forgetMatch`, `keepPosition` — sont tous
   * lancés en sous-processus ; celui-là ne l'était pas, et le point d'entrée
   * est **hors couverture** par construction.
   */
  it('erases a kept position, file and all', SLOW, () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start', BARE));
      run(home, id, 'save-as', 'a-start-of-mine');
      expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(true);

      const said = run(home, 'delete-position', 'a-start-of-mine');

      expect(said.status).toBe(0);
      expect(said.stdout).toContain('erased');
      // **Le fichier, pas seulement la phrase.**
      expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(false);
      // Et `start-from` ne la retrouve plus.
      expect(run(home, 'start-from', 'a-start-of-mine').status).toBe(1);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** **La porte étroite, depuis la commande** : un chemin n'efface rien. */
  it('refuses a name the folder does not list, and erases nothing', SLOW, () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start', BARE));
      run(home, id, 'save-as', 'a-start-of-mine');

      const said = run(home, 'delete-position', '../../etc');

      expect(said.status).toBe(1);
      expect(said.stderr).toContain('there is no position to delete called ../../etc');
      expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('refuses a name already taken, and leaves the file untouched', SLOW, () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start', BARE));
      run(home, id, 'save-as', 'a-start-of-mine');
      const before = readFileSync(join(home, POSITIONS, 'a-start-of-mine.json'), 'utf8');

      const said = run(home, id, 'save-as', 'a-start-of-mine');

      expect(said.status).toBe(1);
      expect(said.stderr).toContain('there is already a position called a-start-of-mine');
      expect(readFileSync(join(home, POSITIONS, 'a-start-of-mine.json'), 'utf8')).toBe(before);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});

/**
 * **L'en-tête du fichier liste les formes de la commande, et rien ne l'en
 * empêchait de rouiller.** `delete-position` y a manqué le jour où le verbe est
 * né — relevé à la cinquième relecture de la story 4.1.3, pas par une mesure.
 *
 * Les deux tests lisent l'en-tête et en tirent le **premier mot utile** de
 * chaque ligne — l'identifiant de partie et le camp retirés —, puis le
 * confrontent à `MATCH_VERBS` **dans les deux sens** :
 *
 * | Le test | Ce qu'il attrape |
 * |---|---|
 * | *names every verb of a match* | un verbe **neuf** qu'on a oublié d'écrire dans l'en-tête |
 * | *names no verb a match does not have* | une ligne **périmée**, qui montre un verbe retiré depuis |
 *
 * ⚠️ **Il a fallu les deux, et la sixième relecture de la 4.1.3 l'a dit** : le
 * premier seul laisse passer l'oubli inverse, puisqu'un en-tête qui montre
 * trop le satisfait toujours.
 *
 * ⚠️ **La comparaison est de MOT, jamais de sous-chaîne** : un en-tête qui
 * n'écrirait que `delete-position` ne couvre pas `delete`. Une expression
 * `\bdelete\b` l'aurait trouvé **à l'intérieur** de `delete-position` — le
 * tiret est une frontière de mot — et le test aurait menti.
 */
describe('the header of scripts/match.ts', () => {
  const FORM = /^ \*     npm run match -- (.+)$/;
  const A_MATCH = '<match>';

  /** Les lignes d'exemple de l'en-tête, débarrassées de l'identifiant et du camp. */
  const formsNamed = (): readonly string[] => {
    const source = readFileSync('scripts/match.ts', 'utf8');
    const header = source.slice(0, source.indexOf('*/'));
    const named: string[] = [];
    for (const line of header.split('\n')) {
      const typed = FORM.exec(line)?.[1];
      if (typed === undefined) continue;
      const word = typed.split(' ').find((part) => part !== A_MATCH && !SIDES.includes(part as (typeof SIDES)[number]));
      if (word !== undefined) named.push(word);
    }
    return named;
  };

  /** Ce qu'une ligne de l'en-tête a le droit de nommer en premier, et rien d'autre. */
  const MAY_BEGIN_A_FORM: readonly string[] = [
    ...MATCH_VERBS.map((verb) => verb.words.replace(`<camp> `, '')),
    // `at <coup>` se glisse devant une action, donc il ouvre une ligne sans être un verbe.
    AT,
    // Et `<camp> <action>` se montre par une action réelle, prise au moteur.
    ...CAMP_ACTIONS,
  ];

  it('names every verb of a match', () => {
    const named = formsNamed();

    expect(named.length).toBeGreaterThan(0);
    for (const verb of MATCH_VERBS) {
      // `<camp> <action>` n'a pas de mot à chercher : les actions sont celles du moteur.
      const word = verb.words.replace(`<camp> `, '');
      if (word.startsWith('<')) continue;
      expect(named, `${verb.words} is missing from the header of scripts/match.ts`).toContain(word);
    }
  });

  it('names no verb a match does not have', () => {
    const named = formsNamed();

    expect(named.length).toBeGreaterThan(0);
    for (const word of named) {
      // Les deux options de la story 4.2 ne sont pas des verbes : elles
      // disent OÙ la partie est gardée, pas ce qu'on joue.
      if (word.startsWith('--')) {
        expect([STORE_OPTION, SCOPE_OPTION], `the header shows the option ${word}`).toContain(word);
        continue;
      }
      // `consecrate:white` est une action avec ses arguments : le mot est devant les deux-points.
      const first = word.split(':')[0] ?? word;
      expect(MAY_BEGIN_A_FORM, `the header of scripts/match.ts shows ${word}, which no verb takes`).toContain(first);
    }
  });
});

/**
 * **Le journal technique, lu sur la vraie sortie d'erreur** — story 4.2.
 *
 * ⚠️ **Rien n'est supposé ici.** La story demande que *chaque message
 * technique porte l'identifiant de la partie* : la seule façon de le savoir
 * est de lancer la commande et de lire ce qui sort.
 */
describe('the technical log of the command', () => {
  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), ...args], {
      encoding: 'utf8',
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  /**
   * Les lignes du journal, et elles seules.
   *
   * ⚠️ **La sortie d'erreur en porte d'une autre sorte** : le message que la
   * commande imprime quand elle échoue, en clair, pour qu'un humain le lise.
   * Le journal est du JSON, donc ses lignes commencent par une accolade — et
   * c'est ce qui les sépare.
   */
  const linesOf = (said: { stderr: string }): readonly Record<string, unknown>[] =>
    said.stderr
      .split('\n')
      .filter((one) => one.trim().startsWith('{'))
      .map((one) => JSON.parse(one) as Record<string, unknown>);

  it('writes one JSON line per fact on the error output, never on the answer', SLOW, () => {
    const home = sandbox();
    try {
      const begun = run(home, 'start', BARE);
      const id = (/saved (\S+)/.exec(begun.stdout) as RegExpExecArray)[1] as string;

      // ⚠️ **La réponse du joueur est intouchée.** C'est la raison du
      // descripteur 2 : une quinzaine de tests de ce fichier lisent `stdout`
      // mot pour mot.
      expect(begun.stdout).not.toContain('"says"');
      expect(begun.stdout).not.toContain('match began');

      const lines = linesOf(begun);
      expect(lines.length).toBe(1);
      // `start` fait naître une partie : elle ne « joue » rien.
      expect(lines[0]?.says).toBe('match began');
      expect(lines[0]?.match).toBe(id);
      expect(lines[0]?.typed).toBe(`start ${BARE}`);
      // Une seule gravité par ligne : pino écrit la sienne, et la nôtre
      // donnait un second `level` dans le même objet.
      expect(lines[0]?.level).toBe(30);
      expect((begun.stderr.match(/"level"/g) as string[]).length).toBe(1);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('names the match on every line, whatever was typed', SLOW, () => {
    const home = sandbox();
    try {
      const id = (/saved (\S+)/.exec(run(home, 'start', BARE).stdout) as RegExpExecArray)[1] as string;

      const played = run(home, id, 'lower', 'consecrate:white');
      const shown = run(home, id, 'show', 'board');
      const kept = run(home, id, 'keep-as', 'a-match-of-mine');
      const gone = run(home, id, 'delete');

      expect(linesOf(played).map((one) => [one.match, one.says])).toEqual([[id, 'match played']]);
      // **Un affichage ne laisse rien** : `show` est tapé dix fois pour un
      // coup joué, et une ligne par consultation noierait les autres.
      expect(shown.stderr).toBe('');
      // `keep-as` ne joue rien : une seule ligne, et elle porte le nom de la
      // référence, qui **est** son identifiant.
      expect(linesOf(kept).map((one) => [one.match, one.says])).toEqual([
        ['a-match-of-mine', 'match kept as a reference'],
      ]);
      expect(linesOf(gone).map((one) => [one.match, one.says])).toEqual([[id, 'match forgotten']]);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('says which match could not be kept, and fails rather than going on', SLOW, () => {
    const home = sandbox();
    try {
      const id = (/saved (\S+)/.exec(run(home, 'start', BARE).stdout) as RegExpExecArray)[1] as string;
      // **Une vraie écriture qui échoue** : le fichier du témoin est remplacé
      // par un DOSSIER du même nom. C'est le seul chemin que la ligne `warn`
      // existe pour dire — un nom de référence déjà pris, lui, est refusé par
      // `checkedToWrite` AVANT toute écriture, donc il ne passe jamais par là.
      //
      // ⚠️ **Un dossier, et pas un `chmod`** *(relecture du 2026-11-30)* : des
      // permissions en lecture seule sont ignorées par un utilisateur
      // privilégié — root dans un conteneur —, et le test passerait alors pour
      // la mauvaise raison. Écrire dans un dossier échoue sur `EISDIR` quel que
      // soit l'utilisateur.
      //
      // ⚠️ **Et c'est `moves.jsonl`, pas `match.json`** : mettre un dossier à
      // la place du journal fait échouer la LECTURE, donc la commande casse
      // avant d'écrire quoi que ce soit — et la ligne `warn`, qui est sur le
      // chemin de l'écriture, ne serait jamais atteinte. Mesuré.
      mkdirSync(join(home, MATCHES, id, MOVES));
      const failed = run(home, id, 'lower', 'consecrate:white');

      // Le code de sortie dit quand même que ça a raté : un coup non écrit est
      // un coup perdu, et la commande suivante ne le verrait pas.
      expect(failed.status).toBe(1);
      const warned = linesOf(failed).find((one) => one.says === 'match not kept');
      expect(warned?.match).toBe(id);
      expect(warned?.level).toBe(40);
      expect(typeof warned?.why).toBe('string');
      // Et aucune ligne « match played » : la partie n'a pas avancé.
      expect(linesOf(failed).map((one) => one.says)).toEqual(['match not kept']);
      // Le message en clair est là aussi, pour qu'un humain sache quoi faire.
      // ⚠️ Node ne nomme pas le chemin dans un `EISDIR`, donc on lit ce qu'il
      // dit, pas ce qu'on aurait aimé qu'il dise.
      expect(failed.stderr).toContain('EISDIR');
      expect(warned?.why).toContain('EISDIR');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});
