'use client';

/**
 * **The board, as text** — story 4.1. A `<pre>`, and nothing else.
 *
 * The real board is story 4.4, in Babylon.js (ADR-06, revised 2026-10-24).
 * What this component proves is only the wiring: the engine's state reaches
 * the screen, a click reaches the engine, and the screen redraws.
 *
 * ⚠️ **It knows no rule.** The button sends `endTurn` and prints what comes
 * back. It never decides whose turn it is, nor whether the action is allowed —
 * that is the engine's answer, and the refusal is printed like any other event.
 */
import { use$ } from '@legendapp/state/react';
import { CONSECRATE, CONSECRATING, END_TURN } from '@card/engine';
import { COLORS, asText, game$, piecesOf, send } from '@/lib/game';

export function GameBoard({ version }: { readonly version: string }) {
  // `use$` is Legend State's hook — the same function as `useValue` and
  // `useSelector`, under its shortest name (`.claude/rules/state-management.md`).
  // ⚠️ Never `.get()` inside a component: the React compiler can memoize the
  // call and kill the reactivity in silence (see the v3 study).
  //
  // ⚠️ **One subscription, on the whole store, and not one per field.** With
  // two — `game$.match` and `game$.events` — the board redrew because the
  // EVENTS had changed, and breaking the match subscription broke nothing:
  // measured, 0 test red. The day someone stopped showing the events, the
  // board would have frozen in silence. One line, load-bearing, and a test
  // that falls when it goes.
  const { match, events } = use$(game$);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-8 font-mono text-sm">
      <h1 className="text-lg font-bold">
        card-game <span className="font-normal text-muted-foreground">v{version}</span>
      </h1>

      <pre className="overflow-x-auto rounded border p-4 leading-tight">{asText(match)}</pre>

      <p>
        turn {match.turn} — <strong>{match.toPlay}</strong> to play, {match.phase}
      </p>

      {/* **A turn opens owing a colour, and nothing else goes through until
          it is given.** The screen does not know that rule — it reads the
          phase the engine reports and offers what fits. */}
      {match.phase === CONSECRATING ? (
        <div className="flex flex-wrap items-center gap-2">
          <span>a colour for the crystals:</span>
          {COLORS.map((color) => (
            <button
              key={color}
              type="button"
              className="rounded border px-3 py-1 hover:bg-accent"
              onClick={() => send({ type: CONSECRATE, by: match.toPlay, color })}
            >
              {color}
            </button>
          ))}
        </div>
      ) : (
        <button
          type="button"
          className="w-fit rounded border px-3 py-1 hover:bg-accent"
          onClick={() => send({ type: END_TURN, by: match.toPlay })}
        >
          end turn
        </button>
      )}

      <ul className="text-muted-foreground">
        {piecesOf(match).map((piece) => (
          <li key={piece}>{piece}</li>
        ))}
      </ul>

      <pre className="min-h-8 whitespace-pre-wrap text-muted-foreground">
        {events.map((event) => event.type).join(' · ')}
      </pre>
    </main>
  );
}
