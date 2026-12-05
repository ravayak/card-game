'use client';

/**
 * **Vos parties** — story 4.1.3.
 *
 * *« on devrait avoir une liste de sélection des matchs plutôt qu'un
 * tableau »* et *« c'est quoi les dates en haut dans chaque card? »* —
 * l'utilisateur, le 2026-10-25.
 *
 * Donc : une liste déroulante, le **nom** en premier, et l'identifiant écrit
 * dessous, en petit, parce que c'est lui qu'on recopie dans un terminal.
 *
 * ⚠️ **On sauvegarde la position d'une partie ici, et pas ailleurs** — recette du
 * 2026-10-26 : *« où sauvegarde-t-on une nouvelle position qu'on voudrait
 * rajouter et à partir de laquelle on voudrait jouer comme
 * checkmate-in-the-corner ? »*. Le verbe existait depuis la 4.1.3 ; il
 * fallait le taper. Le bouton tape ce qu'on aurait tapé, **et rien de plus** :
 * aucun verbe neuf, rien à écrire côté serveur. La situation sauvegardée remonte
 * aussitôt dans la carte des situations, parce que chaque réponse porte la liste.
 *
 * ⚠️ **Une partie à zéro coup ne se rejoue pas**, et le bouton le dit au lieu
 * de laisser croire que le rejeu est cassé : l'utilisateur a passé dix minutes
 * sur cette question-là le 2026-10-25.
 *
 * ⚠️ **Deux cartes, un seul composant** — story 4.1.7, demandée en ces mots :
 * *« attention la simulation dans l'interface doit faire la différence entre
 * "Vos parties" et les replay prêts à jouer »*. Les parties du dépôt sont
 * **livrées avec le jeu** : on les rejoue, on n'y joue pas — la base le
 * refuse —, donc elles n'ont qu'un bouton. Une seconde copie de ce fichier
 * divergerait au premier correctif ;
 * c'est `kind` qui décide, et **le composant porte les deux apparences**
 * plutôt que de recevoir six props qui peuvent se contredire.
 */
import { useState } from 'react';
import type { MatchListed } from '@/lib/simulation';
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
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

/** Combien de coups, au singulier quand il n'y en a qu'un. */
export const howMany = (count: number): string => `${count} ${count === 1 ? 'coup' : 'coups'}`;

/**
 * Un identifiant d'horloge, écrit pour un humain — `2026-10-25T21-57-31-739Z`
 * devient `25/10/2026 21:57`. Il **reste affiché** tel quel juste en dessous :
 * c'est lui qu'on tape au terminal.
 */
export const asClock = (id: string): string => {
  const read = /^(\d{4})-(\d{2})-(\d{2})T(\d{2})-(\d{2})/.exec(id);
  return read === null ? id : `${read[3]}/${read[2]}/${read[1]} ${read[4]}:${read[5]}`;
};

/** Ce qu'on montre d'une partie dans la liste : son nom, ou sa date. */
export const titleOf = (one: MatchListed): string => one.name ?? asClock(one.id);

/** Laquelle des deux listes : les parties à soi, ou celles du dépôt. */
export type MatchesKind = 'yours' | 'shipped';

/** Ce que chaque carte porte — titre, phrase, et ce qu'elle dit quand elle est vide. */
export const LOOKS: Readonly<Record<MatchesKind, { title: string; says: string; empty: string; label: string }>> = {
  yours: {
    title: '2 · Jouer vos parties',
    says: 'Ce sont les vôtres, et vous seul les jouez. Une partie commencée ici se continue dans le terminal, et une partie commencée dans le terminal se continue ici.',
    // **Deux listes, deux étiquettes** : les deux cartes sont le même
    // composant, donc une étiquette partagée en désignerait deux et aucun test
    // ne pourrait plus cliquer l'une ou l'autre — mesuré le 2026-10-28.
    label: 'a match to open',
    // ⚠️ **Une seule chaîne, sans balise au milieu.** Coupée par un `<span>`,
    // la phrase n'est plus trouvable par son texte et le test qui la tient
    // échoue quoi qu'on écrive — mesuré le 2026-10-27. Le mono sur un mot ne
    // vaut pas une phrase intenable.
    empty: 'Vous n’en avez aucune pour l’instant. Choisissez un début de partie ci-dessus, ou tapez une ligne start-game dans le champ du bas.',
  },
  shipped: {
    title: '3 · Regarder une partie de démonstration',
    says: 'Ces parties sont finies. Vous les regardez coup par coup, du premier au dernier. Vous ne pouvez pas y jouer.',
    empty: 'Il n’y en a aucune.',
    label: 'a match shipped with the game to open',
  },
};

