'use client';

/**
 * **La table de jeu** — story 4.1.1. Cinq morceaux, et pas un verbe à elle.
 *
 * | | |
 * |---|---|
 * | la liste des parties | lue sur le disque, la plus récente en haut — **le seul endroit où l'on désigne une partie** |
 * | le plateau en texte | celui du terminal, sans un caractère de différence. Il **reste en haut** et se redessine |
 * | le journal | une entrée par ligne envoyée : ce qu'on a tapé, et ce que le moteur a répondu. Il défile, le plateau non |
 * | la ligne de saisie | on y tape **exactement** ce qu'on tape au terminal, sans l'identifiant |
 * | les deux boutons | les deux verbes qui commencent une partie |
 *
 * ⚠️ **Aucune règle ici, et aucun verbe.** Ce composant met l'identifiant de la
 * partie ouverte devant la ligne, l'envoie, et affiche ce qui revient. Il ne
 * sait pas ce qu'est un camp, une phase ni une action : **il n'en nomme aucune**,
 * et un test le vérifie en lisant ce fichier, commentaires retirés.
 *
 * ⚠️ Les deux invites de saisie en nommaient — *« lower consecrate:white · show
 * board upper · at 3 upper endTurn »* (relecture 4.1.1, constat 10). Du texte
 * d'aide, pas de la logique ; mais le critère de la story dit **aucun**, et la
 * liste des verbes se périmerait toute seule. Les exemples vivent dans
 * `Docs/commandes/table.md`, où ils sont tenus à jour.
 *
 * ⚠️ **L'identifiant est donné à CHAQUE appel**, et la règle de la story 3.8.4
 * tient mot pour mot : *« `match` ne devine jamais de quelle partie on parle.
 * On le lui dit, à chaque commande. »* C'est la page qui le dit, pas les doigts
 * de celui qui tape — elle reste ouverte, là où chaque `npm run match` est un
 * processus neuf qui meurt aussitôt et ne peut rien retenir.
 */
import { useRef, useState } from 'react';
import type { Table } from '@/lib/table';
import { START, takesNoMatchId, unquoted, wordsOf } from '@/lib/table-line';

/**
 * Une ligne du journal : ce qu'on a tapé, et ce qui est revenu.
 *
 * ⚠️ `failed` dit que la **commande** n'a pas pris la ligne, pas que le moteur
 * a refusé l'action — ce refus-là est une réponse normale, il se lit dans
 * `text` comme au terminal (`refused endTurn by upper: …`).
 */
type Said = {
  readonly typed: string;
  readonly text: string;
  readonly failed: boolean;
};

async function ask(words: readonly string[]): Promise<Table> {
  const said = await fetch('/api/table', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ words }),
  });
  return (await said.json()) as Table;
}

