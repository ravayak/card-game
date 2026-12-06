'use client';

/**
 * **Vos parties** — story 4.1.3, **redessinée le 2026-12-06**.
 *
 * *« Mettre une icone trash et virer "supprimer cette partie". Pourquoi on a un
 * bouton "toutes mes parties"? Pourquoi on a encore cette liste déroulante de
 * merde??? […] Une modale avec les parties avec un bouton trash, un bouton
 * renommer, le bouton en faire un début de partie »* — l'utilisateur, le
 * 2026-12-06.
 *
 * Donc, et c'est tout ce que la carte contient :
 *
 * | Ce qu'on voit | Où |
 * |---|---|
 * | la partie ouverte, son nom, sa date, ses coups, et **rejouer** | la carte |
 * | **toutes** les parties, une par ligne, avec leurs trois boutons | la fenêtre |
 *
 * **La liste déroulante est supprimée** : elle ne montrait qu'une partie à la
 * fois et n'offrait rien. Un seul bouton ouvre la fenêtre, et la fenêtre fait
 * tout — ouvrir, renommer, garder le début, supprimer, seul ou à plusieurs.
 *
 * ⚠️ **Aucun verbe neuf** : chaque bouton tape ce qu'on aurait tapé.
 * Supprimer trois parties envoie trois `delete-game`.
 *
 * ⚠️ **Deux cartes, un seul composant** — story 4.1.7 : les parties livrées
 * avec le jeu se rejouent et ne s'écrivent pas, donc leurs lignes n'ont ni
 * case à cocher ni bouton. C'est `kind` qui décide.
 */
import { useState } from 'react';
import { BookmarkPlus, Pencil, Trash2 } from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { aboutToErase, howMany, howManyMatches, rowOf, titleOf } from '@/lib/matches';
import { DELETE_GAME } from '@/lib/simulation-line';

/** Laquelle des deux listes : les parties à soi, ou celles du dépôt. */
export type MatchesKind = 'yours' | 'shipped';

/** Une ligne à jouer, mots déjà faits — et elle rend sa promesse. */
type Line = (words: readonly string[], typed: string) => void | Promise<void>;

/** Ce que chaque carte porte — titre, phrase, et ce qu'elle dit quand elle est vide. */
export const LOOKS: Readonly<
  Record<MatchesKind, { title: string; says: string; empty: string; label: string; opens: string; window: string }>
> = {
  yours: {
    title: '2 · Jouer vos parties',
    says: 'Une partie commencée ici se continue dans le terminal, et une partie commencée dans le terminal se continue ici.',
    // **Deux listes, deux étiquettes** : les deux cartes sont le même
    // composant, donc une étiquette partagée en désignerait deux et aucun test
    // ne pourrait plus cliquer l'une ou l'autre — mesuré le 2026-10-28.
    label: 'a match to open',
    opens: 'mes parties',
    window: 'Toutes vos parties',
    // ⚠️ **Une seule chaîne, sans balise au milieu.** Coupée par un `<span>`,
    // la phrase n'est plus trouvable par son texte et le test qui la tient
    // échoue quoi qu'on écrive — mesuré le 2026-10-27.
    empty: 'Vous n’en avez aucune pour l’instant. Choisissez un début de partie ci-dessus, ou tapez une ligne start-game dans le champ du bas.',
  },
  shipped: {
    title: '3 · Regarder une partie de démonstration',
    says: 'Ces parties sont finies. Vous les regardez coup par coup, du premier au dernier. Vous ne pouvez pas y jouer.',
    empty: 'Il n’y en a aucune.',
    label: 'a match shipped with the game to open',
    opens: 'les démonstrations',
    window: 'Les parties de démonstration',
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
  /**
   * ⚠️ **Elle rend sa promesse** *(relecture du 2026-12-05, constat 3)* : la
   * suppression groupée en envoie une par partie, et il faut **attendre**
   * chacune. Sans ça la dernière réponse arrivée écrase les autres.
   */
  readonly onLine: Line;
  /** Absent : les parties à soi, avec tous leurs boutons. */
  readonly kind?: MatchesKind;
}) {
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
        {chosen === undefined ? null : <Opened one={chosen} onLine={onLine} />}
        <AllOfThem matches={matches} look={look} kind={kind} onChoose={onChoose} onLine={onLine} />
      </CardContent>
    </Card>
  );
}

/**
 * **La partie ouverte** — une ligne, et le seul bouton qui s'y joue.
 *
 * ⚠️ **Une partie à zéro coup ne se rejoue pas**, et le bouton le dit au lieu
 * de laisser croire que le rejeu est cassé : l'utilisateur a passé dix minutes
 * sur cette question-là le 2026-10-25.
 */
function Opened({ one, onLine }: { readonly one: MatchListed; readonly onLine: Line }) {
  const row = rowOf(one);
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/40 px-3 py-2">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{titleOf(one)}</span>
        <span className="truncate font-mono text-xs text-muted-foreground">
          {[row.id, row.born, row.played].filter((piece) => piece !== undefined).join(' · ')}
        </span>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={one.played === 0}
        title={one.played === 0 ? 'aucun coup joué : il n’y a rien à rejouer' : undefined}
        onClick={() => onLine(['replay', '--from', one.id], `replay --from ${one.id}`)}
      >
        rejouer
      </Button>
    </div>
  );
}

/**
 * **La fenêtre de toutes les parties** — story 4.3.4, redessinée le 2026-12-06.
 *
 * Une ligne par partie : on la clique pour l'ouvrir, et **trois boutons** la
 * suivent — renommer, en faire un début de partie, supprimer. Les cases à
 * cocher servent à en supprimer plusieurs d'un coup, ce que l'utilisateur
 * demandait le 2026-12-05 : *« on doit sélectionner plusieurs parties pour les
 * supprimer et pas une à la fois »*.
 */
