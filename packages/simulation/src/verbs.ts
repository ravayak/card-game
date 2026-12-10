/**
 * **Tous les mots qu'on tape, en un seul endroit** — story 4.1.3.
 *
 * Deux lecteurs, et c'est tout l'intérêt :
 *
 * | Qui la lit | Pour quoi faire |
 * |---|---|
 * | `saved-match.ts` | composer les phrases de refus qui **listent les verbes** |
 * | la page `/simulation` | dessiner son mémo, un dépliant par verbe |
 *
 * Une liste, deux lecteurs : **le message d'erreur et le mémo ne peuvent plus
 * se contredire**. Et l'ordre des tableaux ci-dessous **est** l'ordre dans
 * lequel les phrases citent les verbes, donc une phrase change le jour où la
 * liste change.
 *
 * ⚠️ **Ce fichier n'importe que le moteur.** Jamais `home.ts` ni `on-disk.ts`,
 * qui touchent `node:fs` : un composant serveur de l'application lit cette
 * liste pour la passer à la page, et il ne doit rien entraîner avec elle.
 *
 * ⚠️ **Les phrases sont en français, les mots tapés en anglais.** C'est une
 * exception assumée à `.claude/rules/language.md`, posée le 2026-10-26 : le
 * mémo est de la documentation, et la documentation de ce dépôt est en
 * français ; ce qu'on tape reste de l'anglais, parce que ce sont les mots du
 * moteur.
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
 * Commencer une partie sur un plateau écrit à la main.
 *
 * ⚠️ **Il s'appelait `start` jusqu'à la 4.3.2.** Dans `npm run match`, un
 * verbe qui s'écrit **en tête de ligne** nomme son objet — là, et là
 * seulement, deux choses différentes peuvent être visées : une partie, ou un
 * début de partie. Les cinq verbes du rejeu, eux, ne nomment rien : le nom de
 * la commande l'a déjà dit. La décision et les mots de l'utilisateur sont
 * dans STORY-4.3.2 §« Les décisions de l'utilisateur ».
 */
export const START_GAME = 'start-game';
/** Commencer une partie sur un début de partie que la base garde. */
export const START_GAME_FROM = 'start-game-from';
export const SHOW = 'show';
export const BOARD = 'board';
export const DECK = 'deck';
export const WHERE = 'where';
/** `<match> at <n> …` — la ligne tombe après le coup n, pas à la fin (3.8.4). */
export const AT = 'at';
/**
 * Effacer une partie : sa ligne et tous ses coups (4.1.3, en base depuis la 4.3).
 *
 * ⚠️ **`delete-game` depuis la 4.3.2.** Il fait paire avec `delete-position`,
 * qui disait son objet quand lui ne le disait pas.
 */
export const DELETE_GAME = 'delete-game';
/** Poser un nom libre sur une partie (4.1.3). */
export const RENAME_GAME = 'rename-game';
/**
 * **Marquer une partie comme partie de démonstration** (4.3.3).
 *
 * Elle quitte la liste des parties qu'on joue, rejoint celle des
 * démonstrations, et plus aucun coup ne s'y ajoute : un déclencheur de la base
 * le refuse, et `answer()` le refuse avant lui, en français.
 *
 * ⚠️ **Le suffixe `-game` dit l'objet**, comme `rename-game` et `delete-game`
 * — règle de la story 4.3.2. Un début de partie ne se marque pas : il n'a pas
 * de coups à regarder.
 */
export const DEMO_GAME = 'demo-game';
/** **La démarquer** (4.3.3, décision A) — un clic de trop n'est pas définitif. */
export const UNDEMO_GAME = 'undemo-game';
/**
 * **Faire un début de partie de la position où une partie en est** (4.1.3).
 *
 * ⚠️ **Il s'appelait `save-as` jusqu'à la 4.3.2, et personne ne pouvait
 * deviner ce qu'il faisait.** Les mots de l'utilisateur, le 2026-12-04 : *« elle
 * sauvegarde la partie ou elle sauvegarde une position de départ à partir
 * d'une partie ? les nuances sont importantes et ça t'échappe
 * complètement »*. « Save as » se lit
 * « enregistrer sous » — **exactement ce que ce verbe ne fait pas** : une
 * partie se garde toute seule à chaque coup, et celui-ci ne la sauvegarde
 * pas. Il **produit autre chose** : un début de partie.
 */
