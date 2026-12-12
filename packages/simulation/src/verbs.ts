/**
 * **Every word one types, in a single place** — story 4.1.3.
 *
 * Two readers, and that is the whole point:
 *
 * | Who reads it | What for |
 * |---|---|
 * | `saved-match.ts` | composing the refusal sentences that **list the verbs** |
 * | the `/simulation` page | drawing its memo, one panel per verb |
 *
 * One list, two readers: **the error message and the memo can no longer
 * contradict each other**. And the order of the tables below **is** the order
 * in which the sentences quote the verbs, so a sentence changes the day the
 * list changes.
 *
 * ⚠️ **This file imports nothing but the engine.** Never `home.ts` nor
 * `on-disk.ts`, which touch `node:fs`: a server component of the application
 * reads this list to pass it to the page, and it must not drag anything along
 * with it.
 *
 * ⚠️ **The sentences are in French, the typed words in English.** That is a
 * deliberate exception to `.claude/rules/language.md`, laid down on
 * 2026-10-26: the memo is documentation, and the documentation of this
 * repository is in French; what one types stays English, because those are the
 * words of the engine.
 */
import {
  ACTIONS,
  CHANGES,
  DIRECTIONS,
  DOES,
  EVENTS,
  HERO_CLASSES,
  ITEM_KINDS,
  MOVE_KINDS,
  MUSTS,
  OUTCOMES,
  PHASES,
  PIECE_KINDS,
  POWER_KINDS,
  COLOR_WORDS,
  PROBLEM_KINDS,
  REFUSALS,
  SHAPES,
  SIDES,
  WHENS,
} from '@card/engine';

// ------------------------------------------------------------------ les mots

/**
 * Begin a match on a board written by hand.
 *
 * ⚠️ **It used to be called `start`, until 4.3.2.** In `npm run match`, a verb written
 * **at the head of a line** names its object — there, and only there, two
 * different things can be aimed at: a match, or a start of a match. The five
 * replay verbs, on the other hand, name nothing: the name of the command has
 * already said it. The decision and the user's own words are in
 * STORY-4.3.2 §« Les décisions de l'utilisateur ».
 */
export const START_GAME = 'start-game';
/** Begin a match from a start of a match the database keeps. */
export const START_GAME_FROM = 'start-game-from';
export const SHOW = 'show';
export const BOARD = 'board';
export const DECK = 'deck';
export const WHERE = 'where';
/** `<match> at <n> …` — the line lands after move n, not at the end (3.8.4). */
export const AT = 'at';
/**
 * Erase a match: its row and all its moves (4.1.3, in the database since 4.3).
 *
 * ⚠️ **`delete-game` since 4.3.2.** It pairs with `delete-position`, which
 * said its object when this one did not.
 */
export const DELETE_GAME = 'delete-game';
/** Put a free name on a match (4.1.3). */
export const RENAME_GAME = 'rename-game';
/**
 * **Mark a match as a demonstration match** (4.3.3).
 *
 * It leaves the list of matches one plays, joins the list of demonstrations,
 * and no move is added to it any more: a trigger of the database refuses it,
 * and `answer()` refuses it before that, in French.
 *
 * ⚠️ **The `-game` suffix says the object**, like `rename-game` and
 * `delete-game` — rule of story 4.3.2. A start of a match is not marked: it
 * has no moves to watch.
 */
export const DEMO_GAME = 'demo-game';
/** **Unmark it** (4.3.3, decision A) — one click too many is not final. */
export const UNDEMO_GAME = 'undemo-game';
/**
 * **Make a start of a match out of the position a match has reached** (4.1.3).
 *
 * ⚠️ **It was called `save-as` up to 4.3.2, and nobody could guess what it
 * did.** The user's own words, on 2026-12-04: *« elle sauvegarde la partie ou
 * elle sauvegarde une position de départ à partir d'une partie ? les nuances
 * sont importantes et ça t'échappe complètement »*. "Save as" reads as
 * « enregistrer sous » — **exactly what this verb does not do**: a match keeps
 * itself on every move, and this one does not save it. It **produces
 * something else**: a start of a match.
 */
