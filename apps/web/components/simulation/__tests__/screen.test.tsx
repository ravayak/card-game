// @vitest-environment happy-dom
/**
 * **What the page does on its own, and that nothing else holds** — 4.1.1,
 * redone in 4.1.3.
 *
 * `lib/simulation.ts` is proven on the server, verb by verb, and so is the
 * package. This file does not do that work again: it holds what the **page**
 * adds, and that does not exist in the terminal.
 *
 * | What it adds | Why it is not in the terminal |
 * |---|---|
 * | the identifier is put **in front of every line typed** | an `npm run match` is a fresh process, it remembers nothing |
 * | everything fits in **a single window**, which follows the bottom | a terminal already does that, and it is all it does |
 * | the lines typed **come back** — up arrow | it is the shell that does it, not the command |
 * | **buttons** that write the line for you | there is no button in a terminal |
 *
 * ⚠️ **The server is replaced here**, by a `fetch` that notes what it is sent.
 * So what we check is **what the page asks for**, word for word — and that is
 * precisely what no test of the server can see.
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
 * **What the screen writes for a match without a name** — its short
 * identifier, not the thirty-six characters *(review of 2026-12-05, finding
 * 11: an `asClock` could only read the old clock identifier and gave back a
 * raw `uuid`)*. `titleOf` is the only maker of that sentence, and it is the
 * one both the page and these tests read.
 */
const CALLED = (id: string): string => titleOf({ id, played: 0 });
/** The reference match the repository ships — story 4.1.7. */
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

/** Everything the page has sent, in order. */
let asked: (readonly string[])[] = [];
/**
 * **Where the page said the matches are kept**, on every call (4.2.2) — the
 * address asked for, and the two words of the choice.
 */
let sent: { url: string; store?: string; scope?: string }[] = [];
/** What the fake server answers: filled in by each test that needs it. */
let answers: Partial<Simulation>[] = [];
/**
 * **How many milliseconds each answer takes to arrive** *(review of
 * 2026-12-05, finding 3)*.
 *
 * Zero by default: everything arrives in order, and that is the easy case. A
 * test that sends **several** lines needs the hard case — the first answer
 * arriving after the second — without which it cannot see a page that does not
 * wait for what it asked for.
 */
let lateness: number[] = [];

