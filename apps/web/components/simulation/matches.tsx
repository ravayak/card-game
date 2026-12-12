'use client';

/**
 * **Your matches** — story 4.1.3, **redesigned on 2026-12-06**.
 *
 * *« Mettre une icone trash et virer "supprimer cette partie". Pourquoi on a un
 * bouton "toutes mes parties"? Pourquoi on a encore cette liste déroulante de
 * merde??? […] Une modale avec les parties avec un bouton trash, un bouton
 * renommer, le bouton en faire un début de partie »* — the user, on
 * 2026-12-06.
 *
 * So, and this is all the card contains:
 *
 * | What is seen | Where |
 * |---|---|
 * | the open match, its name, its date, its moves, and **replay** | the card |
 * | **every** match, one per line, with their four buttons | the window |
 *
 * **The drop-down list is removed**: it showed only one match at a time and
 * offered nothing. A single button opens the window, and the window does
 * everything — open, rename, keep the start, delete, one or several.
 *
 * ⚠️ **No new verb**: every button types what we would have typed. Deleting
 * three matches sends three `delete-game`.
 *
 * ⚠️ **Two cards, a single component** — story 4.1.7: the matches shipped with
 * the game are replayed and not written to, so their rows have neither a
 * checkbox nor a button. It is `kind` that decides.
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

/** Which of the two lists: your own matches, or the repository's. */
export type MatchesKind = 'yours' | 'shipped';

/**
 * A line to play, words already made — and it returns its promise.
 *
 * ⚠️ **What it returns is the refusal** *(2026-12-06)*: the sentence when the
 * line was refused, nothing when it went through. That is what lets a button
 * show the refusal **where the player is looking**, instead of leaving it at
 * the bottom of the screen, in the log — *« ça devrait être dans une modale
 * qui s'affiche »*.
 */
type Line = (words: readonly string[], typed: string) => void | Promise<string | undefined>;

/** What each card carries — title, sentence, and what it says when empty. */
export const LOOKS: Readonly<
  Record<MatchesKind, { title: string; says: string; empty: string; label: string; opens: string; window: string }>
> = {
  yours: {
    title: '2 · Jouer vos parties',
    says: 'Une partie commencée ici se continue dans le terminal, et une partie commencée dans le terminal se continue ici.',
    // **Two lists, two labels**: both cards are the same component, so a
    // shared label would point at two of them and no test could click one or
    // the other any more — measured on 2026-10-28.
    label: 'a match to open',
    opens: 'mes parties',
    window: 'Toutes vos parties',
    // ⚠️ **A single string, with no tag in the middle.** Cut by a `<span>`,
    // the sentence can no longer be found by its text and the test that holds
    // it fails whatever is written — measured on 2026-10-27.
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
   * ⚠️ **It returns its promise** *(review of 2026-12-05, finding 3)*: the
   * bulk deletion sends one per match, and each must be **awaited**. Without
   * that the last answer to arrive overwrites the others.
   */
  readonly onLine: Line;
  /** Absent: your own matches, with all their buttons. */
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
 * **The open match** — one row, and the two buttons at hand on it: **replay**,
 * and 🎬 **make it a demonstration** *(4.3.3, asked for on 2026-12-06:
 * « Aucun bouton pour mettre la partie en cours en démonstration ? »)*. The
 * rest is in the window.
 *
 * ⚠️ **A match with zero moves cannot be replayed**, and the button says so
 * instead of letting people believe the replay is broken: the user spent ten
 * minutes on that very question on 2026-10-25.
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
  /** **The refusal, said in front of the player** — and the field stays open, with what was typed. */
  const [refused, setRefused] = useState<string | undefined>(undefined);
  /**
   * ⚠️ **Not on a match we only watch** *(2026-12-06)*. Both cards draw this
   * row, so the button also appeared on the demonstrations card — « en faire
   * une démonstration » on a match that already is one, and on a match shipped
   * with the game, which the package would refuse.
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
          {/* ⚠️ **On the OPEN match, and not only in the window**
              *(2026-12-06)*. We have just played the mate: that is when we
              want to keep it, not after reopening a list — *« Aucun bouton
              pour mettre la partie en cours en démonstration ? »*. */}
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
              // **Refused, the line leaves the field open**: the typed name
              // is still there, there is only one word to change.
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
            {/* ⚠️ **It does not repeat the button that opened the field** —
                the ninth decision of 2026-12-06, in STORY-4.3.3: the one that
                opens says what it is going to do, this one says we save. */}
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
 * **What the engine refused, said in front of the player** — 2026-12-06.
 *
 * ⚠️ **The log was not enough**: it is right at the bottom of the page, and
 * the player is looking at the field just filled in. *« Le message […]
 * apparaît dans l'écran de partie […] alors que ça devrait être dans une
 * modale qui s'affiche »*. The sentence stays in the log **as well**: it is
 * the history of what was typed, and it is not sorted.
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
 * **The window of every match** — story 4.3.4, redesigned on 2026-12-06.
 *
 * One row per match: you click it to open it, and **four buttons** follow it —
 * rename, make it a saved start, make it a demonstration match *(4.3.3)*,
 * delete. The checkboxes serve to delete several at once, which the user asked
 * for on 2026-12-05: *« on doit sélectionner plusieurs parties pour les
 * supprimer et pas une à la fois »*.
 *
 * ⚠️ **A demonstration carries four as well**, and the third one changes
 * meaning: 🎬 becomes ↩ « ne plus en faire une démonstration ». It keeps ⊞
 * « en faire un début de partie », which writes nothing on it — it saves its
 * position elsewhere, in `match_start`, and that is the way to start again
 * from a position being shown. A match **shipped with the game** carries none
 * of them: the package would refuse all four.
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
  /** **The match being marked as a demonstration** (4.3.3) — it is waiting for its name. */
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
   * **One line per match, one after the other** — it is what we would type.
   *
   * ⚠️ **And each one is AWAITED** *(review of 2026-12-05, finding 3)*: the
   * lines all went out at once, so the last answer to arrive overwrote the
   * others, and the page still showed erased matches.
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
                      {/* **Make it a demonstration match, or make it playable
                          again** *(4.3.3)*. The same place carries both: a
                          match is on one side or the other, never both. */}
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
                    {/* ⚠️ **The name is mandatory** *(decision B of
                        2026-12-06)*: a list of demonstrations showing nothing
                        but uuids would be useless. */}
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
