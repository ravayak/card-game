'use client';

/**
 * **The simulation** — story 4.1.1, redone in 4.1.3.
 *
 * It assembles, it no longer draws everything. Seven pieces:
 *
 * | | |
 * |---|---|
 * | `simulation/positions.tsx` | the saved starts, what they hold, and how one is erased |
 * | `simulation/matches.tsx` | the drop-down list of matches, and what is done with them — **twice**: yours, and the repository's (4.1.7) |
 * | `simulation/in-hand.tsx` | the hand and the deck of each side, as pills you click (4.1.5) |
 * | `simulation/replay-bar.tsx` | the replay, with its arrows and its move count |
 * | the window | **a single one**, and everything goes through it: the typed line, then the whole answer |
 * | `simulation/memo.tsx` | the cheat sheet of the commands, and the index of the engine's words |
 *
 * ⚠️ **A single window, since 2026-10-27.** There used to be two: a board
 * redrawn in place, and the log under it. But **every answer from the command
 * already carries the board** — so the page asked for it a second time and
 * showed it twice. *« tout se répète, c'est complètement stupide ???? pourquoi
 * tu n'affiches pas tout dans la même fenêtre ??? »*, the user, on 2026-10-27.
 * The second display is removed, and with it one round trip to the server per
 * line played.
 *
 * ⚠️ **No rule here, and no verb.** This component puts the identifier of the
 * open match in front of the typed line, sends it, and shows what comes back.
 * It does not know what a side, a phase or an action is: **it names none of
 * them**, and a test checks it by reading **ten** files, comments removed —
 * the six of the page, and the four story 4.1.5 added *(the count still said
 * six; review of 2026-10-31, finding 8)*.
 *
 * ⚠️ **The identifier is given on EVERY call**, and the rule from story 3.8.4
 * holds word for word: *« `match` ne devine jamais de quelle partie on parle.
 * On le lui dit, à chaque commande. »* It is the page that says it, not the
 * fingers of whoever types.
 */
import { useEffect, useRef, useState } from 'react';
import type { EngineWords } from '@card/simulation';
import type { CardShown } from '@/lib/cards';
// **A single path to `titleOf`** *(review of 2026-12-05, R2)*: it used to go
// through the component, which re-exported it — therefore through a file
// coverage does not measure.
import { titleOf } from '@/lib/matches';
import type { Simulation } from '@/lib/simulation';
import { fromGroup, takesNoMatchId, wordsOf } from '@/lib/simulation-line';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SimulationPositions } from '@/components/simulation/positions';
import { SimulationInHand } from '@/components/simulation/in-hand';
import { SimulationMatches } from '@/components/simulation/matches';
import { type Memo, SimulationMemo } from '@/components/simulation/memo';
import { SimulationReplayBar } from '@/components/simulation/replay-bar';
import { SimulationWhere } from '@/components/simulation/where';

/**
 * A line of the log: what was typed, and what came back.
 *
 * ⚠️ `failed` says that the **command** did not take the line, not that the
 * engine refused the action — that refusal is a normal answer, it is read in
 * `text` as in the terminal.
 */
type Said = {
  readonly typed: string;
  readonly text: string;
  readonly failed: boolean;
};

/**
 * **Where the matches are kept, sent every time** — story 4.2.2.
 *
 * ⚠️ **The choice travels, it is not stored.** If the server kept « this page
 * is on the database » in its corner, a lost request would leave the two sides
 * disagreeing about where the match lives. So it goes out with every line, as
 * both options go out with every command in the terminal.
 */
async function ask(scope: string, words: readonly string[]): Promise<Simulation> {
  const said = await fetch('/api/simulation', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ words, scope }),
  });
  return (await said.json()) as Simulation;
}

/** The state of an environment, without playing anything — what we ask for when changing environment. */
async function askWhere(scope: string): Promise<Simulation> {
  return (await (await fetch(`/api/simulation?${new URLSearchParams({ scope }).toString()}`)).json()) as Simulation;
}

