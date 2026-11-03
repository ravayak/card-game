'use client';

/**
 * **Une carte, telle que son fichier l'écrit** — story 4.1.5.
 *
 * *« juste un lien qui ouvre la carte et affiche de manière brute ce que
 * présente la carte dans le json. […] Présenté de façon un peu plus
 * présentable. »* — l'utilisateur, le 2026-10-28.
 *
 * « Un peu plus présentable » veut dire **trois choses et pas une de plus** :
 * indenté, coloré, et copiable. Rien n'est traduit ni réordonné — écrire une
 * carte en français est la story 4.1.6.
 *
 * ⚠️ **La coloration ne fabrique aucun HTML.** Le JSON est découpé en morceaux
 * par `lib/cards.ts`, et chaque morceau sort dans un `<span>` comme du texte :
 * pas de `dangerouslySetInnerHTML`, donc rien qu'une carte puisse injecter.
 *
 * ⚠️ **Et ce composant ne décide rien** : la couverture ne mesure pas les
 * `.tsx`. Le découpage, le prix et ce qu'une carte est vivent dans
 * `apps/web/lib/cards.ts`, qui est mesuré.
 */
import { useState } from 'react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import {
  type CardShown,
  KEY,
  type Morsel,
  NUMBER,
  PLAIN,
  TEXT,
  WORD,
  jsonOf,
  piecesOf,
  priceOf,
  whatItIs,
} from '@/lib/cards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

/**
 * La couleur de chaque sorte de morceau — une classe Tailwind, et rien d'autre.
 *
 * ⚠️ **Les clés sont les constantes de `lib/cards.ts`**, jamais les mots en
 * clair : c'est la règle « Pas de chaîne de caractères en dur » de
 * `.claude/rules/language.md`, et un renommage de morceau se fait alors à un
 * seul endroit. *(Elles étaient écrites en clair ; relecture du 2026-10-31,
 * constat 9.)*
 */
const PAINTED: Readonly<Record<Morsel, string>> = {
  [KEY]: 'text-primary',
  [TEXT]: 'text-emerald-600 dark:text-emerald-400',
  [NUMBER]: 'text-amber-600 dark:text-amber-400',
  [WORD]: 'text-violet-600 dark:text-violet-400',
  [PLAIN]: 'text-muted-foreground',
};

/** Ce qu'une carte montre repliée : son prix, et ce qu'elle est. */
export function CardSummary({ shown }: { readonly shown: CardShown }) {
  return (
    <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      {priceOf(shown.card.cost).map((pill) => (
        <Badge key={pill.color} variant="secondary" className="font-mono font-normal">
          {pill.says}
        </Badge>
      ))}
      <span>{whatItIs(shown.card)}</span>
      <span className="font-mono">v{shown.v}</span>
    </span>
  );
}

export function CardJson({ shown }: { readonly shown: CardShown }) {
  const [copied, setCopied] = useState(false);
  const json = jsonOf(shown.card);

  /**
   * **Le presse-papier n'existe pas partout** — pas sans HTTPS, pas dans
   * certains navigateurs. On ne fait donc rien d'autre que ne pas afficher la
   * coche : un outil de développement n'a pas à tomber pour un bouton.
   */
  const copy = (): void => {
    void navigator.clipboard?.writeText(json).then(() => setCopied(true));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <CardSummary shown={shown} />
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-label={`copy ${shown.card.id}`}
          title="copie le json de cette carte, pour le coller ailleurs"
          onClick={copy}
        >
          {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
          copier
        </Button>
      </div>
      <pre className="overflow-x-auto rounded-md border bg-muted/40 p-3 font-mono text-xs leading-tight">
        {piecesOf(json).map((piece, at) => (
          // L'index fait la clé : les morceaux d'un JSON ne se réordonnent
          // jamais, et deux morceaux identiques sont deux morceaux.
          <span key={at} className={PAINTED[piece.is]}>
            {piece.text}
          </span>
        ))}
      </pre>
    </div>
  );
}