export const SAVE_POSITION = 'save-position';
/**
 * **Erase a start of a match** (recipe of 2026-10-27).
 *
 * ⚠️ **The opposite of the ruling of 2026-10-25**, and it is the user who went
 * back on it — see annex 3 of story 4.1.3. He had first answered *« non — git
 * s'en occupe »*; once the page had been used, he asked for *« une liste
 * déroulante qu'on doit également pouvoir supprimer »*.
 *
 * ⚠️ **The word is long on purpose**, and its twin has become so *(4.3.2)*:
 * erasing a match is written `delete-game`, erasing a start of a match
 * `delete-position`. Two verbs whose effect only their position would
 * distinguish, on two different things, is exactly the confusion we do not
 * want on a verb that erases.
 *
 * ⚠️ *(Rewritten on 2026-12-03, finding 44: this argument set "one is
 * committed in git and the other is not" against each other. Both live in the
 * database since 4.3 — a match in `match`, a start in `match_start` —, so what
 * separates them is no longer their backing store. What is left, and it is
 * enough: they are not the same things, and one is erased by its identifier,
 * the other by its name.)*
 */
export const DELETE_POSITION = 'delete-position';

export const FROM = '--from';
export const NEXT = 'next';
export const BACK = 'back';
export const END = 'end';

// ------------------------------------------------------------------- the shape

/** A parameter of a verb: how it is written, and what it means. */
export type Parameter = {
  /** As it is written in the line: `<match>`, `<camp>`, `"<position>"`. */
  readonly written: string;
  /** A sentence, in French. */
  readonly says: string;
};

/**
 * **One way of writing a verb**: what follows it, and a line that works.
 *
 * ⚠️ **`example` is the line the COMMAND takes**, not the one typed in the
 * page. The two differ only for the replay, where the page puts `replay` in
 * front — it is the page that adds it, since it is the page that knows it is
 * drawing the replay list. A test **plays** every example: an example that
 * lies is the one the user will copy.
 */
export type Form = {
  /** `show board <camp>` · `<camp> deck <cartes>`. */
  readonly words: string;
  readonly needs: readonly Parameter[];
  /** What can be slipped in on top, such as `at <n>`. */
  readonly takes: readonly Parameter[];
  readonly does: string;
  /** `<match>` is replaced in it by the identifier of the open match. */
  readonly example: string;
};

/** A verb, as the refusals name it and as the memo unfolds it. */
export type Verb = {
  /** What the sentence that **lists** the verbs prints of it. */
  readonly words: string;
  /** The line names its match first (3.8.4). */
  readonly needsMatch: boolean;
  /**
   * How the `<match> what?` sentence names it **after a side** — `deck`,
   * `where`, `an action`. Absent when the verb follows no side.
   */
  readonly after?: string;
  readonly does: string;
  readonly forms: readonly Form[];
};

// -------------------------------------------------------------- the parameters

const A_MATCH: Parameter = { written: '<match>', says: "l'uuid de la partie" };
const A_SIDE: Parameter = { written: '<camp>', says: 'lower ou upper' };
const A_MOVE: Parameter = { written: '<n>', says: 'un numéro de coup, entre 0 et le dernier joué' };
const AT_A_MOVE: Parameter = {
  written: `${AT} <n>`,
  says: 'revient au coup <n> au lieu de la fin de la partie',
};

/**
 * **The test position we show as an example** — two heroes, nothing else.
 *
 * ⚠️ **Exported on purpose.** The page's "begin a match" field showed it as a
 * placeholder, **copied byte for byte**: nothing tied the two together, and
 * changing one left the other behind. Reported at the review of 4.1.3. The
 * page now reads it here, as it reads the rest of the memo.
 */
export const AN_EXAMPLE_BOARD = 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage';

// ------------------------------------------------------- les verbes de partie

