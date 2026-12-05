'use client';

/**
 * **La barre du rejeu** — story 4.1.3.
 *
 * *« On devrait avoir une interface dédiée pour le replay avec next (flèche à
 * droite par exemple), back (flèche à gauche), show board, full… »* —
 * dont les deux derniers sont partis depuis —
 * l'utilisateur, le 2026-10-25.
 *
 * ⚠️ **Elle dit où l'on en est**, et c'est ce qui manquait le plus : il a
 * rejoué une partie à zéro coup en croyant le rejeu cassé. `coup 3 sur 5` est
 * lu sur `Simulation.replay`, que `standingOnDisk()` remplit — jamais extrait du
 * texte imprimé, qui n'est pas fait pour être relu par une machine.
 *
 * ⚠️ **Elle dit de quel groupe la partie vient** — story 4.1.7. `mate-in-nine`
 * et une partie à soi se ressemblent dans une barre qui n'affiche qu'un
 * identifiant, et les deux ne se jouent pas pareil : **on ne joue pas sur une
 * partie que le jeu livre**, et la base le refuse.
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
  name,
  from,
  onLine,
}: {
  readonly replay: Standing;
  /**
   * **Le nom de la partie qu'on revoit**, celui qu'on lit dans la liste.
   *
   * ⚠️ **Le panneau n'affichait que son identifiant** — `mate-in-nine` — et
   * l'utilisateur a demandé *« Revoir quelle partie ??? »* le 2026-12-01 : un
   * identifiant n'est pas un nom, et celui-ci ne ressemblait à rien de ce
   * qu'il venait de cliquer.
   */
  readonly name: string;
  /** De quel groupe vient la partie rejouée — « une partie livrée avec le jeu », « une des vôtres ». */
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
