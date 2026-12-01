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
  REPLAYS,
  POSITIONS,
  answer,
  contextOnDisk,
  keepMatch,
  nameForNow,
  type SavedMatch,
  DATABASE,
  FILES,
  LOCAL,
  matchesHeld,
  matchesInFiles,
  matchesNamed,
  replaysOnDisk,
} from '@card/simulation';
import { REPLAY, play as playOn, simulationNow as nowOn } from '../simulation';

/**
 * **Ces tests jouent sur les fichiers**, qui sont le défaut — au terminal
 * comme sur la page. Les deux enveloppes gardent les soixante-dix appels tels
 * qu'ils étaient avant la 4.2.2 ; **le choix de la base a sa section à lui**,
 * tout en bas, et il y joue sur la porte tenue en mémoire.
 */
const play = (words: readonly string[]) => playOn(matchesInFiles(), { store: FILES, words });
const simulationNow = () => nowOn(matchesInFiles(), { store: FILES, words: [] });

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
const begin = async (): Promise<string> => {
  const begun = await play(['start', BARE]);
  expect(begun.failed, begun.text).toBe(false);
  return begun.began as string;
};

describe('the simulation before anything is typed', () => {
  it('holds no match, the committed positions, and where the matches live', async () => {
    const now = await simulationNow();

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

  it('prefers the diverted folder’s own positions when it holds some', async () => {
    mkdirSync(join(home, POSITIONS), { recursive: true });
    writeFileSync(join(home, POSITIONS, 'only-this.json'), `${JSON.stringify({ position: BARE })}\n`);

    expect((await simulationNow()).positions.map((one) => one.name)).toEqual(['only-this']);
  });
});

describe('a line played on the simulation', () => {
  it('begins a match, keeps it on the disk, and says which one it is', async () => {
    const id = await begin();

    expect(id).toMatch(/^\d{4}-/);
    expect(JSON.parse(readFileSync(join(home, MATCHES, id, LOG), 'utf8')).position).toBe(BARE);
    expect((await simulationNow()).matches).toEqual([{ id, played: 0 }]);
  });

  it('begins one from a committed position too, which the folder does not hold', async () => {
    const begun = await play(['start-from', 'checkmate-in-the-corner']);

    expect(begun.failed, begun.text).toBe(false);
    expect(begun.began).toBeDefined();
    expect(begun.text).toContain('checkmate-in-the-corner.json');
  });

  it('plays on the match the line names, and counts its lines', async () => {
    const id = await begin();

    const played = await play([id, 'lower', 'consecrate:white']);

    expect(played.failed, played.text).toBe(false);
    // Et c'est une suite, pas un coup isolé : la partie se reprend d'un appel
    // à l'autre, puisqu'elle vit sur le disque entre les deux.
    expect(played.began).toBeUndefined();
    expect((await simulationNow()).matches).toEqual([{ id, played: 1 }]);
    expect((await play([id, 'lower', 'endTurn'])).failed).toBe(false);
    expect((await simulationNow()).matches).toEqual([{ id, played: 2 }]);
  });

  it('shows the board without playing anything', async () => {
    const id = await begin();

    const shown = await play([id, 'show', 'board']);

    expect(shown.failed, shown.text).toBe(false);
    expect(shown.text).toContain('a  b  c  d  e  f  g  h');
    // `show` ne joue rien : le compte des lignes n'a pas bougé.
    expect((await simulationNow()).matches).toEqual([{ id, played: 0 }]);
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
    expect((await simulationNow()).matches).toEqual([{ id, played: 1 }]);
  });

  /**
   * **Ce que `failed` dit, lui** : la commande n'a pas pu prendre la ligne du
   * tout — sortie d'erreur, code 1 au terminal. Et alors **rien n'est écrit**.
   */
  it('takes no line it cannot read at all, and writes nothing', async () => {
    const id = await begin();
    const before = readFileSync(join(home, MATCHES, id, LOG));

    const said = await play([id, 'zzz']);

    expect(said.failed).toBe(true);
    expect(readFileSync(join(home, MATCHES, id, LOG)).equals(before)).toBe(true);
    expect((await simulationNow()).matches).toEqual([{ id, played: 0 }]);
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

  it('lists the newest match first, which is what the page opens', async () => {
    const older = await begin();
    const newer = await begin();

    expect(newer).not.toBe(older);
    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([newer, older]);
  });

  /** Un journal abîmé reste dans la liste : c'est en l'ouvrant qu'on veut le message. */
  it('counts no line for a log it cannot read, and still lists it', async () => {
    mkdirSync(join(home, MATCHES, 'broken'), { recursive: true });
    writeFileSync(join(home, MATCHES, 'broken', LOG), '{ not json\n');

    expect((await simulationNow()).matches).toEqual([{ id: 'broken', played: 0 }]);
    // Et pour un journal qui est du JSON sans liste de coups.
    writeFileSync(join(home, MATCHES, 'broken', LOG), '{"played":"nope"}\n');
    expect((await simulationNow()).matches).toEqual([{ id: 'broken', played: 0 }]);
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

    const whole = await play([REPLAY, 'full', id]);
    expect(whole.failed, whole.text).toBe(false);
    expect(whole.text).toContain('full-replay.log');
    expect(readFileSync(join(home, MATCHES, id, 'full-replay.log'), 'utf8').length).toBeGreaterThan(0);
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
    const onPage = await play(['start', BARE]);
    const pageId = onPage.began as string;
    const byPage: string[] = [];
    for (const words of LINES) byPage.push(without(pageId, (await play([pageId, ...words])).text));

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
  it('is listed, played on and finished by the page', { timeout: 120_000 }, async () => {
    writeFileSync(join(home, CARDS_IN_PLAY), `${JSON.stringify({ cards: ['snare', 'bolt'] })}\n`);

    const begun = spawnSync('npx', ['tsx', join(ROOT, 'scripts/match.ts'), 'start-from', 'checkmate-in-the-corner'], {
      encoding: 'utf8',
      cwd: ROOT,
      env: { ...process.env, [HOME_VARIABLE]: home },
    });
    expect(begun.status, begun.stderr).toBe(0);
    const id = (/saved (\S+)/.exec(begun.stdout) as RegExpExecArray)[1] as string;

    // La page la voit, sans rien avoir fait.
    expect((await simulationNow()).matches.map((one) => one.id)).toContain(id);

    // Et elle la mène jusqu'au mat.
    for (const words of [
      ['lower', 'consecrate:white'],
      ['lower', 'endTurn'],
      ['upper', 'consecrate:white'],
      ['upper', 'face:h1:w'],
    ]) {
      expect((await play([id, ...words])).failed, words.join(' ')).toBe(false);
    }
    const last = await play([id, 'upper', 'endTurn']);

    expect(last.failed, last.text).toBe(false);
    expect(last.text).toContain('over — upper wins by checkmate');
  });
});

// --------------------------------------------------------------- story 4.1.3

describe('a match deleted from the page', () => {
  it('goes from the list and from the disk, in one line', async () => {
    const id = await begin();
    expect(existsSync(join(home, MATCHES, id))).toBe(true);

    const done = await play([id, 'delete']);

    expect(done.failed, done.text).toBe(false);
    expect(done.removed).toBe(id);
    expect(done.matches).toEqual([]);
    expect(existsSync(join(home, MATCHES, id))).toBe(false);
  });

  it('leaves the others alone', async () => {
    const first = await begin();
    const second = await begin();

    await play([first, 'delete']);

    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([second]);
  });

  /** Et un rejeu ouvert sur elle ne laisse **aucun** état périmé derrière lui. */
  it('takes the replay that was open on it with it', async () => {
    const id = await begin();
    await play([id, 'lower', 'consecrate:white']);
    await play([REPLAY, '--from', id]);
    expect((await simulationNow()).replay).toEqual({ id, at: 0, played: 1 });

    await play([id, 'delete']);

    expect((await simulationNow()).replay).toBeUndefined();
  });

  it('says plainly when there is no such match', async () => {
    const done = await play(['nowhere', 'delete']);

    expect(done.failed).toBe(true);
    // Le dossier détourné est nommé tel quel : c'est là qu'il faut aller voir.
    // **Et celui des parties de référence avec lui** (4.1.7) : une partie se
    // lit dans l'un ou dans l'autre, donc la phrase nomme les deux. Celui des
    // références est toujours **celui du paquet**, jamais le détour — c'est là
    // que les parties commitées vivent.
    expect(done.text).toBe(
      `there is no match called nowhere: look in ${join(home, MATCHES)}/ or packages/simulation/${REPLAYS}/`,
    );
  });
});

describe('a match named from the page', () => {
  it('keeps its name, which the list then shows', async () => {
    const id = await begin();

    const done = await play([id, 'rename', 'le mat du PRD']);

    expect(done.failed, done.text).toBe(false);
    expect(done.matches).toEqual([{ id, played: 0, name: 'le mat du PRD' }]);
    // Et le nom est sur le disque, pas seulement dans la réponse.
    expect(JSON.parse(readFileSync(join(home, MATCHES, id, LOG), 'utf8')).name).toBe('le mat du PRD');
  });

  it('keeps its id, which is still the folder', async () => {
    const id = await begin();

    await play([id, 'rename', 'mine']);

    expect(existsSync(join(home, MATCHES, id, LOG))).toBe(true);
  });
});

describe('a starting situation written from the page', () => {
  it('appears among the situations in the very same answer', async () => {
    const id = await begin();

    const done = await play([id, 'save-as', 'a-start-of-mine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.positions.map((one) => one.name)).toContain('a-start-of-mine');
    expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(true);
  });

  /** Et elle se rejoue : c'est l'inverse exact de `start-from`. */
  it('can be begun from, without a reload', async () => {
    const id = await begin();
    await play([id, 'save-as', 'a-start-of-mine']);

    const again = await play(['start-from', 'a-start-of-mine']);

    expect(again.failed, again.text).toBe(false);
    expect(again.began).toBeDefined();
  });

  /** Et elle s'efface — demandé le 2026-10-27, voir l'annexe 3 de la story. */
  it('is erased from the page, and leaves the list in the same answer', async () => {
    const id = await begin();
    await play([id, 'save-as', 'a-start-of-mine']);

    const done = await play(['delete-position', 'a-start-of-mine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.positions.map((one) => one.name)).not.toContain('a-start-of-mine');
    expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(false);
  });

  it('refuses a name already taken, and writes nothing', async () => {
    const id = await begin();
    await play([id, 'save-as', 'a-start-of-mine']);
    const before = readFileSync(join(home, POSITIONS, 'a-start-of-mine.json'), 'utf8');

    const done = await play([id, 'save-as', 'a-start-of-mine']);

    expect(done.failed).toBe(true);
    expect(done.text).toContain('there is already a position called a-start-of-mine');
    expect(readFileSync(join(home, POSITIONS, 'a-start-of-mine.json'), 'utf8')).toBe(before);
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
describe('the reference matches, from the page', () => {
  it('shows the ones the repository ships, in a list of their own', async () => {
    const now = await simulationNow();

    // Le dossier détourné est **vide**, et `mate-in-nine` est là quand même :
    // c'est le paquet qui la livre.
    expect(now.references.map((one) => one.id)).toContain('mate-in-nine');
    expect(now.matches).toEqual([]);
  });

  it('writes a reference when keep-as is typed, and the list carries it at once', async () => {
    const id = await begin();

    const done = await play([id, 'keep-as', 'mon-essai']);

    expect(done.failed, done.text).toBe(false);
    expect(existsSync(join(home, REPLAYS, 'mon-essai', LOG))).toBe(true);
    // ⚠️ **L'identifiant écrit dans le fichier est le NOM**, pas l'horloge :
    // le dossier et la clé `id` ne peuvent pas diverger.
    expect(JSON.parse(readFileSync(join(home, REPLAYS, 'mon-essai', LOG), 'utf8')).id).toBe('mon-essai');
    expect(done.references.map((one) => one.id)).toContain('mon-essai');
    // Et la partie d'origine n'a pas bougé.
    expect(done.matches.map((one) => one.id)).toContain(id);
  });

  it('refuses to play on a reference, and writes no folder in matches/', async () => {
    const done = await play(['mate-in-nine', 'lower', 'endTurn']);

    expect(done.failed).toBe(true);
    expect(done.text).toBe(
      'mate-in-nine is a reference match: it can be replayed, not played — try --from mate-in-nine',
    );
    // **C'est le défaut silencieux que la porte ferme** : sans elle, `keepMatch`
    // aurait écrit une copie qui passe devant l'original.
    expect(existsSync(join(home, MATCHES, 'mate-in-nine'))).toBe(false);
  });

  /**
   * ⚠️ **On lit ce que la grandeur devient, pas un fichier qui ne pouvait pas
   * bouger** *(corrigé le 2026-10-30, constat 3 de la relecture)*. La version
   * d'avant vérifiait que `packages/simulation/replays/mate-in-nine/match.json`
   * existe encore — **toujours vrai sous `CARD_SIMULATION`**, puisque rien
   * n'écrit jamais là. Ce qui change si le refus saute, c'est ce que la page
   * **montre** : son nom libre, et ses 54 coups.
   */
  it('refuses to rename or delete one, and the list still shows it whole', async () => {
    expect((await play(['mate-in-nine', 'rename', 'autre chose'])).failed).toBe(true);

    const after = await play(['mate-in-nine', 'delete']);

    expect(after.failed).toBe(true);
    expect(after.references).toContainEqual({ id: 'mate-in-nine', played: 54, name: 'le mat du §11 du PRD' });
  });

  it('replays one, and the cursor lands at the root and not in the committed folder', async () => {
    const done = await play([REPLAY, '--from', 'mate-in-nine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.replay).toEqual({ id: 'mate-in-nine', at: 0, played: 54 });
    // ⚠️ **La raison d'être du curseur unique.** Un signet dans
    // `packages/simulation/replays/mate-in-nine/` salirait `git status` à
    // chaque rejeu.
    expect(existsSync(join(home, 'replay.json'))).toBe(true);
    // ⚠️ **Et c'est ici que la règle se vérifie**, pas sur le dossier commité :
    // sous `CARD_SIMULATION`, un curseur posé « dans le dossier de la partie »
    // atterrirait dans le bac à sable, et une assertion sur le paquet serait
    // vraie quoi qu'il arrive. Elle l'était, et elle ne tenait rien — relevé en
    // cassant la ligne, le 2026-10-28.
    expect(existsSync(join(home, MATCHES, 'mate-in-nine', 'replay.json'))).toBe(false);
    // Et le dossier où **cette exécution** écrirait une référence ne gagne rien
    // non plus. ⚠️ **Pas celui du paquet** : sous détour, rien n'y écrit jamais,
    // donc l'assertion aurait été vraie quoi qu'il arrive.
    expect(existsSync(join(home, REPLAYS, 'mate-in-nine'))).toBe(false);
  });

  /**
   * **`full` sur une référence écrit dans `matches/`**, pas dans `replays/`.
   *
   * C'est voulu : un rejeu complet est un **affichage** de la partie, pas la
   * partie. `matches/` est ignoré par git, donc le dossier commité ne gagne
   * rien et `git status` reste propre. Mesuré à la recette du 2026-10-28.
   */
  it('writes a full replay of a reference into matches/, never into the committed folder', async () => {
    const done = await play([REPLAY, 'full', 'mate-in-nine']);

    expect(done.failed, done.text).toBe(false);
    expect(existsSync(join(home, MATCHES, 'mate-in-nine', 'full-replay.log'))).toBe(true);
    // ⚠️ **Le dossier des références de CETTE exécution**, pas celui du paquet :
    // le second ne peut rien gagner sous détour, donc il ne tenait rien.
    expect(existsSync(join(home, REPLAYS, 'mate-in-nine'))).toBe(false);
    // ⚠️ **Et ce dossier n'est pas une partie** : `matchesOnDisk()` exige un
    // `match.json`, donc il n'apparaît dans aucune liste.
    expect(done.matches.map((one) => one.id)).not.toContain('mate-in-nine');
  });

  it('keeps its position as a situation, which is the one thing it may write', async () => {
    const done = await play(['mate-in-nine', 'save-as', 'from-the-mate']);

    expect(done.failed, done.text).toBe(false);
    expect(existsSync(join(home, POSITIONS, 'from-the-mate.json'))).toBe(true);
  });
});

// --------------------------------------------------------------- story 4.1.5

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
    const done = await play([REPLAY, '--from', 'mate-in-nine']);

    expect(done.failed, done.text).toBe(false);
    expect(done.inHand?.id).toBe('mate-in-nine');
    expect(done.inHand?.sides.lower.hand).toEqual([
      'retreat',
      'second-wind',
      'hunters-eye',
      'precision-shot',
    ]);

    let after = done;
    for (let step = 0; step < 4; step += 1) after = await play([REPLAY, 'next']);

    expect(after.replay?.at).toBe(4);
    expect(after.inHand?.sides.lower.hand).toEqual([
      'retreat',
      'second-wind',
      'hunters-eye',
      'precision-shot',
      'push-back',
    ]);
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
    await play([REPLAY, '--from', 'mate-in-nine']);
    const wrong = await play([REPLAY, 'show']);

    expect(wrong.failed).toBe(true);
    expect(wrong.inHand?.id).toBe('mate-in-nine');
    // ⚠️ **Au coup 0**, donc les quatre cartes du départ. Sans `at`, c'était la
    // main de la dernière prise de main — **treize** cartes sous une étiquette
    // juste, vu contre le serveur le 2026-10-31.
    expect(wrong.inHand?.sides.lower.hand).toEqual([
      'retreat',
      'second-wind',
      'hunters-eye',
      'precision-shot',
    ]);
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
    const refused = await play(['start']);

    expect(refused.failed).toBe(true);
    expect(refused.inHand).toBeUndefined();
  });

  it('are absent after a delete: the folder has just gone', async () => {
    const id = await begin();

    const done = await play([id, 'delete']);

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
  const movesOf = (id: string): readonly { n: number; side: string; typed: string; events: readonly { type: string }[] }[] =>
    readFileSync(join(home, MATCHES, id, 'moves.jsonl'), 'utf8')
      .split('\n')
      .filter((one) => one.trim().length > 0)
      .map((one) => JSON.parse(one));

  it('adds one entry per move, numbered from 1, with what the engine answered', async () => {
    const id = (await play(['start', BARE])).began as string;

    await play([id, 'lower', 'consecrate:white']);
    await play([id, 'lower', 'endTurn']);

    const kept = movesOf(id);
    expect(kept.map((one) => [one.n, one.side, one.typed])).toEqual([
      [1, 'lower', 'lower consecrate:white'],
      [2, 'lower', 'lower endTurn'],
    ]);
    // Le contenu, pas le compte : ce sont les événements du moteur.
    expect(kept[0]?.events.map((event) => event.type)).toContain('consecrated');
  });

  it('writes nothing for a line that plays nothing', async () => {
    const id = (await play(['start', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);

    await play([id, 'show', 'board']);

    expect(movesOf(id).length).toBe(1);
  });

  it('keeps a refusal too, with the reason the engine gave', async () => {
    const id = (await play(['start', BARE])).began as string;

    await play([id, 'upper', 'endTurn']);

    const [only] = movesOf(id) as readonly { typed: string; events: readonly { type: string }[] }[];
    expect(only?.typed).toBe('upper endTurn');
    expect(only?.events.map((event) => event.type)).toEqual(['refused']);
  });

  it('carries on the witness of a match the terminal began', async () => {
    // ⚠️ **Le cas que le constat 4 nomme** : les deux moitiés ne doivent pas
    // décrocher quand on passe du terminal à la page.
    const id = (await play(['start', BARE])).began as string;
    await play([id, 'lower', 'consecrate:white']);
    const first = movesOf(id).length;

    await play([id, 'lower', 'endTurn']);

    expect(first).toBe(1);
    expect(movesOf(id).map((one) => one.n)).toEqual([1, 2]);
  });
});

/**
 * **La page choisit où les parties sont gardées** — story 4.2.2.
 *
 * ⚠️ **La porte tenue en mémoire tient lieu de base ici**, et ce n'est pas un
 * faux-semblant : les trois supports répondent la même chose, un test de
 * `match-store.test.ts` les confronte, et c'est exactement ce que
 * `matchesHeld()` existe pour permettre — mesurer sans Docker.
 *
 * Ce qui est vraiment éprouvé là, c'est **ce que la page décide** : quel
 * identifiant une partie neuve reçoit, par où la liste est lue, et quelle
 * partie est chargée avant qu'on réponde.
 */
describe('where the page keeps its matches', () => {
  /** Ce que la page envoie quand on a pris la base, et l'environnement avec. */
  const inBase = (words: readonly string[]) => ({ store: DATABASE, scope: LOCAL, words }) as const;

  it('lists what the chosen store holds, and not what the disk holds', async () => {
    // Une partie sur le disque, qui ne doit PAS apparaître dans l'autre liste.
    const onDisk = (await play(['start', BARE])).began as string;
    const store = matchesHeld();

    const begun = await playOn(store, inBase(['start', BARE]));

    expect(begun.failed, begun.text).toBe(false);
    expect((await nowOn(store, inBase([]))).matches.map((one) => one.id)).toEqual([begun.began]);
    expect((await simulationNow()).matches.map((one) => one.id)).toEqual([onDisk]);
  });

  it('gives a new match a uuid there, and a dated name on the files', async () => {
    const store = matchesHeld();

    const inBaseId = (await playOn(store, inBase(['start', BARE]))).began as string;
    const onDiskId = (await play(['start', BARE])).began as string;

    // Un uuid de version 7 : huit chiffres hexadécimaux, un tiret, et ainsi de suite.
    expect(inBaseId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    // Le nom daté des fichiers, qui est leur nom de dossier.
    expect(onDiskId).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('plays a second move on a match the chosen store already holds', async () => {
    // ⚠️ **C'est la partie chargée AVANT la réponse.** Sans elle, `answer()`
    // irait chercher un fichier qui n'existe pas et la page dirait « there is
    // no match called … » sur une partie que la base porte.
    const store = matchesHeld();
    const id = (await playOn(store, inBase(['start', BARE]))).began as string;

    const played = await playOn(store, inBase([id, 'lower', 'consecrate:white']));

    expect(played.failed, played.text).toBe(false);
    expect((await store.listed()).map((one) => one.played)).toEqual([1]);
    expect((await store.moves(id)).map((one) => one.typed)).toEqual(['lower consecrate:white']);
  });

  it('says it cannot find a match the chosen store does not hold', async () => {
    // Le cas témoin : une partie du DISQUE, demandée à la base.
    const onDisk = (await play(['start', BARE])).began as string;

    const said = await playOn(matchesHeld(), inBase([onDisk, 'lower', 'consecrate:white']));

    expect(said.failed).toBe(true);
    expect(said.text).toBe(`there is no match called ${onDisk}: look in the database — ${LOCAL}`);
  });

  it('replays a match of the chosen store', async () => {
    const store = matchesHeld();
    const id = (await playOn(store, inBase(['start', BARE]))).began as string;
    await playOn(store, inBase([id, 'lower', 'consecrate:white']));

    const seen = await playOn(store, inBase([REPLAY, '--from', id]));

    expect(seen.failed, seen.text).toBe(false);
    expect(seen.replay).toEqual({ id, at: 0, played: 1 });

    // Et le coup suivant du rejeu retrouve la même partie, par le signet.
    const next = await playOn(store, inBase([REPLAY, 'next']));
    expect(next.failed, next.text).toBe(false);
    expect(next.replay).toEqual({ id, at: 1, played: 1 });
  });

  it('writes the two files of a FULL replay for a match of the chosen store', async () => {
    // ⚠️ **Le terminal lit `full` autant que `--from`, et la page ne lisait que
    // `--from`** (constat 2 de la relecture du 2026-12-01) : `replay full` sur
    // une partie de la base répondait qu'elle n'existe pas. Le cas se joue
    // **sans `--from` avant lui**, parce qu'un signet posé chargerait la même
    // partie et cacherait le défaut.
    const store = matchesHeld();
    const id = (await playOn(store, inBase(['start', BARE]))).began as string;
    await playOn(store, inBase([id, 'lower', 'consecrate:white']));

    const whole = await playOn(store, inBase([REPLAY, 'full', id]));

    expect(whole.failed, whole.text).toBe(false);
    expect(whole.text).toContain('1 move');
  });

  it('reads a match SHIPPED WITH THE GAME from its file, even with the database chosen', async () => {
    // ⚠️ **Le défaut vu à l'écran le 2026-12-01.** Une partie livrée avec le
    // jeu vit dans un fichier commité ; son nom — `mate-in-nine` — n'est pas
    // un identifiant de base. L'ouvrir pendant qu'on avait choisi la base
    // donnait une erreur brute de Postgres : *« invalid input syntax for type
    // uuid »*. Elle doit se lire dans son fichier, quel que soit le réglage.
    const shipped = replaysOnDisk()[0] as string;

    const shown = await playOn(matchesHeld(), inBase([shipped, 'show', 'board']));

    expect(shown.failed, shown.text).toBe(false);
    expect(shown.text).not.toContain('invalid input syntax');
    // Le cas témoin : une partie que ni les fichiers ni la base ne portent.
    const nowhere = await playOn(matchesHeld(), inBase(['01a23000-0000-7000-8000-000000000000', 'show', 'board']));
    expect(nowhere.failed).toBe(true);
  });

  it('replays a match shipped with the game from its file, with the database chosen', async () => {
    const shipped = replaysOnDisk()[0] as string;

    const seen = await playOn(matchesHeld(), inBase([REPLAY, '--from', shipped]));

    expect(seen.failed, seen.text).toBe(false);
    expect(seen.replay?.id).toBe(shipped);
  });

  it('says where the matches live, so the page does not always print the folder', async () => {
    const store = matchesHeld();

    expect((await nowOn(store, inBase([]))).where).toBe(`the database — ${LOCAL}`);
    expect((await simulationNow()).where).toBe(matchesNamed());
  });
});
