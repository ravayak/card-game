// @vitest-environment happy-dom
/**
 * **Ce que la page fait de son côté, et que rien d'autre ne tient** — 4.1.1,
 * refait à la 4.1.3.
 *
 * `lib/simulation.ts` est éprouvé sur le serveur, verbe par verbe, et le paquet
 * l'est aussi. Ce fichier-ci ne refait pas ce travail : il tient ce que la
 * **page** ajoute, et qui n'existe pas au terminal.
 *
 * | Ce qu'elle ajoute | Pourquoi ce n'est pas au terminal |
 * |---|---|
 * | l'identifiant est mis **devant chaque ligne tapée** | un `npm run match` est un processus neuf, il ne retient rien |
 * | tout tient dans **une seule fenêtre**, qui suit le bas | un terminal fait déjà ça, et c'est tout ce qu'il fait |
 * | les lignes tapées **se rappellent** — flèche haut | c'est le shell qui le fait, pas la commande |
 * | des **boutons** qui écrivent la ligne à votre place | il n'y a pas de bouton dans un terminal |
 *
 * ⚠️ **Le serveur est remplacé ici**, par un `fetch` qui note ce qu'on lui
 * envoie. Ce qu'on vérifie est donc **ce que la page demande**, mot pour mot —
 * et c'est précisément ce qu'aucun test du serveur ne peut voir.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  DELETE_POSITION,
  ENGINE_WORDS,
  MATCH_VERBS,
  REPLAY_VERBS,
  SCOPES,
  START_GAME_FROM,
  cardsOnDisk,
} from '@card/simulation';
import type { Card } from '@card/engine';
import { jsonOf, shownCards } from '@/lib/cards';
import type { PositionSeen, Simulation } from '@/lib/simulation';
import { titleOf } from '@/lib/matches';
import { SimulationScreen } from '../screen';

const NEWEST = '2026-10-25T10-00-00-000Z';
const OLDER = '2026-10-24T09-00-00-000Z';
/**
 * **Ce que l'écran écrit pour une partie sans nom** — son identifiant court,
 * pas les trente-six caractères *(relecture du 2026-12-05, constat 11 : un
 * `asClock` ne savait lire que l'ancien identifiant d'horloge et rendait un
 * `uuid` brut)*. `titleOf` est la seule fabrique de cette phrase, et c'est
 * elle que la page et ces tests lisent tous les deux.
 */
const CALLED = (id: string): string => titleOf({ id, played: 0 });
/** La partie de référence que le dépôt livre — story 4.1.7. */
const REFERENCE = 'mate-in-nine';

const OPENING: Simulation = {
  text: '',
  failed: false,
  matches: [
    { id: NEWEST, played: 3 },
    { id: OLDER, played: 1, name: 'le mat du PRD' },
  ],
  shipped: [{ id: REFERENCE, played: 54, name: 'le mat du §11' }],
  demos: [],
  positions: [
    {
      name: 'checkmate-in-the-corner',
      facts: {
        position: 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage',
        opening: 'lower',
        pieces: { lower: 1, upper: 1 },
        terrain: 0,
        items: 0,
        decks: { lower: 2, upper: 0 },
      },
    },
  ],
  where: 'packages/simulation/matches',
};

/** Tout ce que la page a envoyé, dans l'ordre. */
let asked: (readonly string[])[] = [];
/**
 * **Où la page a dit que les parties sont gardées**, à chaque appel (4.2.2) —
 * l'adresse demandée, et les deux mots du choix.
 */
let sent: { url: string; store?: string; scope?: string }[] = [];
/** Ce que le faux serveur répond : rempli par chaque test qui en a besoin. */
let answers: Partial<Simulation>[] = [];
/**
 * **Combien de millisecondes chaque réponse met à arriver** *(relecture du
 * 2026-12-05, constat 3)*.
 *
 * Par défaut zéro : tout arrive dans l'ordre, et c'est le cas facile. Un test
 * qui envoie **plusieurs** lignes a besoin du cas difficile — la première
 * réponse qui arrive après la seconde —, sans quoi il ne peut pas voir une
 * page qui n'attend pas ce qu'elle a demandé.
 */
let lateness: number[] = [];

