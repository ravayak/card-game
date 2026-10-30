'use client';

/**
 * **La barre du rejeu** — story 4.1.3.
 *
 * *« On devrait avoir une interface dédiée pour le replay avec next (flèche à
 * droite par exemple), back (flèche à gauche), show board, full… »* —
 * l'utilisateur, le 2026-10-25.
 *
 * ⚠️ **Elle dit où l'on en est**, et c'est ce qui manquait le plus : il a
 * rejoué une partie à zéro coup en croyant le rejeu cassé. `coup 3 sur 5` est
 * lu sur `Simulation.replay`, que `standingOnDisk()` remplit — jamais extrait du
 * texte imprimé, qui n'est pas fait pour être relu par une machine.
 *
 * ⚠️ **Elle dit de quel groupe la partie vient** — story 4.1.7. `mate-in-nine`
 * et une partie à soi se ressemblent dans une barre qui n'affiche qu'un
 * identifiant, et les deux ne se jouent pas pareil : l'une est commitée.
 *
 * ⚠️ **Les flèches du clavier ne marchent que hors des champs.** `↑` et `↓`
 * rappellent déjà les lignes tapées dans la ligne du bas ; `←` et `→` ne
 * pilotent le rejeu que lorsque le curseur n'est dans aucune saisie.
 */
import { useEffect } from 'react';
import type { Standing } from '@/lib/simulation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/** Vrai quand ce qui a le focus est une saisie — alors le clavier ne pilote rien. */
const typing = (): boolean => {
  const here = document.activeElement;
  return here instanceof HTMLInputElement || here instanceof HTMLTextAreaElement;
};

export function SimulationReplayBar({
  replay,
  from,
  onLine,
}: {
  readonly replay: Standing;
  /** De quel groupe vient la partie rejouée — « une partie de référence », « une des vôtres ». */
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
        <CardTitle className="text-base">Rejeu</CardTitle>
        <CardDescription>
          coup {replay.at} sur {replay.played} · {replay.id} · {from}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={atStart}
          onClick={() => onLine(['replay', 'back'], 'replay back')}
        >
          ← back
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={atEnd}
          onClick={() => onLine(['replay', 'next'], 'replay next')}
        >
          next →
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={atEnd}
          onClick={() => onLine(['replay', 'end'], 'replay end')}
        >
          ⇥ end
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onLine(['replay', 'show', 'board'], 'replay show board')}
        >
          show board
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onLine(['replay', 'full', replay.id], `replay full ${replay.id}`)}
        >
          full
        </Button>
      </CardContent>
    </Card>
  );
}