export const MATCH_VERBS: readonly Verb[] = [
  {
    words: START_GAME,
    needsMatch: false,
    does: 'commence une partie sur une position écrite à la main, et affiche son uuid',
    forms: [
      {
        words: `${START_GAME} "<position>" [<camp>]`,
        needs: [{ written: '"<position>"', says: 'les pièces et le terrain, sur une seule ligne, entre guillemets' }],
        takes: [{ written: '[<camp>]', says: 'le camp qui joue le premier coup ; lower par défaut' }],
        does: 'commence une partie sur cette position',
        example: `${START_GAME} "${AN_EXAMPLE_BOARD}"`,
      },
    ],
  },
  {
    words: START_GAME_FROM,
    needsMatch: false,
    does: 'commence une partie à partir d’un début de partie enregistré en base',
    forms: [
      {
        words: `${START_GAME_FROM} <nom>`,
        needs: [{ written: '<nom>', says: 'le nom d’un début de partie, tel que la liste le montre' }],
        takes: [],
        does: 'commence une partie sur ce début de partie, chaque camp recevant la pioche qui y est enregistrée',
        example: `${START_GAME_FROM} checkmate-in-the-corner`,
      },
    ],
  },
  {
    words: SHOW,
    needsMatch: true,
    does: 'réaffiche la partie, sans rien jouer',
    forms: [
      {
        words: `${SHOW} ${BOARD}`,
        needs: [A_MATCH],
        takes: [AT_A_MOVE],
        does: 'le plateau entier, objets cachés compris',
        example: `<match> ${SHOW} ${BOARD}`,
      },
      {
        words: `${SHOW} ${BOARD} <camp>`,
        needs: [A_MATCH, A_SIDE],
        takes: [AT_A_MOVE],
        does: 'le plateau tel que ce camp le voit : les objets cachés de l’autre camp n’y figurent pas',
        example: `<match> ${SHOW} ${BOARD} lower`,
      },
      {
        words: `${SHOW} ${DECK} <camp>`,
        needs: [A_MATCH, A_SIDE],
        takes: [AT_A_MOVE],
        does: 'la main et la pioche de ce camp, carte par carte',
        example: `<match> ${SHOW} ${DECK} lower`,
      },
    ],
  },
  {
    words: DELETE_GAME,
    needsMatch: true,
    does: 'efface une partie : sa ligne et tous ses coups, sans retour possible',
    forms: [
      {
        words: DELETE_GAME,
        needs: [A_MATCH],
        takes: [],
        does: 'efface la partie et tous ses coups ; un rejeu ouvert sur elle s’arrête',
        example: `<match> ${DELETE_GAME}`,
      },
    ],
  },
  {
    words: RENAME_GAME,
    needsMatch: true,
    does: 'donne un nom à une partie ; son uuid, lui, ne change pas',
    forms: [
      {
        words: `${RENAME_GAME} "<nom>"`,
        needs: [A_MATCH, { written: '"<nom>"', says: 'ce que vous voulez, entre guillemets' }],
        takes: [],
        does: 'renomme la partie ; un nom déjà porté par une autre est refusé',
        example: `<match> ${RENAME_GAME} "the mate of the PRD"`,
      },
    ],
  },
  {
    words: SAVE_POSITION,
    needsMatch: true,
    does: `enregistre la position où une partie en est, comme début de partie ; on y rejoue par ${START_GAME_FROM}`,
    forms: [
      {
        words: `${SAVE_POSITION} <nom>`,
        needs: [A_MATCH, { written: '<nom>', says: `minuscules, chiffres et tirets — c’est ce qu’on tapera après ${START_GAME_FROM}` }],
        takes: [AT_A_MOVE],
        does: 'enregistre la position, le camp au trait, les pioches et le seed',
        example: `<match> ${SAVE_POSITION} a-start-of-mine`,
      },
    ],
  },
  {
    words: DEMO_GAME,
    needsMatch: true,
    does: 'marque une partie comme partie de démonstration : on la regarde, on n’y joue plus',
    forms: [
      {
        words: `${DEMO_GAME} "<nom>"`,
        needs: [A_MATCH, { written: '"<nom>"', says: 'le nom sous lequel elle sera montrée, entre guillemets' }],
        takes: [],
        does:
          'la marque et la renomme ; elle passe dans la liste des démonstrations, et tout coup qu’on tenterait d’y jouer est refusé',
        example: `<match> ${DEMO_GAME} "the mate of the PRD"`,
      },
    ],
  },
  {
    words: UNDEMO_GAME,
    needsMatch: true,
    does: 'rend une partie de démonstration jouable de nouveau',
    forms: [
      {
        words: UNDEMO_GAME,
        needs: [A_MATCH],
        takes: [],
        does: 'retire la marque ; la partie revient dans vos parties, avec le nom qu’elle porte',
        example: `<match> ${UNDEMO_GAME}`,
      },
    ],
  },
  {
    words: DELETE_POSITION,
    needsMatch: false,
    does: 'efface un début de partie, sans retour possible',
    forms: [
      {
        words: `${DELETE_POSITION} <nom>`,
        needs: [{ written: '<nom>', says: 'le nom d’un début de partie, tel que la liste le montre' }],
        takes: [],
        does: 'efface ce début de partie ; les parties commencées depuis lui ne changent pas, et un début livré avec le jeu est refusé',
        example: `${DELETE_POSITION} an-old-start`,
      },
    ],
  },
  {
    words: `<camp> ${DECK}`,
    needsMatch: true,
    after: DECK,
    does: 'donne sa pioche à un camp ; refusé dès que le premier coup est joué',
    forms: [
      {
        words: `<camp> ${DECK} <cartes>`,
        needs: [A_MATCH, A_SIDE, { written: '<cartes>', says: 'des identifiants de cartes, séparés par des virgules' }],
        takes: [],
        does: 'pose cette pioche ; les premières cartes vont en main',
        example: `<match> lower ${DECK} snare,bolt`,
      },
    ],
  },
  {
    words: `<camp> ${WHERE}`,
    needsMatch: true,
    after: WHERE,
    does: 'affiche les cases où une carte peut être jouée',
    forms: [
      {
        words: `<camp> ${WHERE} <carte> [cases…]`,
        needs: [A_MATCH, A_SIDE, { written: '<carte>', says: "l'identifiant d'une carte de la partie" }],
        takes: [
          {
            written: '[cases…]',
            says: 'les cases déjà choisies, quand la carte en demande plusieurs : la commande affiche alors les cases permises pour le choix suivant',
          },
        ],
        does: 'affiche les cases que la carte accepte',
        example: `<match> lower ${WHERE} snare`,
      },
    ],
  },
  {
    words: '<camp> <action>',
    needsMatch: true,
    after: 'an action',
    does: 'joue une action pour un camp',
    forms: [
      {
        words: '<camp> <action>',
        needs: [A_MATCH, A_SIDE, { written: '<action>', says: 'une action du moteur' }],
        takes: [AT_A_MOVE, A_MOVE],
        does:
          'joue l’action. Avec at <n>, l’action n’est pas jouée sur cette partie : le moteur en crée une nouvelle, qui reprend les coups jusqu’au coup <n>, et y joue l’action. La partie source n’est pas modifiée',
        example: '<match> lower consecrate:white',
      },
    ],
  },
];

