'use client';

/**
 * **Les cartes en jeu, en pastilles qu'on clique** — story 4.1.5.
 *
 * C'est la demande d'origine, le 2026-10-28 : *« ce qui serait fantastique
 * c'est de rajouter un lien par carte dans l'affichage (ou on voir snare, bolt
 * etc) qui ouvre une popup et affiche les caractéristiques de la carte en
 * question »*.
 *
 * ✅ **Et ça règle une gêne du même jour** : l'utilisateur a dû taper
 * `show deck lower` pour voir ce qu'il venait de donner. La main est ici en
 * permanence, et il n'a plus à la demander.
 *
 * ⚠️ **On ne cherche AUCUN nom de carte dans le texte imprimé.** L'affichage de
 * la simulation est une chaîne ; y retrouver `snare` et `bolt` voudrait dire
 * apprendre la forme des phrases du paquet, `bolt` se ferait attraper au milieu
 * d'un refus ou d'un identifiant de pièce, et le jour où une phrase change les
 * pastilles disparaîtraient **en silence**. Les listes arrivent en données,
 * dans `Simulation.inHand`.
 *
 * ⚠️ **Le panneau dit de quelle partie il parle** : un rejeu ne parle pas de
 * celle que la page a ouverte.
 *
 * ⚠️ **Et il ne nomme aucun camp** : les deux noms sont les clés de ce qu'il
 * reçoit. Un test lit cette source pour le vérifier.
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

/** Ce qu'on écrit quand une main ou une pioche est vide. */
const NOTHING = '—';

/**
 * **Les deux rangées d'un camp**, dans l'ordre : la liste qu'elles lisent, et
 * le mot qu'elles écrivent.
 *
 * Une donnée plutôt que deux blocs recopiés : le nom de la rangée et la liste
 * qu'elle montre viennent du **même** endroit, donc ils ne peuvent pas se
 * décaler — c'est exactement le défaut que la relecture a trouvé.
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
   * **Le nom de la partie dont ces cartes sont**, pas son identifiant.
   *
   * ⚠️ `mate-in-nine` s'affichait ici, et l'utilisateur a dû le dire deux fois
   * le 2026-12-01 : ce n'est pas un nom, et ça ne ressemble à rien de ce qu'il
   * vient de cliquer. Absent, on retombe sur l'identifiant — un panneau dessiné
   * sans nom vaut mieux qu'un panneau qui ne dit pas de quelle partie il parle.
   */
  readonly name?: string;
  /** Le catalogue, pour ouvrir la carte d'une pastille — passé par la page. */
  readonly cards: readonly CardShown[];
}) {
  const [language, choose] = useLanguage();
  const [open, setOpen] = useState<CardId | undefined>(undefined);
  /**
   * **Le panneau est replié au départ** *(2026-12-01)*. Il prenait la moitié
   * de l'écran avec trente pastilles, au-dessus de ce qu'on regardait —
   * l'utilisateur : *« il faut qu'il soit réduit et dépliable repliable à
   * volonté »*.
   */
  const [unfolded, unfold] = useState(false);
  const shown = cards.find((one) => one.card.id === open);
  // Toutes les cartes de la partie, pour celles qui en nomment une — 4.6, G.
  const every = cards.map((one) => one.card);

  const pills = (held: readonly CardId[], where: string) =>
    held.length === 0 ? (
      <span className="text-muted-foreground">{NOTHING}</span>
    ) : (
      held.map((id, at) => (
        // L'index entre dans la clé : une main porte deux fois la même carte,
        // et ce sont deux pastilles.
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
        {/* Nommée, pour que l'identifiant de la partie dont ce panneau parle se
            distingue de celui que la liste des parties affiche de son côté. */}
        <section aria-label="the cards in play" className="flex flex-col gap-2">
          {Object.entries(inHand.sides).map(([side, held]) => (
            <div key={side} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="w-14 font-mono text-xs text-muted-foreground">{side}</span>
              {/* ⚠️ **Chaque rangée est nommée par le MOT QU'ON LIT** — `main`,
                  `pioche` —, jamais par la liste qu'elle montre *(relecture
                  4.1.5, constat 6)*.

                  Sans nom du tout, échanger les deux listes ne faisait rougir
                  aucun test : les pastilles étaient cherchées dans **tout** le
                  panneau, et un échange y garde exactement les mêmes boutons.

                  Et nommer la rangée d'après `of` — la liste — ne valait pas
                  mieux : l'étiquette suivait l'échange, donc elle restait juste
                  et la mutation passait encore. Mesuré : 0 rouge. Ce qui
                  compte pour qui regarde l'écran est que la rangée **marquée
                  « main »** porte la main, et c'est ce mot-là qui nomme. */}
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
              {/* ⚠️ **Et le JSON reste visible, déplié** — tranché par
                  l'utilisateur le 2026-10-28 : *« le JSON brut reste-t-il
                  visible sous les phrases ? => dans la simulation oui »*. */}
              <CardJson shown={shown} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