beforeEach(() => {
  asked = [];
  sent = [];
  answers = [];
  lateness = [];
  /**
   * ⚠️ **La langue choisie est gardée dans `localStorage`**, et elle fuyait
   * d'un test à l'autre *(relecture du 2026-12-09, constat 27)*. Le test qui
   * clique `English` laissait `'en'` derrière lui, donc tout test joué **après**
   * lui ouvrait ses cartes en anglais — et le même test joué **seul** les
   * ouvrait en français.
   *
   * ⚠️ **`vitest.setup.ts` le fait maintenant pour TOUTE la suite**, sur la
   * demande de l'utilisateur du 2026-12-09 : trois fichiers souffraient de la
   * même fuite, et un ménage par fichier soigne ce fichier-là en laissant le
   * suivant malade. Cette ligne-ci reste, et c'est voulu : elle garde ce
   * fichier debout si quelqu'un touche au réglage commun.
   */
  localStorage.clear();
  vi.stubGlobal('fetch', (url: string, init?: { body: string }) => {
    // **Sans corps, c'est l'état qu'on redemande** — la page change d'endroit.
    type Sent = { words?: readonly string[]; store?: string; scope?: string };
    const body: Sent = init === undefined ? {} : (JSON.parse(init.body) as Sent);
    const asking = new URL(url, 'http://page').searchParams;
    const store = body.store ?? asking.get('store') ?? undefined;
    const scope = body.scope ?? asking.get('scope') ?? undefined;
    sent.push({ url, ...(store === undefined ? {} : { store }), ...(scope === undefined ? {} : { scope }) });
    if (body.words !== undefined) asked.push(body.words);
    const next = answers.shift() ?? {};
    const said = { ...OPENING, text: 'said', ...next };
    const waits = lateness.shift() ?? 0;
    return Promise.resolve({
      json: async () => {
        if (waits > 0) await new Promise((done) => setTimeout(done, waits));
        return said;
      },
    });
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/**
 * **Le catalogue que la page reçoit** (4.1.5) — celui du dépôt, pas une liste
 * inventée : les pastilles de la main ouvrent une vraie carte, et un corps
 * fabriqué ici ne prouverait pas qu'une carte du dépôt s'ouvre.
 */
const CARDS = shownCards(cardsOnDisk());

const draw = (simulation: Simulation = OPENING) =>
  render(
    <SimulationScreen
      opening={simulation}
      memo={{ match: MATCH_VERBS, replay: REPLAY_VERBS }}
      words={ENGINE_WORDS}
      cards={CARDS}
      startFrom={START_GAME_FROM}
      deletePosition={DELETE_POSITION}
      scopes={SCOPES}
    />,
  );

const type = async (user: ReturnType<typeof userEvent.setup>, line: string): Promise<void> => {
  await user.type(screen.getByLabelText('a line to play'), `${line}{Enter}`);
};

/**
 * **Le panneau des cartes est replié au départ** *(2026-12-01)*. Il prenait la
 * moitié de l'écran au-dessus de ce qu'on regardait. Les tests qui lisent ses
 * pastilles l'ouvrent donc d'abord.
 */
const unfoldCards = async (user: ReturnType<typeof userEvent.setup>): Promise<void> => {
  await user.click(screen.getByRole('button', { name: /Les cartes en jeu/ }));
};

describe('the line typed on the simulation', () => {
  /**
   * **La règle de la story 3.8.4 tient mot pour mot** — *« `match` ne devine
   * jamais de quelle partie on parle. On le lui dit, à chaque commande. »*
   * C'est la page qui le dit.
   */
  it('goes out with the open match in front of it', async () => {
    const user = userEvent.setup();
    draw();

    await type(user, 'lower consecrate:white');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual([NEWEST, 'lower', 'consecrate:white']);
  });

  /**
   * ### ⚠️ Les verbes du rejeu **tapés**, et pas cliqués — recette du 2026-10-25
   *
   * Le défaut que seule une recette à la main a trouvé : la ligne tapée mettait
   * l'identifiant devant, donc `replay --from <partie>` partait comme
   * `<partie> replay --from <partie>` et répondait *« not a side: replay »*.
   */
  it('sends a replay line with no id in front, though a match is open', async () => {
    const user = userEvent.setup();
    draw();

    await type(user, 'replay --from 2026-10-25T10-00-00-000Z');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['replay', '--from', NEWEST]);
    expect(asked[0]?.[0]).not.toBe(NEWEST);
  });

  it.each(['replay next', 'replay back', 'replay end', 'replay show board'])(
    'sends “%s” with no id in front either',
    async (line) => {
      const user = userEvent.setup();
      draw();

      await type(user, line);

      await waitFor(() => expect(asked.length).toBeGreaterThan(0));
      expect(asked[0]).toEqual(line.split(' '));
    },
  );

  /**
   * ### ⚠️ **La ligne du bas commence les parties** — recette du 2026-10-27
   *
   * Elle ne les commençait plus depuis la veille : un champ à part les
   * prenait. L'utilisateur a fait retirer ce champ — *« vire cet input …
   * quand on démarre une partie on la démarre en tapant toute la commande et
   * non pas seulement "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"
   * dans l'input en faisant "sauter" le start !!!! On garde qu'un seul
   * input »*. Il reste un champ, et il prend tout.
   *
   * ⚠️ **Et les guillemets tiennent leurs espaces** — recette du 2026-10-25.
   * Coupée sur les blancs, la seconde pièce d'une position arriverait là où la
   * commande attend le camp qui ouvre.
   */
  it.each([
    ['start-game "a1:x@lower/hero:thief e8:y@upper/hero:mage"', ['start-game', 'a1:x@lower/hero:thief e8:y@upper/hero:mage']],
    ['start-game-from checkmate-in-the-corner', ['start-game-from', 'checkmate-in-the-corner']],
  ])('begins a match with no id in front: %s', async (line, words) => {
    const user = userEvent.setup();
    draw();

    await type(user, line as string);

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(words);
  });

  it('sends nothing at all when no match is open', async () => {
    const user = userEvent.setup();
    draw({ ...OPENING, matches: [] });

    await type(user, 'lower endTurn');

    await waitFor(() => expect(screen.getByText(/choose a match first/)).toBeInTheDocument());
    expect(asked).toEqual([]);
  });

  it('sends nothing for a line of blanks', async () => {
    const user = userEvent.setup();
    draw();

    await type(user, '   ');

    expect(asked).toEqual([]);
  });
});

/**
 * **Les situations sauvegardées** — la carte « Commencer une partie » a disparu le
 * 2026-10-27, celle-ci la remplace. Elle **ne commence rien** : elle dit ce
 * qu'on a sous la main, écrit la ligne dans le champ du bas, et laisse
 * l'utilisateur l'envoyer.
 */
describe('the situations kept in the repository', () => {
  /**
   * ⚠️ **Trouvé à la recette du 2026-12-04.** Effacer le début de partie
   * choisi laissait la section **vide** — plus de liste remplie, plus de
   * bouton — alors que d'autres étaient toujours là, et il fallait recharger
   * la page. Elle se replie maintenant sur le premier de ceux qui restent.
   */
  it('falls back to the first start of a match when the chosen one is erased', async () => {
    const user = userEvent.setup();
    const other: PositionSeen = {
      name: 'a-start-of-mine',
      facts: { position: 'a1:x@lower/hero', opening: 'lower', pieces: { lower: 1, upper: 0 }, terrain: 0, items: 0, decks: { lower: 0, upper: 0 } },
    };
    answers = [{ text: 'erased the start of a match called checkmate-in-the-corner', positions: [other] }];
    draw({ ...OPENING, positions: [...OPENING.positions, other] });

    expect(screen.getByLabelText('a situation to look at')).toHaveTextContent('checkmate-in-the-corner');

    await user.click(screen.getByRole('button', { name: 'supprimer ce début de partie' }));
    await user.click(await screen.findByRole('button', { name: 'supprimer pour de bon' }));

    await waitFor(() => expect(screen.getByLabelText('a situation to look at')).toHaveTextContent('a-start-of-mine'));
    expect(screen.getByRole('button', { name: 'supprimer ce début de partie' })).toBeInTheDocument();
  });

  it('writes the line into the field instead of playing it', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^commencer une partie à partir de/ }));

    expect(screen.getByLabelText('a line to play')).toHaveValue('start-game-from checkmate-in-the-corner');
    // **Rien n'est parti** : c'est le doigt de l'utilisateur qui envoie.
    expect(asked).toEqual([]);
  });

  /** Ce qu'une situation tient est **compté dans son fichier**, jamais écrit dedans. */
  it('says what a kept situation holds, counted from the file', async () => {
    draw();

    expect(screen.getByText(/1 lower · 1 upper/)).toBeInTheDocument();
    expect(screen.getByText(/2 cartes lower/)).toBeInTheDocument();
  });

  /** Une situation illisible **ne fait pas tomber la page** : elle dit pourquoi. */
  it('shows why an unreadable one cannot be read', () => {
    draw({ ...OPENING, positions: [{ name: 'broken', wrong: 'broken.json is not a position' }] });

    expect(screen.getByText('broken.json is not a position')).toBeInTheDocument();
  });

  it('says there is none when none is kept', () => {
    draw({ ...OPENING, positions: [] });

    expect(screen.getByText(/Ouvrez une partie en cours/)).toBeInTheDocument();
  });

  /**
   * ### ⚠️ **On peut en effacer une** — et l'utilisateur est revenu sur sa
   * propre décision
   *
   * Le 2026-10-25 il répondait *« non — git s'en occupe »*. Le 2026-10-27,
   * après usage : *« une liste déroulante qu'on doit également pouvoir
   * supprimer »*. Les deux phrases sont dans la story, annexe 3.
   */
  it('asks before erasing one, and sends nothing until it is confirmed', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: 'supprimer ce début de partie' }));

    await waitFor(() => expect(screen.getByText(/Supprimer le début de partie « checkmate-in-the-corner »/)).toBeInTheDocument());
    expect(asked).toEqual([]);
  });

  it('erases it once confirmed, with no id in front', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: 'supprimer ce début de partie' }));
    await user.click(await screen.findByRole('button', { name: 'supprimer pour de bon', hidden: true }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['delete-position', 'checkmate-in-the-corner']);
  });
});

