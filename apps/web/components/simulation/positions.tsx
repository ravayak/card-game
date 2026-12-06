'use client';

/**
 * **Les situations sauvegardées** — la liste déroulante, ce qu'elles tiennent, et
 * comment on en efface une.
 *
 * ⚠️ **Il n'y a plus de carte « Commencer une partie »**, depuis la recette du
 * 2026-10-27 : *« vire cet input … c'est plus source d'erreurs qu'autre chose,
 * c'est très mal conçu. Quand on démarre une partie on la démarre en tapant
 * toute la commande et non pas seulement "a1:thief@lower/hero:thief
 * e8:mage@upper/hero:mage" dans l'input en faisant "sauter" le start !!!! On
 * garde qu'un seul input »*. Un champ qui prenait une position **sans** son
 * verbe apprenait une syntaxe qui n'existe nulle part ailleurs.
 *
 * **Donc une partie se commence en tapant `start-game` ou `start-game-from`**, dans la
 * ligne du bas, comme tout le reste. Cette carte ne commence rien : elle dit
 * **ce qu'on a sous la main**, et le bouton écrit la ligne au lieu de la
 * jouer — c'est au doigt de l'utilisateur d'appuyer sur « jouer ».
 *
 * ⚠️ **Et on peut en effacer une.** L'utilisateur avait répondu *« non — git
 * s'en occupe »* le 2026-10-25, puis demandé le contraire le 2026-10-27, après
 * usage : *« une liste déroulante qu'on doit également pouvoir supprimer »*.
 * Les deux phrases sont dans la story, annexe 3.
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

/** Ce qu'on sait d'un début de partie, écrit en clair — tout est compté de sa ligne. */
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
          // ⚠️ **Le mot du code, pas une périphrase** *(2026-12-06)*. « graine
          // 2026 » puis « les tirages partent de 2026 » ont été refusés tous
          // les deux ; et à la question « quel est l'intérêt produit ? », la
          // réponse est : **cette page n'a pas de joueur**. *« on ne parle pas
          // de joueur ici, on parle de quelqu'un qui réalise une simulation,
          // c'est-à-dire un testeur ; les joueurs n'auront pas accès à ça,
          // donc typiquement moi seul pour le moment »*. Celui qui lit cette
          // ligne lit aussi la colonne `seed` de `match_start` : c'est donc ce
          // mot-là qu'il faut écrire, et lui seul permet de faire le lien.
          <span title="Le nombre dont partent tous les tirages de la partie — les pioches, les deux forteresses, les cibles d’un balayage. Même seed, mêmes tirages. Absent : les tirages ne se reproduisent pas.">
            {' '}
            · <span className="font-mono">seed {facts.seed}</span>
          </span>
        )}
      </p>
      {/* ⚠️ **Repliée au départ** *(2026-12-06)* : une position tient trois
          lignes de mots collés, et l'utilisateur l'a dit — *« ça nuit à la
          lisibilité du card d'emblée »*. Ce qu'on lit d'un coup d'œil, ce
          sont les deux lignes au-dessus ; la position, on la déplie quand on
          la veut. */}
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
  /** Le verbe qui commence une partie depuis une situation — il vient du paquet. */
  readonly startFrom: string;
  /** Le verbe qui en efface une — du paquet lui aussi. */
  readonly deletePosition: string;
  /** La ligne **posée** dans le champ du bas, pas jouée. */
  readonly onPick: (line: string) => void;
  /** Une ligne à jouer, mots déjà faits — la page ne met rien devant. */
  readonly onLine: (words: readonly string[], typed: string) => void;
}) {
  const [chosen, setChosen] = useState<string | undefined>(positions[0]?.name);
  const [asking, setAsking] = useState(false);
  /**
   * ⚠️ **Celui qu'on vient d'effacer n'est plus dans la liste** *(recette du
   * 2026-12-04)*. Sans ce repli, supprimer le début de partie choisi laissait
   * la section **vide** — plus de liste déroulante remplie, plus de bouton —
   * alors que les autres étaient toujours là, et il fallait recharger la page.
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
