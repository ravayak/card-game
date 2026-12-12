'use client';

/**
 * **The saved starts** — the drop-down list, what they hold, and how one is
 * erased.
 *
 * ⚠️ **There is no « Commencer une partie » card any more**, since the
 * hand-run of 2026-10-27: *« vire cet input … c'est plus source d'erreurs
 * qu'autre chose, c'est très mal conçu. Quand on démarre une partie on la
 * démarre en tapant toute la commande et non pas seulement
 * "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" dans l'input en faisant
 * "sauter" le start !!!! On garde qu'un seul input »*. A field that took a
 * position **without** its verb taught a syntax that exists nowhere else.
 *
 * **So a match is started by typing `start-game` or `start-game-from`**, in
 * the bottom line, like everything else. This card starts nothing: it says
 * **what we have at hand**, and the button writes the line instead of playing
 * it — it is up to the user's finger to press « jouer ».
 *
 * ⚠️ **And one can be erased.** The user had answered *« non — git s'en
 * occupe »* on 2026-10-25, then asked for the opposite on 2026-10-27, after
 * use: *« une liste déroulante qu'on doit également pouvoir supprimer »*. Both
 * sentences are in the story, appendix 3.
 */
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { PositionSeen } from '@/lib/simulation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

/** What we know of a saved start, spelled out — everything is counted from its row. */
function Facts({ seen }: { readonly seen: PositionSeen }) {
  if (seen.facts === undefined) {
    return <p className="font-mono text-xs text-destructive">{seen.wrong}</p>;
  }
  const { facts } = seen;
  const pieces = Object.entries(facts.pieces)
    .map(([side, count]) => `${count} ${side}`)
    .join(' · ');
  return (
    <div className="flex flex-col gap-2 text-xs">
      <p>
        <span className="font-bold">{pieces}</span> · {facts.opening} commence
      </p>
      <p className="text-muted-foreground">
        {facts.terrain} terrain · {facts.items} objets ·{' '}
        {Object.entries(facts.decks)
          .map(([side, count]) => `${count} cartes ${side}`)
          .join(' · ')}
        {facts.seed === undefined ? null : (
          // ⚠️ **The word from the code, not a paraphrase** *(2026-12-06)*.
          // « graine 2026 » and then « les tirages partent de 2026 » were both
          // refused; and to the question « quel est l'intérêt produit ? », the
          // answer is: **this page has no player**. *« on ne parle pas de
          // joueur ici, on parle de quelqu'un qui réalise une simulation,
          // c'est-à-dire un testeur ; les joueurs n'auront pas accès à ça,
          // donc typiquement moi seul pour le moment »*. Whoever reads this
          // line also reads the `seed` column of `match_start`: so it is that
          // word that must be written, and it alone lets them make the link.
          <span title="Le nombre dont partent tous les tirages de la partie — les pioches, les deux forteresses, les cibles d’un balayage. Même seed, mêmes tirages. Absent : les tirages ne se reproduisent pas.">
            {' '}
            · <span className="font-mono">seed {facts.seed}</span>
          </span>
        )}
      </p>
      {/* ⚠️ **Folded at first** *(2026-12-06)*: a position takes three lines
          of run-together words, and the user said so — *« ça nuit à la
          lisibilité du card d'emblée »*. What is read at a glance is the two
          lines above; the position is unfolded when wanted. */}
      <Collapsible>
        <CollapsibleTrigger className="group flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <ChevronDown className="size-3 transition-transform group-data-[state=open]:rotate-180" />
          <span>la position, en toutes lettres</span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="break-all pt-1 font-mono text-[11px] text-muted-foreground">{facts.position}</p>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export function SimulationPositions({
  positions,
  startFrom,
  deletePosition,
  onPick,
  onLine,
}: {
  readonly positions: readonly PositionSeen[];
  /** The verb that starts a match from a saved start — it comes from the package. */
  readonly startFrom: string;
  /** The verb that erases one — from the package as well. */
  readonly deletePosition: string;
  /** The line **put** in the bottom field, not played. */
  readonly onPick: (line: string) => void;
  /** A line to play, words already made — the page puts nothing in front. */
  readonly onLine: (words: readonly string[], typed: string) => void;
}) {
  const [chosen, setChosen] = useState<string | undefined>(positions[0]?.name);
  const [asking, setAsking] = useState(false);
  /**
   * ⚠️ **The one just erased is no longer in the list** *(hand-run of
   * 2026-12-04)*. Without this fallback, deleting the chosen saved start left
   * the section **empty** — no filled drop-down list any more, no button —
   * while the others were still there, and the page had to be reloaded.
   */
  const seen = positions.find((one) => one.name === chosen) ?? positions[0];

  if (positions.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">1 · Choisir un début de partie</CardTitle>
          <CardDescription>Il n’y a aucun début de partie pour l’instant. Ouvrez une partie en cours et cliquez « en faire un début de partie ».</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">1 · Choisir un début de partie</CardTitle>
        <CardDescription>Les pièces sont posées et les cartes sont données. Personne n’a encore joué.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Select value={seen?.name ?? ''} onValueChange={setChosen}>
          <SelectTrigger aria-label="a situation to look at">
            <SelectValue placeholder="choisissez une situation" />
          </SelectTrigger>
          <SelectContent>
            {positions.map((one) => (
              <SelectItem key={one.name} value={one.name}>
                {one.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {seen === undefined ? null : (
          <>
            <Facts seen={seen} />

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                title="la ligne s’écrit dans le champ du bas. À vous de l’envoyer."
                onClick={() => onPick(`${startFrom} ${seen.name}`)}
              >
                commencer une partie à partir de « {seen.name} »
              </Button>
              <Button type="button" size="sm" variant="destructive" onClick={() => setAsking(true)}>
                supprimer ce début de partie
              </Button>
            </div>

            <AlertDialog open={asking} onOpenChange={setAsking}>
              <AlertDialogContent>
                <AlertDialogTitle>Supprimer le début de partie « {seen.name} » ?</AlertDialogTitle>
                <AlertDialogHeader>
                  <AlertDialogDescription>
                    Sa ligne s’en va, et rien ne la ramène. Les parties déjà commencées depuis elle n’en
                    souffrent pas : chacune en garde une copie.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>annuler</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onLine([deletePosition, seen.name], `${deletePosition} ${seen.name}`)}
                  >
                    supprimer pour de bon
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </CardContent>
    </Card>
  );
}
