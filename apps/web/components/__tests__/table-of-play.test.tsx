// @vitest-environment happy-dom
/**
 * **Ce que la page fait de son côté, et que rien d'autre ne tient** — 4.1.1.
 *
 * `lib/table.ts` est éprouvé sur le serveur, verbe par verbe. Ce fichier-ci ne
 * refait pas ce travail : il tient les **trois** choses que la page ajoute, et
 * qui n'existent pas au terminal.
 *
 * | Ce qu'elle ajoute | Pourquoi ce n'est pas au terminal |
 * |---|---|
 * | l'identifiant est mis **devant chaque ligne** | un `npm run match` est un processus neuf, il ne retient rien |
 * | le plateau **ne défile pas** : il se redessine en place | un terminal repousse le précédent hors de l'écran |
 * | les lignes tapées **se rappellent** — flèche haut | c'est le shell qui le fait, pas la commande |
 *
 * ⚠️ **Le serveur est remplacé ici**, par un `fetch` qui note ce qu'on lui
 * envoie. Ce qu'on vérifie est donc **ce que la page demande**, mot pour mot —
 * et c'est précisément ce qu'aucun test du serveur ne peut voir.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { Table } from '@/lib/table';
import { TableOfPlay } from '../table-of-play';

const OPENING: Table = {
  text: '',
  failed: false,
  matches: [
    { id: '2026-10-25T10-00-00-000Z', played: 3 },
    { id: '2026-10-24T09-00-00-000Z', played: 1 },
  ],
  positions: ['checkmate-in-the-corner'],
  where: 'packages/simulation/matches',
};

/** Tout ce que la page a envoyé, dans l'ordre. */
let asked: (readonly string[])[] = [];
/** Ce que le faux serveur répond : rempli par chaque test qui en a besoin. */
let answers: Partial<Table>[] = [];

