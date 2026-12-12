'use client';

/**
 * **The environment of the database** — story 4.2.2, cut down on 2026-12-01.
 *
 * ⚠️ **There is no longer a choice between files and the database.** The
 * screen offered one, and it only moved one thing out of three: your matches
 * went to the database, the starts and the matches shipped with the game
 * stayed files, without anything saying so. The user saw it and settled it on
 * 2026-12-01: *« tu me vires cette merde puisque la base est le choix par
 * défaut on conserve la sélection des scopes »*.
 *
 * So what is left is **the environment**, and it alone.
 *
 * ⚠️ **No word of the engine here**, and no rule: this component shows a list
 * and hands back what was picked in it.
 *
 * ⚠️ **And it no longer has a card of its own** *(2026-12-06)*. It had one, at
 * the top of the page, for a list of two words: *« ça bouffe un espace
 * totalement déraisonnable »*. It is now **a drop-down list in the corner of
 * the title**, and nothing more.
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
