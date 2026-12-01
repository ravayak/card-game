/**
 * **La frontière entre la page et ce qui garde les parties** — story 4.1.1,
 * élargie à la base à la 4.2.2.
 *
 * Elle lit la requête, elle ouvre la porte que le choix désigne, elle appelle,
 * elle rend. **Rien d'autre** : tout ce qui pense est dans `lib/simulation.ts`,
 * qui est mesuré — c'est la même coupe que `scripts/match.ts` et le paquet.
 *
 * ## ⚠️ C'est ICI que la base s'ouvre, et jamais dans la page
 *
 * Écrire dans la base demande la clé de service, qui passe le RLS. Son nom ne
 * commence pas par `NEXT_PUBLIC_`, donc Next.js ne l'embarque pas dans ce qu'il
 * envoie au navigateur — mais encore faut-il que personne ne la demande de
 * l'autre côté. Le navigateur n'envoie que deux mots, `db` et `local`, qui ne
 * sont pas des secrets.
 */
import { type Chosen, storeChosen, storeOpened } from '@card/simulation';
import { type Simulation, play, simulationNow } from '@/lib/simulation';

/**
 * **Les deux choix, relus comme la ligne de commande les lit.**
 *
 * Ils arrivent en deux champs, et on les remet en options pour les passer à
 * `storeChosen` : une seule relecture pour le terminal et pour la page, donc
 * **les deux refusent exactement la même chose** — la base sans environnement,
 * ou un environnement sans la base.
 */
const chosenIn = (store: string | undefined, scope: string | undefined, words: readonly string[]): Chosen =>
  storeChosen([
    ...(store === undefined ? [] : ['--store', store]),
    ...(scope === undefined ? [] : ['--scope', scope]),
    ...words,
  ]);

/** La version du jeu, posée au build — elle est écrite sur toute partie neuve. */
const VERSION = process.env.NEXT_PUBLIC_GAME_VERSION ?? 'unknown';

/** L'état de la simulation, sans rien jouer. */
export async function GET(request: Request): Promise<Response> {
  const asked = new URL(request.url).searchParams;
  try {
    const chosen = chosenIn(asked.get('store') ?? undefined, asked.get('scope') ?? undefined, []);
    return Response.json((await simulationNow(storeOpened(chosen, process.env, VERSION), chosen)) satisfies Simulation);
  } catch (error) {
    return Response.json(refused(error));
  }
}

/** Une ligne, jouée. */
export async function POST(request: Request): Promise<Response> {
  const asked = (await request.json()) as { words?: readonly string[]; store?: string; scope?: string };
  try {
    const chosen = chosenIn(asked.store, asked.scope, asked.words ?? []);
    return Response.json((await play(storeOpened(chosen, process.env, VERSION), chosen)) satisfies Simulation);
  } catch (error) {
    return Response.json(refused(error));
  }
}

/**
 * **Ce qu'on rend quand le choix lui-même est refusé** — la base sans son
 * environnement, ou une base qu'on ne sait pas joindre.
 *
 * ⚠️ **Une réponse, pas une panne.** La page affiche la phrase dans sa fenêtre
 * comme n'importe quel refus ; un code 500 lui ferait afficher « quelque chose
 * s'est mal passé » là où la commande dit ce qui manque.
 */
const refused = (error: unknown): Simulation => ({
  text: (error as Error).message,
  failed: true,
  matches: [],
  references: [],
  positions: [],
  where: '',
});