beforeEach(() => {
  asked = [];
  answers = [];
  vi.stubGlobal('fetch', (_url: string, init: { body: string }) => {
    const { words } = JSON.parse(init.body) as { words: readonly string[] };
    asked.push(words);
    const next = answers.shift() ?? {};
    return Promise.resolve({ json: () => Promise.resolve({ ...OPENING, text: 'said', ...next }) });
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const type = async (user: ReturnType<typeof userEvent.setup>, line: string): Promise<void> => {
  await user.type(screen.getByLabelText('a line to play'), `${line}{Enter}`);
};

describe('the list of matches', () => {
  /** **Une ligne, pas « 1 lines »** — relevé à la recette du 2026-10-25. */
  it('counts one line in the singular', () => {
    render(<TableOfPlay opening={OPENING} />);

    expect(screen.getByRole('button', { name: /2026-10-24T09-00-00-000Z/ })).toHaveTextContent('1 line');
    expect(screen.getByRole('button', { name: /2026-10-24T09-00-00-000Z/ })).not.toHaveTextContent('1 lines');
    // Et le pluriel reste pour les autres.
    expect(screen.getByRole('button', { name: /2026-10-25T10-00-00-000Z/ })).toHaveTextContent('3 lines');
  });
});

describe('the line typed on the table', () => {
  /**
   * **La règle de la story 3.8.4 tient mot pour mot** — *« `match` ne devine
   * jamais de quelle partie on parle. On le lui dit, à chaque commande. »*
   * C'est la page qui le dit.
   */
  it('goes out with the open match in front of it', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={OPENING} />);

    await type(user, 'lower consecrate:white');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    // La partie ouverte est la plus récente, et elle passe devant la ligne.
    expect(asked[0]).toEqual(['2026-10-25T10-00-00-000Z', 'lower', 'consecrate:white']);
  });

  it('goes out on the match chosen in the list, not on the newest', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={OPENING} />);

    await user.click(screen.getByRole('button', { name: /2026-10-24T09-00-00-000Z/ }));
    asked = [];
    await type(user, 'lower endTurn');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['2026-10-24T09-00-00-000Z', 'lower', 'endTurn']);
  });

  /** **Et les deux verbes qui créent une partie n'en reçoivent pas**, puisqu'ils en font une. */
  it('begins a match without any id in front, and opens the one that comes back', async () => {
    const user = userEvent.setup();
    answers = [{ began: 'a-new-match' }];
    render(<TableOfPlay opening={OPENING} />);

    await user.click(screen.getByRole('button', { name: '+ checkmate-in-the-corner' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(1));
    expect(asked[0]).toEqual(['start-from', 'checkmate-in-the-corner']);
    // Et la ligne suivante part sur la partie neuve : elle est devenue l'ouverte.
    expect(asked[1]).toEqual(['a-new-match', 'show', 'board']);
  });

  /**
   * ### ⚠️ Les verbes du rejeu **tapés**, et pas cliqués — recette du 2026-10-25
   *
   * **C'est le défaut que seule une recette à la main a trouvé.** Le test
   * juste au-dessus passe par le **bouton**, qui disait déjà *« pas
   * d'identifiant »* ; la ligne **tapée**, elle, le mettait toujours devant.
   * `replay --from <partie>` partait donc comme
   * `<partie> replay --from <partie>` et répondait *« not a side: replay
   * (expected lower or upper) »* : **les verbes du rejeu étaient inatteignables
   * depuis la page**, alors que la story les promet.
   *
   * Aucun test ne pouvait le voir : ceux du serveur appellent `play()` avec les
   * mots **déjà construits**. C'est ici, et seulement ici, que la ligne telle
   * qu'on la tape devient des mots.
   */
  it('sends a replay line with no id in front, though a match is open', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={OPENING} />);

    await type(user, 'replay --from 2026-10-25T10-00-00-000Z');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['replay', '--from', '2026-10-25T10-00-00-000Z']);
    // Et surtout pas l'identifiant devant, qui serait lu comme un camp.
    expect(asked[0]?.[0]).not.toBe('2026-10-25T10-00-00-000Z');
  });

  /** **Et les trois autres verbes du rejeu**, qui ne nomment aucune partie. */
  it.each(['replay next', 'replay back', 'replay end', 'replay show board'])(
    'sends “%s” with no id in front either',
    async (line) => {
      const user = userEvent.setup();
      render(<TableOfPlay opening={OPENING} />);

      await type(user, line);

      await waitFor(() => expect(asked.length).toBeGreaterThan(0));
      expect(asked[0]).toEqual(line.split(' '));
    },
  );

  /**
   * **Une position TAPÉE entre guillemets reste entière** — recette du
   * 2026-10-25. Coupée sur les blancs, sa seconde pièce arrivait là où la
   * commande attend le camp qui ouvre : *« not a side:
   * e8:mage@upper/hero:mage »*.
   */
  it('keeps a quoted position in one piece', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={OPENING} />);

    await type(user, 'start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['start', 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage']);
  });

  /** **Commencer une partie en la TAPANT** marche comme en la cliquant. */
  it('begins a match from a typed line, with no id in front', async () => {
    const user = userEvent.setup();
    answers = [{ began: 'a-new-match' }];
    render(<TableOfPlay opening={OPENING} />);

    await type(user, 'start-from checkmate-in-the-corner');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['start-from', 'checkmate-in-the-corner']);
  });

  /**
   * **Sans partie ouverte, la page ne devine rien non plus** — elle le dit, et
   * n'envoie rien du tout. C'est le même refus que la ligne de commande donne.
   */
  it('sends nothing at all when no match is open', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={{ ...OPENING, matches: [] }} />);

    await type(user, 'lower endTurn');

    await waitFor(() => expect(screen.getByText(/choose a match first/)).toBeInTheDocument());
    expect(asked).toEqual([]);
  });
});

