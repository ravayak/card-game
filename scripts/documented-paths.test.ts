import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * **Les chemins de fichiers que `Docs/commandes/` a le droit de nommer.**
 *
 * ⚠️ **Pourquoi ce fichier existe** *(relecture du 2026-12-02, constat 1)*. La
 * story 4.3 a mis les parties et les débuts de partie **dans la base**, et la
 * documentation a continué à les décrire comme des fichiers — **deux passes de
 * relecture de suite**, dans le même fichier. Le tableau des refus, lui, est
 * tenu par `scripts/documented-errors.test.ts` : il a été corrigé du premier
 * coup. **Ce qui n'était tenu par rien, c'est la prose.**
 *
 * Alors on tient le seul morceau de prose qui se vérifie sans jouer : **les
 * chemins**. Trois dossiers et une commande n'existent plus, et une ligne ne
 * peut les nommer que pour dire qu'ils sont partis :
 *
 * | Le chemin | Quand il peut encore être nommé |
 * |---|---|
 * | `packages/simulation/positions/` | la ligne dit qu'il **n'existe plus** *(4.3.1)* |
 * | `packages/simulation/replays/` | pareil |
 * | `packages/simulation/matches/` | pareil — `full` est parti avec lui |
 * | `npm run db:seed` | pareil — il n'y a plus de commande de seed |
 *
 * ⚠️ **Ça ne remplace pas de lire.** Une phrase peut parfaitement mentir sans
 * nommer un chemin — « son fichier s'en va » n'en nommait aucun. Ce test
 * attrape **la forme qui est revenue deux fois**, pas toutes les autres.
 */
const ROOT = join(import.meta.dirname, '..');

/**
 * **Les documents qui décrivent la simulation**, chemins depuis la racine du
 * dépôt.
 *
 * ⚠️ **Deux élargissements, une passe de relecture chacun.**
 * `Docs/moteur/simulation.md` y est entré à la passe 1 *(constat 3)* : il
 * décrivait encore les deux dossiers et le verbe `full` à deux endroits, **et
 * se contredisait 280 lignes plus loin**. Les **deux règles** y sont entrées à
 * la passe 2 *(constat 19)* : la moitié du constat 2 vivait dans
 * `.claude/rules/build-test-dev-commands.md`, et ce test ne lisait que `Docs/`
 * — donc il n'aurait pas attrapé ce qui l'a motivé. C'est le premier fichier
 * qu'un agent lit avant de travailler.
 */
const PAGES = [
  'Docs/commandes/match.md',
  'Docs/commandes/replay.md',
  'Docs/commandes/simulation.md',
  'Docs/commandes/base.md',
  'Docs/commandes/test.md',
  'Docs/commandes/coverage.md',
  'Docs/commandes/README.md',
  'Docs/moteur/simulation.md',
  '.claude/rules/build-test-dev-commands.md',
  '.claude/rules/project-structure-module-organization.md',
  // ⚠️ **Et le glossaire, depuis la passe 3** *(constat 27)* : il disait au
  // présent « `matches/` est ignoré par git » — mot pour mot la forme que ce
  // test cherche, dans le seul fichier de règle qu'il ne lisait pas.
  '.claude/rules/language.md',
] as const;

/**
 * **Les mots qui autorisent à nommer une chose supprimée** : une ligne qui dit
 * qu'elle n'existe plus, ou qui date ce qu'elle raconte. Sans eux, on ne
 * pourrait pas écrire l'encadré qui explique la suppression — et c'est
 * justement ce qu'un lecteur cherche quand il tape une commande qui a disparu.
 */
const GONE = [
  // ⚠️ **Chaque mot d'ici est NÉCESSAIRE, et un test le tient** *(4.3.2,
  // relecture passe 3)* : en retirer un doit faire rougir quelque chose.
  // La liste en portait trente-deux ; **dix-neuf n'exemptaient rien**, et
  // deux — `4.3.1` et `4.3.2` — laissaient passer la faute de la passe
  // précédente, `npm run db:start-game` annoté du numéro de la story.
  "n'existe plus",
  'écrivait',
  'écrivaient',
  'vivait',
  'était',
  'étaient',
  'partageaient',
  'disaient',
  'jusqu',
  'until 4.',
  'used to',
  'back then',
  // Une date, sous la forme que le dépôt emploie partout.
  '2026-',
] as const;

