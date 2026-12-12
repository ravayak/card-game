import Link from 'next/link';
import { Button } from '@/components/ui/button';

/**
 * **The home page: a door, and nothing else.**
 *
 * It carried the text board of story 4.1, long enough to prove four
 * connections — Next serves, the engine imports from the application, Legend
 * State holds the state, and the version reaches the screen. The position it
 * drew was never a match: `lib/game.ts` calls it *« une image pour avoir
 * quelque chose à l'écran »*. Removed on 2026-10-28, at the user's request —
 * *« c'est inutile »*.
 *
 * The four connections are still held by the tests of `apps/web/lib/`, which
 * are measured; the component itself was not.
 *
 * **The real board arrives in stories 4.2 to 4.4**, in Babylon. Until then,
 * what can be used is `/simulation` — and, since story 4.1.5, `/cards`, which
 * shows the 39 cards of the repository as their files write them.
 *
 * ⚠️ **The version is injected by `next.config.ts`**, from the root
 * `package.json` — never retyped here
 * *(`.claude/rules/version-bump.md`)*.
 */
export default function Home() {
  const version = process.env.NEXT_PUBLIC_GAME_VERSION ?? 'unknown';

  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col justify-center gap-6 p-8">
      <h1 className="font-mono text-2xl font-bold">
        card-game <span className="font-normal text-muted-foreground">v{version}</span>
      </h1>

      <p className="text-muted-foreground">
        Le plateau du jeu n&apos;est pas encore construit. En attendant, la simulation joue une
        partie coup par coup, la rejoue en avant et en arrière, et garde des situations de départ.
      </p>

      <div className="flex flex-wrap gap-3">
        <Button asChild className="w-fit">
          <Link href="/simulation">Ouvrir la simulation</Link>
        </Button>
        <Button asChild variant="outline" className="w-fit">
          <Link href="/cards?scope=local">Voir les cartes</Link>
        </Button>
      </div>
    </main>
  );
}
