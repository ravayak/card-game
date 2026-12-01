/**
 * **Une entrée du journal d'une partie** — story 4.2.
 *
 * Une entrée par coup : ce qui a été tapé, par quel camp, à quelle heure, et
 * **tout ce que le moteur a répondu**.
 *
 * ## ⚠️ Pourquoi on garde ce que le moteur a répondu
 *
 * Les coups suffiraient à rejouer : le moteur est déterministe, donc les mêmes
 * coups redonnent les mêmes événements. Mais *« déterministe »* est une
 * **affirmation sur le moteur**, pas une garantie — l'utilisateur l'a dit le
 * 2026-11-29 :
 *
 * > *« c'est déterministe sauf si c'est buggé, d'où l'utilité d'avoir des
 * > logs »*
 *
 * Si une date, un tirage au hasard ou un ordre de parcours se glisse dans le
 * moteur, le rejeu ne redonne pas ce qui s'est passé — et c'est exactement le
 * jour où on en a besoin. Sans ce qui a été enregistré, on rejouerait, on
 * obtiendrait un résultat propre, et on conclurait que tout va bien.
 *
 * Ce que l'entrée garde sert donc de **témoin**, pas de source : au rejeu on
 * recalcule, on compare, et **le premier coup qui diffère est le défaut**.
 */
import type { Event, Side } from '@card/engine';

/** Ce qu'un coup laisse derrière lui. */
export type MoveRecorded = {
  /** Le numéro du coup, à partir de 1. */
  readonly n: number;
  /**
   * L'heure, en ISO 8601.
   *
   * ⚠️ **Elle ne vient jamais du moteur** : il ne la connaît pas, et c'est ce
   * qui le garde déterministe. C'est l'hôte qui la pose.
   */
  readonly at: string;
  readonly side: Side;
  /** La ligne tapée, telle quelle. **C'est elle qui fait foi.** */
  readonly typed: string;
  /**
   * Ce que le moteur a répondu, refus compris.
   *
   * Une ligne refusée est un coup comme un autre : elle s'enregistre, avec son
   * événement `refused`. On veut savoir ce que le joueur a essayé.
   */
  readonly events: readonly Event[];
};

/** Là où un rejeu ne redonne plus ce qui avait été enregistré. */
export type Drift = {
  /** Le numéro du coup, celui qu'on ira lire. */
  readonly n: number;
  /** La ligne qui avait été tapée à ce coup-là. */
  readonly typed: string;
  /** Ce qui ne colle pas, en une phrase. */
  readonly says: string;
};

/** Combien de caractères d'un événement on montre avant de couper. */
const SHOWN = 300;

/**
 * **Un événement écrit toujours de la même façon, quelles que soient ses clés.**
 *
 * ⚠️ **Sans ça, TOUTE partie de la base avait l'air d'avoir dérivé** *(relecture
 * du 2026-11-30, seconde passe)*. Une colonne `jsonb` de Postgres **ne garde
 * pas l'ordre des clés** : elle les range à sa façon. Donc
 * `{"type":"moved","side":"lower"}` revenait de la base comme
 * `{"side":"lower","type":"moved"}` — deux textes différents pour **le même
 * événement**, et le rejeu criait au loup sur une partie que rien n'avait
 * cassée.
 *
 * Invisible sur les fichiers, qui gardent l'ordre d'écriture. **Systématique en
 * base.** C'est exactement le genre de faute qu'un support cache à l'autre, et
 * c'est pour ça que la porte compare ses trois supports.
 *
 * **Les clés sont donc triées, à tous les étages** — un événement porte des
 * objets dans des objets, et un ordre différent trois niveaux plus bas compte
 * autant qu'en surface. Un tableau, lui, garde son ordre : `[a, b]` n'est pas
 * `[b, a]`, et deux cases dans l'autre sens **sont** une différence.
 */