describe('the board on the table', () => {
  /**
   * **Il ne défile pas : il se redessine en place.** La page redemande
   * `show board` après chaque ligne acceptée, et remplace ce qu'il y avait.
   */
  it('is redrawn after each accepted line, and replaces the one before', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'the answer' }, { text: 'FIRST BOARD' }, { text: 'the answer' }, { text: 'SECOND BOARD' }];
    render(<TableOfPlay opening={OPENING} />);

    await type(user, 'lower endTurn');
    await waitFor(() => expect(screen.getByLabelText('the board')).toHaveTextContent('FIRST BOARD'));
    expect(asked[1]).toEqual(['2026-10-25T10-00-00-000Z', 'show', 'board']);

    await type(user, 'lower endTurn');

    await waitFor(() => expect(screen.getByLabelText('the board')).toHaveTextContent('SECOND BOARD'));
    // **Remplacé, pas ajouté** : le premier plateau n'est plus là.
    expect(screen.getByLabelText('the board')).not.toHaveTextContent('FIRST BOARD');
  });

  /** Et une ligne que la commande n'a pas pu prendre ne redessine rien. */
  it('is not asked for again when the command could not take the line', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'unknown view: zzz', failed: true }];
    render(<TableOfPlay opening={OPENING} />);

    await type(user, 'zzz');

    await waitFor(() => expect(screen.getByText('unknown view: zzz')).toBeInTheDocument());
    // Une seule demande : la ligne. Pas de `show board` derrière.
    expect(asked).toHaveLength(1);
  });
});

describe('the journal on the table', () => {
  it('keeps what was typed beside what came back, and both lines of two', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'first said' }, { text: 'a board' }, { text: 'second said' }, { text: 'a board' }];
    render(<TableOfPlay opening={OPENING} />);

    await type(user, 'lower endTurn');
    await waitFor(() => expect(screen.getByText('first said')).toBeInTheDocument());
    await type(user, 'upper endTurn');

    await waitFor(() => expect(screen.getByText('second said')).toBeInTheDocument());
    // Les deux y sont, et ce qu'on a tapé avec.
    expect(screen.getByText('first said')).toBeInTheDocument();
    expect(screen.getByText('> lower endTurn')).toBeInTheDocument();
    expect(screen.getByText('> upper endTurn')).toBeInTheDocument();
  });

  /** **Changer de partie vide le journal** : il parle de la partie ouverte. */
  it('starts over when another match is chosen', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={OPENING} />);
    await type(user, 'lower endTurn');
    await waitFor(() => expect(screen.getByText('> lower endTurn')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /2026-10-24T09-00-00-000Z/ }));

    await waitFor(() => expect(screen.queryByText('> lower endTurn')).not.toBeInTheDocument());
  });
});

describe('the lines already typed', () => {
  /** **Elles se rappellent, comme dans un shell** — c'est la troisième chose que la page ajoute. */
  it('come back on the up arrow, and go away again on the down arrow', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={OPENING} />);
    const input = screen.getByLabelText('a line to play');

    await type(user, 'lower consecrate:white');
    await type(user, 'lower endTurn');
    // La ligne est vide après l'envoi.
    expect(input).toHaveValue('');

    await user.type(input, '{ArrowUp}');
    expect(input).toHaveValue('lower endTurn');

    // Une de plus en arrière : la première.
    await user.type(input, '{ArrowUp}');
    expect(input).toHaveValue('lower consecrate:white');

    // Et en avant, jusqu'à la ligne vide.
    await user.type(input, '{ArrowDown}');
    expect(input).toHaveValue('lower endTurn');
    await user.type(input, '{ArrowDown}');
    expect(input).toHaveValue('');
  });

  it('do not go back further than the first one', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={OPENING} />);
    const input = screen.getByLabelText('a line to play');

    await type(user, 'the only one');
    await user.type(input, '{ArrowUp}{ArrowUp}{ArrowUp}');

    expect(input).toHaveValue('the only one');
  });

  it('stay out of the way before anything has been typed', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={OPENING} />);
    const input = screen.getByLabelText('a line to play');

    await user.type(input, '{ArrowUp}');

    expect(input).toHaveValue('');
  });
});