describe('the list of matches', () => {
  /** *« c'est quoi les dates ? »* — le nom d'abord, l'identifiant lisible dessous. */
  /**
   * ⚠️ **L'identifiant n'est plus écrit sous la liste** *(2026-12-01)*.
   * `mate-in-nine` s'affichait là, et l'utilisateur a dû le dire deux fois :
   * un identifiant n'est pas un nom, et il n'apprenait rien à qui regarde.
   * Ce que la liste montre, c'est **le nom libre**, ou l'heure pour une partie
   * qui n'en a pas.
   */
  it('shows the free name, and no raw identifier anywhere', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByLabelText('a match to open'));
    await user.click(await screen.findByText(/le mat du PRD/));

    await waitFor(() => expect(screen.getAllByText(/le mat du PRD/).length).toBeGreaterThan(0));
    expect(screen.queryByText(OLDER)).toBeNull();
    expect(screen.queryByText(NEWEST)).toBeNull();
  });

  /** Une partie à zéro coup **ne se rejoue pas**, et le bouton le dit. */
  it('greys the replay button when nothing was ever played', async () => {
    draw({ ...OPENING, matches: [{ id: NEWEST, played: 0 }] });

    expect(screen.getByRole('button', { name: 'rejouer' })).toBeDisabled();
  });

  it('lets a match with moves be replayed, with no id in front', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: 'rejouer' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['replay', '--from', NEWEST]);
  });

  it('renames the open match, the name in one word', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByLabelText('a match to open'));
    await user.click((await screen.findAllByRole('button', { name: 'renommer' }))[0] as HTMLElement);
    const field = screen.getByLabelText('a name for this match');
    await user.type(field, 'le mat du PRD');
    await user.click(within(field.closest('form') as HTMLElement).getByRole('button', { name: 'renommer' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual([NEWEST, 'rename-game', 'le mat du PRD']);
  });

  /** **On ne supprime rien sans le dire** : la confirmation nomme la partie et ses coups. */
  it('asks before deleting, naming the match and how far it was played', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByLabelText('a match to open'));
    await user.click((await screen.findAllByRole('button', { name: 'supprimer cette partie' }))[0] as HTMLElement);

    // ⚠️ **La question nomme CE QU'ELLE efface** *(4.3.2, relecture passe 2,
    // constat 22)* : elle disait « Supprimer « x » ? », sans dire de quoi,
    // là où son jumeau de la section 1 dit « le début de partie ». Épinglé
    // ici parce que la correction n'était tenue par rien : remise fautive,
    // les 102 tests du fichier restaient verts.
    await waitFor(() => expect(screen.getByText(`Supprimer la partie « ${CALLED(NEWEST)} » ?`)).toBeInTheDocument());
    expect(screen.getByText(new RegExp(`3 coups · ${NEWEST}`))).toBeInTheDocument();
    // Rien n'est parti tant qu'on n'a pas confirmé.
    expect(asked).toEqual([]);
  });

  /**
   * ### ⚠️ La fenêtre de toutes vos parties — story 4.3.4
   *
   * ⛔ **Elle n'était tenue par rien** *(relecture du 2026-12-05, constat 3)*.
   * Seule `aboutToErase` l'était, dans `lib/`, et c'est le cœur de la story :
   * cocher plusieurs parties, une seule confirmation qui les nomme, et toutes
   * s'en vont. Les trois promesses sont ici.
   */
  describe('the window that holds every match', () => {
    const THIRD = '2026-10-23T08-00-00-000Z';
    const THREE: Simulation = {
      ...OPENING,
      matches: [{ id: NEWEST, played: 3 }, { id: OLDER, played: 1, name: 'le mat du PRD' }, { id: THIRD, played: 0 }],
    };

    /** Ouvre la fenêtre et coche les deux parties qui ne sont pas ouvertes. */
    const tickTwo = async (user: ReturnType<typeof userEvent.setup>): Promise<void> => {
      await user.click(screen.getByLabelText('a match to open'));
      await user.click(await screen.findByLabelText(`choose ${OLDER}`));
      await user.click(screen.getByLabelText(`choose ${THIRD}`));
    };

    it('counts what is ticked, names it, and sends one delete-game per match', async () => {
      const user = userEvent.setup();
      answers = [
        { removed: OLDER, matches: [{ id: NEWEST, played: 3 }, { id: THIRD, played: 0 }] },
        { removed: THIRD, matches: [{ id: NEWEST, played: 3 }] },
      ];
      draw(THREE);

      await tickTwo(user);

      // Le bouton COMPTE ce qui est coché, et le pluriel est celui de « partie ».
      const erase = await screen.findByRole('button', { name: 'supprimer 2 parties' });
      // Et la confirmation **les nomme**, une par ligne : un compte ne dirait
      // pas lesquelles, et une case cochée par erreur ne se verrait jamais.
      await user.click(erase);
      // ⚠️ **Lu sur l'élément, pas par son texte** : `getByText` écrase les
      // retours à la ligne, et c'est justement « une par ligne » qu'on vérifie.
      const says = await waitFor(() => {
        const found = document.querySelector('[data-slot="alert-dialog-description"]');
        expect(found).not.toBeNull();
        return found as HTMLElement;
      });
      expect(says.textContent?.split('\n')).toEqual([
        `le mat du PRD · ${OLDER.slice(0, 13)} · 1 coup`,
        `${THIRD.slice(0, 13)} · 0 coups`,
      ]);
      // Rien n'est parti tant qu'on n'a pas confirmé.
      expect(asked).toEqual([]);

      await user.click(await screen.findByRole('button', { name: 'supprimer pour de bon', hidden: true }));

      // **Une ligne par partie, dans l'ordre, et aucun verbe neuf.**
      await waitFor(() => expect(asked).toHaveLength(2));
      expect(asked[0]).toEqual([OLDER, 'delete-game']);
      expect(asked[1]).toEqual([THIRD, 'delete-game']);
    });

    /**
     * ⚠️ **Et la page ne montre plus ce qu'elle vient d'effacer.** Les lignes
     * partaient sans être attendues, donc la dernière réponse arrivée écrasait
     * les autres et la liste gardait des parties mortes. Cassé — le `await`
     * retiré de la boucle — ce test rougit seul.
     */
    it('shows none of the matches it has just erased', async () => {
      const user = userEvent.setup();
      // ⚠️ **La première réponse arrive APRÈS la seconde.** C'est le cas qui
      // compte : une page qui envoie ses lignes sans les attendre affiche
      // alors la plus vieille des deux listes, celle où une partie effacée est
      // encore là.
      lateness = [60, 0];
      answers = [
        { removed: OLDER, matches: [{ id: NEWEST, played: 3 }, { id: THIRD, played: 0 }] },
        { removed: THIRD, matches: [{ id: NEWEST, played: 3 }] },
      ];
      draw(THREE);

      await tickTwo(user);
      await user.click(await screen.findByRole('button', { name: 'supprimer 2 parties' }));
      await user.click(await screen.findByRole('button', { name: 'supprimer pour de bon', hidden: true }));

      // ⚠️ **On attend que les DEUX réponses soient arrivées** — une par
      // entrée du journal. Sans ça le test finirait avant la plus lente, et
      // il serait vert quoi que la page fasse.
      await waitFor(() =>
        expect(screen.getByLabelText('the journal').querySelectorAll('li')).toHaveLength(2),
      );

      // ⚠️ **On relit la liste DANS la fenêtre**, pas dans la liste
      // déroulante : celle-ci ne met ses lignes dans la page que pendant
      // qu'elle est ouverte, donc y chercher une partie effacée répondrait
      // toujours « absente », quoi que la page garde.
      await user.click(screen.getByLabelText('a match to open'));

      expect(await screen.findByLabelText(`choose ${NEWEST}`)).toBeInTheDocument();
      expect(screen.queryByLabelText(`choose ${OLDER}`)).toBeNull();
      expect(screen.queryByLabelText(`choose ${THIRD}`)).toBeNull();
    });

    /**
     * ⚠️ **Elle s'ouvre sans qu'aucune partie soit choisie** *(relecture du
     * 2026-12-05, constat 10)*. Le bouton était dans le bloc qui attend une
     * partie ouverte, donc il n'existait pas tant qu'on n'avait rien cliqué —
     * alors que faire le ménage ne demande aucune sélection.
     */
    it('opens when no match is chosen, right after a change of environment', async () => {
      const user = userEvent.setup();
      // ⚠️ **Le cas réel, et il est atteignable** : changer d'environnement
      // **referme la partie ouverte** — `setOpen(undefined)` — et redemande la
      // liste, qui en porte trois. Aucune n'est choisie, et c'est précisément
      // là qu'on veut faire le ménage.
      answers = [{ matches: THREE.matches }];
      draw(THREE);

      await user.selectOptions(screen.getByLabelText('--scope'), 'prod');
      await waitFor(() => expect(screen.queryByRole('button', { name: 'rejouer' })).toBeNull());

      await user.click(screen.getByLabelText('a match to open'));

      expect(await screen.findByText('Toutes vos parties')).toBeInTheDocument();
      expect(await screen.findByLabelText(`choose ${OLDER}`)).toBeInTheDocument();
    });

    /** **Aucune case sur les parties de démonstration** : on ne les efface pas. */
    it('offers no checkbox for a match shipped with the game', async () => {
      const user = userEvent.setup();
      draw(THREE);

      await user.click(screen.getByLabelText('a match to open'));

      await waitFor(() => expect(screen.getByLabelText(`choose ${OLDER}`)).toBeInTheDocument());
      expect(screen.queryByLabelText(`choose ${REFERENCE}`)).toBeNull();
    });
  });

  /**
   * ### Une partie de démonstration — story 4.3.3
   *
   * **Marquée depuis la fenêtre**, elle quitte vos parties pour la carte du
   * dessous, et plus aucun coup ne s'y ajoute. Ce que ces trois tests
   * tiennent : le verbe envoyé, le nom qu'on tape, et les boutons que chaque
   * ligne porte — une démonstration les a, une partie livrée avec le jeu non.
   */
  describe('a match kept as a demonstration', () => {
    const SHOWN = { id: OLDER, played: 1, name: 'le mat du PRD', demo: true as const };

    /**
     * **Sur la partie ouverte, sans ouvrir la fenêtre** — demandé le
     * 2026-12-06 : *« Aucun bouton pour mettre la partie en cours en
     * démonstration ? »*. On vient de jouer le mat, c'est là qu'on le garde.
     */
    it('is kept from the open match itself, without opening the window', async () => {
      const user = userEvent.setup();
      draw();

      await user.click(screen.getByRole('button', { name: /en faire une démonstration/ }));
      await user.type(await screen.findByLabelText('a name to show the open match under'), 'le mat du PRD');
      await user.click(await screen.findByRole('button', { name: 'enregistrer' }));

      await waitFor(() => expect(asked.length).toBeGreaterThan(0));
      expect(asked[0]).toEqual([NEWEST, 'demo-game', 'le mat du PRD']);
    });

    /**
     * **Un refus se lit devant le joueur, pas au bas de la page** — relevé le
     * 2026-12-06 : *« Le message "there is already a match called test" […]
     * devrait être dans une modale qui s'affiche »*.
     *
     * ⚠️ **Et le champ reste ouvert, avec le nom tapé** : il n'y a qu'un mot
     * à changer. Un formulaire qui se referme ferait retaper le reste.
     */
    it('says a refused name in a window, and keeps the field open', async () => {
      const user = userEvent.setup();
      answers = [{ text: 'there is already a match called test: pick another name', failed: true }];
      draw();

      await user.click(screen.getByRole('button', { name: /en faire une démonstration/ }));
      await user.type(await screen.findByLabelText('a name to show the open match under'), 'test');
      await user.click(await screen.findByRole('button', { name: 'enregistrer' }));

      expect(
        await screen.findByText('there is already a match called test: pick another name', { selector: 'p' }),
      ).toBeInTheDocument();
      expect(screen.getByLabelText('a name to show the open match under')).toHaveValue('test');
    });

    it('asks for a name, then sends demo-game with it', async () => {
      const user = userEvent.setup();
      draw();

      await user.click(screen.getByLabelText('a match to open'));
      await user.click((await screen.findAllByRole('button', { name: 'en faire une partie de démonstration' }))[0] as HTMLElement);
      await user.type(await screen.findByLabelText('a name to show this match under'), 'le mat du PRD');
      await user.click(screen.getByRole('button', { name: 'enregistrer' }));

      await waitFor(() => expect(asked.length).toBeGreaterThan(0));
      expect(asked[0]).toEqual([NEWEST, 'demo-game', 'le mat du PRD']);
    });

    /**
     * ⚠️ **Le cas témoin est dans le même test** : la partie livrée avec le
     * jeu est dans la même fenêtre, et elle ne porte aucun de ces boutons.
     * Sans lui, un bouton dessiné partout passerait.
     */
    it('carries four buttons, where a match shipped with the game carries none', async () => {
      const user = userEvent.setup();
      draw({ ...OPENING, demos: [SHOWN] });

      await user.click(screen.getByLabelText('a match shipped with the game to open'));

      await waitFor(() => expect(screen.getByText('le mat du PRD')).toBeInTheDocument());
      // ⚠️ **Les QUATRE**, comptés en rendant la page — *relecture passe 1,
      // constat 3* : le titre disait trois, et ⊞ « en faire un début de
      // partie » n'était déclaré nulle part. Elle le garde, parce qu'il
      // n'écrit rien sur elle : il enregistre sa position dans `match_start`.
      expect(screen.getAllByRole('button', { name: 'ne plus en faire une démonstration' })).toHaveLength(1);
      expect(screen.getAllByRole('button', { name: 'renommer' })).toHaveLength(1);
      expect(screen.getAllByRole('button', { name: 'en faire un début de partie' })).toHaveLength(1);
      expect(screen.getAllByRole('button', { name: 'supprimer cette partie' })).toHaveLength(1);
      // Et la partie livrée avec le jeu, dans la même fenêtre, n'en a aucun.
      expect(screen.getByText('le mat du §11')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'en faire une partie de démonstration' })).toBeNull();
    });

    /**
     * ⚠️ **Et le bouton de la carte 2 n'est PAS sur la carte 3** — relevé à
     * l'œil le 2026-12-06 : *« dans le card regarder une partie de
     * démonstration […] j'ai ce bouton "en faire une démonstration" ? »*. Les
     * deux cartes dessinent la même ligne pour la partie ouverte ; sans
     * garde, elle proposait de marquer une partie déjà marquée.
     */
    it('offers no marking on the card one only watches', async () => {
      const user = userEvent.setup();
      // ⚠️ **La réponse garde les mêmes listes** : sans ça, la réponse par
      // défaut remet les parties de `OPENING`, la carte 2 se redessine, et le
      // bouton qu'on cherche réapparaît pour une autre partie que celle-ci.
      answers = [{ matches: [], demos: [SHOWN] }];
      draw({ ...OPENING, matches: [], demos: [SHOWN] });

      // La démonstration s'ouvre depuis sa fenêtre : la carte 2 est vide,
      // donc rien n'est ouvert au départ.
      await user.click(screen.getByLabelText('a match shipped with the game to open'));
      await user.click(await screen.findByText('le mat du PRD'));

      await waitFor(() => expect(screen.getByRole('button', { name: 'rejouer' })).toBeInTheDocument());
      expect(screen.queryByRole('button', { name: /en faire une démonstration/ })).toBeNull();
    });

    it('is made playable again in one click', async () => {
      const user = userEvent.setup();
      draw({ ...OPENING, demos: [SHOWN] });

      await user.click(screen.getByLabelText('a match shipped with the game to open'));
      await user.click(await screen.findByRole('button', { name: 'ne plus en faire une démonstration' }));

      await waitFor(() => expect(asked.length).toBeGreaterThan(0));
      expect(asked[0]).toEqual([OLDER, 'undemo-game']);
    });
  });

  it('deletes once confirmed, and closes the match it just erased', async () => {
    const user = userEvent.setup();
    answers = [{ removed: NEWEST, matches: [{ id: OLDER, played: 1 }] }];
    draw();

    await user.click(screen.getByLabelText('a match to open'));
    await user.click((await screen.findAllByRole('button', { name: 'supprimer cette partie' }))[0] as HTMLElement);
    await user.click(await screen.findByRole('button', { name: 'supprimer pour de bon', hidden: true }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(1));
    expect(asked[0]).toEqual([NEWEST, 'delete-game']);
    // La page se rouvre sur ce qui reste, au lieu de dessiner une partie effacée.
    expect(asked[1]).toEqual([OLDER, 'show', 'board']);
  });

  it('says there is none when the disk is empty', () => {
    draw({ ...OPENING, matches: [] });

    // ⚠️ **La phrase entière, pas son préfixe** — relecture du 2026-10-27.
    // Elle disait « commencez-en une ci-dessus » et renvoyait à une carte
    // supprimée la veille ; corrigée, rien ne la tenait : la relecture a remis
    // l'ancienne mot pour mot, et les 2 186 tests sont restés verts. Lire
    // `/aucune pour l’instant/` ne voit que ce que les deux phrases ont en
    // commun. On lit donc **où l'on tape**, qui est tout l'enjeu de la 4.1.3.
    expect(screen.getByText(/tapez une ligne start-game dans le champ du bas/)).toBeInTheDocument();

    // ⚠️ **Elle dit « ci-dessus » de nouveau, et cette fois la carte existe**
    // *(2026-12-01)*. C'est ce que le test interdisait : une phrase qui
    // renvoie à un endroit vide. On ne l'interdit donc plus — on vérifie que
    // la carte dont elle parle est bien là.
    expect(screen.getByText('1 · Choisir un début de partie')).toBeInTheDocument();
  });
});

