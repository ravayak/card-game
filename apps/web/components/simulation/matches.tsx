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
 * | **toutes** les parties, une par ligne, avec leurs quatre boutons | la fenêtre |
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
import { BookmarkPlus, Clapperboard, Pencil, Trash2, Undo2 } from 'lucide-react';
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
import { DELETE_GAME, DEMO_GAME, UNDEMO_GAME } from '@/lib/simulation-line';

/** Laquelle des deux listes : les parties à soi, ou celles du dépôt. */
export type MatchesKind = 'yours' | 'shipped';

/**
 * Une ligne à jouer, mots déjà faits — et elle rend sa promesse.
 *
 * ⚠️ **Ce qu'elle rend est le refus** *(2026-12-06)* : la phrase quand la
 * ligne a été refusée, rien quand elle est passée. C'est ce qui permet à un
 * bouton d'afficher le refus **là où le joueur regarde**, au lieu de le
 * laisser au bas de l'écran, dans le journal — *« ça devrait être dans une
 * modale qui s'affiche »*.
 */
type Line = (words: readonly string[], typed: string) => void | Promise<string | undefined>;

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
    says: 'Vous les regardez coup par coup, du premier au dernier, et personne n’y joue : celles que le jeu livre, jamais ; celles que vous avez marquées, tant qu’elles le sont.',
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
        {chosen === undefined ? null : <Opened one={chosen} kind={kind} onLine={onLine} />}
        <AllOfThem matches={matches} look={look} kind={kind} onChoose={onChoose} onLine={onLine} />
      </CardContent>
    </Card>
  );
}

/**
 * **La partie ouverte** — une ligne, et les deux boutons qu'on y a sous la
 * main : **rejouer**, et 🎬 **en faire une démonstration** *(4.3.3, demandé le
 * 2026-12-06 : « Aucun bouton pour mettre la partie en cours en
 * démonstration ? »)*. Le reste est dans la fenêtre.
 *
 * ⚠️ **Une partie à zéro coup ne se rejoue pas**, et le bouton le dit au lieu
 * de laisser croire que le rejeu est cassé : l'utilisateur a passé dix minutes
 * sur cette question-là le 2026-10-25.
 */
function Opened({
  one,
  kind,
  onLine,
}: {
  readonly one: MatchListed;
  readonly kind: MatchesKind;
  readonly onLine: Line;
}) {
  const row = rowOf(one);
  const [marking, setMarking] = useState(false);
  const [shownAs, setShownAs] = useState('');
  /** **Le refus, dit devant le joueur** — et le champ reste ouvert, avec ce qu'il a tapé. */
  const [refused, setRefused] = useState<string | undefined>(undefined);
  /**
   * ⚠️ **Pas sur une partie qu'on ne fait que regarder** *(2026-12-06)*. Les
   * deux cartes dessinent cette ligne, donc le bouton s'affichait aussi sur
   * la carte des démonstrations — « en faire une démonstration » sur une
   * partie qui en est déjà une, et sur une partie livrée avec le jeu, que le
   * paquet refuserait.
   */
  const playable = kind === 'yours' && one.demo !== true;
  return (
    <div className="flex flex-col gap-2 rounded-md border bg-muted/40 px-3 py-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{titleOf(one)}</span>
          <span className="truncate font-mono text-xs text-muted-foreground">
            {[row.id, row.born, row.played].filter((piece) => piece !== undefined).join(' · ')}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {/* ⚠️ **Sur la partie OUVERTE, et pas seulement dans la fenêtre**
              *(2026-12-06)*. On vient de jouer le mat : c'est là qu'on veut le
              garder, pas après avoir rouvert une liste — *« Aucun bouton pour
              mettre la partie en cours en démonstration ? »*. */}
          {!playable ? null : (
            <Button
              type="button"
              size="sm"
              variant="outline"
              title="Elle passe dans les démonstrations : on la regarde coup par coup, et plus personne n’y joue."
              onClick={() => {
                setShownAs(row.name ?? '');
                setMarking((was) => !was);
              }}
            >
              <Clapperboard className="size-4" />
              en faire une démonstration
            </Button>
          )}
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
      </div>

      {!marking ? null : (
        <form
          className="flex flex-col gap-1"
          onSubmit={(event) => {
            event.preventDefault();
            const under = shownAs.trim();
            void (async () => {
              const said = await onLine([one.id, DEMO_GAME, under], `${DEMO_GAME} "${under}"`);
              // **Refusée, la ligne laisse le champ ouvert** : le nom tapé est
              // encore là, il n'y a qu'un mot à changer.
              if (said !== undefined) return setRefused(said);
              setShownAs('');
              setMarking(false);
            })();
          }}
        >
          <div className="flex gap-2">
            <Input
              name="shownAsOpen"
              aria-label="a name to show the open match under"
              placeholder="le mat du PRD"
              value={shownAs}
              onChange={(event) => setShownAs(event.target.value)}
            />
            {/* ⚠️ **Il ne répète pas le bouton qui a ouvert le champ** — la
                neuvième décision du 2026-12-06, dans STORY-4.3.3 : celui qui
                ouvre dit ce qu'il va faire, celui-ci dit qu'on enregistre. */}
            <Button type="submit" size="sm">
              enregistrer
            </Button>
          </div>
        </form>
      )}

      <Refused says={refused} onClose={() => setRefused(undefined)} />
    </div>
  );
}

