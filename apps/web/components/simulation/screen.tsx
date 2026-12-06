'use client';

/**
 * **La simulation** — story 4.1.1, refaite à la 4.1.3.
 *
 * Elle assemble, elle ne dessine plus tout. Sept morceaux :
 *
 * | | |
 * |---|---|
 * | `simulation/positions.tsx` | les situations sauvegardées, ce qu'elles tiennent, et comment on en efface une |
 * | `simulation/matches.tsx` | la liste déroulante des parties, et ce qu'on en fait — **deux fois** : les vôtres, et celles du dépôt (4.1.7) |
 * | `simulation/in-hand.tsx` | la main et la pioche de chaque camp, en pastilles qu'on clique (4.1.5) |
 * | `simulation/replay-bar.tsx` | le rejeu, avec ses flèches et son compte de coups |
 * | la fenêtre | **une seule**, et tout y passe : la ligne tapée, puis la réponse entière |
 * | `simulation/memo.tsx` | le mémo des commandes, et l'index des mots du moteur |
 *
 * ⚠️ **Une seule fenêtre, depuis le 2026-10-27.** Il y en avait deux : un
 * plateau redessiné en place, et le journal sous lui. Mais **chaque réponse de
 * la commande porte déjà le plateau** — donc la page le demandait une seconde
 * fois et l'affichait deux fois. *« tout se répète, c'est complètement
 * stupide ???? pourquoi tu n'affiches pas tout dans la même fenêtre ??? »*,
 * l'utilisateur, le 2026-10-27. Le second affichage est retiré, et avec lui un
 * aller-retour au serveur par ligne jouée.
 *
 * ⚠️ **Aucune règle ici, et aucun verbe.** Ce composant met l'identifiant de la
 * partie ouverte devant la ligne tapée, l'envoie, et affiche ce qui revient. Il
 * ne sait pas ce qu'est un camp, une phase ni une action : **il n'en nomme
 * aucune**, et un test le vérifie en lisant **dix** fichiers, commentaires
 * retirés — les six de la page, et les quatre que la story 4.1.5 a ajoutés
 * *(le compte disait encore six ; relecture du 2026-10-31, constat 8)*.
 *
 * ⚠️ **L'identifiant est donné à CHAQUE appel**, et la règle de la story 3.8.4
 * tient mot pour mot : *« `match` ne devine jamais de quelle partie on parle.
 * On le lui dit, à chaque commande. »* C'est la page qui le dit, pas les doigts
 * de celui qui tape.
 */
import { useEffect, useRef, useState } from 'react';
import type { EngineWords } from '@card/simulation';
import type { CardShown } from '@/lib/cards';
// **Un seul chemin vers `titleOf`** *(relecture du 2026-12-05, R2)* : il
// passait par le composant, qui le réexportait — donc à travers un fichier que
// la couverture ne mesure pas.
import { titleOf } from '@/lib/matches';
import type { Simulation } from '@/lib/simulation';
import { fromGroup, takesNoMatchId, wordsOf } from '@/lib/simulation-line';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SimulationPositions } from '@/components/simulation/positions';
import { SimulationInHand } from '@/components/simulation/in-hand';
import { SimulationMatches } from '@/components/simulation/matches';
import { type Memo, SimulationMemo } from '@/components/simulation/memo';
import { SimulationReplayBar } from '@/components/simulation/replay-bar';
import { SimulationWhere } from '@/components/simulation/where';

/**
 * Une ligne du journal : ce qu'on a tapé, et ce qui est revenu.
 *
 * ⚠️ `failed` dit que la **commande** n'a pas pris la ligne, pas que le moteur
 * a refusé l'action — ce refus-là est une réponse normale, il se lit dans
 * `text` comme au terminal.
 */
type Said = {
  readonly typed: string;
  readonly text: string;
  readonly failed: boolean;
};

/**
 * **Où les parties sont gardées, envoyé à chaque fois** — story 4.2.2.
 *
 * ⚠️ **Le choix voyage, il ne se range pas.** Si le serveur gardait « cette
 * page est en base » dans son coin, une requête perdue laisserait les deux
 * côtés en désaccord sur l'endroit où vit la partie. Il part donc avec chaque
 * ligne, comme les deux options partent avec chaque commande au terminal.
 */