describe('the replay bar', () => {
  const replaying: Simulation = { ...OPENING, replay: { id: NEWEST, at: 2, played: 5 } };

  it('says where the replay stands', () => {
    draw(replaying);

    expect(screen.getByText(/coup 2 sur 5/)).toBeInTheDocument();
  });

  it.each([
    ['⇤ au début', ['replay', '--from', NEWEST]],
    ['← coup précédent', ['replay', 'back']],
    ['coup suivant →', ['replay', 'next']],
    ['à la fin ⇥', ['replay', 'end']],
  ])('sends “%s” with no id in front', async (name, words) => {
    const user = userEvent.setup();
    draw(replaying);

    await user.click(screen.getByRole('button', { name }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(words);
  });

  /**
   * ⚠️ **Le bouton « écrire toute la partie dans un fichier » est parti**
   * *(4.3.1)*, avec le verbe `full` qu'il appelait. Ce test est ce qui
   * l'empêche de revenir en silence.
   */
  it('offers no button that writes the match into a file', () => {
    draw(replaying);

    expect(screen.queryByRole('button', { name: /écrire toute la partie/ })).toBeNull();
  });

  it('greys back at the start, and next at the end', () => {
    const { unmount } = draw({ ...OPENING, replay: { id: NEWEST, at: 0, played: 5 } });
    expect(screen.getByRole('button', { name: '← coup précédent' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'coup suivant →' })).toBeEnabled();
    unmount();

    draw({ ...OPENING, replay: { id: NEWEST, at: 5, played: 5 } });
    expect(screen.getByRole('button', { name: 'coup suivant →' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'à la fin ⇥' })).toBeDisabled();
  });

  it('is not there at all when no replay is open', () => {
    draw();

    expect(screen.queryByText(/coup 2 sur/)).not.toBeInTheDocument();
  });

  /** **Les flèches du clavier**, et seulement hors des champs de saisie. */
  it('walks the replay with the arrow keys', async () => {
    const user = userEvent.setup();
    draw(replaying);

    await user.keyboard('{ArrowRight}');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['replay', 'next']);
  });

  it('leaves the arrows alone while a line is being typed', async () => {
    const user = userEvent.setup();
    draw(replaying);

    await user.click(screen.getByLabelText('a line to play'));
    await user.keyboard('{ArrowRight}{ArrowLeft}');

    expect(asked).toEqual([]);
  });
});

/**
 * **Une seule fenêtre** — *« tout se répète, c'est complètement stupide ????
 * pourquoi tu n'affiches pas tout dans la même fenêtre ??? »*, l'utilisateur,
 * le 2026-10-27.
 *
 * Il y en avait deux : un plateau redessiné en place, et le journal sous lui.
 * Mais **toute réponse de la commande porte déjà le plateau** — un `start-game`
 * comme un `endTurn` —, donc la page le redemandait et l'affichait une seconde
 * fois, à l'identique.
 */
describe('the one window of the simulation', () => {
  it('shows what came back once, and asks for no second board', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'A BOARD' }];
    draw();

    await type(user, 'lower endTurn');

    await waitFor(() => expect(screen.getByText('A BOARD')).toBeInTheDocument());
    // **Un seul appel** : c'est la ligne qui tenait la duplication.
    expect(asked).toEqual([[NEWEST, 'lower', 'endTurn']]);
    expect(screen.getAllByText('A BOARD')).toHaveLength(1);
  });

  it('piles the lines up, the newest last', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'FIRST BOARD' }, { text: 'SECOND BOARD' }];
    draw();

    await type(user, 'lower endTurn');
    await waitFor(() => expect(screen.getByText('FIRST BOARD')).toBeInTheDocument());
    await type(user, 'upper endTurn');

    await waitFor(() => expect(screen.getByText('SECOND BOARD')).toBeInTheDocument());
    // La précédente **reste**, on remonte pour la relire — c'est un terminal.
    expect(screen.getByText('FIRST BOARD')).toBeInTheDocument();
  });

  it('is not asked for again when the command could not take the line', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'unknown view: zzz', failed: true }];
    draw();

    await type(user, 'zzz');

    await waitFor(() => expect(screen.getByText('unknown view: zzz')).toBeInTheDocument());
    expect(asked).toHaveLength(1);
  });

  it('asks for nothing more when the match it erased was the last one', async () => {
    const user = userEvent.setup();
    answers = [{ removed: NEWEST, matches: [], text: `deleted ${NEWEST}` }];
    draw({ ...OPENING, matches: [{ id: NEWEST, played: 3 }] });

    await user.click(screen.getByLabelText('a match to open'));
    await user.click((await screen.findAllByRole('button', { name: 'supprimer cette partie' }))[0] as HTMLElement);
    await user.click(await screen.findByRole('button', { name: 'supprimer pour de bon', hidden: true }));

    await waitFor(() => expect(screen.getByText(`deleted ${NEWEST}`)).toBeInTheDocument());
    expect(asked).toHaveLength(1);
  });
});

