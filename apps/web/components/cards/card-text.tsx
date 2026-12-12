'use client';

/**
 * **A card, written for a player** — story 4.1.6.1.
 *
 * ⚠️ **This component recomposes no sentence.** It receives whole ones —
 * that is the entire work of [story 4.1.6](../../../../artifacts/stories/STORY-4.1.6-une-carte-ecrite-en-francais.md) —
 * and it lays them out. A `join` or a `+` on card text would be the failure of
 * that story, on the screen this time.
 *
 * ⚠️ **And the indent of a nested reaction is DATA**: `Line.depth` says so,
 * and *Cycle* carries two. It is not a margin invented here.
 */
import { type CardText } from '@card/card-text';

import { Badge } from '@/components/ui/badge';

/** How far a line is indented, per nesting level. */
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