export function SimulationMatches({
  matches,
  open,
  onChoose,
  onLine,
  kind = 'yours',
}: {
  readonly matches: readonly MatchListed[];
  readonly open: string | undefined;
  readonly onChoose: (id: string) => void;
  /** Une ligne à jouer, mots déjà faits — la page ne met rien devant. */
  readonly onLine: (words: readonly string[], typed: string) => void;
  /** Absent : les parties à soi, avec tous leurs boutons. */
  readonly kind?: MatchesKind;
}) {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState('');
  const [asking, setAsking] = useState(false);
  const [keeping, setKeeping] = useState(false);
  const [kept, setKept] = useState('');
  const chosen = matches.find((one) => one.id === open);
  const look = LOOKS[kind];

  if (matches.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{look.title}</CardTitle>
          <CardDescription>{look.empty}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{look.title}</CardTitle>
        <CardDescription>{look.says}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {/* **La liste et ses boutons sur une seule ligne** *(2026-12-01)* :
            les boutons étaient sous la liste, à l'autre bout du regard. */}
        <div className="flex flex-wrap items-center gap-2">
          <Select value={open ?? ''} onValueChange={onChoose}>
            <SelectTrigger aria-label={look.label} className="w-auto min-w-56">
              <SelectValue placeholder="choisissez une partie" />
            </SelectTrigger>
            <SelectContent>
              {matches.map((one) => (
                <SelectItem key={one.id} value={one.id}>
                  {titleOf(one)} · {howMany(one.played)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {chosen === undefined ? null : (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={chosen.played === 0}
                title={chosen.played === 0 ? 'aucun coup joué : il n’y a rien à rejouer' : undefined}
                onClick={() => onLine(['replay', '--from', chosen.id], `replay --from ${chosen.id}`)}
              >
                rejouer
              </Button>
              {kind === 'shipped' ? null : (
                <Button type="button" size="sm" variant="outline" onClick={() => setRenaming((was) => !was)}>
                  renommer
                </Button>
              )}
              {/* ⚠️ **Seulement sur VOS parties** *(2026-12-01)*. Le bouton
                  était aussi sur les parties de démonstration, qu'on ne joue
                  pas : l'utilisateur a demandé *« à quoi sert sauvegarder la
                  position dans une partie qu'on rejoue ? »*. À rien de
                  lisible — on le retire de là. */}
              {kind === 'shipped' ? null : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  title="Enregistre le plateau tel qu’il est en ce moment, pour pouvoir recommencer une partie à partir de là."
                  onClick={() => setKeeping((was) => !was)}
                >
                  en faire un début de partie
                </Button>
              )}
              {kind === 'shipped' ? null : (
                <Button type="button" size="sm" variant="destructive" onClick={() => setAsking(true)}>
                  supprimer cette partie
                </Button>
              )}
            </>
          )}
        </div>

        {chosen === undefined ? null : (
          <>
            {!renaming ? null : (
              <form
                className="flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  onLine([chosen.id, 'rename-game', name.trim()], `rename-game "${name.trim()}"`);
                  setName('');
                  setRenaming(false);
                }}
              >
                <Input
                  name="name"
                  aria-label="a name for this match"
                  placeholder="le mat du PRD"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
                <Button type="submit" size="sm">
                  renommer
                </Button>
              </form>
            )}

            {!keeping ? null : (
              <form
                className="flex flex-col gap-1"
                onSubmit={(event) => {
                  event.preventDefault();
                  const name = kept.trim();
                  onLine([chosen.id, 'save-position', name], `save-position ${name}`);
                  setKept('');
                  setKeeping(false);
                }}
              >
                <div className="flex gap-2">
                  <Input
                    name="kept"
                    aria-label="a name to keep this position under"
                    placeholder="mon-essai"
                    className="font-mono text-xs"
                    value={kept}
                    onChange={(event) => setKept(event.target.value)}
                  />
                  <Button type="submit" size="sm">
                    enregistrer ce début de partie
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  minuscules et tirets · un nom déjà pris est refusé, jamais écrasé · elle apparaîtra en haut
                </p>
              </form>
            )}

            <AlertDialog open={asking} onOpenChange={setAsking}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Supprimer la partie « {titleOf(chosen)} » ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {howMany(chosen.played)} · {chosen.id}
                    <br />
                    Sa ligne et tous ses coups s’en vont, et rien ne les rattrape.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onLine([chosen.id, 'delete-game'], 'delete-game')}>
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
