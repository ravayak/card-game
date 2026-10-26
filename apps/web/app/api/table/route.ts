/**
 * **La frontière entre la page et le disque** — story 4.1.1.
 *
 * Elle lit le corps de la requête, elle appelle, elle rend. **Rien d'autre** :
 * tout ce qui pense est dans `lib/table.ts`, qui est mesuré — c'est la même
 * coupe que `scripts/match.ts` et le paquet.
 */
import { type Table, play, tableNow } from '@/lib/table';

/** L'état de la table, sans rien jouer. */
export async function GET(): Promise<Response> {
  return Response.json(tableNow() satisfies Table);
}

/** Une ligne, jouée. */
export async function POST(request: Request): Promise<Response> {
  const { words } = (await request.json()) as { words?: readonly string[] };
  return Response.json(play(words ?? []) satisfies Table);
}
