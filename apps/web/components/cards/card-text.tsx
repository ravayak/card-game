'use client';

/**
 * **Une carte, écrite pour un joueur** — story 4.1.6.1.
 *
 * ⚠️ **Ce composant ne recompose aucune phrase.** Il en reçoit des entières —
 * c'est tout le travail de la [story 4.1.6](../../../../implementation-artifacts/STORY-4.1.6-une-carte-ecrite-en-francais.md) —
 * et il les met en forme. Un `join` ou un `+` sur du texte de carte serait
 * l'échec de cette story-là, à l'écran cette fois.
 *
 * ⚠️ **Et le retrait d'une réaction imbriquée est une DONNÉE** : `Line.depth`
 * le dit, et *Cycle* en porte deux. Ce n'est pas une marge inventée ici.
 */
import { type CardText } from '@card/card-text';

import { Badge } from '@/components/ui/badge';

/** De combien une ligne rentre, par niveau de tiroir. */
const STEP = '1.25rem';

export function CardSentences({ text }: { readonly text: CardText }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {text.cost.map((price) => (
          <Badge key={price.color} variant="secondary" className="font-mono font-normal">
            {price.says}
          </Badge>
        ))}
        <span>{text.type}</span>
        {text.stats.map((stat) => (
          <span key={stat} className="font-mono">
            {stat}
          </span>
        ))}
        {text.keywords.map((keyword) => (
          <Badge key={keyword} variant="outline">
            {keyword}
          </Badge>
        ))}
      </span>

      {text.text.length > 0 && (
        <p className="flex flex-col gap-1 text-sm" data-slot="card-sentences">
          {text.text.map((line, at) => (
            <span key={`${at}-${line.says}`} style={{ paddingInlineStart: `calc(${line.depth} * ${STEP})` }}>
              {line.says}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