/**
 * **Ce que le moteur a refusé, dit devant le joueur** — 2026-12-06.
 *
 * ⚠️ **Le journal n'y suffisait pas** : il est tout en bas de la page, et le
 * joueur regarde le champ qu'il vient de remplir. *« Le message […] apparaît
 * dans l'écran de partie […] alors que ça devrait être dans une modale qui
 * s'affiche »*. La phrase reste dans le journal **aussi** : c'est l'historique
 * de ce qu'on a tapé, et il ne se trie pas.
 */
function Refused({ says, onClose }: { readonly says: string | undefined; readonly onClose: () => void }) {
  return (
    <AlertDialog open={says !== undefined} onOpenChange={(now) => (now ? undefined : onClose())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cette partie n’a pas été marquée</AlertDialogTitle>
          <AlertDialogDescription className="font-mono text-xs">{says}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>choisir un autre nom</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * **La fenêtre de toutes les parties** — story 4.3.4, redessinée le 2026-12-06.
 *
 * Une ligne par partie : on la clique pour l'ouvrir, et **quatre boutons** la
 * suivent — renommer, en faire un début de partie, en faire une partie de
 * démonstration *(4.3.3)*, supprimer. Les cases à cocher servent à en
 * supprimer plusieurs d'un coup, ce que l'utilisateur demandait le
 * 2026-12-05 : *« on doit sélectionner plusieurs parties pour les supprimer
 * et pas une à la fois »*.
 *
 * ⚠️ **Une démonstration en porte quatre aussi**, et le troisième change de
 * sens : 🎬 devient ↩ « ne plus en faire une démonstration ». Elle garde ⊞
 * « en faire un début de partie », qui n'écrit rien sur elle — il enregistre
 * sa position ailleurs, dans `match_start`, et c'est la façon de repartir
 * d'une position qu'on montre. Une partie **livrée avec le jeu** n'en porte
 * aucun : le paquet refuserait les quatre.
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
  /** **La partie qu'on est en train de marquer comme démonstration** (4.3.3) — elle attend son nom. */
  const [marking, setMarking] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [kept, setKept] = useState('');
  const [shownAs, setShownAs] = useState('');
  const [refused, setRefused] = useState<string | undefined>(undefined);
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
          setMarking(undefined);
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
                  {!(writable || one.demo === true) ? null : (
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
                      {/* **En faire une partie de démonstration, ou la rendre
                          jouable** *(4.3.3)*. Le même emplacement porte les
                          deux : une partie est d'un côté ou de l'autre, jamais
                          des deux. */}
                      {one.demo === true ? (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-8"
                          aria-label="ne plus en faire une démonstration"
                          title="Elle revient dans vos parties, et on peut y rejouer."
                          onClick={() => void onLine([one.id, UNDEMO_GAME], UNDEMO_GAME)}
                        >
                          <Undo2 className="size-4" />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-8"
                          aria-label="en faire une partie de démonstration"
                          title="Elle passe dans les démonstrations : on la regarde coup par coup, et plus personne n’y joue."
                          onClick={() => {
                            setRenaming(undefined);
                            setKeeping(undefined);
                            setShownAs(row.name ?? '');
                            setMarking((was) => (was === one.id ? undefined : one.id));
                          }}
                        >
                          <Clapperboard className="size-4" />
                        </Button>
                      )}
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

                {marking !== one.id ? null : (
                  <form
                    className="flex flex-col gap-1 px-2 pb-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const under = shownAs.trim();
                      void (async () => {
                        const said = await onLine([one.id, DEMO_GAME, under], `${DEMO_GAME} "${under}"`);
                        if (said !== undefined) return setRefused(said);
                        setShownAs('');
                        setMarking(undefined);
                      })();
                    }}
                  >
                    <div className="flex gap-2">
                      <Input
                        name="shownAs"
                        aria-label="a name to show this match under"
                        placeholder="le mat du PRD"
                        value={shownAs}
                        onChange={(event) => setShownAs(event.target.value)}
                      />
                      <Button type="submit" size="sm">
                        enregistrer
                      </Button>
                    </div>
                    {/* ⚠️ **Le nom est obligatoire** *(décision B du 2026-12-06)* :
                        une liste de démonstrations qui n'afficherait que des
                        uuid ne servirait à rien. */}
                    <p className="text-xs text-muted-foreground">
                      elle passe dans « Regarder une partie de démonstration » · on peut la démarquer ensuite
                    </p>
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

        <Refused says={refused} onClose={() => setRefused(undefined)} />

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