export const SAVE_POSITION = 'save-position';
/**
 * **Effacer une situation de départ** (recette du 2026-10-27).
 *
 * ⚠️ **L'inverse de l'arbitrage du 2026-10-25**, et c'est l'utilisateur qui est
 * revenu dessus — voir l'annexe 3 de la story 4.1.3. Il avait d'abord répondu
 * *« non — git s'en occupe »* ; une fois la page utilisée, il a demandé *« une
 * liste déroulante qu'on doit également pouvoir supprimer »*.
 *
 * ⚠️ **Le mot est long exprès**, et son jumeau l'est devenu *(4.3.2)* :
 * effacer une partie s'écrit `delete-game`, effacer un début de partie
 * `delete-position`. Deux verbes dont seule la place distinguerait l'effet,
 * sur deux choses différentes, est exactement la confusion qu'on ne veut pas
 * sur un verbe qui efface.
 *
 * ⚠️ *(Récrit le 2026-12-03, constat 44 : cet argument opposait « l'une est
 * commitée dans git et l'autre non ». Les deux vivent en base depuis la 4.3 —
 * une partie dans `match`, un début dans `match_start` —, donc ce qui les
 * sépare n'est plus leur support. Ce qui reste, et qui suffit : ce ne sont pas
 * les mêmes choses, et l'une s'efface par son identifiant, l'autre par son
 * nom.)*
 */
export const DELETE_POSITION = 'delete-position';

export const FROM = '--from';
export const NEXT = 'next';
export const BACK = 'back';
export const END = 'end';

// ------------------------------------------------------------------ la forme

/** Un paramètre d'un verbe : son écriture, et ce qu'il veut dire. */
export type Parameter = {
  /** Tel qu'il s'écrit dans la ligne : `<match>`, `<camp>`, `"<position>"`. */
  readonly written: string;
  /** Une phrase, en français. */
  readonly says: string;
};

/**
 * **Une façon d'écrire un verbe** : ce qui le suit, et une ligne qui marche.
 *
 * ⚠️ **`example` est la ligne que la COMMANDE prend**, pas celle qu'on tape
 * dans la page. Les deux ne diffèrent que pour le rejeu, où la page met
 * `replay` devant — c'est elle qui l'ajoute, puisque c'est elle qui sait
 * qu'elle dessine la liste du rejeu. Un test **joue** chaque exemple : un
 * exemple qui ment est celui que l'utilisateur recopiera.
 */
export type Form = {
  /** `show board <camp>` · `<camp> deck <cartes>`. */
  readonly words: string;
  readonly needs: readonly Parameter[];
  /** Ce qu'on peut glisser en plus, comme `at <n>`. */
  readonly takes: readonly Parameter[];
  readonly does: string;
  /** `<match>` y est remplacé par l'identifiant de la partie ouverte. */
  readonly example: string;
};

/** Un verbe, tel que les refus le nomment et tel que le mémo le déplie. */
export type Verb = {
  /** Ce que la phrase qui **liste** les verbes imprime de lui. */
  readonly words: string;
  /** La ligne nomme sa partie en premier (3.8.4). */
  readonly needsMatch: boolean;
  /**
   * Comment la phrase `<match> what?` le nomme **après un camp** — `deck`,
   * `where`, `an action`. Absent quand le verbe ne suit aucun camp.
   */
  readonly after?: string;
  readonly does: string;
  readonly forms: readonly Form[];
};

// ------------------------------------------------------------- les paramètres

const A_MATCH: Parameter = { written: '<match>', says: "l'uuid de la partie" };
const A_SIDE: Parameter = { written: '<camp>', says: 'lower ou upper' };
const A_MOVE: Parameter = { written: '<n>', says: 'un numéro de coup, entre 0 et le dernier joué' };
const AT_A_MOVE: Parameter = {
  written: `${AT} <n>`,
  says: 'revient au coup <n> au lieu de la fin de la partie',
};