beforeEach(() => {
  asked = [];
  sent = [];
  answers = [];
  lateness = [];
  /**
   * ⚠️ **The chosen language is kept in `localStorage`**, and it leaked from
   * one test to the next *(review of 2026-12-09, finding 27)*. The test that
   * clicks `English` left `'en'` behind it, so every test played **after** it
   * opened its cards in English — and the same test played **alone** opened
   * them in French.
   *
   * ⚠️ **`vitest.setup.ts` now does it for the WHOLE suite**, at the user's
   * request of 2026-12-09: three files suffered from the same leak, and a
   * clean-up file by file cures that one file while leaving the next one ill.
   * This line stays, and that is on purpose: it keeps this file standing if
   * somebody touches the shared setting.
   */
  localStorage.clear();
  vi.stubGlobal('fetch', (url: string, init?: { body: string }) => {
    // **With no body, it is the state being asked for again** — the page is
    // moving elsewhere.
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
 * **The catalogue the page receives** (4.1.5) — the repository's, not an
 * invented list: the pills of the hand open a real card, and a body made up
 * here would not prove that a card of the repository opens.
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
 * **The cards panel starts folded** *(2026-12-01)*. It took up half the screen
 * above what we were looking at. So the tests that read its pills open it
 * first.
 */
const unfoldCards = async (user: ReturnType<typeof userEvent.setup>): Promise<void> => {
  await user.click(screen.getByRole('button', { name: /Les cartes en jeu/ }));
};

describe('the line typed on the simulation', () => {
  /**
   * **The rule of story 3.8.4 holds word for word** — *« `match` ne devine
   * jamais de quelle partie on parle. On le lui dit, à chaque commande. »*
   * It is the page that says it.
   */
  it('goes out with the open match in front of it', async () => {
    const user = userEvent.setup();
    draw();

    await type(user, 'lower consecrate:white');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    expect(asked[0]).toEqual([NEWEST, 'lower', 'consecrate:white']);
  });

  /**
   * ### ⚠️ The replay verbs **typed**, and not clicked — hand-run of 2026-10-25
   *
   * The defect only a hand-run found: the line typed put the identifier in
   * front, so `replay --from <match>` went out as
   * `<match> replay --from <match>` and answered *« not a side: replay »*.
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
   * ### ⚠️ **The bottom line begins the matches** — hand-run of 2026-10-27
   *
   * It had stopped beginning them the day before: a field of its own took
   * them. The user had that field removed — *« vire cet input … quand on
   * démarre une partie on la démarre en tapant toute la commande et non pas
   * seulement "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" dans l'input
   * en faisant "sauter" le start !!!! On garde qu'un seul input »*. One field
   * is left, and it takes everything.
   *
   * ⚠️ **And the quotes keep their spaces** — hand-run of 2026-10-25. Cut on
   * the blanks, the second piece of a position would land where the command
   * expects the side that opens.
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
 * **The saved situations** — the « Commencer une partie » card went on
 * 2026-10-27, this one replaces it. It **begins nothing**: it says what is at
 * hand, writes the line into the bottom field, and leaves the user to send it.
 */
describe('the situations kept in the repository', () => {
  /**
   * ⚠️ **Found at the hand-run of 2026-12-04.** Erasing the chosen start of a
   * match left the section **empty** — no filled list any more, no button —
   * while others were still there, and the page had to be reloaded. It now
   * falls back on the first of those that are left.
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
    // **Nothing went out**: it is the user's finger that sends.
    expect(asked).toEqual([]);
  });

  /** What a situation holds is **counted from its file**, never written in it. */
  it('says what a kept situation holds, counted from the file', async () => {
    draw();

    expect(screen.getByText(/1 lower · 1 upper/)).toBeInTheDocument();
    expect(screen.getByText(/2 cartes lower/)).toBeInTheDocument();
  });

  /** An unreadable situation **does not bring the page down**: it says why. */
  it('shows why an unreadable one cannot be read', () => {
    draw({ ...OPENING, positions: [{ name: 'broken', wrong: 'broken.json is not a position' }] });

    expect(screen.getByText('broken.json is not a position')).toBeInTheDocument();
  });

  it('says there is none when none is kept', () => {
    draw({ ...OPENING, positions: [] });

    expect(screen.getByText(/Ouvrez une partie en cours/)).toBeInTheDocument();
  });

  /**
   * ### ⚠️ **One can be erased** — and the user went back on his own decision
   *
   * On 2026-10-25 he answered *« non — git s'en occupe »*. On 2026-10-27,
   * after use: *« une liste déroulante qu'on doit également pouvoir
   * supprimer »*. Both sentences are in the story, appendix 3.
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
  /** *« c'est quoi les dates ? »* — the name first, the readable identifier under it. */
  /**
   * ⚠️ **The identifier is no longer written under the list** *(2026-12-01)*.
   * `mate-in-nine` was shown there, and the user had to say it twice: an
   * identifier is not a name, and it taught nothing to whoever was looking.
   * What the list shows is **the free name**, or the time for a match that has
   * none.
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

  /** A match with zero moves **is not replayed**, and the button says so. */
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

  /** **Nothing is deleted without saying so**: the confirmation names the match and its moves. */
  it('asks before deleting, naming the match and how far it was played', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByLabelText('a match to open'));
    await user.click((await screen.findAllByRole('button', { name: 'supprimer cette partie' }))[0] as HTMLElement);

    // ⚠️ **The question names WHAT IT erases** *(4.3.2, review pass 2,
    // finding 22)*: it said « Supprimer « x » ? », without saying of what,
    // where its twin in section 1 says « le début de partie ». Pinned here
    // because nothing held the correction: put back wrong, the 102 tests of
    // the file stayed green.
    await waitFor(() => expect(screen.getByText(`Supprimer la partie « ${CALLED(NEWEST)} » ?`)).toBeInTheDocument());
    expect(screen.getByText(new RegExp(`3 coups · ${NEWEST}`))).toBeInTheDocument();
    // Nothing went out until it was confirmed.
    expect(asked).toEqual([]);
  });

  /**
   * ### ⚠️ The window of all your matches — story 4.3.4
   *
   * ⛔ **Nothing held it** *(review of 2026-12-05, finding 3)*. Only
   * `aboutToErase` was held, in `lib/`, and it is the heart of the story: tick
   * several matches, a single confirmation that names them, and all of them
   * go. The three promises are here.
   */
  describe('the window that holds every match', () => {
    const THIRD = '2026-10-23T08-00-00-000Z';
    const THREE: Simulation = {
      ...OPENING,
      matches: [{ id: NEWEST, played: 3 }, { id: OLDER, played: 1, name: 'le mat du PRD' }, { id: THIRD, played: 0 }],
    };

    /** Opens the window and ticks the two matches that are not open. */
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

      // The button COUNTS what is ticked, and the plural is that of « partie ».
      const erase = await screen.findByRole('button', { name: 'supprimer 2 parties' });
      // And the confirmation **names them**, one per line: a count would not
      // say which ones, and a box ticked by mistake would never be seen.
      await user.click(erase);
      // ⚠️ **Read on the element, not through its text**: `getByText` flattens
      // the line breaks, and « one per line » is exactly what we are checking.
      const says = await waitFor(() => {
        const found = document.querySelector('[data-slot="alert-dialog-description"]');
        expect(found).not.toBeNull();
        return found as HTMLElement;
      });
      expect(says.textContent?.split('\n')).toEqual([
        `le mat du PRD · ${OLDER.slice(0, 13)} · 1 coup`,
        `${THIRD.slice(0, 13)} · 0 coups`,
      ]);
      // Nothing went out until it was confirmed.
      expect(asked).toEqual([]);

      await user.click(await screen.findByRole('button', { name: 'supprimer pour de bon', hidden: true }));

      // **One line per match, in order, and no new verb.**
      await waitFor(() => expect(asked).toHaveLength(2));
      expect(asked[0]).toEqual([OLDER, 'delete-game']);
      expect(asked[1]).toEqual([THIRD, 'delete-game']);
    });

    /**
     * ⚠️ **And the page no longer shows what it has just erased.** The lines
     * went out without being waited for, so the last answer to arrive
     * overwrote the others and the list kept dead matches. Broken — the
     * `await` removed from the loop — this test goes red on its own.
     */
    it('shows none of the matches it has just erased', async () => {
      const user = userEvent.setup();
      // ⚠️ **The first answer arrives AFTER the second.** That is the case
      // that counts: a page that sends its lines without waiting for them
      // then shows the older of the two lists, the one where an erased match
      // is still there.
      lateness = [60, 0];
      answers = [
        { removed: OLDER, matches: [{ id: NEWEST, played: 3 }, { id: THIRD, played: 0 }] },
        { removed: THIRD, matches: [{ id: NEWEST, played: 3 }] },
      ];
      draw(THREE);

      await tickTwo(user);
      await user.click(await screen.findByRole('button', { name: 'supprimer 2 parties' }));
      await user.click(await screen.findByRole('button', { name: 'supprimer pour de bon', hidden: true }));

      // ⚠️ **We wait for BOTH answers to have arrived** — one per entry of
      // the journal. Without that the test would end before the slower one,
      // and it would be green whatever the page did.
      await waitFor(() =>
        expect(screen.getByLabelText('the journal').querySelectorAll('li')).toHaveLength(2),
      );

      // ⚠️ **We read the list again IN the window**, not in the drop-down
      // list: that one only puts its lines in the page while it is open, so
      // looking there for an erased match would always answer « absente »,
      // whatever the page keeps.
      await user.click(screen.getByLabelText('a match to open'));

      expect(await screen.findByLabelText(`choose ${NEWEST}`)).toBeInTheDocument();
      expect(screen.queryByLabelText(`choose ${OLDER}`)).toBeNull();
      expect(screen.queryByLabelText(`choose ${THIRD}`)).toBeNull();
    });

    /**
     * ⚠️ **It opens without any match being chosen** *(review of 2026-12-05,
     * finding 10)*. The button was inside the block that waits for an open
     * match, so it did not exist until something had been clicked — whereas
     * clearing up asks for no selection at all.
     */
    it('opens when no match is chosen, right after a change of environment', async () => {
      const user = userEvent.setup();
      // ⚠️ **The real case, and it is reachable**: changing environment
      // **closes the open match** — `setOpen(undefined)` — and asks for the
      // list again, which carries three. None is chosen, and that is
      // precisely when one wants to clear up.
      answers = [{ matches: THREE.matches }];
      draw(THREE);

      await user.selectOptions(screen.getByLabelText('--scope'), 'prod');
      await waitFor(() => expect(screen.queryByRole('button', { name: 'rejouer' })).toBeNull());

      await user.click(screen.getByLabelText('a match to open'));

      expect(await screen.findByText('Toutes vos parties')).toBeInTheDocument();
      expect(await screen.findByLabelText(`choose ${OLDER}`)).toBeInTheDocument();
    });

    /** **No checkbox on the demonstration matches**: we do not erase them. */
    it('offers no checkbox for a match shipped with the game', async () => {
      const user = userEvent.setup();
      draw(THREE);

      await user.click(screen.getByLabelText('a match to open'));

      await waitFor(() => expect(screen.getByLabelText(`choose ${OLDER}`)).toBeInTheDocument());
      expect(screen.queryByLabelText(`choose ${REFERENCE}`)).toBeNull();
    });
  });

  /**
   * ### A demonstration match — story 4.3.3
   *
   * **Marked from the window**, it leaves your matches for the card below, and
   * no further move is added to it. What these three tests hold: the verb
   * sent, the name one types, and the buttons each row carries — a
   * demonstration has them, a match shipped with the game does not.
   */
  describe('a match kept as a demonstration', () => {
    const SHOWN = { id: OLDER, played: 1, name: 'le mat du PRD', demo: true as const };

    /**
     * **On the open match, without opening the window** — asked for on
     * 2026-12-06: *« Aucun bouton pour mettre la partie en cours en
     * démonstration ? »*. The mate has just been played, and that is when one
     * keeps it.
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
     * **A refusal is read in front of the player, not at the bottom of the
     * page** — reported on 2026-12-06: *« Le message "there is already a match
     * called test" […] devrait être dans une modale qui s'affiche »*.
     *
     * ⚠️ **And the field stays open, with the name typed in it**: there is
     * only one word to change. A form that closes again would mean retyping
     * the rest.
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
     * ⚠️ **The control case is in the same test**: the match shipped with the
     * game is in the same window, and it carries none of these buttons.
     * Without it, a button drawn everywhere would go through.
     */
    it('carries four buttons, where a match shipped with the game carries none', async () => {
      const user = userEvent.setup();
      draw({ ...OPENING, demos: [SHOWN] });

      await user.click(screen.getByLabelText('a match shipped with the game to open'));

      await waitFor(() => expect(screen.getByText('le mat du PRD')).toBeInTheDocument());
      // ⚠️ **All FOUR**, counted by rendering the page — *review pass 1,
      // finding 3*: the title said three, and ⊞ « en faire un début de
      // partie » was declared nowhere. It keeps that one, because it writes
      // nothing on it: it saves its position in `match_start`.
      expect(screen.getAllByRole('button', { name: 'ne plus en faire une démonstration' })).toHaveLength(1);
      expect(screen.getAllByRole('button', { name: 'renommer' })).toHaveLength(1);
      expect(screen.getAllByRole('button', { name: 'en faire un début de partie' })).toHaveLength(1);
      expect(screen.getAllByRole('button', { name: 'supprimer cette partie' })).toHaveLength(1);
      // And the match shipped with the game, in the same window, has none.
      expect(screen.getByText('le mat du §11')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'en faire une partie de démonstration' })).toBeNull();
    });

    /**
     * ⚠️ **And the button of card 2 is NOT on card 3** — spotted by eye on
     * 2026-12-06: *« dans le card regarder une partie de démonstration […]
     * j'ai ce bouton "en faire une démonstration" ? »*. Both cards draw the
     * same row for the open match; with no guard, it offered to mark a match
     * that was already marked.
     */
    it('offers no marking on the card one only watches', async () => {
      const user = userEvent.setup();
      // ⚠️ **The answer keeps the same lists**: without that, the default
      // answer puts the matches of `OPENING` back, card 2 is redrawn, and the
      // button we are looking for reappears for a match other than this one.
      answers = [{ matches: [], demos: [SHOWN] }];
      draw({ ...OPENING, matches: [], demos: [SHOWN] });

      // The demonstration opens from its own window: card 2 is empty, so
      // nothing is open to begin with.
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
    // The page reopens on what is left, instead of drawing an erased match.
    expect(asked[1]).toEqual([OLDER, 'show', 'board']);
  });

  it('says there is none when the disk is empty', () => {
    draw({ ...OPENING, matches: [] });

    // ⚠️ **The whole sentence, not its prefix** — review of 2026-10-27. It
    // used to say « commencez-en une ci-dessus » and pointed at a card
    // deleted the day before; once corrected, nothing held it: the review put
    // the old one back word for word, and the 2,186 tests stayed green.
    // Reading `/aucune pour l’instant/` only sees what the two sentences have
    // in common. So we read **where one types**, which is the whole point of
    // 4.1.3.
    expect(screen.getByText(/tapez une ligne start-game dans le champ du bas/)).toBeInTheDocument();

    // ⚠️ **It says « ci-dessus » again, and this time the card exists**
    // *(2026-12-01)*. That is what the test forbade: a sentence pointing at
    // an empty place. So we no longer forbid it — we check that the card it
    // speaks of really is there.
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
   * ⚠️ **The « écrire toute la partie dans un fichier » button is gone**
   * *(4.3.1)*, along with the `full` verb it called. This test is what stops
   * it coming back in silence.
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

  /** **The keyboard arrows**, and only outside the input fields. */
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
 * **A single window** — *« tout se répète, c'est complètement stupide ????
 * pourquoi tu n'affiches pas tout dans la même fenêtre ??? »*, the user, on
 * 2026-10-27.
 *
 * There were two: a board redrawn in place, and the journal under it. But
 * **every answer from the command already carries the board** — a `start-game`
 * just like an `endTurn` — so the page asked for it again and showed it a
 * second time, identically.
 */
describe('the one window of the simulation', () => {
  it('shows what came back once, and asks for no second board', async () => {
    const user = userEvent.setup();
    answers = [{ text: 'A BOARD' }];
    draw();

    await type(user, 'lower endTurn');

    await waitFor(() => expect(screen.getByText('A BOARD')).toBeInTheDocument());
    // **A single call**: that is the line that held the duplication.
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
    // The previous one **stays**, one scrolls up to read it again — it is a terminal.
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

  /** Choosing another match empties the window, then **draws its own board in it**. */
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
 * **Emptying what is seen** — *« crée une fonction qui clear le card principal
 * où toutes les infos du jeu apparaissent »*, on 2026-10-26. Settled the same
 * day: **« Le journal ET le plateau »**.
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
    // And the match stays open: **the prompt of the bottom field** still
    // names it. ⚠️ It is not the list: since 4.3.4 the list prints `rowSays`,
    // which also carries the date and the moves — review of 2026-12-05,
    // finding 12.
    expect(screen.getAllByText(new RegExp(`${CALLED(NEWEST)} >`)).length).toBeGreaterThan(0);
  });
});

/**
 * **Saving the position of a match** — *« où sauvegarde-t-on une nouvelle
 * position qu'on voudrait rajouter … comme checkmate-in-the-corner ? »*, on
 * 2026-10-26. The verb existed; it had to be typed.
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

  /** What the server answers comes back into the top card, with no reload. */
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

    // It comes up in the list of situations, with no reload: every answer
    // from the server carries the whole list.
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
   * **The two memo cards start folded** *(2026-12-06)*: they have moved to the
   * top of the page, and open they would push the game off the screen. So we
   * unfold them before clicking anything inside them.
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

    // ⚠️ **Without its leading `<match>`**: the page puts the identifier in
    // front by itself, and the example posed as it stands went out twice over.
    // Nine of the fifteen examples were in that case — found on 2026-10-26.
    expect(screen.getByLabelText('a line to play')).toHaveValue('show board');
  });

  /** And the line posed that way **really** goes out with a single identifier in front. */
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
   * **And the two verbs that begin a match are clicked like the others**,
   * since 2026-10-27: there is only one field left, so no verb is typed
   * elsewhere any more. It is even the way to begin a match without retyping
   * a position by hand.
   */
  it('lets the beginning verbs be clicked too', async () => {
    const user = userEvent.setup();
    draw();

    await unfoldMemo(user, 'Les commandes');
    await user.click(screen.getByRole('button', { name: /^start-game-from/ }));
    await user.click(await screen.findByRole('button', { name: 'start-game-from checkmate-in-the-corner' }));

    expect(screen.getByLabelText('a line to play')).toHaveValue('start-game-from checkmate-in-the-corner');
  });

  /** A replay verb is copied **with its `replay` in front**: that is the page's syntax. */
  it('puts replay in front of a replay example', async () => {
    const user = userEvent.setup();
    draw();

    // The disclosure and its example carry the same text: the second is the example.
    await unfoldMemo(user, 'Les commandes');
    await user.click(screen.getAllByRole('button', { name: 'replay next' })[0] as HTMLElement);
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'replay next' })).toHaveLength(2));
    await user.click(screen.getAllByRole('button', { name: 'replay next' })[1] as HTMLElement);

    expect(screen.getByLabelText('a line to play')).toHaveValue('replay next');
  });

  it('lists the nineteen lists of the engine, and says how many words they hold', () => {
    draw();

    // ⚠️ **Nineteen since story 4.9**, which added what a piece is — melee,
    // shooter, caster — and one more lasting change, `exposed`. It was
    // eighteen at 4.7, which added the two reserved words of a colour. The
    // count is **not** copied into the page: the page computes it from
    // `ENGINE_WORDS`, and it is this test that says which one we expect.
    expect(screen.getByText(/19 listes · 187 mots/)).toBeInTheDocument();
  });
});

