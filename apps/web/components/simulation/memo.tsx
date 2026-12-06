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
import { ChevronDown } from 'lucide-react';
import type { EngineWords, Verb } from '@card/simulation';
import { asTyped } from '@/lib/simulation-line';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

/**
 * **Une carte qu'on replie** — demandé le 2026-12-06 : *« Fais en sorte de
 * pouvoir réduire les cards latéraux "les commandes" et "les mots du moteur".
 * […] devraient être des cards placés au-dessus en tête de page de manière à
 * agrandir la largeur du conteneur principal »*.
 *
 * Donc : **fermées au départ**, deux bandeaux en haut de la page, et tout
 * l'espace rendu à ce qu'on fait vraiment — jouer.
 *
 * ⚠️ **Le titre et sa phrase restent lus quand la carte est fermée** : c'est
 * ce qui permet de savoir ce qu'on va ouvrir, et ce que compte le nombre.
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