/**
 * **La position d'essai qu'on montre en exemple** — deux héros, rien d'autre.
 *
 * ⚠️ **Exportée exprès.** Le champ « commencer une partie » de la page la
 * montrait en invite, **recopiée octet pour octet** : rien ne liait les deux, et
 * changer l'une laissait l'autre en arrière. Relevé à la relecture de la 4.1.3.
 * La page la lit désormais ici, comme elle lit le reste du mémo.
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

// --------------------------------------------------------- les verbes du rejeu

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

/** Les deux familles, réunies — ce que le mémo déroule. */
export const VERBS: readonly Verb[] = [...MATCH_VERBS, ...REPLAY_VERBS];

/**
 * **Toutes les actions qu'un camp peut recevoir** : la liste du moteur, jamais
 * une copie. Le jour où le moteur en renomme une, le mémo rougit.
 */
export const CAMP_ACTIONS: readonly string[] = ACTIONS;

// ----------------------------------------------------------- les deux jointures

/**
 * `a, b or c` — **sans virgule avant le `or`**, comme les phrases de partie
 * l'écrivent depuis toujours.
 */
export const orLast = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} or ${names[names.length - 1] as string}`;

/**
 * `a, b, or c` — **avec la virgule**, comme les phrases du rejeu l'écrivent.
 *
 * ⚠️ Deux jointures et non une : les deux familles ne ponctuent pas pareil, et
 * les uniformiser changerait quatre lignes épinglées par
 * `scripts/documented-errors.test.ts` pour rien.
 */
export const orLastWithComma = (names: readonly string[]): string =>
  names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')}, or ${names[names.length - 1] as string}`;

/**
 * **Les verbes qui ne nomment aucune partie** : les deux qui en créent une, et
 * celui qui efface une situation. C'est la phrase « a verb is needed » qui les
 * cite, et elle les lit ici plutôt que de les écrire.
 */
export const WITHOUT_A_MATCH: readonly string[] = MATCH_VERBS.filter((verb) => !verb.needsMatch).map(
  (verb) => verb.words,
);

/** Les verbes qu'une ligne peut écrire après avoir nommé sa partie, sans camp. */
export const AFTER_A_MATCH: readonly string[] = MATCH_VERBS.filter(
  (verb) => verb.needsMatch && verb.after === undefined,
).map((verb) => verb.words);

/** Ce qu'un camp peut recevoir, tel que la phrase `<match> what?` le nomme. */
export const AFTER_A_SIDE: readonly string[] = MATCH_VERBS.filter((verb) => verb.after !== undefined).map(
  (verb) => verb.after as string,
);

/** Tout ce qu'une ligne peut écrire après sa partie — les camps compris. */
export const AFTER_A_MATCH_OR_SIDE: readonly string[] = MATCH_VERBS.filter((verb) => verb.needsMatch).map(
  (verb) => verb.words,
);

/** Les verbes du rejeu, avec ce qu'ils attendent — `--from <match>`, `next`, … */
export const REPLAY_WORDS: readonly string[] = REPLAY_VERBS.map((verb) => verb.words);

/**
 * Les mêmes, **réduits à leur premier mot** — `--from`, `next`, … C'est ainsi
 * que le refus « no such verb » les cite : il répond à un mot, donc il en
 * propose des mots.
 */
export const REPLAY_BARE_WORDS: readonly string[] = REPLAY_VERBS.map((verb) => verb.words.split(' ')[0] as string);

// ------------------------------------------------------- les mots du moteur

/** Une liste du moteur, sous le nom français que le document lui donne. */
export type EngineWords = {
  readonly says: string;
  readonly words: readonly string[];
};

/**
 * **Les dix-huit listes du moteur, et leurs mots.**
 *
 * Trois lecteurs : `Docs/moteur/reference.md` §8, le test qui tient ce
 * document (`scripts/engine-reference.test.ts`), et le mémo de la page. **Donc
 * l'index de la page ne peut pas rouiller** : il n'y a aucune copie à mettre à
 * jour, et un mot ajouté au moteur fait déjà échouer `npm test` jusqu'à ce que
 * le document soit corrigé.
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
];