/**
 * **The page names no word of the game** — a criterion of story 4.1.1, and
 * nothing held it (review, finding 10).
 *
 * ⚠️ **The six files, not just one.** The page was split up in 4.1.3: if this
 * test only read `screen.tsx`, the guarantee would have evaporated in silence
 * at the first split.
 *
 * ⚠️ **And it is the memo that SHOWS these words** — which is precisely why it
 * receives them as data and writes none of them in its own source.
 */
describe('the words the page is not allowed to know', () => {
  /**
   * **Every file of the two screens, READ FROM DISK** — never a list written
   * by hand.
   *
   * ⚠️ **The hand-written list was found incomplete TWICE**: at the review of
   * 2026-11-12 *(story 4.1.6.1, finding 6)*, which added two new files to it,
   * and at that of 2026-12-03 *(4.3.1, pass 4, finding 33)*, where
   * `where.tsx` was missing — a file `screen.tsx` imports, and in which a
   * false sentence went under both guard-rails. **A hand-written list rusts at
   * every splitting of a component.**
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
    // The count is **measured**: a new file comes in by itself, and the day a
    // screen loses a component, this number drops and somebody has to come
    // and say so.
    expect(FILES).toHaveLength(13);
    // ⚠️ **The one that was missing**, and that `screen.tsx` imports.
    expect(FILES).toContain('apps/web/components/simulation/where.tsx');
  });

  it('still carries its prompts', () => {
    const all = FILES.map(code).join('\n');
    // They exist — the test above would pass just as well if they were removed.
    expect(all.match(/placeholder=/g)).toHaveLength(6);
  });

  /**
   * ⚠️ **And no word from the days of files** — story 4.3.1, review pass 3,
   * findings 23 and 24.
   *
   * The two windows that ask for confirmation before erasing used to promise
   * the player things that were **false**: « son fichier s'en va », « son
   * dossier entier s'en va », and — worst of all — « le dossier est commité,
   * donc git la ramène », which told him his action was reversible. A match
   * and a start of a match are **rows of the database**; nothing brings them
   * back.
   *
   * The memo of the page, for its part, had been corrected: the player was
   * reading both versions in the same screen.
   */
  const NEVER_SAID = ['dossier', 'git ', 'commité', 'commitée', 'match.json', 'positions/', 'replays/'];

  it.each(FILES)('promises nothing of the days of files: %s', (path) => {
    const source = code(path);
    // ⚠️ **Not plain `.json`**: `said.json()` is the reading of an HTTP
    // answer, and it has nothing to do with a file.
    // ⚠️ **`fichier` is refused only on the files of the simulation** *(pass
    // 4, finding 33)*. The reviewer put « Son **fichier** s'en va » back — the
    // first of the three false sentences — and **no test went red**: the word
    // was missing. But the card index really does show **the file of a card**,
    // which exists and has not moved: forbidding it there would make it lie
    // the other way round.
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
 * **Two cards, never one mixed list** — asked for in these words on
 * 2026-10-28: *« attention la simulation dans l'interface doit faire la
 * différence entre "Vos parties" et les replay prêts à jouer »*.
 */
describe('the two lists of matches', () => {
  it('draws one card for yours and one for the repository, each with its own words', () => {
    draw();

    expect(screen.getByText('2 · Jouer vos parties')).toBeInTheDocument();
    expect(screen.getByText(/Une partie commencée ici se continue dans le terminal/)).toBeInTheDocument();
    expect(screen.getByText('3 · Regarder une partie de démonstration')).toBeInTheDocument();
    // ⚠️ **The WHOLE sentence** *(review pass 2, finding 11)*: the pattern
    // stopped at « Vous les regardez coup par coup », so the tail — the one
    // that tells the player what the card holds since 4.3.3 — could be broken
    // without a test going red. Measured: 0 red.
    expect(
      screen.getByText(
        'Vous les regardez coup par coup, du premier au dernier, et personne n’y joue : celles que le jeu livre, jamais ; celles que vous avez marquées, tant qu’elles le sont.',
      ),
    ).toBeInTheDocument();
    // Two drop-down lists, each with its own label: a shared label would
    // point at two of them, and nothing could click one any more.
    expect(screen.getByLabelText('a match to open')).toBeInTheDocument();
    expect(screen.getByLabelText('a match shipped with the game to open')).toBeInTheDocument();
  });

  /**
   * **A reference is replayed, and not written to.** The two buttons that
   * would write the match — rename, delete — are not drawn at all: the gate
   * of the package would refuse them, and showing a button that will be
   * refused is a promise one does not keep.
   */
  it('offers no renaming and no deleting on a match shipped with the game', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByLabelText('a match shipped with the game to open'));
    await user.click(await screen.findByText(/le mat du §11/));

    await waitFor(() => expect(screen.getByRole('button', { name: 'rejouer' })).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'renommer' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'supprimer cette partie' })).not.toBeInTheDocument();
    // ⚠️ **Nor making a start of a match out of it** *(2026-12-01)*. The
    // button was there; the user asked what it was for on a match nobody
    // plays, and the answer was: nothing readable.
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

  /** **The replay bar says which group the match comes from**: the two look alike. */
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
 * **The cards in play, as pills one clicks** — asked for on 2026-10-28:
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
    // **By their name, and in the panel**: a count is not clickable, and that
    // is the whole point.
    const user = userEvent.setup();
    await unfoldCards(user);
    const panel = within(screen.getByLabelText('the cards in play'));
    expect(panel.getByRole('button', { name: 'snare' })).toBeInTheDocument();
    expect(panel.getByRole('button', { name: 'bolt' })).toBeInTheDocument();
    expect(panel.getByRole('button', { name: 'archer' })).toBeInTheDocument();
    // And it says which match it speaks of — a replay does not speak of the
    // one the page has opened. **In the panel**, not just anywhere: the list
    // of matches shows the same identifier on its own side.
    expect(document.querySelector('[data-slot="in-hand-match"]')?.textContent).toBe(CALLED(NEWEST));
  });

  /**
   * ⚠️ **The panel comes from the DATA, never from the printed text.** Here
   * the text of the answer names no card, and the pills are there all the
   * same: that is exactly what a page reading the string could not do.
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

    // The repository's file, not a body made up here: the card comes from the
    // catalogue the page received.
    const json = jsonOf((CARDS.find((one) => one.card.id === 'snare') as { card: Card }).card);
    expect(await screen.findByText(/"killer"/)).toBeInTheDocument();
    expect(json).toContain('"killer"');
    expect(screen.getByRole('button', { name: 'copy snare' })).toBeInTheDocument();
  });

  /**
   * **The window shows the card written for a player** — story 4.1.6.1, and
   * *nothing* held it: removing every sentence from the window passed at **0
   * red** *(review of 2026-11-12, finding 2 — blocking)*. And yet it is the
   * screen the user named first, on 2026-10-28.
   */
  it('reads the card of a pill for a player, sentences and all', async () => {
    const user = userEvent.setup();
    draw({ ...OPENING, inHand: HELD });

    await unfoldCards(user);
    await user.click(screen.getByRole('button', { name: 'snare' }));

    // The translated name, not the identifier: `snare` → « Piège ».
    expect(await screen.findByRole('heading', { name: 'Piège' })).toBeInTheDocument();
    // And a whole sentence, the one the package's file gives back.
    expect(screen.getByText('2 cristaux blancs')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Cette case reçoit un piège qui tue le premier minion ennemi qui y entre.',
      ),
    ).toBeInTheDocument();
  });

  /**
   * **And it carries the language selector** — *« le but étant de pouvoir
   * basculer dans différentes langues »*, on 2026-11-12. Losing it also
   * passed at 0 red.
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
   * **A card that summons another one says its damage and its armor** —
   * story 4.6, decisions G and H.
   *
   * ⚠️ **Nothing held this**, and no guard-rail of the repository could see
   * it: the list of cards this panel passes to the reader lives in a `.tsx`,
   * so **outside the coverage**, and the third parameter is optional —
   * removing it left the compiler and the lint silent, at **0 red** *(review
   * of 2026-12-09, finding 21)*.
   *
   * The Awaken names the Tree, which is a card of its own: without the list,
   * the window opens and **that line is missing**.
   */
  it('reads the stats of the creature a card summons, which lives on another card', async () => {
    const user = userEvent.setup();
    draw({ ...OPENING, inHand: { id: NEWEST, sides: { lower: { hand: ['awaken'], deck: [] }, upper: { hand: [], deck: [] } } } });

    await unfoldCards(user);
    await user.click(screen.getByRole('button', { name: 'awaken' }));

    // ⚠️ **In French**, which is the starting language of both screens —
    // `STARTS_IN`, in `lib/language.ts`. I had written here that « ce panneau
    // ouvre une carte en anglais »: **that was a false diagnosis**, and the
    // review measured it *(finding 27)*. The English came from a test played
    // before this one, which left its choice in `localStorage`; the
    // `beforeEach` now clears it.
    expect(await screen.findByText('Chaque Arbre a 3 dégâts et 3 jetons d’armure.')).toBeInTheDocument();
  });

  it('writes a dash where a camp holds nothing', async () => {
    draw({ ...OPENING, inHand: HELD });

    // The upper camp has neither hand nor deck: two dashes, and no pill.
    const user = userEvent.setup();
    await unfoldCards(user);
    const panel = within(screen.getByLabelText('the cards in play'));
    expect(panel.getAllByText('—')).toHaveLength(2);
    // The control case: the lower camp has three of them.
    expect(panel.getAllByRole('button')).toHaveLength(3);
  });

  /**
   * ⚠️ **Which row carries which list** — review of 2026-10-31, finding 6.
   *
   * The four tests above looked for the pills in **the whole** panel. Swapping
   * the hand and the deck keeps exactly the same buttons there, so none of
   * them went red: *« une inversion des deux rangées partirait en production
   * sans qu'un test bronche »*. This one reads **one row at a time**, by its
   * name.
   */
  it('puts the hand in the hand row and the deck in the deck row, camp by camp', async () => {
    draw({ ...OPENING, inHand: HELD });

    // **By the word one reads**, not by the list: a label taken from the data
    // would follow the swap and stay right — measured, 0 red.
    const row = (named: string) => within(screen.getByLabelText(named));

    const user = userEvent.setup();
    await unfoldCards(user);
    expect(row('lower main').getAllByRole('button').map((one) => one.textContent)).toEqual([
      'snare',
      'bolt',
    ]);
    expect(row('lower pioche').getAllByRole('button').map((one) => one.textContent)).toEqual(['archer']);
    // The control case: the empty camp carries a dash in each of its two
    // rows, and no pill.
    expect(row('upper main').queryAllByRole('button')).toEqual([]);
    expect(row('upper main').getByText('—')).toBeInTheDocument();
    expect(row('upper pioche').getByText('—')).toBeInTheDocument();
  });
});