// ---------------------------------------------------------- the replay verbs

export const REPLAY_VERBS: readonly Verb[] = [
  {
    words: `${FROM} <match>`,
    needsMatch: false,
    does: 'ouvre une partie déjà jouée et se place avant son premier coup',
    forms: [
      {
        words: `${FROM} <match>`,
        needs: [A_MATCH],
        takes: [],
        does: 'ouvre cette partie au coup 0 ; le rejeu en cours, s’il y en a un, est abandonné',
        example: `${FROM} <match>`,
      },
    ],
  },
  {
    words: NEXT,
    needsMatch: false,
    does: "avance d'un coup",
    forms: [{ words: NEXT, needs: [], takes: [], does: "avance d'un coup", example: NEXT }],
  },
  {
    words: BACK,
    needsMatch: false,
    does: "recule d'un coup",
    forms: [{ words: BACK, needs: [], takes: [], does: "recule d'un coup", example: BACK }],
  },
  {
    words: END,
    needsMatch: false,
    does: 'va au dernier coup joué',
    forms: [{ words: END, needs: [], takes: [], does: 'va au dernier coup joué', example: END }],
  },
  {
    words: SHOW,
    needsMatch: false,
    does: 'affiche le plateau ou une pioche, au coup où le rejeu en est',
    forms: [
      {
        words: `${SHOW} ${BOARD} [<camp>]`,
        needs: [],
        takes: [A_SIDE],
        does: 'le plateau à ce coup-là',
        example: `${SHOW} ${BOARD}`,
      },
      {
        words: `${SHOW} ${DECK} <camp>`,
        needs: [A_SIDE],
        takes: [],
        does: 'la main et la pioche de ce camp, à ce coup-là',
        example: `${SHOW} ${DECK} lower`,
      },
    ],
  },
];