async function ask(scope: string, words: readonly string[]): Promise<Simulation> {
  const said = await fetch('/api/simulation', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ words, scope }),
  });
  return (await said.json()) as Simulation;
}

/** L'état d'un environnement, sans rien jouer — ce qu'on demande en changeant d'environnement. */
async function askWhere(scope: string): Promise<Simulation> {
  return (await (await fetch(`/api/simulation?${new URLSearchParams({ scope }).toString()}`)).json()) as Simulation;
}

export function SimulationScreen({
  opening,
  memo,
  words,
  cards,
  startFrom,
  deletePosition,
  scopes,
}: {
  readonly opening: Simulation;
  readonly memo: Memo;
  readonly words: readonly EngineWords[];
  /**
   * **Le catalogue, pour ouvrir la carte d'une pastille** (4.1.5) — chargé par
   * la page, qui tourne sur le serveur. Le navigateur ne lit aucun fichier.
   */
  readonly cards: readonly CardShown[];
  /** Le verbe qui commence une partie depuis une situation — lu dans le paquet. */
  readonly startFrom: string;
  /** Le verbe qui efface une situation — lu dans le paquet lui aussi. */
  readonly deletePosition: string;
  /** Les environnements de la base — lus dans le paquet (4.2.2). */
  readonly scopes: readonly string[];
}) {
  const [simulation, setSimulation] = useState(opening);
  /**
   * **L'environnement, et lui seul** *(2026-12-01)*. Le support ne se choisit
   * plus : les parties vont dans la base. Celui de départ est le premier de la
   * liste — `local`, celui où l'on essaie, jamais celui des vraies parties.
   */
  const [scope, setScope] = useState<string>(scopes[0] as string);
  const [open, setOpen] = useState<string | undefined>(opening.matches[0]?.id);
  const [journal, setJournal] = useState<readonly Said[]>([]);
  const [line, setLine] = useState('');
  /** Les lignes déjà tapées, et où l'on en est dans leur rappel — flèche haut. */
  const before = useRef<readonly string[]>([]);
  const back = useRef(0);
  /** La fenêtre elle-même : elle suit le bas, comme un terminal. */
  const pane = useRef<HTMLElement>(null);

  useEffect(() => {
    const seen = pane.current;
    if (seen !== null) seen.scrollTop = seen.scrollHeight;
  }, [journal]);

  /**
   * **Envoie des mots déjà faits, et met le journal à jour.**
   *
   * Tout passe par là — ce qu'on tape comme ce qu'on clique —, donc il n'y a
   * qu'un seul endroit où une ligne part.
   */
  /**
   * ⚠️ **Elle rend le refus** *(2026-12-06)* — la phrase quand la ligne a été
   * refusée, rien quand elle est passée. Le journal la porte comme avant ; ce
   * qui change, c'est qu'un bouton qui a ouvert un champ peut la **montrer
   * là où le joueur regarde**, au lieu de la laisser au bas de l'écran : *« ça
   * devrait être dans une modale qui s'affiche »*.
   */
  const run = async (words: readonly string[], typed: string): Promise<string | undefined> => {
    if (words.length === 0) return undefined;
    const said = await ask(scope, words);
    setSimulation(said);
    setJournal((was) => [...was, { typed, text: said.text, failed: said.failed }]);
    // **Chaque réponse porte déjà le plateau** — c'est ce que la commande
    // imprime, et c'est pour ça qu'il n'y a plus de second affichage : la
    // page ne redemande rien, elle montre la réponse telle quelle.
    if (said.began !== undefined) {
      setOpen(said.began);
      return undefined;
    }
    // Une partie effacée n'est plus ouverte : la page la referme, et ouvre ce
    // qui reste.
    if (said.removed !== undefined && said.removed === open) {
      const left = said.matches[0]?.id;
      setOpen(left);
      if (left !== undefined) await draw(left);
    }
    return said.failed ? said.text : undefined;
  };

  /**
   * Dessine le plateau d'une partie **dans la fenêtre**, comme une ligne de plus.
   *
   * ⚠️ **Et il pose la réponse, comme `run` le fait** *(4.1.5, relecture
   * constats 3 et 4)*. Il ne la posait pas : il n'alimentait que le journal,
   * parce qu'avant cette story une réponse ne portait rien d'autre que du
   * texte. Depuis qu'elle porte **la main et la pioche**, ne pas la poser
   * coûtait deux choses : le panneau des cartes n'apparaissait pas tant qu'on
   * n'avait pas **tapé** une ligne, et passer d'une partie à l'autre par la
   * liste laissait le panneau sur la précédente — **avec son étiquette**.
   */
  const draw = async (id: string): Promise<void> => {
    setOpen(id);
    const shown = await ask(scope, [id, 'show', 'board']);
    setSimulation(shown);
    setJournal((was) => [...was, { typed: 'show board', text: shown.text, failed: shown.failed }]);
  };

  const choose = async (id: string): Promise<void> => {
    setJournal([]);
    await draw(id);
  };

  /** Ce qu'on tape : l'identifiant passe devant, sauf pour les trois verbes qui n'en veulent pas. */
  const typeIt = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    const typed = line;
    const said = wordsOf(typed);
    if (said.length === 0) return;
    before.current = [...before.current, typed];
    back.current = 0;
    setLine('');

    // **Et elle commence les parties**, depuis le 2026-10-27 : il n'y a plus
    // qu'un champ, donc plus de question sur lequel sert. `takesNoMatchId`
    // reconnaît `start-game`, `start-game-from` et le rejeu, qui partent sans
    // identifiant devant.
    if (takesNoMatchId(said)) {
      await run(said, typed);
      return;
    }
    // **Sans partie ouverte, la page ne devine rien** — elle le dit, comme la
    // ligne de commande le refuse.
    if (open === undefined) {
      setJournal((was) => [...was, { typed, text: 'choose a match first, or begin one', failed: true }]);
      return;
    }
    await run([open, ...said], typed);
  };

  /** Flèche haut, flèche bas : les coups précédents se rappellent, comme dans un shell. */
  const recall = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    const lines = before.current;
    if (lines.length === 0) return;
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      back.current = Math.min(back.current + 1, lines.length);
      setLine(lines[lines.length - back.current] as string);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      back.current = Math.max(back.current - 1, 0);
      setLine(back.current === 0 ? '' : (lines[lines.length - back.current] as string));
    }
  };

  /**
   * **Changer d'endroit redemande tout** : la liste des parties n'est pas la
   * même, donc celle qui était ouverte ne l'est plus. Le journal garde les
   * lignes déjà jouées et en reçoit une de plus — y compris quand le choix est
   * refusé, parce qu'un refus est une réponse.
   */
  const pick = async (picked: string): Promise<void> => {
    setScope(picked);
    setOpen(undefined);
    const said = await askWhere(picked);
    setSimulation(said);
    const text = said.failed ? said.text : said.where;
    setJournal((was) => [...was, { typed: `--scope ${picked}`, text, failed: said.failed }]);
  };

  /**
   * **Vider ce qu'on voit, sans rien effacer.** Il n'y a plus qu'une fenêtre
   * depuis le 2026-10-27, donc il n'y a plus qu'une chose à vider — *« tout
   * se répète … pourquoi tu n'affiches pas tout dans la même fenêtre ? »*.
   * La partie ouverte le reste, et son dossier n'est pas touché : c'est
   * `delete-game` qui efface, jamais ce bouton.
   */
  const clear = (): void => setJournal([]);

  const chosen = simulation.matches.find((one) => one.id === open);

  /**
   * **Le nom d'une partie, où qu'elle soit** — dans les vôtres ou dans celles
   * de démonstration. La barre de rejeu n'affichait que l'identifiant, et
   * `mate-in-nine` ne ressemble à rien de ce qu'on vient de cliquer.
   */
  const nameOf = (said: Simulation, id: string): string =>
    titleOf([...said.matches, ...said.demos, ...said.shipped].find((one) => one.id === id) ?? { id, played: 0 });

  return (
    <main className="mx-auto flex max-w-[96rem] flex-col gap-4 p-6 text-sm">
      {/* ⚠️ **Le titre ne dit plus où les parties sont gardées**
          *(2026-12-01)*. Il l'écrivait en anglais, et le choix de
          l'environnement est juste à côté : deux fois la même chose.

          ⚠️ **Et l'environnement n'a plus sa carte** *(2026-12-06)* : *« rend
          le card environnement de base beaucoup plus discret, d'ailleurs vire
          le et conserve la sélection du scope discrète dans un coin, ça
          bouffe un espace totalement déraisonnable »*. Une liste déroulante
          dans le coin du titre, et rien de plus. */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-lg font-bold">La simulation</h1>
        <SimulationWhere scopes={scopes} scope={scope} onPick={(picked) => void pick(picked)} />
      </div>

      {/* **Le mémo est passé en tête de page, replié** *(2026-12-06)* : il
          tenait une colonne de 22 rem sur la droite, et c'est elle qui
          serrait tout le reste. */}
      <SimulationMemo memo={memo} words={words} onPick={(said) => setLine(said)} />

      <div className="grid gap-4">
        <div className="flex flex-col gap-4">
          <SimulationPositions
            positions={simulation.positions}
            startFrom={startFrom}
            deletePosition={deletePosition}
            onPick={setLine}
            onLine={(said, typed) => void run(said, typed)}
          />

          {/* ⚠️ **`run` tel quel, sans `void` devant** *(relecture du
              2026-12-05, constat 3)* : la suppression groupée attend chaque
              ligne, donc il lui faut la promesse. */}
          <SimulationMatches
            matches={simulation.matches}
            open={open}
            onChoose={(id) => void choose(id)}
            onLine={run}
          />

          {/* ⚠️ **Les démonstrations ET les parties livrées, dans la même
              carte** *(4.3.3)* : on ne fait que les regarder, les deux. Ce qui
              les sépare est ce qu'on peut en faire, et chaque ligne le porte —
              une démonstration a ses quatre boutons, une partie livrée aucun.
              Les vôtres d'abord : c'est celle qu'on vient de marquer qu'on
              veut montrer. */}
          <SimulationMatches
            kind="shipped"
            matches={[...simulation.demos, ...simulation.shipped]}
            open={open}
            onChoose={(id) => void choose(id)}
            onLine={run}
          />

          {simulation.replay === undefined ? null : (
            <SimulationReplayBar
              replay={simulation.replay}
              name={nameOf(simulation, simulation.replay.id)}
              from={fromGroup(simulation.shipped, simulation.replay.id)}
              onLine={(said, typed) => void run(said, typed)}
            />
          )}

          {/* **Sous la barre de rejeu** *(2026-12-01)* : trente pastilles
              au-dessus de ce qu'on regarde poussaient le plateau hors de
              l'écran. */}
          {simulation.inHand === undefined ? null : (
            <SimulationInHand inHand={simulation.inHand} cards={cards} name={nameOf(simulation, simulation.inHand.id)} />
          )}

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-base">La partie</CardTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                title="Vide seulement cette fenêtre. Rien n’est effacé, et la partie reste ouverte."
                onClick={clear}
              >
                vider
              </Button>
            </CardHeader>
            <CardContent>
              <section
                aria-label="the journal"
                ref={pane}
                className="max-h-[32rem] overflow-y-auto overflow-x-auto"
              >
                {journal.length === 0 ? (
                  <p className="text-muted-foreground">Choisissez une partie, ou commencez-en une.</p>
                ) : (
                  <ol className="flex flex-col gap-4 font-mono text-xs leading-tight">
                    {journal.map((said, at) => (
                      // L'index fait la clé : la fenêtre ne se réordonne jamais,
                      // on y ajoute en bas, et deux lignes identiques sont deux
                      // entrées.
                      <li key={at}>
                        <p className="text-primary">&gt; {said.typed}</p>
                        <pre className={said.failed ? 'text-destructive' : undefined}>{said.text}</pre>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </CardContent>
          </Card>

          <form onSubmit={(event) => void typeIt(event)} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                {chosen === undefined ? '—' : titleOf(chosen)} &gt;
              </span>
              <Input
                name="line"
                aria-label="a line to play"
                placeholder={`${startFrom} …`}
                className="flex-1 font-mono text-xs"
                value={line}
                onChange={(event) => setLine(event.target.value)}
                onKeyDown={recall}
              />
              <Button type="submit" size="sm">
                jouer
              </Button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