describe('the journal on the simulation', () => {
  it('keeps what was typed beside what came back', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'first said' }, { text: 'a board' }];
    draw();

    await type(user, 'lower endTurn');

    await waitFor(() => expect(screen.getByText('first said')).toBeInTheDocument());
    expect(screen.getByText('> lower endTurn')).toBeInTheDocument();
  });

  /** Choisir une autre partie vide la fenêtre, puis **y dessine la sienne**. */
  it('is emptied when another match is chosen, and the new board drawn', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'the first said' }, { text: 'THE OTHER BOARD' }];
    draw();
    await type(user, 'lower endTurn');
    await waitFor(() => expect(screen.getByText('> lower endTurn')).toBeInTheDocument());

    await user.click(screen.getByLabelText('a match to open'));
    await user.click(await screen.findByText(/le mat du PRD/));

    await waitFor(() => expect(screen.getByText('THE OTHER BOARD')).toBeInTheDocument());
    expect(screen.queryByText('> lower endTurn')).not.toBeInTheDocument();
    expect(asked[1]).toEqual([OLDER, 'show', 'board']);
  });
});

/**
 * **Vider ce qu'on voit** — *« crée une fonction qui clear le card principal où
 * toutes les infos du jeu apparaissent »*, le 2026-10-26. Tranché le même
 * jour : **« Le journal ET le plateau »**.
 */
describe('emptying what is on screen', () => {
  it('clears the one window', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'A BOARD' }];
    draw();
    await type(user, 'lower endTurn');
    await waitFor(() => expect(screen.getByText('A BOARD')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'vider' }));

    expect(screen.queryByText('A BOARD')).not.toBeInTheDocument();
    expect(screen.getByText(/Choisissez une partie/)).toBeInTheDocument();
  });

  it('erases nothing: it asks the server for no line at all', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'A BOARD' }];
    draw();
    await type(user, 'lower endTurn');
    await waitFor(() => expect(screen.getByText('A BOARD')).toBeInTheDocument());
    const before = asked.length;

    await user.click(screen.getByRole('button', { name: 'vider' }));

    expect(asked).toHaveLength(before);
    // Et la partie reste ouverte : **l'invite du champ du bas** la nomme
    // toujours. ⚠️ Ce n'est pas la liste : depuis la 4.3.4 elle imprime
    // `rowSays`, qui porte en plus la date et les coups — relecture du
    // 2026-12-05, constat 12.
    expect(screen.getAllByText(new RegExp(`${CALLED(NEWEST)} >`)).length).toBeGreaterThan(0);
  });
});

/**
 * **Sauvegarder la position d'une partie** — *« où sauvegarde-t-on une nouvelle
 * position qu'on voudrait rajouter … comme checkmate-in-the-corner ? »*, le
 * 2026-10-26. Le verbe existait ; il fallait le taper.
 */