/**
 * **Les cinq verbes retirés par la story 4.3.2**, et ce qui les reconnaît.
 *
 * ⚠️ **`start`, `delete` et `rename` sont des mots anglais courants** : on ne
 * les cherche **qu'après un dos d'accent**, qui est la forme sous laquelle un
 * docblock ou une documentation nomme un verbe. ⚠️ **Et pas `` `start` ``
 * fermé** : la faute réelle s'écrivait `` `rename "le mat du PRD"` `` —
 * l'accent ouvrant, le verbe, puis ses arguments. Mesuré : avec le motif
 * fermé, cette ligne passait, **33 tests verts**.
 *
 * `save-as` et `start-from` ne veulent rien dire d'autre : on les cherche nus.
 */
const RETIRED_WORDS = [
  { word: 'save-as', says: /(^|[^a-z-])save-as(?![a-z-])/ },
  { word: 'start-from', says: /(^|[^a-z-])start-from(?![a-z-])/ },
  { word: '`start', says: /`start(?![\w?-])/ },
  { word: '`delete', says: /`delete(?![\w?-])/ },
  { word: '`rename', says: /`rename(?![\w?-])/ },
] as const; // 4.3.2

/**
 * **Ce qui commence par un de ces mots sans être un verbe**, et qu'on a donc
 * le droit d'écrire. Chacune a été vue en vrai, pas imaginée :
 *
 * | Ce qu'on écrit | Ce que c'est |
 * |---|---|
 * | `` `delete from <table>` `` | du **SQL**, dans un message d'erreur de l'adaptateur Postgres |
 * | `` `start again with: …` `` | une **phrase anglaise** que `save-position` imprime |
 * | `on delete cascade`, `before update` | les mots de Postgres, qu’aucun motif ne confond plus avec un verbe depuis qu’on les écrit en capitales |
 *
 * ⚠️ **`startFrom` et `startNotKept` n'y sont pas** : le `(?![\w?-])` des
 * motifs ci-dessus les écarte tout seul, et c'est mieux qu'une liste.
 */
const NOT_A_VERB_WORDS = [/`delete from /, /`start again/] as const;

/**
 * ⚠️ **`IN_SQL` est supprimée** *(4.3.2, relecture passe 4, constat 34)*.
 * Elle portait cinq motifs — `on delete cascade`, `before update`… — pour que
 * les mots de Postgres ne passent pas pour des verbes. Le test de nécessité a
 * montré qu'**aucun n'exemptait plus rien** : depuis que le dépôt les écrit en
 * capitales et sans dos d'accent, aucun ne ressemble à un verbe. Une liste
 * vide dont le paramètre traversait trois fonctions pour rien est du code
 * mort, et le dépôt n'en garde pas — c'est ce qui a emporté `timeOfMatchId`.
 * Le jour où un commentaire SQL réécrira `` `delete` ``, on la réécrira.
 */

/**
 * **Une ligne qui DÉCLARE des mots interdits n'en dit aucun : c'est une
 * liste.** Il y en a trois dans le dépôt, et les trois sont des garde-fous :
 * les deux de `apps/web/components/simulation/__tests__/screen.test.tsx`, et
 * la liste des verbes retirés de `packages/simulation/src/verbs.test.ts`.
 */
const DECLARES_WORDS = ['NEVER_SAID = [', 'RETIRED = ['] as const;

/**
 * **Les quatre listes d'exemptions, réunies** — story 4.3.2, relecture passe
 * 3, recommandation 1.
 *
 * ⛔ **C'est le garde-fou DU garde-fou.** Trois passes de relecture ont montré
 * le même mécanisme : on répare les lignes nommées, puis on élargit une liste
 * d'exemptions **juste assez pour que ses propres phrases d'excuse passent**,
 * et l'élargissement rouvre le trou. À la passe 3, `GONE` laissait passer la
 * faute de la passe 2 — `npm run db:start-game` annoté `*(4.3.2)*`.
 *
 * Les quatre listes sont donc **passées en paramètre**, et un test les
 * éprouve : *retirer un mot doit faire rougir quelque chose*. Un élargissement
 * de confort est désormais refusé le jour où il est écrit.
 */
type Allowances = {
  readonly gone: readonly string[];
  readonly notAVerb: readonly RegExp[];
  readonly declares: readonly string[];
};

/** Les vraies listes, celles que les tests emploient. */
const ALLOWED: Allowances = { gone: GONE, notAVerb: NOT_A_VERB_WORDS, declares: DECLARES_WORDS };

/** Un texte tombe-t-il sous une de ces exemptions ? */
const under = (list: readonly (string | RegExp)[], text: string): boolean =>
  list.some((one) => (typeof one === 'string' ? text.includes(one) : one.test(text)));

/** Un chemin interdit : une ligne ne peut le nommer que pour dire qu'il est parti. */
const PATHS = [
  // ⚠️ **Les deux dossiers de données n'existent plus** *(4.3.1)*. Ce que le
  // dépôt livre est écrit dans `supabase/migrations/…_seed_data_matches.sql`.
  // Une ligne ne peut donc les nommer que pour dire qu'ils sont partis.
  { path: 'packages/simulation/positions/' },
  { path: 'packages/simulation/replays/' },
  // Et `matches/`, où `full` écrivait ses deux fichiers : parti avec le verbe.
  { path: 'packages/simulation/matches/' },
  // ⚠️ **Et le dossier NU**, sous la forme courte où deux phrases avaient
  // survécu à deux passes de relecture : « les parties s'écrivent dans
  // `matches/` ».
  { path: '`matches/' },
  // La commande de seed est supprimée : poser ces lignes, c'est jouer les
  // migrations. ⚠️ **Les deux écritures**, parce que `db-seed.ts` est le nom du
  // fichier et `db:seed` celui du script — et c'est la seconde forme qui a
  // survécu dans la liste des exclusions de couverture, dans deux documents à
  // la fois *(relecture passe 1, constat 2)*.
  { path: 'db:seed' },
  { path: 'db-seed' },
  // Le verbe `full` du rejeu, et les deux fichiers qu'il écrivait.
  { path: 'full-replay' },
] as const;


const linesOf = (page: string): readonly string[] => readFileSync(join(ROOT, page), 'utf8').split('\n');

/** Les fichiers de code du dépôt — tous, tests compris. */
const sourcesUnder = (folder: string): readonly string[] =>
  readdirSync(join(ROOT, folder), { withFileTypes: true }).flatMap((one) => {
    const here = `${folder}/${one.name}`;
    if (one.isDirectory()) return one.name === 'node_modules' ? [] : sourcesUnder(here);
    return /\.tsx?$/.test(one.name) ? [here] : [];
  });

const SOURCES = ['packages', 'apps', 'scripts'].flatMap(sourcesUnder);

/** Ce que ce fichier-ci déclare interdit n'est pas une faute : c'est la liste. */
const THE_GUARD = 'scripts/documented-paths.test.ts';

/** Le SQL de la base, que rien ne lisait avant la 4.3.2. */
const SQL = ['supabase/migrations', 'supabase/tests'].flatMap((folder) =>
  readdirSync(join(ROOT, folder))
    .filter((name) => name.endsWith('.sql'))
    .map((name) => `${folder}/${name}`),
);

/**
 * **Un mot qui date la phrase peut être sur la ligne d'à côté**, et c'est le
 * cas normal : un docblock écrit une phrase sur trois lignes, et le
 * « jusqu'à la 4.3 » tombe où il tombe. On regarde donc **la ligne et ses
 * deux voisines de chaque côté**.
 *
 * ⚠️ **Sans ça le garde-fou refuserait sa propre explication** : le sel de
 * `idOfShipped` porte son avertissement sur quatre lignes, et le dossier
 * qu'il nomme est sur la première.
 */
const dated = (allowed: Allowances, lines: readonly string[], at: number): boolean =>
  lines.slice(Math.max(0, at - 2), at + 3).some((near) => under(allowed.gone, near));

/** Est-ce une ligne de commentaire ? */
const comments = (line: string): boolean => /^\s*(\/\/|\/\*|\*)/.test(line);

/** Les PHRASES d'un fichier, et non ses lignes — le docblock du test le dit. */
const phrasesOf = (lines: readonly string[]): readonly { readonly at: number; readonly says: string }[] => {
  const blocks: { at: number; to: number; says: string }[] = [];
  lines.forEach((line, at) => {
    const last = blocks.at(-1);
    if (!comments(line)) return;
    if (last !== undefined && last.to + 1 === at) {
      last.says = `${last.says}\n${line}`;
      last.to = at;
      return;
    }
    blocks.push({ at, to: at, says: line });
  });
  return blocks.flatMap(({ at, says }) =>
    says
      .replace(/\n\s*(\/\/|\*)?/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map((one) => ({ at, says: one })),
  );
};

/** Les lignes de code fautives, pour une question donnée. */
const offendersOf = (allowed: Allowances, matches: (line: string) => boolean): readonly string[] =>
  SOURCES.filter((one) => one !== THE_GUARD).flatMap((file) => {
    const lines = linesOf(file);
    return lines
      .map((line, at) => ({ file, at, line }))
      .filter(
        ({ line, at }) =>
          matches(line) && !under(allowed.notAVerb, line) && !under(allowed.declares, line) && !dated(allowed, lines, at),
      )
      .map(({ at, line }) => `${file}:${at + 1} ${line.trim()}`);
  });

/** Les mêmes refus, mais sur les phrases — chacune porte alors sa propre date. */
const offendersInPhrases = (allowed: Allowances, matches: (says: string) => boolean): readonly string[] =>
  SOURCES.filter((one) => one !== THE_GUARD).flatMap((file) =>
    phrasesOf(linesOf(file))
      .filter(({ says }) => matches(says) && !under(allowed.declares, says) && !under(allowed.gone, says))
      .map(({ at, says }) => `${file}:${at + 1} ${says.trim()}`),
  );

/** Un chemin supprimé, nommé dans une page sans dire qu'il est parti. */
const deadPathsIn = (allowed: Allowances): readonly string[] =>
  PATHS.flatMap(({ path }) =>
    PAGES.flatMap((page) =>
      linesOf(page)
        .map((line, at) => ({ page, at: at + 1, line }))
        .filter(({ line }) => line.includes(path) && !under(allowed.gone, line))
        .map(({ page: where, at, line }) => `${where}:${at} ${line.trim()}`),
    ),
  );

/**
 * **Une page découpée en phrases**, sur la ponctuation forte et sur les
 * barres d'un tableau Markdown.
 *
 * ⛔ **Pourquoi la ligne ne suffit pas** *(4.3.2, relecture passe 4, constat
 * 33)*. Une ligne de documentation porte souvent une phrase **et** sa date,
 * qui parlent de deux choses différentes : la ligne de
 * `build-test-dev-commands.md` qui apprend à taper `npm run match` porte un
 * *(2026-10-27)* qui date `delete-position`. La relecture y a remis le
 * bloquant 17 **mot pour mot** et lancé toute la suite : **2689 tests, 0
 * échec**. La date d'à côté suffisait.
 *
 * Une phrase, elle, doit porter **sa propre** date — la même règle que pour
 * le code depuis la passe 2.
 *
 * ⚠️ **Et la coupure sur les barres d'un tableau ne sert pas à ça** *(mesuré
 * le 2026-12-04, relecture passe 5, constat 38 : la justification écrite ici
 * disait le contraire et elle était fausse)*. Sans elle, le bloquant 17 donne
 * **les mêmes 3 rouges** : sa ligne porte la date dans la même cellule que la
 * phrase. Ce que la coupure attrape est **une autre forme** — un verbe dans
 * une cellule, sa date dans la cellule d'à côté : `| save-as mon-essai | ce
 * verbe est parti le 2026-12-04 |` donne **0 offenseur** sans la coupure et
 * **2 rouges** avec.
 */
const sentencesOf = (file: string): readonly { readonly at: number; readonly says: string }[] =>
  linesOf(file).flatMap((line, at) =>
    line
      .split(/(?<=[.!?])\s+|\s*\|\s*/)
      .filter((says) => says.length > 0)
      .map((says) => ({ at: at + 1, says })),
  );

/** Un verbe retiré, nommé dans une page ou dans le SQL — lu par phrase. */
const retiredIn = (allowed: Allowances, files: readonly string[]): readonly string[] =>
  RETIRED_WORDS.flatMap((dead) =>
    files.flatMap((file) =>
      sentencesOf(file)
        .filter(
          ({ says }) =>
            dead.says.test(says) && !under(allowed.notAVerb, says) && !under(allowed.gone, says),
        )
        .map(({ at, says }) => `${file}:${at} ${says.trim()}`),
    ),
  );

/**
 * **Les commandes que le dépôt a supprimées**, et qu'une page a donc le droit
 * de nommer pour raconter leur disparition.
 *
 * ⛔ **Une liste, et non plus « toute ligne datée »** *(4.3.2, relecture passe
 * 4, constat 33)*. Ce test exemptait une ligne dès qu'elle portait un mot de
 * `GONE` — dont `2026-`, qui exempte **133 lignes des onze pages**. Mesuré
 * par la relecture : `npm run db:start-game` annoté `*(2026-12-04)*` donnait
 * **0 rouge sur 58**, c'est-à-dire exactement la faute que ce test existe
 * pour attraper, rendue invisible par une date.
 *
 * Une commande supprimée est un fait **fini et connu** : on l'écrit. Une
 * commande inventée par une faute de frappe ne sera jamais dans cette liste.
 */
const SCRIPTS_GONE = ['db:seed'] as const;

/** Un `npm run <x>` qui n'est ni un script du `package.json` ni une commande supprimée. */
const unknownScriptsIn = (): readonly string[] => {
  const scripts = new Set(Object.keys(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts as Record<string, string>));
  return PAGES.flatMap((page) =>
    linesOf(page).flatMap((line, at) =>
      [...line.matchAll(/npm run ([a-z0-9:-]+)/g)]
        .filter(([, name]) => !scripts.has(name as string) && !SCRIPTS_GONE.includes(name as never))
        .map(([, name]) => `${page}:${at + 1} npm run ${name}`),
    ),
  );
};

/** « une partie livrée est commitée », et ses variantes. */
const SAYS_COMMITTED = (says: string): boolean =>
  /commit/i.test(says) && /partie|match|situation|début|start|position|reference|référence/i.test(says);

/** Un verbe retiré, nommé dans le code — par ligne, puis par phrase. */
const RETIRED_IN_CODE = (allowed: Allowances): readonly string[] =>
  RETIRED_WORDS.flatMap((dead) => [
    ...offendersOf(allowed, (line) => dead.says.test(line)),
    ...offendersInPhrases(allowed, (says) => dead.says.test(says)),
  ]);

/**
 * **Tout ce que les cinq vérifications refusent, d'un bloc** — c'est ce que
 * le test de nécessité rejoue avec une liste amputée.
 */
const everyOffender = (allowed: Allowances): readonly string[] => [
  ...deadPathsIn(allowed),
  ...retiredIn(allowed, PAGES),
  ...retiredIn(allowed, SQL),
  ...unknownScriptsIn(),
  ...RETIRED_IN_CODE(allowed),
  ...offendersOf(allowed, (line) => /(^|[^a-z-])(positions|replays|matches)\//.test(line) || line.includes('match.json')),
  ...offendersOf(allowed, SAYS_COMMITTED),
  ...offendersInPhrases(allowed, SAYS_COMMITTED),
];

describe('the paths the documentation and the rules name', () => {
  for (const { path } of PATHS) {
    it(`names ${path} only where it says it is gone`, () => {
      expect(deadPathsIn(ALLOWED).filter((one) => one.includes(path))).toEqual([]);
    });
  }

  it('reads the SQL of the database, which nothing read before', () => {
    expect(SQL.length).toBeGreaterThan(0);
  });

  it.each(RETIRED_WORDS.map((dead) => [dead.word, dead] as const))(
    'names no retired verb in the SQL either: %s',
    (_word, dead) => {
      expect(retiredIn(ALLOWED, SQL).filter((one) => dead.says.test(one))).toEqual([]);
    },
  );

  /**
   * **Chaque `npm run …` écrit dans la documentation est un vrai script** —
   * story 4.3.2, relecture passe 2, constat 16.
   *
   * ⛔ Le renommage par expressions régulières a écrit **`npm run
   * db:start-game` dix fois dans six fichiers**, pour un script qui s'appelle
   * `db:start`. Deux de ces lignes sont coûteuses : l'index des commandes, et
   * la consigne qu'un agent suit avant `npm test`. Aucun motif du garde-fou
   * des verbes ne pouvait la voir : il n'y a pas de dos d'accent devant
   * `start`.
   */
  it('writes no npm script that does not exist', () => {
    expect(unknownScriptsIn()).toEqual([]);
  });

  /**
   * **Et aucun verbe retiré, dans la documentation non plus** — story 4.3.2,
   * relecture passe 1, constats 4, 5 et la recommandation 3.
   *
   * ⚠️ **C'est là que le renommage a fait le plus de dégâts**, et pour deux
   * raisons opposées : il en a **laissé** — trois lignes à recopier qui sont
   * refusées — et il en a **mis où il ne fallait pas**, `on delete-game
   * cascade` pour une clause SQL. Les deux fautes sont invisibles à la
   * lecture.
   */
  for (const dead of RETIRED_WORDS) {
    it(`names ${dead.word} nowhere in the documentation, for it is no verb any more`, () => {
      expect(retiredIn(ALLOWED, PAGES).filter((one) => dead.says.test(one))).toEqual([]);
    });
  }

  /**
   * **Et les liens vers un titre de la même page.** ⚠️ **Deux sont morts dans
   * ce lot** *(relecture du 2026-12-02, passe 3, constats 3 et mineur)* : la
   * ligne du sommaire de `match.md` pointait sur « Ce qu'une partie garde sur
   * le disque », un titre renommé « Où chaque chose est gardée », et
   * `replay.md` en portait un autre, introduit dans ce lot même. Un lien mort
   * ne se voit pas en lisant : il se voit en cliquant.
   *
   * La règle du slug est celle de GitHub : en minuscules, la ponctuation
   * retirée, les espaces en tirets — les accents gardés.
   */
  const slugOf = (title: string): string =>
    title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      // ⚠️ **Pas de `trim()`**, et c'est mesuré : « Et la couverture ? » donne
      // `et-la-couverture-`, avec son tiret final, parce que GitHub retire le
      // point d'interrogation et garde l'espace qui le précédait.
      .replace(/\s/g, '-');

  for (const page of PAGES) {
    it(`leads nowhere dead inside ${page}`, () => {
      const lines = linesOf(page);
      // ⚠️ **Un titre peut vivre dans une citation** — `> ## …`, ce qu'emploie
      // l'encadré de `test.md`. GitHub lui donne son ancre comme aux autres.
      const titles = lines.map((line) => line.replace(/^>\s*/, '')).filter((line) => line.startsWith('#'));
      const headings = new Set(titles.map((line) => slugOf(line.replace(/^#+\s*/, ''))));
      const dead = lines.flatMap((line, at) =>
        [...line.matchAll(/\]\(#([^)]+)\)/g)]
          .map((found) => found[1] as string)
          .filter((anchor) => !headings.has(anchor))
          .map((anchor) => `${page}:${at + 1} #${anchor}`),
      );

      expect(dead).toEqual([]);
    });
  }

  it('says where a match lives, and says it is the base', () => {
    const match = linesOf('Docs/commandes/match.md').join('\n');

    expect(match).toContain('une ligne de la table `match`');
    expect(match).toContain('une ligne de `match_start`');
  });
});

/**
 * **Et le CODE, pas seulement la documentation** — story 4.3.1, relecture
 * passe 4, constat 31.
 *
 * ⚠️ **Cette famille de phrases fausses a survécu à QUATRE passes de
 * relecture**, en changeant d'étage à chaque fois : d'abord les règles du
 * dépôt, puis `Docs/moteur/`, puis `packages/simulation/src/`, puis
 * `apps/web/`, puis les fichiers de test. Chaque fois j'ai corrigé l'étage
 * nommé et annoncé la famille traitée.
 *
 * **Alors ce n'est plus moi qui la cherche.** Les deux tests ci-dessous lisent
 * **tout le code du dépôt** — `packages/`, `apps/`, `scripts/`, tests compris —
 * et refusent :
 *
 * | Ce qui est refusé | Pourquoi |
 * |---|---|
 * | les trois dossiers supprimés, et `match.json` | ils n'existent plus : une partie, ses coups et un début de partie sont des lignes de la base, et ce que le dépôt livre est écrit dans la migration de seed |
 * | « une partie livrée est **commitée** » | c'était vrai jusqu'à la 4.3.1. C'est la justification que trois passes de relecture ont fait corriger à trois endroits différents |
 *
 * ⚠️ **Une ligne qui dit que la chose est partie reste permise** — c'est
 * `GONE`, la même liste que pour la documentation. Sans ça on ne pourrait pas
 * écrire l'histoire, et l'histoire est ce qui empêche de refaire le même
 * chemin.
 */
describe('the paths and the justifications the code names', () => {
  it('reads every source file of the repository, which is the whole point', () => {
    // ⚠️ **Le compte est épinglé, pas approximé** *(relecture passe 3,
    // constat 30)* : trois chiffres différents circulaient — 223, 224, 227 —
    // parce que `toBeGreaterThan(100)` n'en tenait aucun. Celui-ci se mesure
    // en relançant le test.
    expect(SOURCES).toHaveLength(224);
    expect(SOURCES).toContain('packages/simulation/src/saved-match.ts');
    expect(SOURCES).toContain('apps/web/components/simulation/where.tsx');
    expect(SOURCES).toContain('scripts/match.ts');
  });

  it('names none of the three folders that are gone, nor match.json', () => {
    expect(
      offendersOf(ALLOWED, (line) => /(^|[^a-z-])(positions|replays|matches)\//.test(line) || line.includes('match.json')),
    ).toEqual([]);
  });

  it('never says again that a match the game ships is committed', () => {
    expect(offendersOf(ALLOWED, SAYS_COMMITTED)).toEqual([]);
  });

  /**
   * **Et la même chose en lisant les PHRASES**, pour que couper une
   * affirmation sur deux lignes ne la cache plus — `phrasesOf` dit pourquoi.
   */
  it('does not hide the same claim by wrapping it over two lines', () => {
    expect(offendersInPhrases(ALLOWED, SAYS_COMMITTED)).toEqual([]);
  });

  /**
   * **Et aucun des cinq verbes retirés** — story 4.3.2, relecture passe 1,
   * constat 11, puis passe 2 pour la lecture par phrases.
   *
   * ⚠️ **Les deux lectures, et il en faut deux.** Par **ligne**, une date sur
   * une des deux voisines exempte — large exprès, pour qu'un docblock de
   * trois lignes ne soit pas refusé par sa propre explication. Par
   * **phrase**, la date doit être **dans la phrase** : c'est ce qui a trouvé
   * les quatre lignes au présent que la fenêtre cachait, dont celle que la
   * passe 1 citait mot pour mot.
   */
  for (const dead of RETIRED_WORDS) {
    it(`names no verb that was retired: ${dead.word}`, () => {
      expect(RETIRED_IN_CODE(ALLOWED).filter((one) => dead.says.test(one))).toEqual([]);
    });
  }
});

/**
 * **Le garde-fou DU garde-fou** — story 4.3.2, relecture passe 3,
 * recommandation 1.
 *
 * ⛔ **C'est la cause racine de trois passes de relecture.** Chaque passe
 * réparait les lignes nommées, puis élargissait une liste d'exemptions **juste
 * assez pour que ses propres phrases d'excuse passent** — et l'élargissement
 * rouvrait le trou. À la passe 3, `GONE` laissait passer la faute de la passe
 * 2 : `npm run db:start-game` annoté `*(4.3.2)*` donnait **0 rouge sur 45**.
 *
 * La règle est donc : **un mot d'exemption qui n'exempte rien n'a rien à faire
 * là.** Le retirer doit faire rougir au moins une chose.
 *
 * ⚠️ **Ce que ça interdit concrètement** : ajouter un mot « au cas où », ou
 * pour faire passer la phrase qu'on vient d'écrire. Le jour où une exemption
 * devient inutile — parce que la phrase qui en avait besoin a été récrite —
 * ce test la signale au lieu de la laisser grossir la liste.
 */
describe('every exemption the guard grants is necessary', () => {
  const without = (allowed: Allowances): number => everyOffender(allowed).length;

  it('finds nothing to refuse with the lists as they are', () => {
    expect(everyOffender(ALLOWED)).toEqual([]);
  });

  it.each(GONE.map((word) => [word] as const))('needs the word that says a thing is gone: %s', (word) => {
    expect(without({ ...ALLOWED, gone: GONE.filter((one) => one !== word) })).toBeGreaterThan(0);
  });

  it.each(NOT_A_VERB_WORDS.map((one) => [String(one), one] as const))('needs the phrase that is no verb: %s', (_says, one) => {
    expect(without({ ...ALLOWED, notAVerb: NOT_A_VERB_WORDS.filter((other) => other !== one) })).toBeGreaterThan(0);
  });


  it.each(DECLARES_WORDS.map((word) => [word] as const))('needs the line that declares forbidden words: %s', (word) => {
    expect(without({ ...ALLOWED, declares: DECLARES_WORDS.filter((one) => one !== word) })).toBeGreaterThan(0);
  });
});
