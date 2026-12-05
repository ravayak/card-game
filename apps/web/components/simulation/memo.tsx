'use client';

/**
 * **Le mémo des commandes, et l'index des mots du moteur** — story 4.1.3.
 *
 * *« j'ai pas envie de me rappeler exactement ce qu'il faut taper pour replay
 * un match »* — l'utilisateur, le 2026-10-25.
 *
 * Un dépliant par verbe : ses paramètres un par un, une phrase, un exemple.
 * **Cliquer l'exemple remplit la ligne de saisie** au lieu de le faire taper.
 *
 * ⚠️ **Tous les verbes, sans exception**, depuis le 2026-10-27 : il n'y a plus
 * qu'un champ, donc plus de verbe qui se tape ailleurs. Les exemples de
 * `start-game` et `start-game-from` se cliquent comme les autres — c'est même ainsi
 * qu'on commence une partie sans retaper une position à la main.
 *
 * ⚠️ **Rien n'est écrit ici.** Tout vient de `VERBS` et `ENGINE_WORDS`, que
 * `packages/simulation/src/verbs.ts` tient et sur lesquels les refus de la
 * commande sont composés. Un mémo écrit à la main se périmerait en trois
 * semaines sans que rien ne rougisse — et ce sont ses exemples que
 * l'utilisateur recopie.
 *
 * ⚠️ **Les phrases sont en français, les exemples en anglais** : le mémo est
 * de la documentation, et ce qu'on tape est le mot du moteur. Exception à
 * `.claude/rules/language.md`, posée le 2026-10-26.
 */
import type { EngineWords, Verb } from '@card/simulation';
import { asTyped } from '@/lib/simulation-line';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

/** Ce que la page sait des verbes : les deux familles, chacune de son côté. */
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
  /** La ligne cliquée, posée dans le champ du bas. */
  readonly onPick: (line: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Les commandes</CardTitle>
          <CardDescription>
            Cliquez sur un exemple : il s’écrit dans le champ du bas. À vous de l’envoyer.
          </CardDescription>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Les mots du moteur</CardTitle>
          <CardDescription>
            {words.length} listes · {words.reduce((sum, list) => sum + list.words.length, 0)} mots · le détail est
            dans Docs/moteur/reference.md
          </CardDescription>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>
    </div>
  );
}