describe('keeping the position of a match', () => {
  it('sends the verb with the open match in front of it', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByLabelText('a match to open'));
    await user.click((await screen.findAllByRole('button', { name: 'en faire un début de partie' }))[0] as HTMLElement);
    await user.type(await screen.findByLabelText('a name to keep this position under'), 'mon-essai');
    await user.click(screen.getByRole('button', { name: 'enregistrer ce début de partie' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual([NEWEST, 'save-position', 'mon-essai']);
  });

  it('is not offered at all when no match is open', () => {
    draw({ ...OPENING, matches: [] });

    expect(screen.queryByRole('button', { name: 'en faire un début de partie' })).toBeNull();
  });

  /** Ce que le serveur répond revient dans la carte du haut, sans recharger. */
  it('shows the kept situation among the ones of the repository', async () => {
    const user = userEvent.setup();
    answers = [
      { positions: [...OPENING.positions, { name: 'mon-essai', wrong: 'not read here' }] },
      { text: 'A BOARD' },
    ];
    draw();

    await user.click(screen.getByLabelText('a match to open'));
    await user.click((await screen.findAllByRole('button', { name: 'en faire un début de partie' }))[0] as HTMLElement);
    await user.type(await screen.findByLabelText('a name to keep this position under'), 'mon-essai');
    await user.click(screen.getByRole('button', { name: 'enregistrer ce début de partie' }));

    // Elle remonte dans la liste des situations, sans recharger : chaque
    // réponse du serveur porte la liste entière.
    await user.click(await screen.findByLabelText('a situation to look at'));
    expect(await screen.findByText('mon-essai')).toBeInTheDocument();
  });
});

describe('the lines already typed', () => {
  it('come back with the up arrow, and go away with the down one', async () => {
    const user = userEvent.setup();
    draw();
    const input = screen.getByLabelText('a line to play');
    await type(user, 'lower endTurn');
    await type(user, 'show board');

    await user.type(input, '{ArrowUp}');
    expect(input).toHaveValue('show board');

    await user.type(input, '{ArrowUp}');
    expect(input).toHaveValue('lower endTurn');

    await user.type(input, '{ArrowDown}{ArrowDown}');
    expect(input).toHaveValue('');
  });

  it('stop at the first one', async () => {
    const user = userEvent.setup();
    draw();
    const input = screen.getByLabelText('a line to play');
    await type(user, 'lower endTurn');

    await user.type(input, '{ArrowUp}{ArrowUp}{ArrowUp}');

    expect(input).toHaveValue('lower endTurn');
  });

  it('do nothing before anything has been typed', async () => {
    const user = userEvent.setup();
    draw();
    const input = screen.getByLabelText('a line to play');

    await user.type(input, '{ArrowUp}');

    expect(input).toHaveValue('');
  });
});

describe('the memo of the commands', () => {
  /**
   * **Les deux cartes du mémo sont repliées au départ** *(2026-12-06)* : elles
   * sont passées en tête de page, et ouvertes elles repousseraient le jeu
   * hors de l'écran. On les déplie donc avant de cliquer quoi que ce soit
   * dedans.
   */
  const unfoldMemo = async (user: ReturnType<typeof userEvent.setup>, title: string): Promise<void> => {
    await user.click(screen.getByRole('button', { name: new RegExp(title) }));
  };

  /** *« j'ai pas envie de me rappeler exactement ce qu'il faut taper »* */
  it('unfolds a verb, and clicking its example fills the line', async () => {
    const user = userEvent.setup();
    draw();

    await unfoldMemo(user, 'Les commandes');
    await user.click(screen.getByRole('button', { name: 'show' }));
    await user.click(await screen.findByRole('button', { name: '<match> show board' }));

    // ⚠️ **Sans son `<match>` de tête** : la page met l'identifiant devant
    // elle-même, et l'exemple posé tel quel repartait en double. Neuf des
    // quinze exemples étaient dans ce cas — trouvé le 2026-10-26.
    expect(screen.getByLabelText('a line to play')).toHaveValue('show board');
  });

  /** Et la ligne ainsi posée part **vraiment** avec un seul identifiant devant. */
  it('poses an example that the line then sends whole', async () => {
    const user = userEvent.setup();
    draw();

    await unfoldMemo(user, 'Les commandes');
    await user.click(screen.getByRole('button', { name: 'show' }));
    await user.click(await screen.findByRole('button', { name: '<match> show board' }));
    await user.type(screen.getByLabelText('a line to play'), '{Enter}');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual([NEWEST, 'show', 'board']);
  });

  /**
   * **Et les deux verbes qui commencent une partie se cliquent comme les
   * autres**, depuis le 2026-10-27 : il n'y a plus qu'un champ, donc plus de
   * verbe qui se tape ailleurs. C'est même la façon de commencer une partie
   * sans retaper une position à la main.
   */
  it('lets the beginning verbs be clicked too', async () => {
    const user = userEvent.setup();
    draw();

    await unfoldMemo(user, 'Les commandes');
    await user.click(screen.getByRole('button', { name: /^start-game-from/ }));
    await user.click(await screen.findByRole('button', { name: 'start-game-from checkmate-in-the-corner' }));

    expect(screen.getByLabelText('a line to play')).toHaveValue('start-game-from checkmate-in-the-corner');
  });

  /** Un verbe du rejeu se recopie **avec son `replay` devant** : c'est la syntaxe de la page. */
  it('puts replay in front of a replay example', async () => {
    const user = userEvent.setup();
    draw();

    // Le dépliant et son exemple portent le même texte : le second est l'exemple.
    await unfoldMemo(user, 'Les commandes');
    await user.click(screen.getAllByRole('button', { name: 'replay next' })[0] as HTMLElement);
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'replay next' })).toHaveLength(2));
    await user.click(screen.getAllByRole('button', { name: 'replay next' })[1] as HTMLElement);

    expect(screen.getByLabelText('a line to play')).toHaveValue('replay next');
  });

  it('lists the eighteen lists of the engine, and says how many words they hold', () => {
    draw();

    // ⚠️ **Dix-huit depuis la story 4.7**, qui a ajouté les deux mots réservés
    // d'une couleur. Le compte n'est **pas** recopié dans la page : elle le
    // calcule sur `ENGINE_WORDS`, et c'est ce test qui dit lequel on attend.
    expect(screen.getByText(/18 listes · 183 mots/)).toBeInTheDocument();
  });
});

/**
 * **La page ne nomme aucun mot du jeu** — critère de la story 4.1.1, et il
 * n'était tenu par rien (relecture, constat 10).
 *
 * ⚠️ **Les six fichiers, pas un seul.** La page a été découpée à la 4.1.3 : si
 * ce test ne lisait que `screen.tsx`, la garantie se serait évaporée en
 * silence au premier découpage.
 *
 * ⚠️ **Et c'est le mémo qui AFFICHE ces mots** — c'est précisément pour ça
 * qu'il les reçoit en données et n'en écrit aucun dans sa source.
 */
describe('the words the page is not allowed to know', () => {
  /**
   * **Tous les fichiers des deux écrans, LUS SUR LE DISQUE** — jamais une liste
   * écrite à la main.
   *
   * ⚠️ **La liste à la main a été trouvée incomplète DEUX fois** : à la
   * relecture du 2026-11-12 *(story 4.1.6.1, constat 6)*, qui y a ajouté deux
   * fichiers neufs, et à celle du 2026-12-03 *(4.3.1, passe 4, constat 33)*,
   * où `where.tsx` manquait — un fichier que `screen.tsx` importe, et dans
   * lequel une phrase fausse passait sous les deux garde-fous. **Une liste
   * écrite à la main rouille à chaque découpage de composant.**
   */
  const FOLDERS = [
    'apps/web/components/simulation',
    'apps/web/components/cards',
    'apps/web/app/simulation',
    'apps/web/app/cards',
  ];

  const FILES = FOLDERS.flatMap((folder) =>
    readdirSync(join(process.cwd(), folder))
      .filter((one) => one.endsWith('.tsx'))
      .map((one) => `${folder}/${one}`),
  );

  const code = (path: string): string =>
    readFileSync(join(process.cwd(), path), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');

  it.each(FILES)('names no camp, no phase and no action of the engine: %s', (path) => {
    const source = code(path);
    for (const word of [
      'lower',
      'upper',
      'hero',
      'endTurn',
      'consecrate',
      'checkmate',
      'crystal',
      'minion',
      'consecrating',
      'discarding',
    ]) {
      expect(source, `${path} names « ${word} »`).not.toContain(word);
    }
  });

  it('reads every file of the two screens, which no hand-written list did', () => {
    // Le compte se **mesure** : un fichier neuf entre tout seul, et le jour où
    // un écran perd un composant, ce nombre baisse et il faut venir le dire.
    expect(FILES).toHaveLength(13);
    // ⚠️ **Celui qui manquait**, et que `screen.tsx` importe.
    expect(FILES).toContain('apps/web/components/simulation/where.tsx');
  });

  it('still carries its prompts', () => {
    const all = FILES.map(code).join('\n');
    // Elles existent — le test ci-dessus passerait aussi si on les supprimait.
    expect(all.match(/placeholder=/g)).toHaveLength(6);
  });

  /**
   * ⚠️ **Et aucun mot du temps des fichiers** — story 4.3.1, relecture passe 3,
   * constats 23 et 24.
   *
   * Les deux fenêtres qui demandent confirmation avant d'effacer promettaient
   * au joueur des choses **fausses** : « son fichier s'en va », « son dossier
   * entier s'en va », et — le pire — « le dossier est commité, donc git la
   * ramène », qui lui disait que son geste était réversible. Une partie et un
   * début de partie sont des **lignes de la base** ; rien ne les ramène.
   *
   * Le mémo de la page, lui, avait été corrigé : le joueur lisait les deux
   * versions dans le même écran.
   */
  const NEVER_SAID = ['dossier', 'git ', 'commité', 'commitée', 'match.json', 'positions/', 'replays/'];

  it.each(FILES)('promises nothing of the days of files: %s', (path) => {
    const source = code(path);
    // ⚠️ **Pas `.json` tout court** : `said.json()` est la lecture d'une
    // réponse HTTP, et elle n'a rien à voir avec un fichier.
    // ⚠️ **`fichier` n'est refusé que sur les fichiers de la simulation**
    // *(passe 4, constat 33)*. Le relecteur a remis « Son **fichier** s'en
    // va » — la première des trois phrases fausses — et **aucun test n'a
    // rougi** : le mot manquait. Mais l'index des cartes, lui, montre pour de
    // vrai **le fichier d'une carte**, qui existe et n'a pas bougé : le lui
    // interdire serait lui faire mentir dans l'autre sens.
    const forbidden = path.includes('/simulation')
      ? [...NEVER_SAID, 'fichier']
      : NEVER_SAID;
    for (const word of forbidden) {
      expect(source, `${path} dit « ${word} » au joueur`).not.toContain(word);
    }
  });
});

// --------------------------------------------------------------- story 4.1.7

/**
 * **Deux cartes, jamais une liste mélangée** — demandé en ces mots le
 * 2026-10-28 : *« attention la simulation dans l'interface doit faire la
 * différence entre "Vos parties" et les replay prêts à jouer »*.
 */
describe('the two lists of matches', () => {
  it('draws one card for yours and one for the repository, each with its own words', () => {
    draw();

    expect(screen.getByText('2 · Jouer vos parties')).toBeInTheDocument();
    expect(screen.getByText(/Une partie commencée ici se continue dans le terminal/)).toBeInTheDocument();
    expect(screen.getByText('3 · Regarder une partie de démonstration')).toBeInTheDocument();
    // ⚠️ **La phrase ENTIÈRE** *(relecture passe 2, constat 11)* : le motif
    // s'arrêtait à « Vous les regardez coup par coup », donc la queue — celle
    // qui dit au joueur ce que la carte contient depuis la 4.3.3 — pouvait
    // être cassée sans qu'un test rougisse. Mesuré : 0 rouge.
    expect(
      screen.getByText(
        'Vous les regardez coup par coup, du premier au dernier, et personne n’y joue : celles que le jeu livre, jamais ; celles que vous avez marquées, tant qu’elles le sont.',
      ),
    ).toBeInTheDocument();
    // Deux listes déroulantes, chacune avec son étiquette : une étiquette
    // partagée en désignerait deux, et plus rien ne pourrait cliquer l'une.
    expect(screen.getByLabelText('a match to open')).toBeInTheDocument();
    expect(screen.getByLabelText('a match shipped with the game to open')).toBeInTheDocument();
  });

  /**
   * **Une référence se rejoue, et ne s'écrit pas.** Les deux boutons qui
   * écriraient la partie — renommer, supprimer — ne sont pas dessinés du tout :
   * la porte du paquet les refuserait, et montrer un bouton qui sera refusé est
   * une promesse qu'on ne tient pas.
   */
  it('offers no renaming and no deleting on a match shipped with the game', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByLabelText('a match shipped with the game to open'));
    await user.click(await screen.findByText(/le mat du §11/));

    await waitFor(() => expect(screen.getByRole('button', { name: 'rejouer' })).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'renommer' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'supprimer cette partie' })).not.toBeInTheDocument();
    // ⚠️ **Et en faire un début de partie non plus** *(2026-12-01)*. Le bouton
    // y était ; l'utilisateur a demandé à quoi il servait sur une partie qu'on
    // ne joue pas, et la réponse était : à rien de lisible.
    expect(screen.queryByRole('button', { name: 'en faire un début de partie' })).not.toBeInTheDocument();
  });

  it('replays a reference by its name, with no id in front', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByLabelText('a match shipped with the game to open'));
    await user.click(await screen.findByText(/le mat du §11/));
    await waitFor(() => expect(screen.getByRole('button', { name: 'rejouer' })).toBeInTheDocument());
    asked = [];
    await user.click(screen.getByRole('button', { name: 'rejouer' }));

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual(['replay', '--from', REFERENCE]);
  });

  it('says nothing is in the repository when the folder ships none', () => {
    draw({ ...OPENING, shipped: [] });

    expect(screen.getAllByText('Il n’y en a aucune.')[0] as HTMLElement).toBeInTheDocument();
  });

  /** **La barre du rejeu dit de quel groupe la partie vient** : les deux se ressemblent. */
  it('names the group the replayed match comes from', () => {
    draw({ ...OPENING, replay: { id: REFERENCE, at: 3, played: 54 } });

    expect(screen.getByText(/une partie livrée avec le jeu/)).toBeInTheDocument();
  });

  it('and says it is one of yours when it is', () => {
    draw({ ...OPENING, replay: { id: NEWEST, at: 1, played: 3 } });

    expect(screen.getByText(/une des vôtres/)).toBeInTheDocument();
  });
});

