// @vitest-environment happy-dom
/**
 * **The wiring between the observable and the click** — the one thing no other
 * test of story 4.1 touches.
 *
 * ⚠️ **Why this file exists.** The story decided, wrongly, that components
 * stayed out of the tests. I checked the clicks by hand in Chrome instead, and
 * said so — which is exactly what `.claude/rules/build-test-dev-commands.md`
 * forbids: *« une mesure faite une fois n'est pas un test »*. The user reversed
 * the decision on 2026-10-25 (see STORY-4.1 §« La décision 2, renversée »).
 *
 * **These tests pin what is not held by anything else**: that clicking a colour
 * moves the phase the screen shows, and that ending the turn moves the camp it
 * shows. **Not** that the component mounts — mounting proves nothing.
 */
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { type Action, CONSECRATE } from '@card/engine';
import { reset, send } from '@/lib/game';
import { GameBoard } from '../game-board';

/** The observable is a module-level singleton: each test starts on a new match. */
beforeEach(() => reset(2026));
afterEach(cleanup);

describe('the board, clicked', () => {
  it('shows another phase once a colour has been given', async () => {
    const user = userEvent.setup();
    render(<GameBoard version="0.0.0" />);

    // A turn opens owing a colour, and the screen says so.
    expect(screen.getByText(/consecrating/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'end turn' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'white' }));

    // The engine moved on, and the screen followed — this is the wiring.
    expect(screen.getByText(/free/)).toBeInTheDocument();
    expect(screen.queryByText(/consecrating/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'end turn' })).toBeInTheDocument();
  });

  it('shows the other camp once the turn has been ended', async () => {
    const user = userEvent.setup();
    render(<GameBoard version="0.0.0" />);

    expect(screen.getByText('lower')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'white' }));
    await user.click(screen.getByRole('button', { name: 'end turn' }));

    expect(screen.getByText('upper')).toBeInTheDocument();
    expect(screen.queryByText('lower')).not.toBeInTheDocument();
  });

  /**
   * ⚠️ The title used to say *« refusals included »*, and no refusal was ever
   * played — the very shape of false test the project rule describes (review
   * 4.1, minor 11). It says what it does now: a refusal is **not reachable by
   * clicking**, because every button sends `by: match.toPlay`.
   */
  it('shows what the engine answered', async () => {
    const user = userEvent.setup();
    render(<GameBoard version="0.0.0" />);

    await user.click(screen.getByRole('button', { name: 'blue' }));

    expect(screen.getByText(/consecrated/)).toBeInTheDocument();
  });

  /**
   * **A refusal reaches the screen too** — and since no button can produce one,
   * it is sent straight to the store, which is what the screen reads.
   */
  it('shows a refusal when the engine answers with one', () => {
    render(<GameBoard version="0.0.0" />);

    // Not that camp's turn: the engine refuses, and the screen says so.
    // `act` because this one does not come from a click: React has to be told
    // to flush what the store just changed.
    act(() => send({ type: CONSECRATE, by: 'upper', color: 'white' } as Action));

    expect(screen.getByText(/refused/)).toBeInTheDocument();
    expect(screen.getByText('lower')).toBeInTheDocument();
  });

  it('shows the version it is handed, and never a number of its own', () => {
    render(<GameBoard version="1.2.3" />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('card-game v1.2.3');
  });
});