describe('the table before a match is chosen', () => {
  it('says there is none, and offers the committed positions', () => {
    render(<TableOfPlay opening={{ ...OPENING, matches: [] }} />);

    expect(screen.getByText(/no match yet/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ checkmate-in-the-corner' })).toBeInTheDocument();
    expect(screen.getByLabelText('the board')).toHaveTextContent('choose a match, or begin one');
    expect(screen.getByText(/nothing typed yet/)).toBeInTheDocument();
    // Et elle dit où les parties vivent.
    expect(screen.getByText('packages/simulation/matches')).toBeInTheDocument();
  });

  it('begins an empty one from a position typed by hand', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={{ ...OPENING, matches: [] }} />);

    await user.type(screen.getByLabelText('a position to begin from'), 'd1:king@lower/move-1/hero');
    await user.click(screen.getByRole('button', { name: '+ empty' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['start', 'd1:king@lower/move-1/hero']);
  });

  /**
   * ### ⚠️ Une vraie position porte des espaces — recette du 2026-10-25
   *
   * **Le test juste au-dessus ne pouvait pas voir le défaut** : sa position
   * tient en **une** pièce, donc elle n'a pas d'espace, donc la découpe ne
   * pouvait pas la casser. Une partie à une seule pièce n'existe pas.
   *
   * Avec deux pièces, le champ partait coupé en trois, et la commande lisait
   * la seconde pièce comme **le camp qui ouvre** : *« not a side:
   * e8:mage@upper/hero:mage »*. Le champ part désormais en **un seul mot**.
   */
  it('sends a position of several pieces as one single word', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={{ ...OPENING, matches: [] }} />);

    await user.type(
      screen.getByLabelText('a position to begin from'),
      'a1:thief@lower/hero:thief e8:mage@upper/hero:mage',
    );
    await user.click(screen.getByRole('button', { name: '+ empty' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['start', 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage']);
  });

  /**
   * **Et collée avec ses guillemets, elle marche aussi** : c'est sous cette
   * forme que la commande l'imprime dans son message d'erreur, donc c'est sous
   * cette forme qu'on la copie.
   */
  it('takes a position pasted with the quotes of the example', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={{ ...OPENING, matches: [] }} />);

    await user.type(
      screen.getByLabelText('a position to begin from'),
      '"a1:thief@lower/hero:thief e8:mage@upper/hero:mage"',
    );
    await user.click(screen.getByRole('button', { name: '+ empty' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['start', 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage']);
  });

  /**
   * **Et le champ vide part seul** : la commande répond ce qu'elle attend —
   * *« start needs a position, as in … »* —, et c'est elle qui l'écrit, pas la
   * page. Un mot vide derrière `start` serait une position vide, ce qui n'est
   * pas la même chose.
   */
  it('sends the verb alone when the field is empty', async () => {
    const user = userEvent.setup();
    render(<TableOfPlay opening={{ ...OPENING, matches: [] }} />);

    await user.click(screen.getByRole('button', { name: '+ empty' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['start']);
  });
});

/**
 * **La page ne nomme aucun mot du jeu** — critère de la story 4.1.1, et il
 * n'était tenu par rien (relecture, constat 10).
 *
 * Le composant met un identifiant devant une ligne et affiche la réponse. S'il
 * nomme un camp, une phase ou une action, c'est qu'il a commencé à savoir ce
 * qu'est une partie — et le jour où le moteur renomme un verbe, la page ment
 * sans que rien ne rougisse.
 *
 * ⚠️ **Lu dans la source, commentaires retirés.** Les commentaires ont le droit
 * de citer des exemples ; le code, non. C'est le même patron que le test de la
 * version, qui lit `next.config.ts` en texte.
 */
describe('the words the page is not allowed to know', () => {
  const SOURCE = readFileSync(join(process.cwd(), 'apps/web/components/table-of-play.tsx'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');

  it('names no camp, no phase and no action of the engine', () => {
    for (const word of [
      'lower',
      'upper',
      'endTurn',
      'consecrate',
      'checkmate',
      'crystal',
      'hero',
      'minion',
      'consecrating',
      'discarding',
    ]) {
      expect(SOURCE, `the component names « ${word} »`).not.toContain(word);
    }
  });

  it('still carries the two prompts, without a word of the game in them', () => {
    // Elles existent — le test ci-dessus passerait aussi si on les supprimait.
    expect(SOURCE).toContain('placeholder=');
    expect(SOURCE.match(/placeholder=/g)).toHaveLength(2);
  });
});