function AllOfThem({
  matches,
  look,
  kind,
  onChoose,
  onLine,
}: {
  readonly matches: readonly MatchListed[];
  readonly look: (typeof LOOKS)[MatchesKind];
  readonly kind: MatchesKind;
  readonly onChoose: (id: string) => void;
  readonly onLine: Line;
}) {
  const [shown, setShown] = useState(false);
  const [ticked, setTicked] = useState<readonly string[]>([]);
  const [going, setGoing] = useState<readonly MatchListed[]>([]);
  const [renaming, setRenaming] = useState<string | undefined>(undefined);
  const [keeping, setKeeping] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [kept, setKept] = useState('');
  const writable = kind === 'yours';
  const chosen = matches.filter((one) => ticked.includes(one.id));
  const alone = going.length === 1 ? going[0] : undefined;

  const tick = (id: string): void =>
    setTicked((was) => (was.includes(id) ? was.filter((one) => one !== id) : [...was, id]));

  const openIt = (id: string): void => {
    onChoose(id);
    setShown(false);
  };

  /**
   * **Une ligne par partie, l'une après l'autre** — c'est ce qu'on taperait.
   *
   * ⚠️ **Et on ATTEND chacune** *(relecture du 2026-12-05, constat 3)* : les
   * lignes partaient d'un coup, donc la dernière réponse arrivée écrasait les
   * autres, et la page montrait encore des parties effacées.
   */
  const eraseThem = async (): Promise<void> => {
    const erasing = going;
    setTicked([]);
    setGoing([]);
    setShown(false);
    for (const one of erasing) await onLine([one.id, DELETE_GAME], DELETE_GAME);
  };

  return (
    <Dialog
      open={shown}
      onOpenChange={(now) => {
        setShown(now);
        if (!now) {
          setRenaming(undefined);
          setKeeping(undefined);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline" className="self-start" aria-label={look.label}>
          {look.opens} · {matches.length}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{look.window}</DialogTitle>
          <DialogDescription>Cliquez une partie pour l’ouvrir.</DialogDescription>
        </DialogHeader>

        <div className="-mx-2 flex max-h-96 flex-col overflow-y-auto">
          {matches.map((one) => {
            const row = rowOf(one);
            return (
              <div key={one.id} className="flex flex-col border-b last:border-b-0">
                <div className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted/60">
                  {!writable ? null : (
                    <Checkbox
                      checked={ticked.includes(one.id)}
                      onCheckedChange={() => tick(one.id)}
                      aria-label={`choose ${one.id}`}
                    />
                  )}
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-3 py-1 text-left"
                    onClick={() => openIt(one.id)}
                  >
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {row.name === undefined ? (
                        <span className="font-mono text-xs text-muted-foreground">{row.id}</span>
                      ) : (
                        <>
                          <span className="font-medium">{row.name}</span>
                          <span className="ml-2 font-mono text-xs text-muted-foreground">{row.id}</span>
                        </>
                      )}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{row.born}</span>
                    <span className="w-16 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                      {row.played}
                    </span>
                  </button>
                  {!writable ? null : (
                    <div className="flex shrink-0 items-center gap-0.5">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8"
                        aria-label="renommer"
                        title="renommer"
                        onClick={() => {
                          setKeeping(undefined);
                          setName(row.name ?? '');
                          setRenaming((was) => (was === one.id ? undefined : one.id));
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8"
                        aria-label="en faire un début de partie"
                        title="Enregistre le plateau tel qu’il est en ce moment, pour pouvoir recommencer une partie à partir de là."
                        onClick={() => {
                          setRenaming(undefined);
                          setKept('');
                          setKeeping((was) => (was === one.id ? undefined : one.id));
                        }}
                      >
                        <BookmarkPlus className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label="supprimer cette partie"
                        title="supprimer cette partie"
                        onClick={() => setGoing([one])}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {renaming !== one.id ? null : (
                  <form
                    className="flex gap-2 px-2 pb-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void onLine([one.id, 'rename-game', name.trim()], `rename-game "${name.trim()}"`);
                      setName('');
                      setRenaming(undefined);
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

                {keeping !== one.id ? null : (
                  <form
                    className="flex flex-col gap-1 px-2 pb-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const under = kept.trim();
                      void onLine([one.id, 'save-position', under], `save-position ${under}`);
                      setKept('');
                      setKeeping(undefined);
                      setShown(false);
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
              </div>
            );
          })}
        </div>

        {chosen.length === 0 ? null : (
          <Button type="button" size="sm" variant="destructive" className="self-start" onClick={() => setGoing(chosen)}>
            <Trash2 className="size-4" />
            supprimer {howManyMatches(chosen.length)}
          </Button>
        )}

        <AlertDialog open={going.length > 0} onOpenChange={(now) => (now ? undefined : setGoing([]))}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {alone === undefined
                  ? `Supprimer ${howManyMatches(going.length)} ?`
                  : `Supprimer la partie « ${titleOf(alone)} » ?`}
              </AlertDialogTitle>
              <AlertDialogDescription className="whitespace-pre-line font-mono text-xs">
                {alone === undefined ? (
                  aboutToErase(going)
                ) : (
                  <>
                    {howMany(alone.played)} · {alone.id}
                    <br />
                    Sa ligne et tous ses coups s’en vont, et rien ne les rattrape.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>annuler</AlertDialogCancel>
              <AlertDialogAction onClick={() => void eraseThem()}>supprimer pour de bon</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}
