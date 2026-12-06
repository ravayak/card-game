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
 *
 * ⚠️ **Et elle n'a plus de carte à elle** *(2026-12-06)*. Elle en avait une,
 * en haut de la page, pour une liste de deux mots : *« ça bouffe un espace
 * totalement déraisonnable »*. C'est maintenant **une liste déroulante dans le
 * coin du titre**, et rien de plus.
 */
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
    <label className="flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground">
      <span>--scope</span>
      <select
        aria-label="--scope"
        className="rounded border bg-background px-2 py-1 text-foreground"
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
  );
}
