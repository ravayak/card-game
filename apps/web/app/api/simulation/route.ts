/**
 * **La frontière entre la page et le disque** — story 4.1.1.
 *
 * Elle lit le corps de la requête, elle appelle, elle rend. **Rien d'autre** :
 * tout ce qui pense est dans `lib/simulation.ts`, qui est mesuré — c'est la même
 * coupe que `scripts/match.ts` et le paquet.
 */
import { type Simulation, play, simulationNow } from '@/lib/simulation';

/** L'état de la simulation, sans rien jouer. */
export async function GET(): Promise<Response> {
  return Response.json(simulationNow() satisfies Simulation);
}

/** Une ligne, jouée. */
export async function POST(request: Request): Promise<Response> {
  const { words } = (await request.json()) as { words?: readonly string[] };
  return Response.json((await play(words ?? [])) satisfies Simulation);
}
