import { GameBoard } from '@/components/game-board';

/**
 * **The one page of story 4.1.** It proves four wirings and nothing else:
 * Next serves, the engine is imported from the app, Legend State holds the
 * state, and the game's version is on screen.
 *
 * The version is injected by `next.config.ts`, from the repository root's
 * `package.json` — never typed here.
 */
export default function Home() {
  return <GameBoard version={process.env.NEXT_PUBLIC_GAME_VERSION ?? 'unknown'} />;
}
