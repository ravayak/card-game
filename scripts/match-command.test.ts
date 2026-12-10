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
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, describe, expect, it } from 'vitest';
import { SIDES } from '@card/engine';
import {
  AT,
  CAMP_ACTIONS,
  CARDS_IN_PLAY,
  HOME_VARIABLE,
  MATCH_VERBS,
  SCOPE_OPTION,
  LOCAL,
  matchesInDatabase,
  startsInDatabase,
  type SavedMatch,
} from '@card/simulation';
import { aNameOfItsOwn, forgetWhatWasWritten, theBase } from '@card/simulation/testing';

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
 * Un dossier à lui, qui ne porte que la liste de cartes.
 *
 * ⚠️ **Les parties, elles, ne sont plus là** *(4.3)* : elles vivent en base.
 * Ce dossier ne sert plus qu'aux cartes et au signet du rejeu.
 */
const sandbox = (): string => {
  const home = mkdtempSync(join(tmpdir(), 'match-'));
  writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify(inPlay)}\n`);
  return home;
};

/** La vraie base locale, pour poser ce qu'un test demande et le relire. */
const base = () => matchesInDatabase(theBase(), LOCAL, '0.0.0');
const startsInBase = () => startsInDatabase(theBase(), LOCAL);

/** Tout ce que ces tests ont écrit en base, effacé à la fin — et rien d'autre. */
const written: { starts: string[]; matches: string[] } = { starts: [], matches: [] };

afterAll(async () => {
  await forgetWhatWasWritten(theBase(), written);
});

/** Le mat au coin, posé en base sous un nom à ce test. */
const aStartOfTheMate = async (): Promise<string> => {
  const name = aNameOfItsOwn();
  written.starts.push(name);
  await startsInBase().keep({
    name,
    written: {
      position:
        'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage',
      opening: 'lower',
      decks: { lower: ['snare', 'bolt'], upper: [] },
    },
  });
  return name;
};

describe('the command itself', () => {
  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), '--scope', 'local', ...args], {
      encoding: 'utf8',
      // `cwd` ne sert plus à trouver les fichiers — il ne décide plus que du
      // nom court que la commande imprime dans ses messages.
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  /**
   * The name `start-game` prints: every other line begins with it (3.8.4).
   *
   * ⚠️ **Et toute partie qui passe par là est notée pour être effacée** : les
   * parties vivent en base depuis la 4.3, donc un test qui en crée une et ne
   * la retire pas la laisse dans la base de l'utilisateur. Six cents en une
   * journée, mesuré le 2026-12-01.
   */
  const idOf = (said: { stdout: string }): string => {
    const id = (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    written.matches.push(id);
    return id;
  };

  it('starts from a start of a match the base holds, in one call, and plays the mate out', SLOW, async () => {
    // The whole point of `start-game-from`: one line where three were typed, and
    // the match that comes out of it is the one the complete case plays.
    const home = sandbox();
    const start = await aStartOfTheMate();
    try {
      const begun = run(home, 'start-game-from', start);
      idOf(begun);

      expect(begun.status, begun.stderr).toBe(0);
      expect(begun.stdout).toContain(start);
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

  it('shows a deck and refuses `show` nu, through the real command', SLOW, async () => {
    // Two verbs went through no real command at all, though the story says
    // "all of them do now" (minor 15, review 3.8.2).
    const home = sandbox();
    const start = await aStartOfTheMate();
    try {
      const id = idOf(run(home, 'start-game-from', start));
      written.matches.push(id);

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
      const said = run(home, 'start-game-from', 'nope');

      expect(said.status).toBe(1);
      expect(said.stderr).toContain('there is no start of a match called nope');
      // ⚠️ **Et plus aucun dossier dans la phrase** (4.3) : un début de partie
      // est une ligne de la base.
      expect(said.stderr).not.toContain('positions');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('starts a saved, keeps it, and replays the mate across six calls', SLOW, () => {
    const home = sandbox();
    try {
      const mate =
        'a1:king@lower/move-1/hero a3:bow@upper/ray:1:s c3:pike@upper/star:1 h1:rook@upper/ray:7:n e8:queen@upper/move-1/hero';
      const id = idOf(run(home, 'start-game', mate));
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
      const id = idOf(run(home, 'start-game', BARE));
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

  /**
   * ⚠️ **Le test « un fichier illisible » a disparu avec les fichiers**
   * *(4.3)*. Une partie est une ligne de la base, et ses colonnes sont tenues
   * par des contraintes : il n'y a plus de journal à moitié écrit à lire. Ce
   * qui reste — une partie que la base ne porte pas — a son test plus bas,
   * « exits 1 and says so when the line names no match ».
   */
  /**
   * **The rule the story is about, through the real command** (review 3.8.4,
   * M1): two matches on the disk, a move on the OLDER one by its name. A
   * command that went back to "the newest" turns this red.
   */
  it('plays on the match named, while a newer one exists — and leaves the newer one alone', SLOW, async () => {
    const home = sandbox();
    try {
      const older = idOf(run(home, 'start-game', BARE));
      const newer = idOf(run(home, 'start-game', BARE));
      written.matches.push(older, newer);
      // Les identifiants sont des `uuid` de version 7 : ils se trient dans
      // l'ordre des naissances, donc le second est bien « le plus récent ».
      expect(newer > older).toBe(true);
      const before = JSON.stringify(await base().read(newer));

      const moved = run(home, older, 'lower', 'consecrate:white');
      expect(moved.status, moved.stderr).toBe(0);

      expect((await base().read(older))?.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
      expect(JSON.stringify(await base().read(newer))).toBe(before);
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
      expect(nowhere.stderr).toContain('there is no match called nowhere: look in the database — local');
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
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), '--scope', 'local', ...args], {
      encoding: 'utf8',
      cwd: from,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  const idOf = (said: { stdout: string }): string => {
    const id = (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    written.matches.push(id);
    return id;
  };

  /**
   * **La règle de la story, et la seule qui ne tient par rien d'autre.**
   *
   * La partie est créée depuis un dossier, le coup est joué depuis un **autre**
   * — et c'est la même partie. Avec des chemins relatifs au dossier courant, le
   * second appel ne trouvait rien du tout.
   */
  it('plays on the same match from two different directories', SLOW, async () => {
    const home = sandbox();
    const elsewhere = mkdtempSync(join(tmpdir(), 'from-'));
    try {
      const id = idOf(run(home, home, 'start-game', BARE));

      // Le même `CARD_SIMULATION`, un dossier courant tout autre.
      const played = run(elsewhere, home, id, 'lower', 'consecrate:white');
      expect(played.status, played.stderr).toBe(0);

      const log = (await base().read(id)) as SavedMatch;
      expect(log.played).toEqual([{ by: 'lower', action: 'consecrate:white' }]);
      // Et rien n'a été écrit dans le dossier d'où l'on a tapé.
      expect(existsSync(join(elsewhere, 'matches'))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
      rmSync(elsewhere, { recursive: true, force: true });
    }
  });

  /**
   * **Et rien n'atterrit dans le paquet** — c'est tout ce qu'un agent demande,
   * et c'est ce que `.claude/rules/build-test-dev-commands.md` lui impose.
   */
  it('writes nothing into the package when the variable diverts it', SLOW, async () => {
    const home = sandbox();
    const inThePackage = join(process.cwd(), 'packages', 'simulation', 'matches');
    const before = existsSync(inThePackage) ? readdirSync(inThePackage).sort() : undefined;
    try {
      const id = idOf(run(home, home, 'start-game', BARE));

      expect(await base().read(id)).toBeDefined();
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
  it('plays from an empty folder, reading the cards of the package', SLOW, async () => {
    // Vide : pas même un `cards.json`. La commande en lit un à chaque appel,
    // donc si elle démarre, c'est qu'elle a lu celui du paquet.
    const home = mkdtempSync(join(tmpdir(), 'empty-'));
    try {
      const begun = run(home, home, 'start-game', BARE);

      expect(begun.status, begun.stderr).toBe(0);
      expect(await base().read(idOf(begun))).toBeDefined();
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
      const id = idOf(run(home, home, 'start-game', BARE));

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
   * **Un début de partie vient de la BASE, et le dossier n'y change rien.**
   * *(Récrit le 2026-12-03, constat 42 : ce commentaire disait « les positions
   * aussi viennent du paquet », l'inverse de ce que son test vérifie.)* Depuis
   * la 4.3 un début de partie est une ligne de `match_start` ; le détour
   * `CARD_SIMULATION` ne détourne plus que le signet du rejeu, donc un dossier
   * vide en ouvre un quand même — et la dernière assertion le montre.
   *
   * ⚠️ Le dossier porte **sa propre** liste de cartes : le début de partie
   * nomme `snare` et `bolt`, et dépendre de la vraie liste pour ça rougirait le
   * jour où quelqu'un en retire une ligne — ce que la relecture de la 3.8.2
   * interdit.
   */
  it('starts from a start of a match the base holds, whatever the folder holds', SLOW, async () => {
    const home = sandbox();
    const start = await aStartOfTheMate();
    try {
      const begun = run(home, home, 'start-game-from', start);

      expect(begun.status, begun.stderr).toBe(0);
      expect(begun.stdout).toContain(start);
      expect(begun.stdout).toContain('hand snare, bolt · deck 0');
      written.matches.push(idOf(begun));
      // ⚠️ **Et le dossier ne porte toujours aucune position** : depuis la
      // 4.3 elles vivent en base, et plus personne ne les cherche sur le
      // disque.
      expect(existsSync(join(home, 'positions'))).toBe(false);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});

// --------------------------------------------------------------- story 4.1.3

describe('the three verbs of 4.1.3, run for real', () => {
  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), '--scope', 'local', ...args], {
      encoding: 'utf8',
      cwd: home,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });

  const idOf = (said: { stdout: string }): string => {
    const id = (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    written.matches.push(id);
    return id;
  };

  /**
   * **Le dossier part pour de bon**, et c'est le point d'entrée qui l'efface :
   * `answer()` dit seulement ce qu'il faudrait faire. Aucune mesure de
   * couverture ne voit cette ligne-là.
   */
  it('deletes a match, folder and all', SLOW, async () => {
    const home = sandbox();
    try {
      const id = idOf(run(home, 'start-game', BARE));
      expect(await base().read(id)).toBeDefined();

      const said = run(home, id, 'delete-game');

      expect(said.status).toBe(0);
      expect(said.stdout).toContain(`deleted ${id}`);
      expect(await base().read(id)).toBeUndefined();
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * ⚠️ **C'est l'APPEL de la porte que ce test tient** *(relecture du
   * 2026-12-05, constat 4)*. `checkedToRename` était éprouvée dans le paquet,
   * et son appel ici ne l'était par rien : on pouvait la rendre aveugle —
   * `words[1] === RENAME_GAME ? [] : []` — sans qu'un seul test rougisse.
   */
  it('refuses to give a match the name another one already carries', SLOW, async () => {
    const home = sandbox();
    // ⚠️ **Un nom à ce test, jamais un nom écrit en dur** — la règle de ce
    // fichier, et elle a été violée ici *(relecture du 2026-12-10)*. Deux tests
    // partageaient le littéral `essai` dans la **vraie** base locale.
    const mine = aNameOfItsOwn();
    try {
      const first = idOf(run(home, 'start-game', BARE));
      run(home, first, 'rename-game', mine);
      const second = idOf(run(home, 'start-game', BARE));

      const said = run(home, second, 'rename-game', mine);

      expect(said.status).not.toBe(0);
      expect(`${said.stdout}${said.stderr}`).toContain(`there is already a match called ${mine}: pick another name`);
      expect(((await base().read(second)) as SavedMatch).name).toBeUndefined();
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **Et `demo-game` pose un nom lui aussi** — story 4.3.3, tranché par
   * l'utilisateur le 2026-12-06 : *« Ça ne doit pas être possible… »*.
   *
   * ⛔ **L'appel du terminal n'était tenu par rien** *(relecture 4.3.3, passe
   * 5, constat 19)* : rendu aveugle — `checkedToKeepAsDemo(words, done, [])`
   * — les quatre fichiers qui pouvaient le voir donnaient **0 rouge**, et on
   * pouvait supprimer la ligne sans qu'un seul test bronche. Le cas témoin
   * était la ligne du dessus, `checkedToRename`, tenue par le test
   * ci-dessus : c'est le même, pour le second verbe.
   */
  it('refuses to keep a demonstration under a name another match carries', SLOW, async () => {
    const home = sandbox();
    const mine = aNameOfItsOwn();
    try {
      const first = idOf(run(home, 'start-game', BARE));
      run(home, first, 'rename-game', mine);
      const second = idOf(run(home, 'start-game', BARE));

      const said = run(home, second, 'demo-game', mine);

      expect(said.status).not.toBe(0);
      expect(`${said.stdout}${said.stderr}`).toContain(`there is already a match called ${mine}: pick another name`);
      // Et elle n'est pas devenue une démonstration au passage.
      expect(((await base().read(second)) as SavedMatch).demo).not.toBe(true);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('writes a name into the log, and keeps the folder where it was', SLOW, async () => {
    const home = sandbox();
    /**
     * ⚠️ **Un nom à ce test, et c'est ce qui le rend sûr** — il portait le
     * littéral `le mat du PRD` *(relecture du 2026-12-10)*, et `rename-game`
     * **refuse un nom qu'une autre partie porte déjà** *(4.3.4)*. Mesuré : une
     * seule partie de ce nom posée dans la base locale — par un reste
     * d'exécution, par la main de quelqu'un — et ce test sortait **1** à chaque
     * fois, jusqu'à ce qu'on l'efface. L'utilisateur, le 2026-12-10 : *« bah
     * non tu corrige immédiatement un test qui plante »*.
     */
    const mine = aNameOfItsOwn();
    try {
      const id = idOf(run(home, 'start-game', BARE));

      const said = run(home, id, 'rename-game', mine);

      expect(said.status).toBe(0);
      expect(said.stdout).toContain('renamed');
      const held = (await base().read(id)) as SavedMatch;
      expect(held.name).toBe(mine);
      expect(held.id).toBe(id);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** **Et la situation gardée se rejoue** : c'est l'inverse exact de `start-game-from`. */
  it('keeps a position, which start-game-from then plays back', SLOW, async () => {
    const home = sandbox();
    // ⚠️ **Un nom par test, jamais le même** *(2026-12-02)*. Les quatre tests
    // de `save-as` partageaient `a-start-of-mine` dans la **vraie** base, et
    // n'effaçaient qu'à la fin du fichier : chacun trouvait le nom pris par
    // celui d'avant, et ils ne passaient que dans l'ordre. Une exécution
    // interrompue laissait le nom en base et faisait rougir le premier au
    // lancement suivant — vécu.
    const mine = aNameOfItsOwn();
    written.starts.push(mine);
    try {
      const id = idOf(run(home, 'start-game', BARE));

      const kept = run(home, id, 'save-position', mine);
      expect(kept.status).toBe(0);
      expect((await startsInBase().all()).map((one) => one.name)).toContain(mine);

      // ⚠️ **La phrase ne nomme plus aucun fichier** *(4.3)* : un début de
      // partie vit en base, et imprimer un chemin enverrait fouiller un
      // dossier vide. Elle nomme le début, qui est ce qu'on retapera.
      expect(kept.stdout).toContain(`saved the start of a match called ${mine}`);
      expect(kept.stdout).not.toContain('.json');

      const again = run(home, 'start-game-from', mine);
      idOf(again);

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
  it('erases a kept position, file and all', SLOW, async () => {
    const home = sandbox();
    const mine = aNameOfItsOwn();
    written.starts.push(mine);
    try {
      const id = idOf(run(home, 'start-game', BARE));
      expect(run(home, id, 'save-position', mine).status).toBe(0);
      expect((await startsInBase().all()).map((one) => one.name)).toContain(mine);

      const said = run(home, 'delete-position', mine);

      expect(said.status).toBe(0);
      expect(said.stdout).toContain('erased');
      // **La ligne, pas seulement la phrase.**
      expect((await startsInBase().all()).map((one) => one.name)).not.toContain(mine);
      // Et `start-game-from` ne la retrouve plus.
      expect(run(home, 'start-game-from', mine).status).toBe(1);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /** **La porte étroite, depuis la commande** : un chemin n'efface rien. */
  it('refuses a name the folder does not list, and erases nothing', SLOW, async () => {
    const home = sandbox();
    const mine = aNameOfItsOwn();
    written.starts.push(mine);
    try {
      const id = idOf(run(home, 'start-game', BARE));
      expect(run(home, id, 'save-position', mine).status).toBe(0);

      const said = run(home, 'delete-position', '../../etc');

      expect(said.status).toBe(1);
      expect(said.stderr).toContain('there is no start of a match to delete called ../../etc');
      expect((await startsInBase().all()).map((one) => one.name)).toContain(mine);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  it('refuses a name already taken, and leaves the file untouched', SLOW, async () => {
    const home = sandbox();
    const mine = aNameOfItsOwn();
    written.starts.push(mine);
    try {
      const id = idOf(run(home, 'start-game', BARE));
      expect(run(home, id, 'save-position', mine).status).toBe(0);
      /**
       * ⚠️ **LE SIEN, jamais toute la table** *(relecture du 2026-12-10,
       * constat 24)*. Ce test photographiait `match_start` **en entier** et
       * exigeait qu'elle soit identique après — pendant que
       * `packages/simulation/src/start-store.test.ts` y écrit, et rien ne borne
       * le parallélisme entre fichiers. **Mesuré : 4 rouges sur 7 exécutions**,
       * dont 3 sur 3 en lançant ce fichier avec celui-là.
       *
       * ⚠️ **Et son nom n'y était pour rien** : il portait déjà
       * `aNameOfItsOwn()`. Une lecture **globale** d'une table partagée est une
       * seconde façon de dépendre des autres, et c'était la dernière du dépôt.
       */
      const onlyMine = async (): Promise<string> =>
        JSON.stringify((await startsInBase().all()).filter((one) => one.name === mine));
      const before = await onlyMine();

      const said = run(home, id, 'save-position', mine);

      expect(said.status).toBe(1);
      expect(said.stderr).toContain(`there is already a start of a match called ${mine}`);
      expect(await onlyMine()).toBe(before);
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
 * n'écrirait que `delete-position` ne couvre pas `delete-game`. Une expression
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
      // L'option de la story 4.2 n'est pas un verbe : elle dit DANS QUEL
      // environnement la partie est gardée, pas ce qu'on joue.
      if (word.startsWith('--')) {
        expect([SCOPE_OPTION], `the header shows the option ${word}`).toContain(word);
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
  /** Toute partie créée ici est notée, pour être effacée à la fin. */
  const idOf = (said: { stdout: string }): string => {
    const id = (/saved (\S+)/.exec(said.stdout) as RegExpExecArray)[1] as string;
    written.matches.push(id);
    return id;
  };

  const run = (home: string, ...args: string[]) =>
    spawnSync('npx', ['tsx', join(process.cwd(), 'scripts/match.ts'), '--scope', 'local', ...args], {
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
      const begun = run(home, 'start-game', BARE);
      const id = idOf(begun);

      // ⚠️ **La réponse du joueur est intouchée.** C'est la raison du
      // descripteur 2 : une quinzaine de tests de ce fichier lisent `stdout`
      // mot pour mot.
      expect(begun.stdout).not.toContain('"says"');
      expect(begun.stdout).not.toContain('match began');

      const lines = linesOf(begun);
      expect(lines.length).toBe(1);
      // `start-game` fait naître une partie : elle ne « joue » rien.
      expect(lines[0]?.says).toBe('match began');
      expect(lines[0]?.match).toBe(id);
      expect(lines[0]?.typed).toBe(`start-game ${BARE}`);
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
      const id = idOf(run(home, 'start-game', BARE));

      const played = run(home, id, 'lower', 'consecrate:white');
      const shown = run(home, id, 'show', 'board');
      const gone = run(home, id, 'delete-game');

      expect(linesOf(played).map((one) => [one.match, one.says])).toEqual([[id, 'match played']]);
      // **Un affichage ne laisse rien** : `show` est tapé dix fois pour un
      // coup joué, et une ligne par consultation noierait les autres.
      expect(shown.stderr).toBe('');
      expect(linesOf(gone).map((one) => [one.match, one.says])).toEqual([[id, 'match forgotten']]);
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });

  /**
   * **On n'efface pas un début de partie que le jeu livre, et c'est le verbe
   * qui le dit** — *récrit à la recette du 2026-12-03*.
   *
   * ⚠️ **Ce test prouvait autre chose jusqu'à ce jour-là.** Le verbe laissait
   * passer, la base refusait par son déclencheur, et le programme imprimait
   * *« delete from match_start failed: … »* en posant une ligne `warn` au
   * journal — c'est ce qui avait révélé, à la passe 1 de la relecture, que le
   * journal était muet sur les débuts de partie. **La ligne `warn` et
   * `startNotKept` restent**, pour une base qui tombe pendant une écriture ;
   * ce qui change, c'est qu'**aucune ligne tapée ne mène plus là**, parce que
   * la porte du programme arrête celle-ci avant toute écriture.
   *
   * Ce qu'on vérifie donc ici : la phrase est celle du jeu, le code de sortie
   * dit que ça a raté, **rien n'a été tenté** — donc pas de ligne `warn` —, et
   * le début est toujours en base.
   */
  it('refuses to erase a start of a match the game ships, in words of its own', SLOW, async () => {
    const home = sandbox();
    try {
      const refused = run(home, 'delete-position', 'armies-deployed');

      // Le code de sortie dit que ça a raté.
      expect(refused.status).toBe(1);
      // **La phrase du jeu, pas celle de Postgres.**
      expect(refused.stderr).toContain(
        'armies-deployed is a start of a match shipped with the game: it can be started from, not erased',
      );
      expect(refused.stderr).not.toContain('delete from match_start failed');

      // **Rien n'a été tenté**, donc le journal n'a aucune écriture ratée à dire.
      expect(linesOf(refused).find((one) => one.says === 'start of a match not kept')).toBeUndefined();

      // **Et il est toujours en base** : c'est la seule chose qui compte.
      const names = (await startsInBase().all()).map((one) => one.name);
      expect(names).toContain('armies-deployed');
    } finally {
      rmSync(home, { recursive: true, force: true });
    }
  });
});
