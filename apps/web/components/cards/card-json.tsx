'use client';

/**
 * **A card, as its file writes it** — story 4.1.5.
 *
 * *« juste un lien qui ouvre la carte et affiche de manière brute ce que
 * présente la carte dans le json. […] Présenté de façon un peu plus
 * présentable. »* — the user, on 2026-10-28.
 *
 * « Un peu plus présentable » means **three things and not one more**:
 * indented, colored, and copyable. Nothing is translated or reordered —
 * writing a card in French is story 4.1.6.
 *
 * ⚠️ **The coloring builds no HTML.** The JSON is cut into pieces by
 * `lib/cards.ts`, and each piece comes out in a `<span>` as text: no
 * `dangerouslySetInnerHTML`, so there is nothing a card could inject.
 *
 * ⚠️ **And this component decides nothing**: coverage does not measure
 * `.tsx` files. The cutting, the price and what a card is live in
 * `apps/web/lib/cards.ts`, which is measured.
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
 * The color of each kind of piece — a Tailwind class, and nothing else.
 *
 * ⚠️ **The keys are the constants of `lib/cards.ts`**, never the words
 * spelled out: that is the « Pas de chaîne de caractères en dur » rule of
 * `.claude/rules/language.md`, and renaming a kind of piece is then done in a
 * single place. *(They were spelled out; review of 2026-10-31, finding 9.)*
 */
const PAINTED: Readonly<Record<Morsel, string>> = {
  [KEY]: 'text-primary',
  [TEXT]: 'text-emerald-600 dark:text-emerald-400',
  [NUMBER]: 'text-amber-600 dark:text-amber-400',
  [WORD]: 'text-violet-600 dark:text-violet-400',
  [PLAIN]: 'text-muted-foreground',
};

/** What a card shows when folded: its price, and what it is. */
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
   * **The clipboard does not exist everywhere** — not without HTTPS, not in
   * some browsers. So we do nothing other than not show the check mark: a
   * development tool has no business falling over for a button.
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
          // The index is the key: the pieces of a JSON document never
          // reorder themselves, and two identical pieces are two pieces.
          <span key={at} className={PAINTED[piece.is]}>
            {piece.text}
          </span>
        ))}
      </pre>
    </div>
  );
}