export function written(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(written).join(',')}]`;
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  const held = value as Record<string, unknown>;
  const keys = Object.keys(held).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${written(held[key])}`).join(',')}}`;
}

const short = (written: string): string =>
  written.length <= SHOWN ? written : `${written.slice(0, SHOWN)}… (${written.length} characters)`;

/**
 * **Le premier coup où le rejeu ne redonne plus la même chose**, ou rien si la
 * partie se rejoue à l'identique.
 *
 * Trois façons de diverger, et chacune se dit :
 *
 * - le rejeu **s'arrête plus tôt** que l'enregistrement, ou va plus loin ;
 * - un coup répond **un nombre différent** d'événements ;
 * - un coup répond **autre chose**.
 *
 * ⚠️ **On s'arrête au premier.** Les suivants sont la conséquence de
 * celui-là : une fois la partie partie de travers, tout diffère, et une liste
 * de cinquante divergences ne dit rien de plus que la première.
 */
export function driftOf(recorded: readonly MoveRecorded[], replayed: readonly MoveRecorded[]): Drift | undefined {
  const shared = Math.min(recorded.length, replayed.length);

  for (let i = 0; i < shared; i += 1) {
    const was = recorded[i] as MoveRecorded;
    const now = replayed[i] as MoveRecorded;

    if (was.typed !== now.typed) {
      return { n: was.n, typed: was.typed, says: `the line typed is now "${now.typed}" where it was "${was.typed}"` };
    }

    if (was.events.length !== now.events.length) {
      return {
        n: was.n,
        typed: was.typed,
        says: `the engine answers ${now.events.length} event(s) where it answered ${was.events.length}`,
      };
    }

    for (let e = 0; e < was.events.length; e += 1) {
      // ⚠️ **`written`, jamais `JSON.stringify`** : voir son commentaire. Une
      // colonne `jsonb` réordonne les clés, et comparer deux textes dont
      // l'ordre diffère faisait dériver toutes les parties de la base.
      const before = written(was.events[e]);
      const after = written(now.events[e]);
      if (before === after) continue;
      return {
        n: was.n,
        typed: was.typed,
        says: `the engine answers ${short(after)} where it answered ${short(before)}`,
      };
    }
  }

  if (replayed.length < recorded.length) {
    const missing = recorded[shared] as MoveRecorded;
    return { n: missing.n, typed: missing.typed, says: 'the replay stops before this move' };
  }

  if (replayed.length > recorded.length) {
    const extra = replayed[shared] as MoveRecorded;
    return { n: extra.n, typed: extra.typed, says: 'the replay plays one move more than was recorded' };
  }

  return undefined;
}

/**
 * **Ce qu'on imprime quand une partie a dérivé.**
 *
 * Une phrase, avec le numéro du coup en tête : c'est celui qu'on ira lire.
 */
export const driftSays = (drift: Drift): string => `move ${drift.n} ("${drift.typed}"): ${drift.says}`;

/**
 * **Le numéro qu'un coup neuf doit porter** : un de plus que ce qui est déjà
 * gardé, et il commence à 1.
 */
export const nextMoveNumber = (kept: number): number => kept + 1;

/**
 * **La porte d'un coup qu'on ajoute** — cassée si le numéro n'est pas le bon.
 *
 * ⚠️ **Elle existe pour que les deux supports refusent la même chose.** La
 * base le refuse déjà toute seule : `primary key (match_id, n)` rend un numéro
 * déjà pris impossible. Un fichier, lui, accepterait tout — il écrirait un
 * second coup 3, et la partie ne se rejouerait plus. Sans cette porte, les
 * deux supports se comporteraient différemment sur la seule erreur qui compte
 * ici, et la story en promet l'inverse.
 *
 * **Un trou est refusé aussi**, pas seulement un doublon : un coup 5 posé
 * après le coup 3 donnerait une partie dont il manque un coup au milieu, et
 * rien ne le dirait au rejeu — le quatrième coup joué ne serait pas celui
 * qu'on avait tapé.
 */
export function checkedToAppend(move: MoveRecorded, kept: number): void {
  const expected = nextMoveNumber(kept);
  if (move.n !== expected) {
    throw new Error(`a match keeps its moves in order: move ${expected} was expected, not ${move.n}`);
  }
}

/** Une ligne tapée, telle que la mise en place d'une partie la garde. */
export type LineTyped = { readonly by: Side; readonly action: string };

/**
 * **La source et le témoin disent-ils la même chose ?**
 *
 * Une partie enregistrée garde les lignes tapées **deux fois**, et les deux
 * rôles sont différents :
 *
 * | | |
 * |---|---|
 * | **la source** — les lignes de la partie | ce qu'on rejoue, d'un bloc |
 * | **le témoin** — un coup par entrée | ce que le moteur a répondu, et à quelle heure |
 *
 * Deux endroits qui peuvent se contredire sont d'ordinaire un défaut. Ici la
 * duplication est assumée **parce qu'elle est gardée** : cette fonction les
 * confronte, et un désaccord est une trouvaille, pas un accident.
 *
 * ⚠️ **Une entrée porte la ligne ENTIÈRE, camp compris** — « lower
 * consecrate:white » — là où la source range le camp à part. Donc on compare
 * ce que le témoin a tapé à *le camp, un espace, l'action*, et non l'inverse :
 * redécouper la ligne du témoin pour en retirer son camp est précisément ce
 * qu'on a refusé de faire.
 */
export function theyAgree(source: readonly LineTyped[], witness: readonly MoveRecorded[]): boolean {
  if (source.length !== witness.length) return false;
  return source.every((line, i) => {
    const move = witness[i] as MoveRecorded;
    return move.side === line.by && move.typed === `${line.by} ${line.action}`;
  });
}

/**
 * **Un coup qui vient d'être joué, tel que le moteur le laisse** : le camp, la
 * ligne tapée, et ce que le moteur a répondu.
 *
 * ⚠️ **Il lui manque deux choses, et c'est voulu.** Son **numéro** n'est connu
 * que de ce qui garde la partie — c'est un de plus que ce qui est déjà gardé —
 * et son **heure** n'est connue que de l'hôte, parce que le moteur ne connaît
 * pas l'heure et que c'est ce qui le garde déterministe. Les poser ici
 * obligerait celui qui joue à inventer un numéro qu'il ne peut pas connaître.
 */
export type LinePlayed = {
  readonly side: Side;
  readonly typed: string;
  readonly events: readonly Event[];
};

/** Le coup complet : la ligne jouée, son numéro, et l'heure que l'hôte pose. */
export const moveRecorded = (line: LinePlayed, n: number, at: string): MoveRecorded => ({
  n,
  at,
  side: line.side,
  typed: line.typed,
  events: line.events,
});