// --------------------------------------------------------------- story 4.1.5

/**
 * **Les cartes en jeu, en pastilles qu'on clique** — demandé le 2026-10-28 :
 * *« rajouter un lien par carte dans l'affichage (ou on voir snare, bolt etc)
 * qui ouvre une popup et affiche les caractéristiques de la carte »*.
 */
describe('the cards each camp holds, on the page', () => {
  const HELD: Simulation['inHand'] = {
    id: NEWEST,
    sides: {
      lower: { hand: ['snare', 'bolt'], deck: ['archer'] },
      upper: { hand: [], deck: [] },
    },
  };

  it('draws no panel at all before a line has been answered', () => {
    draw();

    expect(screen.queryByRole('button', { name: /Les cartes en jeu/ })).not.toBeInTheDocument();
  });

  it('names every card of both camps, and says which match they belong to', async () => {
    draw({ ...OPENING, inHand: HELD });

    expect(screen.getByRole('button', { name: /Les cartes en jeu/ })).toBeInTheDocument();
    // **Par leur nom, et dans le panneau** : un compte ne se clique pas, et
    // c'est tout le propos.
    const user = userEvent.setup();
    await unfoldCards(user);
    const panel = within(screen.getByLabelText('the cards in play'));
    expect(panel.getByRole('button', { name: 'snare' })).toBeInTheDocument();
    expect(panel.getByRole('button', { name: 'bolt' })).toBeInTheDocument();
    expect(panel.getByRole('button', { name: 'archer' })).toBeInTheDocument();
    // Et il dit de quelle partie il parle — un rejeu ne parle pas de celle que
    // la page a ouverte. **Dans le panneau**, pas n'importe où : la liste des
    // parties affiche le même identifiant de son côté.
    expect(document.querySelector('[data-slot="in-hand-match"]')?.textContent).toBe(CALLED(NEWEST));
  });

  /**
   * ⚠️ **Le panneau vient des DONNÉES, jamais du texte imprimé.** Ici le texte
   * de la réponse ne nomme aucune carte, et les pastilles sont là quand même :
   * c'est exactement ce qu'une page qui lirait la chaîne ne pourrait pas faire.
   */
  it('shows them although the answered text names no card at all', async () => {
    draw({ ...OPENING, text: 'said', inHand: HELD });

    const user = userEvent.setup();
    await unfoldCards(user);
    expect(screen.getByRole('button', { name: 'snare' })).toBeInTheDocument();
  });

  it('opens the card of a pill, with the json of its file', async () => {
    const user = userEvent.setup();
    draw({ ...OPENING, inHand: HELD });

    await unfoldCards(user);
    await user.click(screen.getByRole('button', { name: 'snare' }));

    // Le fichier du dépôt, pas un corps inventé ici : la carte vient du
    // catalogue que la page a reçu.
    const json = jsonOf((CARDS.find((one) => one.card.id === 'snare') as { card: Card }).card);
    expect(await screen.findByText(/"killer"/)).toBeInTheDocument();
    expect(json).toContain('"killer"');
    expect(screen.getByRole('button', { name: 'copy snare' })).toBeInTheDocument();
  });

  /**
   * **La fenêtre montre la carte écrite pour un joueur** — story 4.1.6.1, et
   * *rien* ne le tenait : supprimer toutes les phrases de la fenêtre passait à
   * **0 rouge** *(relecture du 2026-11-12, constat 2 — bloquant)*. C'est
   * pourtant l'écran que l'utilisateur a nommé le premier, le 2026-10-28.
   */
  it('reads the card of a pill for a player, sentences and all', async () => {
    const user = userEvent.setup();
    draw({ ...OPENING, inHand: HELD });

    await unfoldCards(user);
    await user.click(screen.getByRole('button', { name: 'snare' }));

    // Le nom traduit, pas l'identifiant : `snare` → « Piège ».
    expect(await screen.findByRole('heading', { name: 'Piège' })).toBeInTheDocument();
    // Et une phrase entière, celle que le fichier du paquet rend.
    expect(screen.getByText('2 cristaux blancs')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Cette case reçoit un piège qui tue le premier minion ennemi qui y entre.',
      ),
    ).toBeInTheDocument();
  });

  /**
   * **Et elle porte le sélecteur de langue** — *« le but étant de pouvoir
   * basculer dans différentes langues »*, le 2026-11-12. Le perdre passait
   * aussi à 0 rouge.
   */
  it('switches the language of that card without leaving the window', async () => {
    const user = userEvent.setup();
    draw({ ...OPENING, inHand: HELD });

    await unfoldCards(user);
    await user.click(screen.getByRole('button', { name: 'snare' }));
    await user.click(screen.getByRole('button', { name: 'English' }));

    expect(await screen.findByRole('heading', { name: 'Snare' })).toBeInTheDocument();
    expect(screen.getByText('2 white crystals')).toBeInTheDocument();
    expect(screen.queryByText('2 cristaux blancs')).not.toBeInTheDocument();
  });

  /**
   * **Une carte qui en invoque une autre dit ses dégâts et son armure** —
   * story 4.6, décisions G et H.
   *
   * ⚠️ **Rien ne tenait ça**, et aucun garde-fou du dépôt ne pouvait le voir :
   * la liste des cartes que ce panneau passe au lecteur est dans un `.tsx`,
   * donc **hors de la couverture**, et le troisième paramètre est facultatif —
   * le retirer laissait le compilateur et le lint muets, à **0 rouge**
   * *(relecture du 2026-12-09, constat 21)*.
   *
   * L'Animation nomme l'Arbre, qui est une carte à part : sans la liste, la
   * fenêtre s'ouvre et **cette ligne manque**.
   */
  it('reads the stats of the creature a card summons, which lives on another card', async () => {
    const user = userEvent.setup();
    draw({ ...OPENING, inHand: { id: NEWEST, sides: { lower: { hand: ['awaken'], deck: [] }, upper: { hand: [], deck: [] } } } });

    await unfoldCards(user);
    await user.click(screen.getByRole('button', { name: 'awaken' }));

    // ⚠️ **En français**, qui est la langue de départ des deux écrans —
    // `STARTS_IN`, dans `lib/language.ts`. J'avais écrit ici que « ce panneau
    // ouvre une carte en anglais » : **c'était un faux diagnostic**, et la
    // relecture l'a mesuré *(constat 27)*. L'anglais venait d'un test joué
    // avant celui-ci, qui laissait son choix dans `localStorage` ; le
    // `beforeEach` l'efface maintenant.
    expect(await screen.findByText('Chaque Arbre a 3 dégâts et 3 jetons d’armure.')).toBeInTheDocument();
  });

  it('writes a dash where a camp holds nothing', async () => {
    draw({ ...OPENING, inHand: HELD });

    // Le camp haut n'a ni main ni pioche : deux tirets, et aucune pastille.
    const user = userEvent.setup();
    await unfoldCards(user);
    const panel = within(screen.getByLabelText('the cards in play'));
    expect(panel.getAllByText('—')).toHaveLength(2);
    // Le cas témoin : le camp bas, lui, en a trois.
    expect(panel.getAllByRole('button')).toHaveLength(3);
  });

  /**
   * ⚠️ **Quelle rangée porte quelle liste** — relecture du 2026-10-31,
   * constat 6.
   *
   * Les quatre tests ci-dessus cherchaient les pastilles dans **tout** le
   * panneau. Échanger la main et la pioche y garde exactement les mêmes
   * boutons, donc aucun ne rougissait : *« une inversion des deux rangées
   * partirait en production sans qu'un test bronche »*. Celui-ci lit **une
   * rangée à la fois**, par son nom.
   */
  it('puts the hand in the hand row and the deck in the deck row, camp by camp', async () => {
    draw({ ...OPENING, inHand: HELD });

    // **Par le mot qu'on lit**, pas par la liste : une étiquette tirée de la
    // donnée suivrait l'échange et resterait juste — mesuré, 0 rouge.
    const row = (named: string) => within(screen.getByLabelText(named));

    const user = userEvent.setup();
    await unfoldCards(user);
    expect(row('lower main').getAllByRole('button').map((one) => one.textContent)).toEqual([
      'snare',
      'bolt',
    ]);
    expect(row('lower pioche').getAllByRole('button').map((one) => one.textContent)).toEqual(['archer']);
    // Le cas témoin : le camp vide porte un tiret dans chacune de ses deux
    // rangées, et aucune pastille.
    expect(row('upper main').queryAllByRole('button')).toEqual([]);
    expect(row('upper main').getByText('—')).toBeInTheDocument();
    expect(row('upper pioche').getByText('—')).toBeInTheDocument();
  });
});

