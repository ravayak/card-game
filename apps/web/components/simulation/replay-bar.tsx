'use client';

/**
 * **The replay bar** — story 4.1.3.
 *
 * *« On devrait avoir une interface dédiée pour le replay avec next (flèche à
 * droite par exemple), back (flèche à gauche), show board, full… »* —
 * of which the last two have gone since —
 * the user, on 2026-10-25.
 *
 * ⚠️ **It says where one stands**, and that is what was missing most: he
 * replayed a match with zero moves believing the replay was broken.
 * `coup 3 sur 5` is read on `Simulation.replay`, which `standingOnDisk()`
 * fills — never extracted from the printed text, which is not made to be read
 * back by a machine.
 *
 * ⚠️ **It says which group the match comes from** — story 4.1.7.
 * `mate-in-nine` and a match of one's own look alike in a bar that only shows
 * an identifier, and the two are not played the same way: **one does not play
 * on a match the game ships**, and the database refuses it.
 *
 * ⚠️ **The keyboard arrows only work outside the fields.** `↑` and `↓` already
 * recall the lines typed in the bottom line; `←` and `→` only drive the replay
 * when the cursor is in no input at all.
 */
import { useEffect } from 'react';
import type { Standing } from '@/lib/simulation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/** True when what has the focus is an input — then the keyboard drives nothing. */
const typing = (): boolean => {
  const here = document.activeElement;
  return here instanceof HTMLInputElement || here instanceof HTMLTextAreaElement;
};

export function SimulationReplayBar({
  replay,
  name,
  from,
  onLine,
}: {
  readonly replay: Standing;
  /**
   * **The name of the match being reviewed**, the one read in the list.
   *
   * ⚠️ **The panel only showed its identifier** — `mate-in-nine` — and the
   * user asked *« Revoir quelle partie ??? »* on 2026-12-01: an identifier is
   * not a name, and this one looked like nothing he had just clicked.
   */
  readonly name: string;
  /** Which group the replayed match comes from — « une partie livrée avec le jeu », « une des vôtres ». */
  readonly from: string;
  readonly onLine: (words: readonly string[], typed: string) => void;
}) {
  const atStart = replay.at === 0;
  const atEnd = replay.at === replay.played;

  useEffect(() => {
    const press = (event: KeyboardEvent): void => {
      if (typing()) return;
      if (event.key === 'ArrowLeft' && !atStart) onLine(['replay', 'back'], 'replay back');
      if (event.key === 'ArrowRight' && !atEnd) onLine(['replay', 'next'], 'replay next');
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [atStart, atEnd, onLine]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Revoir « {name} »</CardTitle>
        <CardDescription>
          coup {replay.at} sur {replay.played} · {from}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {/* ⚠️ **Un bouton pour revenir au début** *(2026-12-01)*. Il y avait
            « end » et pas son contraire : l'utilisateur a demandé pourquoi.
            Rouvrir la partie la remet au coup 0, c'est la même chose. */}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={atStart}
          onClick={() => onLine(['replay', '--from', replay.id], `replay --from ${replay.id}`)}
        >
          ⇤ au début
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={atStart}
          onClick={() => onLine(['replay', 'back'], 'replay back')}
        >
          ← coup précédent
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={atEnd}
          onClick={() => onLine(['replay', 'next'], 'replay next')}
        >
          coup suivant →
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={atEnd}
          onClick={() => onLine(['replay', 'end'], 'replay end')}
        >
          à la fin ⇥
        </Button>
        {/* ⚠️ **`show board` est parti** *(2026-12-01)* : chaque réponse porte
            déjà le plateau dans la fenêtre, donc le bouton le redemandait pour
            rien. L'utilisateur : *« à quoi sert le bouton show board puisque
            le board s'affiche dans le card partie ? »* */}
        {/* ⚠️ **Et le bouton « écrire toute la partie dans un fichier » est
            parti aussi** *(4.3.1)*. Il appelait `replay full`, qui écrivait la
            partie dans deux fichiers d'un dossier. L'utilisateur : *« ça sert
            à rien et il faudra mettre à jour l'interface web qui utilise cette
            commande pour exporter les fichiers dans un dossier, ce qui n'a
            plus lieu d'être »*. La partie est en base ; on la regarde coup par
            coup avec les quatre boutons ci-dessus. */}
      </CardContent>
    </Card>
  );
}
