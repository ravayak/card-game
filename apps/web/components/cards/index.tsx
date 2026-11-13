'use client';

/**
 * **L'index des cartes** — story 4.1.5.
 *
 * *« un index de toutes les cartes qui s'affichent dans une autre page […] je
 * veux avoir un visuel par classe et par carte avec un dépliant pour chacune
 * des cartes (accodion shadcn par exemple) »* — l'utilisateur, le 2026-10-28.
 *
 * Une carte par section, un dépliant par carte, et le JSON du fichier dedans.
 *
 * ⚠️ **`type="multiple"` : deux cartes restent ouvertes ensemble**, et c'est ce
 * qui permet de les comparer côte à côte. C'est la seule des deux décisions
 * qu'un test puisse attraper — *« keeps two cards of the SAME section open at
 * once »*, et il faut bien qu'elles soient de la **même** section : sous
 * `multiple`, rien ne se referme jamais d'une section à l'autre *(relecture du
 * 2026-10-31, constat 5)*.
 *
 * **Un `Accordion` par section est un choix de lisibilité, pas une règle** —
 * une carte shadcn par classe, avec son titre et son compte. Sous
 * `type="multiple"` un `Accordion` unique se comporterait pareil, donc aucun
 * test ne le tient, et on ne prétend pas le contraire.
 *
 * ⚠️ **Et le JSON n'est fabriqué qu'une fois le dépliant ouvert.** 38 blocs
 * d'un coup, c'est lourd pour rien : `AccordionContent` ne monte son contenu
 * que déplié.
 *
 * ⚠️ **Aucun mot du jeu n'est écrit ici** : les sections, leurs titres et les
 * cartes arrivent en données, et un test lit cette source pour le vérifier.
 */
import { cardText } from '@card/card-text';

import type { CardsSection } from '@/lib/cards';
import { CardJson } from '@/components/cards/card-json';
import { CardSentences } from '@/components/cards/card-text';
import { LanguagePicker, useLanguage } from '@/components/cards/language';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/** Combien de cartes, au singulier quand il n'y en a qu'une. */
export const howMany = (count: number): string => `${count} ${count === 1 ? 'carte' : 'cartes'}`;

export function CardsIndex({ sections }: { readonly sections: readonly CardsSection[] }) {
  const all = sections.reduce((count, one) => count + one.cards.length, 0);
  const [language, choose] = useLanguage();

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-4 p-6 text-sm">
      <h1 className="font-mono text-lg font-bold">
        the cards{' '}
        <span className="font-normal text-muted-foreground">
          {howMany(all)} · {sections.length - 1} classes
        </span>
      </h1>

      {/* Un `div` et non un `span` : il porte un `p`, donc un élément de flux
          — invalide dans un élément de phrase *(relecture 2026-11-12,
          constat 9)*. */}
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
                        <span className="font-mono">{cardText(shown.card, language).name}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {shown.card.id} v{shown.v}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col gap-3">
                      <CardSentences text={cardText(shown.card, language)} />
                      {/* ⚠️ **Le JSON ne disparaît pas, il se replie** — tranché
                          le 2026-11-03 : `/cards` est un outil, et comparer la
                          phrase à la donnée à l'œil est ce qu'on y fait. */}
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
