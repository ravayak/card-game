'use client';

/**
 * **The card index** — story 4.1.5.
 *
 * *« un index de toutes les cartes qui s'affichent dans une autre page […] je
 * veux avoir un visuel par classe et par carte avec un dépliant pour chacune
 * des cartes (accodion shadcn par exemple) »* — the user, on 2026-10-28.
 *
 * One section per class, one disclosure per card, and the file's JSON inside.
 *
 * ⚠️ **`type="multiple"`: two cards stay open together**, and that is what
 * allows comparing them side by side. It is the only one of the two decisions
 * a test can catch — *« keeps two cards of the SAME section open at once »*,
 * and they really must be from the **same** section: under `multiple`, nothing
 * ever closes from one section to another *(review of 2026-10-31, finding 5)*.
 *
 * **One `Accordion` per section is a readability choice, not a rule** — one
 * shadcn card per class, with its title and its count. Under `type="multiple"`
 * a single `Accordion` would behave the same, so no test holds it, and we do
 * not pretend otherwise.
 *
 * ⚠️ **And the JSON is only built once the disclosure is open.** One block per
 * card all at once is heavy for nothing: `AccordionContent` only mounts its
 * contents when unfolded.
 *
 * ⚠️ **No word of the game is written here**: the sections, their titles and
 * the cards arrive as data, and a test reads this source to check it.
 */
import { cardText } from '@card/card-text';

import Link from 'next/link';
import type { CardsSection, ScopeLink } from '@/lib/cards';
import { CardJson } from '@/components/cards/card-json';
import { CardSentences } from '@/components/cards/card-text';
import { LanguagePicker, useLanguage } from '@/components/cards/language';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/** How many cards, singular when there is only one. */
export const howMany = (count: number): string => `${count} ${count === 1 ? 'carte' : 'cartes'}`;

export function CardsIndex({
  sections,
  scopes,
}: {
  readonly sections: readonly CardsSection[];
  /**
   * **The two environments, and which one is open** — story 4.4, settled by
   * the user on 2026-12-07: *« Deux liens en haut »*.
   *
   * ⚠️ **Three facts per link, no decision here**: the word, the address and
   * which one is active are computed by `cardsScopes()`, in `apps/web/lib/`,
   * which is measured — coverage does not read `.tsx` files.
   */
  readonly scopes: readonly ScopeLink[];
}) {
  const all = sections.reduce((count, one) => count + one.cards.length, 0);
  // ⚠️ **Every card, for the ones that name another** *(4.6, decision G)*: a
  // card that summons a named creature states its damage and its armor, and
  // the named card has to be read to know them.
  const every = sections.flatMap((one) => one.cards.map((shown) => shown.card));
  const [language, choose] = useLanguage();

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-4 p-6 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-mono text-lg font-bold">
          the cards{' '}
          <span className="font-normal text-muted-foreground">
            {howMany(all)} · {sections.length - 1} classes
          </span>
        </h1>

        {/* **The scope, said out loud and changeable** *(story 4.4)*. The page used
            to open on `local` without saying so, and the only way to change it was to
            type an address: nobody ever read the cards of `prod`. */}
        <nav aria-label="the environment" className="flex items-center gap-2 font-mono text-xs">
          <span className="text-muted-foreground">--scope</span>
          {scopes.map((one) => (
            <Link
              key={one.scope}
              href={one.href}
              aria-current={one.active ? 'page' : undefined}
              className={
                one.active
                  ? 'rounded border bg-muted px-2 py-1 font-bold text-foreground'
                  : 'rounded border px-2 py-1 text-muted-foreground hover:bg-accent'
              }
            >
              {one.scope}
            </Link>
          ))}
        </nav>
      </div>

      {/* A `div` and not a `span`: it carries a `p`, hence a flow element — which is
          invalid inside a phrasing element *(review of 2026-11-12, finding 9)*. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          Chaque dépliant montre la carte telle qu&apos;un joueur la lit, et son fichier replié dessous.
        </p>
        <LanguagePicker language={language} choose={choose} />
      </div>

      {sections.map((section) => (
        <Card key={section.title}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-baseline justify-between gap-2 text-base">
              <span>{section.title}</span>
              <span className="font-mono text-xs font-normal text-muted-foreground">
                {howMany(section.cards.length)}
              </span>
            </CardTitle>
            {section.cards.length > 0 ? null : (
              <CardDescription>aucune carte pour l’instant</CardDescription>
            )}
          </CardHeader>
          {section.cards.length === 0 ? null : (
            <CardContent>
              <Accordion type="multiple" className="w-full">
                {section.cards.map((shown) => (
                  <AccordionItem key={shown.card.id} value={shown.card.id}>
                    <AccordionTrigger className="gap-3">
                      <span className="flex flex-1 flex-wrap items-center justify-between gap-2 pr-2">
                        <span className="font-mono">{cardText(shown.card, language, every).name}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {shown.card.id} v{shown.v}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col gap-3">
                      <CardSentences text={cardText(shown.card, language, every)} />
                      {/* ⚠️ **The JSON does not go away, it folds** — settled on
                          2026-11-03: `/cards` is a tool, and comparing the sentence
                          with the data by eye is what one comes here to do. */}
                      <Collapsible>
                        <CollapsibleTrigger className="text-xs text-muted-foreground underline underline-offset-4">
                          le fichier
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pt-2">
                          <CardJson shown={shown} />
                        </CollapsibleContent>
                      </Collapsible>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          )}
        </Card>
      ))}
    </main>
  );
}
