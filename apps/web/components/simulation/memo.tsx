'use client';

/**
 * **The command memo, and the index of the engine's words** — story 4.1.3.
 *
 * *« j'ai pas envie de me rappeler exactement ce qu'il faut taper pour replay
 * un match »* — the user, on 2026-10-25.
 *
 * One disclosure per verb: its parameters one by one, a sentence, an example.
 * **Clicking the example fills the input line** instead of making it be typed.
 *
 * ⚠️ **Every verb, without exception**, since 2026-10-27: there is only one
 * field left, so there is no verb typed anywhere else. The examples of
 * `start-game` and `start-game-from` are clicked like the others — that is
 * even how a match is started without retyping a position by hand.
 *
 * ⚠️ **Nothing is written here.** Everything comes from `VERBS` and
 * `ENGINE_WORDS`, which `packages/simulation/src/verbs.ts` holds and on which
 * the command's refusals are composed. A memo written by hand would go stale
 * in three weeks without anything turning red — and it is its examples that
 * the user copies.
 *
 * ⚠️ **The sentences are in French, the examples in English**: the memo is
 * documentation, and what is typed is the engine's word. An exception to
 * `.claude/rules/language.md`, set on 2026-10-26.
 */
import { ChevronDown } from 'lucide-react';
import type { EngineWords, Verb } from '@card/simulation';
import { asTyped } from '@/lib/simulation-line';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

/**
 * **A card that folds away** — asked for on 2026-12-06: *« Fais en sorte de
 * pouvoir réduire les cards latéraux "les commandes" et "les mots du moteur".
 * […] devraient être des cards placés au-dessus en tête de page de manière à
 * agrandir la largeur du conteneur principal »*.
 *
 * So: **closed to begin with**, two bands at the top of the page, and all the
 * space given back to what is really being done — playing.
 *
 * ⚠️ **The title and its sentence stay readable when the card is closed**:
 * that is what tells what is about to be opened, and what the number counts.
 */
function Folded({
  title,
  says,
  children,
}: {
  readonly title: string;
  readonly says: React.ReactNode;
  readonly children: React.ReactNode;
}) {
  return (
    <Collapsible asChild>
      <Card className="h-fit gap-0 py-0">
        <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-6 py-4 text-left hover:bg-muted/40">
          <span className="flex min-w-0 flex-col gap-1">
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{says}</CardDescription>
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pb-4">{children}</CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

/** What the page knows of the verbs: the two families, each on its own side. */
export type Memo = {
  readonly match: readonly Verb[];
  readonly replay: readonly Verb[];
};

export function SimulationMemo({
  memo,
  words,
  onPick,
}: {
  readonly memo: Memo;
  readonly words: readonly EngineWords[];
  /** The clicked line, put into the field at the bottom. */
  readonly onPick: (line: string) => void;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Folded
        title="Les commandes"
        says="Cliquez sur un exemple : il s’écrit dans le champ du bas. À vous de l’envoyer."
      >
        <Accordion type="multiple" className="w-full">
          {[...memo.match, ...memo.replay].map((verb, at) => {
            const replaying = at >= memo.match.length;
            return (
              <AccordionItem key={`${verb.words}-${at}`} value={`${verb.words}-${at}`}>
                <AccordionTrigger className="py-2 text-left font-mono text-xs">
                  <span>{replaying ? `replay ${verb.words}` : verb.words}</span>
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-3 pb-3">
                  <p className="text-xs text-muted-foreground">{verb.does}</p>
                  {verb.forms.map((form) => {
                    const line = replaying ? `replay ${form.example}` : form.example;
                    return (
                      <div key={form.words} className="flex flex-col gap-1 border-l-2 border-accent pl-3">
                        <p className="font-mono text-xs">{form.words}</p>
                        <p className="text-xs text-muted-foreground">{form.does}</p>
                        {[...form.needs, ...form.takes].map((one) => (
                          <p key={one.written} className="text-xs">
                            <span className="font-mono text-primary">{one.written}</span>{' '}
                            <span className="text-muted-foreground">{one.says}</span>
                          </p>
                        ))}
                        <button
                          type="button"
                          className="mt-1 w-full rounded border bg-muted/50 px-2 py-1 text-left font-mono text-xs hover:bg-accent"
                          onClick={() => onPick(asTyped(line))}
                        >
                          {line}
                        </button>
                      </div>
                    );
                  })}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </Folded>

      <Folded
        title="Les mots du moteur"
        says={`${words.length} listes · ${words.reduce((sum, list) => sum + list.words.length, 0)} mots · le détail est dans Docs/moteur/reference.md`}
      >
        <Accordion type="multiple" className="w-full">
          {words.map((list) => (
            <AccordionItem key={list.says} value={list.says}>
              <AccordionTrigger className="py-2 text-left text-xs">
                <span className="flex w-full justify-between pr-2">
                  <span>{list.says}</span>
                  <span className="text-muted-foreground">{list.words.length}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3 font-mono text-xs text-muted-foreground">
                {list.words.join(' · ')}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Folded>
    </div>
  );
}