/**
 * **Le panneau suit la partie que la page montre** — relecture du 2026-10-31,
 * constats 3 et 4.
 *
 * `draw()` n'alimentait que le journal : le panneau n'apparaissait pas tant
 * qu'on n'avait pas **tapé** une ligne, et passer d'une partie à l'autre par la
 * liste le laissait sur la précédente, **avec son étiquette**.
 */
describe('the cards panel, as one moves from match to match', () => {
  const OF_NEWEST: Simulation['inHand'] = {
    id: NEWEST,
    sides: { lower: { hand: ['snare'], deck: [] }, upper: { hand: [], deck: [] } },
  };
  const OF_OLDER: Simulation['inHand'] = {
    id: OLDER,
    sides: { lower: { hand: ['bolt'], deck: [] }, upper: { hand: [], deck: [] } },
  };

  /**
   * **Choisir une partie suffit** : c'est un clic, et le critère de fin de la
   * story dit *« visibles sans rien taper »*.
   */
  it('appears as soon as a match is chosen, with nothing typed', async () => {
    const user = userEvent.setup();
    draw();

    expect(screen.queryByRole('button', { name: /Les cartes en jeu/ })).not.toBeInTheDocument();

    answers = [{ inHand: OF_NEWEST }];
    await user.click(screen.getByLabelText('a match to open'));
    await user.click(await screen.findByText(/le mat du PRD/));

    await waitFor(() => expect(screen.getByRole('button', { name: /Les cartes en jeu/ })).toBeInTheDocument());
    await unfoldCards(user);
    expect(within(screen.getByLabelText('lower main')).getByRole('button').textContent).toBe('snare');
  });

  /**
   * ⚠️ **Et il ne reste pas sur la précédente.** C'est ce que le champ `id` de
   * `HeldInMatch` devait empêcher : l'étiquette était juste, et elle nommait la
   * mauvaise partie.
   */
  it('follows the match one switches to, cards and label together', async () => {
    const user = userEvent.setup();
    draw({ ...OPENING, inHand: OF_NEWEST });

    expect(document.querySelector('[data-slot="in-hand-match"]')?.textContent).toBe(CALLED(NEWEST));

    answers = [{ inHand: OF_OLDER }];
    await user.click(screen.getByLabelText('a match to open'));
    await user.click(await screen.findByText(/le mat du PRD/));

    await waitFor(() =>
      expect(document.querySelector('[data-slot="in-hand-match"]')?.textContent).toBe('le mat du PRD'),
    );
    await unfoldCards(user);
    expect(within(screen.getByLabelText('lower main')).getByRole('button').textContent).toBe('bolt');
  });
});

/**
 * **L'environnement de la base, choisi depuis la page** — story 4.2.2,
 * réduite le 2026-12-01.
 *
 * ⚠️ **Il n'y a plus de choix entre les fichiers et la base** : l'utilisateur
 * l'a retiré, parce qu'il ne déplaçait qu'une chose sur trois. La page écrit
 * toujours dans la base, et ce qui reste à choisir est l'environnement.
 *
 * Ce que ces tests regardent, c'est **ce qui PART**. Ouvrir la base est le
 * travail de la route, sur le serveur, avec une clé qui ne descend pas
 * jusqu'ici : le navigateur n'envoie que deux mots.
 */
describe('where the page says its matches are kept', () => {
  it('names the environment it is showing, with every line', async () => {
    const user = userEvent.setup();
    draw();

    await type(user, 'lower endTurn');

    await waitFor(() => expect(sent.length).toBeGreaterThan(0));
    expect(sent.at(-1)?.scope).toBe('local');
  });

  it('asks the state again as soon as the environment changes, and says so in the pane', async () => {
    const user = userEvent.setup();
    draw();

    await user.selectOptions(screen.getByLabelText('--scope'), 'prod');

    await waitFor(() => expect(sent.at(-1)?.scope).toBe('prod'));
    expect(sent.at(-1)?.scope).toBe('prod');
    expect(screen.getByText(/> --scope prod$/)).toBeInTheDocument();
  });

  it('keeps sending the environment with every single line', async () => {
    const user = userEvent.setup();
    draw();

    await user.selectOptions(screen.getByLabelText('--scope'), 'prod');
    // **Un verbe qui ne veut pas d'identifiant** : changer d'environnement
    // referme la partie ouverte, puisque la liste n'est plus la même.
    await type(user, 'start-game d1:king@lower/hero d8:queen@upper/hero');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    // ⚠️ **À CHAQUE appel** : le choix voyage, il n'est rangé nulle part.
    expect(sent.at(-1)?.scope).toBe('prod');
    expect(sent.filter((one) => one.scope === 'prod').length).toBeGreaterThan(1);
  });

  it('closes the open match when the environment changes, because the list is not the same one', async () => {
    const user = userEvent.setup();
    draw();
    answers = [{ matches: [], where: 'the database — prod' }];

    await user.selectOptions(screen.getByLabelText('--scope'), 'prod');

    await waitFor(() => expect(screen.getAllByText('the database — prod').length).toBeGreaterThan(0));
  });

  it('shows the refusal in the pane when the environment is refused', async () => {
    const user = userEvent.setup();
    draw();
    answers = [{ failed: true, text: 'staging is not store: pick local or prod' }];

    await user.selectOptions(screen.getByLabelText('--scope'), 'prod');

    await waitFor(() => expect(screen.getByText('staging is not store: pick local or prod')).toBeInTheDocument());
  });
});