export function SimulationScreen({
  opening,
  memo,
  words,
  cards,
  startFrom,
  deletePosition,
  scopes,
}: {
  readonly opening: Simulation;
  readonly memo: Memo;
  readonly words: readonly EngineWords[];
  /**
   * **The catalogue, to open the card behind a pill** (4.1.5) — loaded by the
   * page, which runs on the server. The browser reads no file.
   */
  readonly cards: readonly CardShown[];
  /** The verb that starts a match from a saved start — read from the package. */
  readonly startFrom: string;
  /** The verb that erases a saved start — read from the package as well. */
  readonly deletePosition: string;
  /** The environments of the database — read from the package (4.2.2). */
  readonly scopes: readonly string[];
}) {
  const [simulation, setSimulation] = useState(opening);
  /**
   * **The environment, and it alone** *(2026-12-01)*. The backend is no longer
   * chosen: the matches go into the database. The starting one is the first of
   * the list — `local`, the one where we try things, never the one with the
   * real matches.
   */
  const [scope, setScope] = useState<string>(scopes[0] as string);
  const [open, setOpen] = useState<string | undefined>(opening.matches[0]?.id);
  const [journal, setJournal] = useState<readonly Said[]>([]);
  const [line, setLine] = useState('');
  /** The lines already typed, and where we stand in recalling them — up arrow. */
  const before = useRef<readonly string[]>([]);
  const back = useRef(0);
  /** The window itself: it follows the bottom, like a terminal. */
  const pane = useRef<HTMLElement>(null);

  useEffect(() => {
    const seen = pane.current;
    if (seen !== null) seen.scrollTop = seen.scrollHeight;
  }, [journal]);

  /**
   * **Sends words already made, and updates the log.**
   *
   * Everything goes through here — what is typed as well as what is clicked —,
   * so there is only one place from which a line leaves.
   */
  /**
   * ⚠️ **It returns the refusal** *(2026-12-06)* — the sentence when the line
   * was refused, nothing when it went through. The log carries it as before;
   * what changes is that a button that opened a field can **show it where the
   * player is looking**, instead of leaving it at the bottom of the screen:
   * *« ça devrait être dans une modale qui s'affiche »*.
   */
  const run = async (words: readonly string[], typed: string): Promise<string | undefined> => {
    if (words.length === 0) return undefined;
    const said = await ask(scope, words);
    setSimulation(said);
    setJournal((was) => [...was, { typed, text: said.text, failed: said.failed }]);
    // **Every answer already carries the board** — it is what the command
    // prints, and that is why there is no second display any more: the page
    // asks for nothing again, it shows the answer as it is.
    if (said.began !== undefined) {
      setOpen(said.began);
      return undefined;
    }
    // An erased match is no longer open: the page closes it, and opens what
    // is left.
    if (said.removed !== undefined && said.removed === open) {
      const left = said.matches[0]?.id;
      setOpen(left);
      if (left !== undefined) await draw(left);
    }
    return said.failed ? said.text : undefined;
  };

  /**
   * Draws the board of a match **in the window**, as one more line.
   *
   * ⚠️ **And it sets the answer, as `run` does** *(4.1.5, review findings 3
   * and 4)*. It did not set it: it only fed the log, because before this story
   * an answer carried nothing but text. Since it carries **the hand and the
   * deck**, not setting it cost two things: the cards panel did not appear
   * until a line had been **typed**, and moving from one match to another
   * through the list left the panel on the previous one — **with its label**.
   */
  const draw = async (id: string): Promise<void> => {
    setOpen(id);
    const shown = await ask(scope, [id, 'show', 'board']);
    setSimulation(shown);
    setJournal((was) => [...was, { typed: 'show board', text: shown.text, failed: shown.failed }]);
  };

  const choose = async (id: string): Promise<void> => {
    setJournal([]);
    await draw(id);
  };

  /** What is typed: the identifier goes in front, except for the three verbs that do not want it. */
  const typeIt = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    const typed = line;
    const said = wordsOf(typed);
    if (said.length === 0) return;
    before.current = [...before.current, typed];
    back.current = 0;
    setLine('');

    // **And it starts matches too**, since 2026-10-27: there is only one
    // field left, so no more question about which one is used.
    // `takesNoMatchId` recognises `start-game`, `start-game-from` and the
    // replay, which go out without an identifier in front.
    if (takesNoMatchId(said)) {
      await run(said, typed);
      return;
    }
    // **Without an open match, the page guesses nothing** — it says so, just
    // as the command line refuses.
    if (open === undefined) {
      setJournal((was) => [...was, { typed, text: 'choose a match first, or begin one', failed: true }]);
      return;
    }
    await run([open, ...said], typed);
  };

  /** Up arrow, down arrow: the previous lines are recalled, as in a shell. */
  const recall = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    const lines = before.current;
    if (lines.length === 0) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      back.current = Math.min(back.current + 1, lines.length);
      setLine(lines[lines.length - back.current] as string);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      back.current = Math.max(back.current - 1, 0);
      setLine(back.current === 0 ? '' : (lines[lines.length - back.current] as string));
    }
  };

  /**
   * **Changing place asks for everything again**: the list of matches is not
   * the same, so the one that was open no longer is. The log keeps the lines
   * already played and receives one more — including when the choice is
   * refused, because a refusal is an answer.
   */
  const pick = async (picked: string): Promise<void> => {
    setScope(picked);
    setOpen(undefined);
    const said = await askWhere(picked);
    setSimulation(said);
    const text = said.failed ? said.text : said.where;
    setJournal((was) => [...was, { typed: `--scope ${picked}`, text, failed: said.failed }]);
  };

  /**
   * **Empty what is seen, without erasing anything.** There has been only one
   * window since 2026-10-27, so there is only one thing to empty — *« tout se
   * répète … pourquoi tu n'affiches pas tout dans la même fenêtre ? »*. The
   * open match stays open, and its data is not touched: it is `delete-game`
   * that erases, never this button.
   */
  const clear = (): void => setJournal([]);

  const chosen = simulation.matches.find((one) => one.id === open);

  /**
   * **The name of a match, wherever it is** — among yours or among the
   * demonstration ones. The replay bar showed nothing but the identifier, and
   * `mate-in-nine` looks like nothing anyone has just clicked.
   */
  const nameOf = (said: Simulation, id: string): string =>
    titleOf([...said.matches, ...said.demos, ...said.shipped].find((one) => one.id === id) ?? { id, played: 0 });

  return (
    <main className="mx-auto flex max-w-[96rem] flex-col gap-4 p-6 text-sm">
      {/* ⚠️ **The title no longer says where the matches are kept**
          *(2026-12-01)*. It wrote it in English, and the environment choice is
          right next to it: the same thing twice.

          ⚠️ **And the environment no longer has its own card** *(2026-12-06)*:
          *« rend le card environnement de base beaucoup plus discret,
          d'ailleurs vire le et conserve la sélection du scope discrète dans un
          coin, ça bouffe un espace totalement déraisonnable »*. A drop-down
          list in the corner of the title, and nothing more. */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-lg font-bold">La simulation</h1>
        <SimulationWhere scopes={scopes} scope={scope} onPick={(picked) => void pick(picked)} />
      </div>

      {/* **The cheat sheet has moved to the top of the page, folded**
          *(2026-12-06)*: it took a 22 rem column on the right, and that column
          was what squeezed everything else. */}
      <SimulationMemo memo={memo} words={words} onPick={(said) => setLine(said)} />

      <div className="grid gap-4">
        <div className="flex flex-col gap-4">
          <SimulationPositions
            positions={simulation.positions}
            startFrom={startFrom}
            deletePosition={deletePosition}
            onPick={setLine}
            onLine={(said, typed) => void run(said, typed)}
          />

          {/* ⚠️ **`run` as it is, without `void` in front** *(review of
              2026-12-05, finding 3)*: the bulk deletion awaits each line, so
              it needs the promise. */}
          <SimulationMatches
            matches={simulation.matches}
            open={open}
            onChoose={(id) => void choose(id)}
            onLine={run}
          />

          {/* ⚠️ **The demonstrations AND the shipped matches, in the same
              card** *(4.3.3)*: we only watch both. What separates them is what
              can be done with them, and every row carries it — a demonstration
              has its four buttons, a shipped match none. Yours first: the one
              just marked is the one we want to show. */}
          <SimulationMatches
            kind="shipped"
            matches={[...simulation.demos, ...simulation.shipped]}
            open={open}
            onChoose={(id) => void choose(id)}
            onLine={run}
          />

          {simulation.replay === undefined ? null : (
            <SimulationReplayBar
              replay={simulation.replay}
              name={nameOf(simulation, simulation.replay.id)}
              from={fromGroup(simulation.shipped, simulation.replay.id)}
              onLine={(said, typed) => void run(said, typed)}
            />
          )}

          {/* **Under the replay bar** *(2026-12-01)*: thirty pills above what
              we are looking at pushed the board off the screen. */}
          {simulation.inHand === undefined ? null : (
            <SimulationInHand inHand={simulation.inHand} cards={cards} name={nameOf(simulation, simulation.inHand.id)} />
          )}

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-base">La partie</CardTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                title="Vide seulement cette fenêtre. Rien n’est effacé, et la partie reste ouverte."
                onClick={clear}
              >
                vider
              </Button>
            </CardHeader>
            <CardContent>
              <section
                aria-label="the journal"
                ref={pane}
                className="max-h-[32rem] overflow-y-auto overflow-x-auto"
              >
                {journal.length === 0 ? (
                  <p className="text-muted-foreground">Choisissez une partie, ou commencez-en une.</p>
                ) : (
                  <ol className="flex flex-col gap-4 font-mono text-xs leading-tight">
                    {journal.map((said, at) => (
                      // The index makes the key: the window never reorders
                      // itself, we append at the bottom, and two identical
                      // lines are two entries.
                      <li key={at}>
                        <p className="text-primary">&gt; {said.typed}</p>
                        <pre className={said.failed ? 'text-destructive' : undefined}>{said.text}</pre>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </CardContent>
          </Card>

          <form onSubmit={(event) => void typeIt(event)} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                {chosen === undefined ? '—' : titleOf(chosen)} &gt;
              </span>
              <Input
                name="line"
                aria-label="a line to play"
                placeholder={`${startFrom} …`}
                className="flex-1 font-mono text-xs"
                value={line}
                onChange={(event) => setLine(event.target.value)}
                onKeyDown={recall}
              />
              <Button type="submit" size="sm">
                jouer
              </Button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
