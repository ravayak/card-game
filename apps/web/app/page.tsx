import Link from 'next/link';
import { Button } from '@/components/ui/button';

/**
 * **La page d'accueil : une porte, et rien d'autre.**
 *
 * Elle a porté le plateau en texte de la story 4.1, le temps de prouver quatre
 * branchements — Next sert, le moteur s'importe depuis l'application, Legend
 * State tient l'état, et la version arrive à l'écran. La position qu'elle
 * dessinait n'a jamais été une partie : `lib/game.ts` l'appelle *« une image
 * pour avoir quelque chose à l'écran »*. Retirée le 2026-10-28, à la demande
 * de l'utilisateur — *« c'est inutile »*.
 *
 * Les quatre branchements restent tenus par les tests de `apps/web/lib/`, qui
 * sont mesurés ; le composant, lui, ne l'était pas.
 *
 * **Le vrai plateau arrive aux stories 4.2 à 4.4**, en Babylon. D'ici là, ce
 * qu'on peut utiliser est `/simulation` — et, depuis la story 4.1.5, `/cards`,
 * qui montre les 38 cartes du dépôt telles que leurs fichiers les écrivent.
 *
 * ⚠️ **La version est injectée par `next.config.ts`**, depuis le
 * `package.json` de la racine — jamais retapée ici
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