export function TableOfPlay({ opening }: { readonly opening: Table }) {
  const [table, setTable] = useState(opening);
  const [open, setOpen] = useState<string | undefined>(opening.matches[0]?.id);
  const [journal, setJournal] = useState<readonly Said[]>([]);
  const [line, setLine] = useState('');
  const [board, setBoard] = useState('');
  const [position, setPosition] = useState('');
  /** Les lignes déjà tapées, et où l'on en est dans leur rappel — flèche haut. */
  const before = useRef<readonly string[]>([]);
  const back = useRef(0);

  /**
   * **Envoie une ligne et met le journal à jour.**
   *
   * `named` dit si l'identifiant de la partie ouverte doit passer devant.
   * `start` et `start-from` n'en veulent pas : ils en créent une.
   *
   * `words` est donné **quand la ligne ne doit pas être recoupée** : le champ
   * du bas porte une position entière, espaces compris, et la couper en
   * donnerait une deuxième lue comme le camp qui ouvre.
   */
  const send = async (typed: string, named: boolean, words = wordsOf(typed)): Promise<void> => {
    if (words.length === 0) return;

    // **Sans partie ouverte, la page ne devine rien** — elle le dit, comme la
    // ligne de commande le refuse.
    if (named && open === undefined) {
      setJournal((was) => [...was, { typed, text: 'choose a match first, or begin one', failed: true }]);
      return;
    }

    const said = await ask(named ? [open as string, ...words] : words);
    setTable(said);
    setJournal((was) => [...was, { typed, text: said.text, failed: said.failed }]);
    if (said.began !== undefined) setOpen(said.began);
    // Le plateau ne défile pas : on le redessine à chaque réponse qui en porte
    // un, et le journal défile en dessous.
    if (!said.failed) await redraw(said.began ?? open);
  };

  /** Redessine le plateau de la partie ouverte, sans rien jouer. */
  const redraw = async (id: string | undefined): Promise<void> => {
    if (id === undefined) return setBoard('');
    const shown = await ask([id, 'show', 'board']);
    setBoard(shown.text);
  };

  const choose = async (id: string): Promise<void> => {
    setOpen(id);
    setJournal([]);
    await redraw(id);
  };

  /**
   * **Commencer une partie sur la position écrite dans le champ.**
   *
   * ⚠️ **Elle part en UN seul mot**, et on ne la recoupe pas : une position
   * porte plusieurs pièces séparées par des espaces, et la recouper en donnait
   * une seconde que la commande lit comme le camp qui ouvre — *« not a side »*.
   * Recette à la main du 2026-10-25, voir `lib/table-line.ts`. Les guillemets
   * de l'exemple, s'ils ont été collés avec, sont retirés comme le shell les
   * retirerait. Le champ vide part seul : c'est la commande qui dit ce qu'elle
   * attend, pas la page.
   */
  const beginHere = (): void => {
    const written = unquoted(position.trim());
    setPosition('');
    if (written === '') return void send(START, false, [START]);
    void send(`${START} "${written}"`, false, [START, written]);
  };

  const typeIt = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    const typed = line;
    before.current = [...before.current, typed];
    back.current = 0;
    setLine('');
    // ⚠️ **`true` était écrit en dur ici**, et c'est ce qui rendait les verbes du
    // rejeu inatteignables : `replay --from <partie>` partait avec
    // l'identifiant devant lui. Recette à la main du 2026-10-25 — voir
    // `lib/table-line.ts`.
    await send(typed, !takesNoMatchId(wordsOf(typed)));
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

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-4 p-6 font-mono text-sm">
      <h1 className="text-lg font-bold">
        the table <span className="font-normal text-muted-foreground">{table.where}</span>
      </h1>

      <section aria-label="matches" className="rounded border">
        <ul className="divide-y">
          {table.matches.length === 0 ? (
            <li className="p-2 text-muted-foreground">no match yet — begin one below</li>
          ) : (
            table.matches.map((one) => (
              <li key={one.id}>
                <button
                  type="button"
                  aria-current={one.id === open ? 'true' : undefined}
                  className={`flex w-full justify-between p-2 text-left hover:bg-accent ${
                    one.id === open ? 'bg-accent font-bold' : ''
                  }`}
                  onClick={() => void choose(one.id)}
                >
                  <span>{one.id}</span>
                  {/* Une ligne, pas « 1 lines » : relevé à la recette du 2026-10-25. */}
                  <span className="text-muted-foreground">
                    {one.played} {one.played === 1 ? 'line' : 'lines'}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
        <div className="flex flex-wrap gap-2 border-t p-2">
          {table.positions.map((name) => (
            <button
              key={name}
              type="button"
              className="rounded border px-2 py-1 hover:bg-accent"
              onClick={() => void send(`start-from ${name}`, false)}
            >
              + {name}
            </button>
          ))}
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              beginHere();
            }}
          >
            <input
              name="position"
              aria-label="a position to begin from"
              placeholder="a position, written as the engine reads one"
              className="w-72 rounded border px-2 py-1"
              value={position}
              onChange={(event) => setPosition(event.target.value)}
            />
            <button type="submit" className="rounded border px-2 py-1 hover:bg-accent">
              + empty
            </button>
          </form>
        </div>
      </section>

      {/* Le plateau, en haut, qui ne défile jamais. */}
      <pre aria-label="the board" className="overflow-x-auto rounded border p-4 leading-tight">
        {board === '' ? 'choose a match, or begin one' : board}
      </pre>

      <section aria-label="the journal" className="max-h-72 overflow-y-auto rounded border p-2">
        {journal.length === 0 ? (
          <p className="text-muted-foreground">nothing typed yet</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {journal.map((said, at) => (
              // L'index fait la clé : le journal ne se réordonne jamais, on y
              // ajoute en bas, et deux lignes identiques sont deux entrées.
              <li key={at}>
                <p>&gt; {said.typed}</p>
                <pre className={`whitespace-pre-wrap ${said.failed ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {said.text}
                </pre>
              </li>
            ))}
          </ol>
        )}
      </section>

      <form onSubmit={(event) => void typeIt(event)} className="flex gap-2">
        <span className="py-1">&gt;</span>
        <input
          name="line"
          aria-label="a line to play"
          placeholder="the same line as in the terminal, without the match id"
          className="flex-1 rounded border px-2 py-1"
          value={line}
          onChange={(event) => setLine(event.target.value)}
          onKeyDown={recall}
        />
        <button type="submit" className="rounded border px-3 py-1 hover:bg-accent">
          play
        </button>
      </form>
    </main>
  );
}
