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
 * ⚠️ **Et le JSON n'est fabriqué qu'une fois le dépliant ouvert.** Un bloc par carte
 * d'un coup, c'est lourd pour rien : `AccordionContent` ne monte son contenu
 * que déplié.
 *
 * ⚠️ **Aucun mot du jeu n'est écrit ici** : les sections, leurs titres et les
 * cartes arrivent en données, et un test lit cette source pour le vérifier.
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

/** Combien de cartes, au singulier quand il n'y en a qu'une. */
export const howMany = (count: number): string => `${count} ${count === 1 ? 'carte' : 'cartes'}`;

export function CardsIndex({
  sections,
  scopes,
}: {
  readonly sections: readonly CardsSection[];
  /**
   * **Les deux environnements, et lequel est ouvert** — story 4.4, tranché par
   * l'utilisateur le 2026-12-07 : *« Deux liens en haut »*.
   *
   * ⚠️ **Trois faits par lien, aucune décision ici** : le mot, l'adresse et
   * l'actif sont calculés par `cardsScopes()`, dans `apps/web/lib/`, qui est
   * mesuré — la couverture ne lit pas les `.tsx`.
   */
  readonly scopes: readonly ScopeLink[];
}) {
  const all = sections.reduce((count, one) => count + one.cards.length, 0);
  // ⚠️ **Toutes les cartes, pour celles qui en nomment une** *(4.6, décision
  // G)* : une carte qui invoque une créature nommée dit ses dégâts et son
  // armure, et il faut lire la carte nommée pour les connaître.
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

        {/* **L'environnement, dit et changeable** *(4.4)*. La page s'ouvrait
            sur `local` sans le dire, et on n'en changeait qu'en tapant une
            adresse : les cartes de `prod` n'étaient lues par personne. */}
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
                        <span className="font-mono">{cardText(shown.card, language, every).name}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {shown.card.id} v{shown.v}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col gap-3">
                      <CardSentences text={cardText(shown.card, language, every)} />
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