/** The two families, brought together — what the memo unrolls. */
export const VERBS: readonly Verb[] = [...MATCH_VERBS, ...REPLAY_VERBS];

/**
 * **Every action a side can receive**: the engine's list, never a copy. The
 * day the engine renames one, the memo turns red.
 */
export const CAMP_ACTIONS: readonly string[] = ACTIONS;

// ----------------------------------------------------------- les deux jointures

/**
 * `a, b or c` — **without a comma before the `or`**, as the match sentences
 * have always written it.
 */
export const orLast = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} or ${names[names.length - 1] as string}`;

/**
 * `a, b, or c` — **with the comma**, as the replay sentences write it.
 *
 * ⚠️ Two joins and not one: the two families do not punctuate alike, and
 * making them uniform would change four lines pinned down by
 * `scripts/documented-errors.test.ts` for nothing.
 */
export const orLastWithComma = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')}, or ${names[names.length - 1] as string}`;

/**
 * **The verbs that name no match**: the two that create one, and the one that
 * erases a start of a match. It is the "a verb is needed" sentence that quotes
 * them, and it reads them here rather than writing them out.
 */
export const WITHOUT_A_MATCH: readonly string[] = MATCH_VERBS.filter((verb) => !verb.needsMatch).map(
  (verb) => verb.words,
);

/** The verbs a line can write after naming its match, with no side. */
export const AFTER_A_MATCH: readonly string[] = MATCH_VERBS.filter(
  (verb) => verb.needsMatch && verb.after === undefined,
).map((verb) => verb.words);

/** What a side can receive, as the `<match> what?` sentence names it. */
export const AFTER_A_SIDE: readonly string[] = MATCH_VERBS.filter((verb) => verb.after !== undefined).map(
  (verb) => verb.after as string,
);

/** Everything a line can write after its match — the sides included. */
export const AFTER_A_MATCH_OR_SIDE: readonly string[] = MATCH_VERBS.filter((verb) => verb.needsMatch).map(
  (verb) => verb.words,
);

/** The replay verbs, with what they expect — `--from <match>`, `next`, … */
export const REPLAY_WORDS: readonly string[] = REPLAY_VERBS.map((verb) => verb.words);

/**
 * The same ones, **cut down to their first word** — `--from`, `next`, … That
 * is how the "no such verb" refusal quotes them: it answers a word, so it
 * offers words.
 */
export const REPLAY_BARE_WORDS: readonly string[] = REPLAY_VERBS.map((verb) => verb.words.split(' ')[0] as string);

// -------------------------------------------------------- the engine's words

/** A list of the engine's, under the French name the document gives it. */
export type EngineWords = {
  readonly says: string;
  readonly words: readonly string[];
};

/**
 * **The engine's eighteen lists, and their words.**
 *
 * Three readers: `Docs/moteur/reference.md` §8, the test that holds that
 * document (`scripts/engine-reference.test.ts`), and the page's memo. **So the
 * page's index cannot go stale**: there is no copy to update, and a word added
 * to the engine already makes `npm test` fail until the document is
 * corrected.
 */
export const ENGINE_WORDS: readonly EngineWords[] = [
  { says: 'camps', words: SIDES },
  { says: 'directions', words: DIRECTIONS },
  { says: 'formes', words: SHAPES },
  { says: 'façons de se déplacer', words: MOVE_KINDS },
  { says: 'classes de héros', words: HERO_CLASSES },
  { says: 'sortes de coup', words: POWER_KINDS },
  { says: 'objets de case', words: ITEM_KINDS },
  { says: 'actions', words: ACTIONS },
  { says: 'refus', words: REFUSALS },
  { says: 'événements', words: EVENTS },
  { says: "moments d'un tour", words: PHASES },
  { says: "raisons d'une fin", words: OUTCOMES },
  { says: "effets d'une carte", words: DOES },
  { says: 'changements qui durent', words: CHANGES },
  { says: 'moments où une carte réagit', words: WHENS },
  { says: "conditions d'une case", words: MUSTS },
  { says: "problèmes d'une carte", words: PROBLEM_KINDS },
  { says: "mots réservés d'une couleur", words: COLOR_WORDS },
  { says: "ce qu'une pièce est", words: PIECE_KINDS },
];
