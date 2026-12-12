'use client';

/**
 * **The cards in play, as pills you click** — story 4.1.5.
 *
 * This is the original request, on 2026-10-28: *« ce qui serait fantastique
 * c'est de rajouter un lien par carte dans l'affichage (ou on voir snare, bolt
 * etc) qui ouvre une popup et affiche les caractéristiques de la carte en
 * question »*.
 *
 * ✅ **And it settles an annoyance from the same day**: the user had to type
 * `show deck lower` to see what he had just handed out. The hand is here all
 * the time, and he no longer has to ask for it.
 *
 * ⚠️ **We look for NO card name in the printed text.** The simulation's output
 * is a string; finding `snare` and `bolt` in there would mean learning the
 * shape of the package's sentences, `bolt` would get caught in the middle of a
 * refusal or of a piece identifier, and the day a sentence changes the pills
 * would disappear **in silence**. The lists arrive as data, in
 * `Simulation.inHand`.
 *
 * ⚠️ **The panel says which match it is talking about**: a replay does not
 * talk about the one the page has opened.
 *
 * ⚠️ **And it names no side**: both names are the keys of what it receives. A
 * test reads this source to check it.
 */
import { useState } from 'react';
import type { CardId } from '@card/engine';
import type { Held } from '@card/simulation';
import type { CardShown } from '@/lib/cards';
import type { HeldInMatch } from '@/lib/simulation';
import { cardText } from '@card/card-text';

import { CardJson } from '@/components/cards/card-json';
import { CardSentences } from '@/components/cards/card-text';
import { LanguagePicker, useLanguage } from '@/components/cards/language';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/** What we write when a hand or a deck is empty. */
const NOTHING = '—';

/**
 * **The two rows of a side**, in order: the list they read, and the word they
 * write.
 *
 * Data rather than two copied blocks: the name of the row and the list it
 * shows come from the **same** place, so they cannot drift apart — that is
 * exactly the defect the review found.
 */
const ROWS = Object.freeze([
  { of: 'hand', says: 'main' },
  { of: 'deck', says: 'pioche' },
] as const satisfies readonly { of: keyof Held; says: string }[]);

export function SimulationInHand({
  inHand,
  cards,
  name,
}: {
  readonly inHand: HeldInMatch;
  /**
   * **The name of the match these cards belong to**, not its identifier.
   *
   * ⚠️ `mate-in-nine` was shown here, and the user had to say it twice on
   * 2026-12-01: it is not a name, and it looks like nothing he has just
   * clicked. Absent, we fall back on the identifier — a panel drawn without a
   * name is better than a panel that does not say which match it talks about.
   */
  readonly name?: string;
  /** The catalogue, to open the card behind a pill — passed by the page. */
  readonly cards: readonly CardShown[];
}) {
  const [language, choose] = useLanguage();
  const [open, setOpen] = useState<CardId | undefined>(undefined);
  /**
   * **The panel starts folded** *(2026-12-01)*. It took up half the screen with
   * thirty pills, above what we were looking at — the user: *« il faut qu'il
   * soit réduit et dépliable repliable à volonté »*.
   */
  const [unfolded, unfold] = useState(false);
  const shown = cards.find((one) => one.card.id === open);
  // Every card of the match, for those that name one — 4.6, G.
  const every = cards.map((one) => one.card);

  const pills = (held: readonly CardId[], where: string) =>
    held.length === 0 ? (
      <span className="text-muted-foreground">{NOTHING}</span>
    ) : (
      held.map((id, at) => (
        // The index goes into the key: a hand carries the same card twice,
        // and those are two pills.
        <button
          key={`${where}-${id}-${at}`}
          type="button"
          title="Ouvre la carte."
          onClick={() => setOpen(id)}
          className="rounded-md border px-2 py-0.5 font-mono text-xs transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          {id}
        </button>
      ))
    );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          <button type="button" className="text-left" onClick={() => unfold((was) => !was)}>
            {unfolded ? '▾' : '▸'} Les cartes en jeu
          </button>
        </CardTitle>
        <CardDescription>
          <span data-slot="in-hand-match">{name ?? inHand.id}</span>{' '}
        — cliquez sur une carte pour la lire.
        </CardDescription>
      </CardHeader>
      {!unfolded ? null : (
      <CardContent>
        {/* Named, so that the identifier of the match this panel talks about
            can be told apart from the one the match list shows on its side. */}
        <section aria-label="the cards in play" className="flex flex-col gap-2">
          {Object.entries(inHand.sides).map(([side, held]) => (
            <div key={side} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="w-14 font-mono text-xs text-muted-foreground">{side}</span>
              {/* ⚠️ **Each row is named by the WORD WE READ** — `main`,
                  `pioche` —, never by the list it shows *(review 4.1.5,
                  finding 6)*.

                  With no name at all, swapping the two lists made no test go
                  red: the pills were looked for across the **whole** panel,
                  and a swap keeps exactly the same buttons in it.

                  And naming the row after `of` — the list — was no better: the
                  label followed the swap, so it stayed correct and the
                  mutation still went through. Measured: 0 red. What matters to
                  whoever looks at the screen is that the row **marked
                  « main »** carries the hand, and it is that word that
                  names. */}
              {ROWS.map(({ of, says }) => (
                <span key={says} aria-label={`${side} ${says}`} className="flex flex-wrap items-center gap-1">
                  <span className="w-12 text-xs text-muted-foreground">{says}</span>
                  {pills(held[of], `${side}-${of}`)}
                </span>
              ))}
            </div>
          ))}
        </section>
      </CardContent>
      )}

      <Dialog open={shown !== undefined} onOpenChange={(still) => setOpen(still ? open : undefined)}>
        <DialogContent className="sm:max-w-xl">
          {shown === undefined ? null : (
            <>
              <DialogHeader>
                <DialogTitle>{cardText(shown.card, language, every).name}</DialogTitle>
                <DialogDescription className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono">
                    {shown.card.id} v{shown.v}
                  </span>
                  <LanguagePicker language={language} choose={choose} />
                </DialogDescription>
              </DialogHeader>
              <CardSentences text={cardText(shown.card, language, every)} />
              {/* ⚠️ **And the JSON stays visible, unfolded** — settled by the
                  user on 2026-10-28: *« le JSON brut reste-t-il visible sous
                  les phrases ? => dans la simulation oui »*. */}
              <CardJson shown={shown} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
