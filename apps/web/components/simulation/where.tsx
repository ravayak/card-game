'use client';

/**
 * **L'environnement de la base** — story 4.2.2, réduite le 2026-12-01.
 *
 * ⚠️ **Il n'y a plus de choix entre les fichiers et la base.** L'écran en
 * offrait un, et il ne déplaçait qu'une chose sur trois : vos parties allaient
 * en base, les départs et les parties livrées avec le jeu restaient des
 * fichiers, sans que rien ne le dise. L'utilisateur l'a vu et l'a tranché le
 * 2026-12-01 : *« tu me vires cette merde puisque la base est le choix par
 * défaut on conserve la sélection des scopes »*.
 *
 * Reste donc **l'environnement**, et lui seul.
 *
 * ⚠️ **Aucun mot du moteur ici**, et aucune règle : ce composant montre une
 * liste et rend ce qu'on y a choisi.
 */
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function SimulationWhere({
  scopes,
  scope,
  onPick,
}: {
  readonly scopes: readonly string[];
  readonly scope: string;
  readonly onPick: (scope: string) => void;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">L’environnement de la base</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2 font-mono text-xs">
        <label className="flex items-center gap-1">
          <span className="text-muted-foreground">--scope</span>
          <select
            aria-label="--scope"
            className="rounded border bg-background px-2 py-1"
            value={scope}
            onChange={(event) => onPick(event.target.value)}
          >
            {scopes.map((one) => (
              <option key={one} value={one}>
                {one}
              </option>
            ))}
          </select>
        </label>
      </CardContent>
    </Card>
  );
}