/**
 * **The panel follows the match the page is showing** — review of 2026-10-31,
 * findings 3 and 4.
 *
 * `draw()` only fed the journal: the panel did not appear until a line had
 * been **typed**, and moving from one match to another through the list left
 * it on the previous one, **with its label**.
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
   * **Choosing a match is enough**: it is one click, and the story's finishing
   * criterion says *« visibles sans rien taper »*.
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
   * ⚠️ **And it does not stay on the previous one.** That is what the `id`
   * field of `HeldInMatch` was meant to prevent: the label was right, and it
   * named the wrong match.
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
 * **The environment of the database, chosen from the page** — story 4.2.2,
 * cut down on 2026-12-01.
 *
 * ⚠️ **There is no choice between the files and the database any more**: the
 * user removed it, because it only moved one thing out of three. The page
 * always writes into the database, and what is left to choose is the
 * environment.
 *
 * What these tests look at is **what GOES OUT**. Opening the database is the
 * route's job, on the server, with a key that does not come down this far: the
 * browser only sends two words.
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
    // **A verb that wants no identifier**: changing environment closes the
    // open match, since the list is no longer the same one.
    await type(user, 'start-game d1:king@lower/hero d8:queen@upper/hero');

    await waitFor(() => expect(asked.length).toBeGreaterThan(0));
    // ⚠️ **On EVERY call**: the choice travels, it is stored nowhere.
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
