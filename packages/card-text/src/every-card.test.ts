import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { type Card } from '@card/engine';
import { cardsOnDisk } from '@card/simulation';
import { describe, expect, it } from 'vitest';

import type { Dictionary } from './dictionary';
import { LANGUAGES } from './languages';
import { cardSheet, cardsSheet } from './sheet';
import { cardText } from './text';

/**
 * **Les 39 cartes du dépôt, rendues pour de vrai** — pas une carte d'essai, pas
 * une carte fabriquée pour l'occasion.
 *
 * Le critère est celui de l'utilisateur, le 2026-10-28 : *« langage humain
 * compréhensible »*. Il ne se mesure pas, il se lit — d'où `cards.fr.txt`,
 * commité à côté, que ce test refabrique et confronte au fichier. Une tournure
 * qui se dégrade se voit dans le diff du commit.
 */
const CARDS: readonly Card[] = cardsOnDisk().everything();

/** L'anglais est la langue de base, le francais la premiere traduction. */
const EN = LANGUAGES[0] as Dictionary;
const FR = LANGUAGES[1] as Dictionary;

/** Les phrases d'une carte, dans une langue — sans ses étiquettes. */
const said = (id: string, words: Dictionary): readonly string[] =>
  cardText(CARDS.find((card) => card.id === id) as Card, words).text.map((line) => line.says);

describe.each(LANGUAGES.map((language) => [language.code, language] as const))('every card, in %s', (code, words) => {
  it('is read without a single hole left unfilled', () => {
    // Un `{` survivant est la trace d'un trou que personne n'a rempli, ou d'une
    // clé qu'une langue n'a pas. C'est le garde-fou qui attrape ce que le test
    // de complétude ne peut pas voir : une clé que le lecteur demande et que
    // `PHRASES` aurait oublié de lister.
    const holes = CARDS.filter((card) => cardSheet(card, words).includes('{')).map((card) => card.id);

    expect(holes, `${code} leaves a hole on: ${holes.join(', ')}`).toEqual([]);
  });

  it('is read without an empty sentence anywhere', () => {
    const empty = CARDS.filter((card) => cardText(card, words).text.some((line) => line.says.trim() === ''));

    expect(empty.map((card) => card.id)).toEqual([]);
  });

  it('ends every sentence it writes, and starts it with a capital', () => {
    const wrong = CARDS.flatMap((card) =>
      cardText(card, words)
        .text.filter((line) => !/^[A-ZÀ-Þ]/u.test(line.says) || !/[.:]$/u.test(line.says))
        .map((line) => `${card.id}: ${line.says}`),
    );

    expect(wrong).toEqual([]);
  });

  it('carries a name and a price for every card', () => {
    for (const card of CARDS) {
      const said = cardText(card, words);
      expect(said.name, `${card.id} has no name in ${code}`).not.toBe(card.id);
      expect(said.cost.length, `${card.id} has no price`).toBe(Object.keys(card.cost).length);
    }
  });

  it('never says a word of the code to a player', () => {
    // Les mots du JSON — « cible 1 », « surveille » — sont exactement ce que
    // la premiere version disait, et ce qui l'a fait refuser le 2026-11-03.
    //
    // ⚠️ **« zone » était de cette liste, et il en SORT le 2026-12-08** : ce
    // n'est plus un mot du code seul, l'utilisateur l'emploie lui-même comme
    // mot du joueur, deux fois. *« LEs sorts de zone doivent préciser qu'ils
    // sont des sorts de zone sur la carte, c'est pourtant clair »*, et la fin
    // de phrase qu'il dicte : *« sur cette case et la zone représentée »*.
    // Voir STORY-4.5, décision **D8**. Les six autres mots restent interdits,
    // et le filtre les cherche toujours.
    // ⚠️ **Sur les PHRASES, jamais sur l'en-tête** : l'en-tête porte l'id de la
    // carte, et `watchtower` contient `watch`.
    // ⚠️ **« portée 0 » se cherche SANS son « jusqu'à »** — mineur 17 de la
    // relecture du 2026-12-07. Le filtre avait suivi la décision D3 et ne
    // cherchait plus que « jusqu'à portée 0 » : un retour en arrière sur
    // `target.range` aurait fait réapparaître « à portée 0 » sans qu'il le
    // voie. La portée 0 est la case elle-même, et aucune carte ne doit
    // l'écrire comme une distance.
    const banned = /cible \d|surveille|unité et sort|\bwatch\b|portée 0|within 0/iu;
    const slips = CARDS.flatMap((card) =>
      cardText(card, words)
        .text.map((line) => line.says)
        .filter((says) => banned.test(says))
        .map((says) => `${card.id}: ${says}`),
    );

    expect(slips).toEqual([]);
  });
});

describe('a card with no price at all', () => {
  it('is written without a dangling dash', () => {
    // Aucune carte du dépôt n'est gratuite, et le validateur l'interdirait. La ligne
    // existe quand même, parce qu'une carte est une valeur et qu'on peut en
    // recevoir une d'ailleurs — c'est tout le propos du paquet.
    expect(cardSheet({ id: 'archer', cost: {} }, LANGUAGES[0]!)).toBe('Archer (archer) — Spell');
  });
});

describe.each(LANGUAGES.map((language) => [language.code, language] as const))(
  'the %s sheet committed beside this package',
  (code, words) => {
    const sheet = () => readFileSync(join(import.meta.dirname, '..', `cards.${code}.txt`), 'utf8');

    it('is what the reader produces today, card for card', () => {
      // Si ce test tombe : relire la différence, et si elle est voulue,
      // réécrire le fichier. C'est la relecture de la langue, et elle passe
      // par un diff de commit.
      expect(cardsSheet(CARDS, words)).toBe(sheet());
    });

    it('holds the 39 cards of the repository', () => {
      expect(sheet().split('\n\n')).toHaveLength(CARDS.length);
    });
  },
);

describe('Cycle, the hardest card to read', () => {
  /**
   * **Ce test disait le contraire de la vérité jusqu'au 2026-12-07.** Il
   * épinglait les trois lignes emboîtées du Cycle et concluait : *« si elle se
   * lit, les 37 autres se lisent »*. Elle ne se lisait pas : l'utilisateur l'a
   * refusée en la relisant — ses mots sont dans STORY-4.5, décision **D4** :
   * *« Ca ne veut strictement rien dire … Personne n'est capable de
   * comprendre ce que fait cette carte »*. *(Ce renvoi a dit **D2** jusqu'au
   * 2026-12-08 ; D2 est « les cartes sans portée n'en disent rien », et ne
   * porte pas ces mots — majeur 65 de la passe 7.)*
   *
   * ⚠️ **C'est un faux test de la première sorte** *(cf.
   * `build-test-dev-commands.md`)* : son assertion était **vraie** — le
   * lecteur produisait bien ces trois lignes — mais elle portait sur un fait
   * **voisin** de ce que le titre annonçait. Rendre trois lignes emboîtées
   * n'est pas se lire.
   *
   * Ce qu'il épingle maintenant, en deux moitiés :
   * la **phrase** écrite à la main, et la **forme de la carte** qui la rend
   * nécessaire — une réaction dans une réaction. Si quelqu'un simplifie le
   * Cycle, la seconde moitié tombe, et il faudra relire la phrase.
   */
  it('says the Cycle in two sentences, because its shape has two levels', () => {
    expect(cardSheet(CARDS.find((card) => card.id === 'cycle') as Card, LANGUAGES[1]!)).toBe(
      [
        // ⚠️ **Un SORT, et plus une créature** *(4.7)* : la carte a été refaite.
        // Elle imprimait un corps dont elle ne se servait que comme modèle, et
        // tout ce que le joueur lisait sur elle décrivait ce modèle — « Portée
        // croix 1 · Déplacement 1 » étaient les chiffres de la copie.
        'Cycle (cycle) — Sort — 4 cristaux verts',
        '  Choisissez une case, à 4 cases ou moins de votre héros.',
        '  Jusqu’au début de votre tour suivant, chacune de vos créatures à mana vert qui meurt sur cette case ou sur une case voisine repousse aussitôt sur sa case.',
      ].join('\n'),
    );
  });

  /**
   * **Ce qui rend une phrase écrite à la main nécessaire : une réaction qui
   * pose une réaction.** Lu sur la carte, pas sur du JSON sérialisé — un
   * `includes` sur le texte comptait deux `watch` **côte à côte** comme un
   * emboîtement, et c'était le majeur 11 de la relecture du 2026-12-07.
   *
   * Si quelqu'un aplatit le Cycle, ce test tombe, et sa phrase est à relire.
   */
  it('is the only card whose reaction puts down a COPY, and it is the one that writes its own sentence', () => {
    // ⚠️ **La forme a changé à la story 4.7, et la raison avec elle.** Jusque
    // là le Cycle était *« la seule carte dont une réaction pose une
    // réaction »*, et c'était ce qui rendait les modèles du moteur illisibles.
    // La carte refaite ne les emboîte plus : **aucune carte du dépôt ne le
    // fait**, et ce test le dit. Ce qui rend sa phrase nécessaire maintenant
    // est qu'**aucun mot du moteur ne dit « une copie »** — `like` est un
    // numéro de choix, pas une phrase.
    const posesAWatch = (spell: Card['spell']): boolean =>
      (spell?.effects ?? []).some((effect) => effect.does === 'watch');
    const nested = CARDS.filter((card) =>
      (card.spell?.effects ?? []).some(
        (effect) => effect.does === 'watch' && posesAWatch(effect.trigger.does),
      ),
    ).map((card) => card.id);
    expect(nested).toEqual([]);

    const copies = CARDS.filter((card) =>
      (card.spell?.effects ?? []).some(
        (effect) =>
          effect.does === 'watch' &&
          (effect.trigger.does.effects ?? []).some((one) => one.does === 'summon' && one.like !== undefined),
      ),
    ).map((card) => card.id);

    expect(copies).toEqual(['cycle']);

    /**
     * ⚠️ **Et les trois fichiers qui expliquent cette phrase disent la bonne
     * raison** *(relecture du 2026-12-10, constat 26)*. Deux d'entre eux ont
     * porté l'ancienne — *« la seule du dépôt dont une réaction pose une
     * réaction »* — **pendant que ce test prouvait le contraire**, et mon
     * compte rendu affirmait les avoir corrigés : la correction avait été
     * faite dans **un fichier sur trois**.
     *
     * **L'assertion est POSITIVE, et c'est voulu** : on exige la raison
     * d'aujourd'hui, au lieu d'interdire celle d'hier. Un fichier qui
     * reviendrait à l'ancienne devrait effacer celle-ci, et il rougirait.
     */
    const explaining = [
      join(import.meta.dirname, 'dictionary.ts'),
      join(import.meta.dirname, '..', '..', '..', '.claude', 'rules', 'language.md'),
      join(import.meta.dirname, '..', '..', '..', 'Docs', 'moteur', 'lire-une-carte.md'),
    ];
    for (const file of explaining) {
      expect(readFileSync(file, 'utf8'), `${file} does not say why the Cycle writes its own sentence`).toContain(
        'aucun mot du moteur ne dit « une copie »',
      );
    }
    // ⚠️ **Et c'est bien CETTE carte qui écrit sa phrase.** Sans cette moitié,
    // le test parlerait d'une forme sans rien dire de ce qu'on en a fait.
    // **Deux lignes depuis la 4.7** : la carte a été refaite, et elle dit
    // d'abord ce qu'on choisit, puis ce qui se passe.
    expect(FR.cards.cycle?.spellSays).toHaveLength(2);
    expect(EN.cards.cycle?.spellSays).toHaveLength(2);
  });

  /**
   * **Qui écrit sa phrase à la main, et qui remplace un seul mot** — les deux
   * listes, épinglées, parce que **trois documents les recopient** :
   * `Docs/moteur/lire-une-carte.md`, `.claude/rules/language.md` et
   * `STORY-4.5`.
   *
   * ⚠️ **Rien ne tenait ce compte, et il s'est fauxé trois fois dans cette
   * seule story** — « deux cartes » puis « une seule » pour `instead`,
   * « trois tests » pour `spellSays`. Un nombre recopié à la main dans trois
   * fichiers se refausse au prochain ajout : celui-ci rougit à la place.
   *
   * ⚠️ **Et les deux langues portent les mêmes cartes.** Une phrase écrite
   * dans une langue et oubliée dans l'autre laisse la carte parler le modèle
   * générique d'un côté et sa propre phrase de l'autre, sans que rien ne le
   * dise — c'est arrivé trois fois dans ce lot, toujours sur l'anglais.
   */
  /**
   * **Les quatre cartes qui posent une créature, rangées par ce qu'elles
   * disent d'elle** — 4.6, décisions G et H, et l'exception du Cycle.
   *
   * ⚠️ **Ce test EST la mesure.** La relecture a demandé de compter au lieu de
   * deviner, et un nombre retapé dans une story est faux au premier ajout.
   * Celui-ci rougit à sa place.
   *
   * | Ce que la carte fait | Dit-elle les chiffres ? |
   * |---|---|
   * | elle **nomme** la carte posée *(l'Animation nomme l'Arbre)* | oui, lus sur elle |
   * | elle **imprime** le corps qu'elle pose *(la Nécrose, la Vieille souche)* | oui, lus sur elle-même |
   * | elle pose une **copie** d'une autre créature *(le Cycle)* | **non** — ils sont ceux de la copiée, inconnus ici |
   */
  /**
   * **Les deux étiquettes, sur CHAQUE créature du dépôt** — 4.7, demandé par
   * l'utilisateur le 2026-12-09 : *« il y a plein de cartes qui n'affichent pas
   * encore leurs degats … il faut toute les faire »*, puis *« ni leur armure
   * d'ailleurs »*.
   *
   * ⚠️ **Ce test EST le compte.** La story l'annonçait et il manquait
   * *(relecture du 2026-12-10, majeur 3)* — et le nombre écrit dans sa prose
   * était faux : **dix-huit**, pas dix-neuf. La dix-neuvième était le Cycle,
   * que cette même story a cessé de faire imprimer une unité. Un compte dans
   * une phrase se refausse ; celui-ci rougit à la place.
   *
   * ⚠️ **Et les deux étiquettes disent le défaut du moteur** quand la carte se
   * tait : *« Dégâts 1 »*, *« Armure 0 »*. Sans ce test, retirer un `??` ne
   * faisait rougir que les deux feuilles, qui ne nomment aucune règle.
   */
  /**
   * **Les chiffres de `Docs/moteur/lire-une-carte.md`, confrontés à la donnée.**
   *
   * ⚠️ **Posé le 2026-12-10, parce que ce document a été pris en défaut huit
   * fois en trois stories** — quatre passes à la 4.5, deux à la 4.6, deux à la
   * 4.7. Chaque fois le même mécanisme : un nombre juste le jour où on le
   * tape, faux à la story suivante. **Corriger la ligne ne corrigeait rien** :
   * ce qui le fait rouiller est qu'il **retape à la main des nombres qui se
   * lisent dans la donnée**, et que **rien ne les vérifie**.
   *
   * Donc ils vivent dans une table, en chiffres, et ce test la lit. C'est ce que
   * `scripts/engine-reference.test.ts` fait du §8 de `reference.md`.
   */
  /**
   * **Les sept garde-fous que `lire-une-carte.md` nomme sont des tests qui
   * existent** — et chacun n'en désigne qu'un.
   *
   * ⚠️ **Pris sur la recommandation de la relecture du 2026-12-10** : *« un
   * test pourrait tenir une moitié de ce critère — lire les sept titres et
   * exiger que chacun soit le titre d'un test du fichier. Aujourd'hui,
   * renommer un de ces sept ne rougit rien. »* C'était vrai : j'ai renommé
   * deux de ces tests dans ce lot, et seule une relecture l'a vu.
   *
   * ⚠️ **Ça ne tient PAS le nombre sept**, et il ne faut pas le lui faire
   * dire : la table reste une **sélection par sujet**, et son critère se relit
   * à la main. Ce test tient l'autre moitié — que les titres cités soient
   * réels — et c'est la moitié qui rouille le plus vite.
   *
   * **Les titres se lisent dans la source de ce fichier-ci.** Ce n'est pas un
   * `grep` qui compte des tests *(ce que le dépôt interdit, parce qu'une boucle
   * en engendre)* : c'est la recherche d'un littéral, comme
   * `caught-first.test.ts` lit les phrases que le moteur lève.
   */
  it('names seven guard-rails of lire-une-carte.md that really are tests of this file', () => {
    const here = join(import.meta.dirname, 'every-card.test.ts');
    const titles = [...readFileSync(here, 'utf8').matchAll(/\bit\('((?:[^'\\]|\\.)*)'/g)].map((found) => found[1] as string);
    const doc = readFileSync(join(import.meta.dirname, '..', '..', '..', 'Docs', 'moteur', 'lire-une-carte.md'), 'utf8');
    /**
     * Les lignes `| *« un titre »* | ce qu'il lit |` **de la table des
     * garde-fous, et d'aucune autre** : le document en porte d'autres de la
     * même forme, et la première version de ce test en ramassait onze.
     */
    const after = doc.split('Chacun des sept lit une chose différente').at(1) ?? '';
    const rows = after.split('\n').filter((line) => line.startsWith('| '));
    const quoted = rows
      .map((line) => /^\| \*« (.+?) »\* \|/u.exec(line)?.[1]?.trim())
      .filter((said): said is string => said !== undefined);

    // ⚠️ **Sept, et c'est la seule chose que ce test dit du nombre** : il lit la
    // table telle qu'elle est, et si elle grandit il faudra venir ici.
    expect(quoted).toHaveLength(7);
    for (const said of quoted) {
      // Un titre peut être abrégé par des points de suspension, aux deux bouts.
      const bit = said.replace(/^…\s*/u, '').replace(/\s*…$/u, '');
      const found = titles.filter((title) => title.includes(bit));
      expect(found, `« ${bit} » names ${found.length} tests of this file`).toHaveLength(1);
    }
  });

  it('keeps the counts of lire-une-carte.md in step with the data', () => {
    const doc = readFileSync(join(import.meta.dirname, '..', '..', '..', 'Docs', 'moteur', 'lire-une-carte.md'), 'utf8');
    /**
     * `| ce qui est compté | 18 |` → 18.
     *
     * ⚠️ **Une ligne de DEUX colonnes dont la seconde est un nombre nu**, et pas
     * seulement une ligne qui contient le libellé : le mot `instead` paraît dans
     * trois autres tables de ce document, et la première rencontrée n'était pas
     * la bonne — mesuré en écrivant ce test.
     */
    const counted = (what: string): number | undefined => {
      const rows = doc.split('\n').filter((line) => /^\| .* \| \d+ \|$/.test(line) && line.includes(what));
      const said = rows.length === 1 ? rows[0]?.split('|').at(-2)?.trim() : undefined;
      return said === undefined ? undefined : Number(said);
    };
    const carrying = (key: 'spellSays' | 'instead' | 'creature'): number =>
      Object.keys(FR.cards).filter((id) => FR.cards[id]?.[key] !== undefined).length;

    // ⚠️ **La table doit exister** : un libellé renommé rendrait `undefined`,
    // et sans cette ligne le test passerait sur rien.
    for (const what of ['les cartes du dépôt', 'posent une créature', '`spellSays`', '`instead`', '`creature`']) {
      expect(counted(what), `no row says « ${what} »`).toBeDefined();
    }

    expect(counted('les cartes du dépôt')).toBe(CARDS.length);
    expect(counted('posent une créature')).toBe(CARDS.filter((card) => card.unit !== undefined).length);
    expect(counted('`spellSays`')).toBe(carrying('spellSays'));
    expect(counted('`instead`')).toBe(carrying('instead'));
    expect(counted('`creature`')).toBe(carrying('creature'));
    // ⚠️ **Le nombre de tests de ce fichier n'est PAS dans la table** : un test
    // ne peut pas se compter lui-même, et `grep` rate ceux qu'une boucle
    // engendre. Il reste mesuré à la main, avec vitest, et le document le dit.
  });

  it('writes the two numbers on every creature of the repository, defaults and all', () => {
    const creatures = CARDS.filter((card) => card.unit !== undefined);

    expect(creatures).toHaveLength(18);
    for (const card of creatures) {
      for (const words of [FR, EN]) {
        const stats = cardText(card, words, CARDS).stats.join(' · ');
        expect(stats, `${card.id} in ${words.code} says no damage`).toMatch(/Dégâts|Damage/);
        expect(stats, `${card.id} in ${words.code} says no armour`).toMatch(/Armure|Armour/);
      }
    }

    // **Et les deux défauts sont dits en clair** : l'Archer n'écrit ni l'un ni
    // l'autre sur sa carte, et sa ligne les donne quand même.
    const archer = CARDS.find((one) => one.id === 'archer') as Card;
    expect(archer.unit?.damage).toBeUndefined();
    expect(archer.unit?.armor).toBeUndefined();
    expect(cardText(archer, FR, CARDS).stats).toContain('Dégâts 1');
    expect(cardText(archer, FR, CARDS).stats).toContain('Armure 0');
    // Le témoin : l'Arbre, qui les écrit tous les deux, dit SES chiffres.
    expect(cardText(CARDS.find((one) => one.id === 'tree') as Card, FR, CARDS).stats).toContain('Dégâts 3');
  });

  it('counts the cards that pose a creature, and which of them says its numbers', () => {
    const poses = CARDS.filter((card) => JSON.stringify(card.spell ?? {}).includes('"summon"') || JSON.stringify(card.spell ?? {}).includes('"raise"'));
    const says = (card: Card): boolean =>
      cardText(card, FR, CARDS).text.some((line) => line.says.startsWith('Chaque '));

    expect(poses.map((card) => card.id).sort()).toEqual(['awaken', 'cycle', 'necrosis', 'old-stump']);
    // **Trois disent leurs chiffres, une non** — et c'est le Cycle, nommément.
    expect(poses.filter(says).map((card) => card.id).sort()).toEqual(['awaken', 'necrosis', 'old-stump']);
    expect(poses.filter((card) => !says(card)).map((card) => card.id)).toEqual(['cycle']);
  });

  it('names every card that writes its own sentence, and every card that replaces one word', () => {
    const carrying = (words: Dictionary, key: 'spellSays' | 'instead' | 'creature'): readonly string[] =>
      Object.keys(words.cards)
        .filter((id) => words.cards[id]?.[key] !== undefined)
        .sort();

    for (const words of [FR, EN]) {
      expect(carrying(words, 'spellSays')).toEqual(['awaken', 'cycle', 'wildfire']);
      // ⚠️ **TROIS, et les documents en annonçaient UNE** — *« une seule carte
      // en porte une depuis le 2026-12-07, le Mur de force »*, écrit dans
      // `language.md` **et** dans `lire-une-carte.md`. C'était faux avant ce
      // lot : la Nécrose et la Vieille souche en portent une sur `summon`
      // depuis le 2026-11-05. **C'est ce test qui l'a trouvé**, à la minute
      // où il a été écrit, et c'est exactement ce qu'on lui demande.
      expect(carrying(words, 'instead')).toEqual(['force-wall', 'necrosis', 'old-stump']);
      // ⚠️ **Et le nom de la créature qu'une carte fait pousser** *(4.6,
      // décision H)*. Deux cartes en portent un — *« un spore »*, *« une
      // souche »* —, et le **Cycle n'en porte pas** : sa créature est
      // identique à lui, donc c'est son nom qui sert. Sans cette ligne, en
      // ajouter un troisième dans une seule langue ferait dire deux mots
      // différents à la même carte, et rien ne le dirait.
      expect(carrying(words, 'creature')).toEqual(['necrosis', 'old-stump']);
    }
  });

  /**
   * **Les chiffres d'une phrase écrite à la main sont confrontés à la carte** —
   * bloquant 1 de la relecture du 2026-12-07, qui l'a mesuré : en posant
   * `range: 3` sur `awaken/2.json`, **aucun** des 2780 tests ne tombait, et les
   * deux phrases continuaient d'annoncer « portée 4 ».
   *
   * Une phrase à la main ne se recalcule pas : c'est son prix, et c'est ici
   * qu'il se paie. Chaque chiffre que la carte porte est épinglé **sur un
   * littéral**, à côté de ce que la phrase en dit.
   */
  it('keeps the hand-written sentences in step with the numbers on their card', () => {
    const card = (id: string): Card => CARDS.find((one) => one.id === id) as Card;

    // L'Animation : une seule portée, et les deux phrases la disent.
    expect(card('awaken').spell?.choices[0]?.range).toBe(4);
    expect(said('awaken', FR).join(' ')).toContain('à 4 cases ou moins de votre héros');
    expect(said('awaken', EN).join(' ')).toContain('within 4 squares of your hero');

    // L'Incendie : la même portée, dite par les deux phrases écrites à la main.
    expect(card('wildfire').spell?.choices[0]?.range).toBe(4);
    expect(said('wildfire', FR).join(' ')).toContain('à 4 cases ou moins de votre héros');
    expect(said('wildfire', EN).join(' ')).toContain('within 4 squares of your hero');

    // **Le Cycle, refait à la 4.7** — trois chiffres, et la phrase dit les trois.
    const watch = card('cycle').spell?.effects[0];
    // La portée : jusqu'où le héros pose la zone.
    expect(card('cycle').spell?.choices[0]?.range).toBe(4);
    expect(said('cycle', FR).join(' ')).toContain('à 4 cases ou moins de votre héros');
    expect(said('cycle', EN).join(' ')).toContain('within 4 squares of your hero');
    // La durée : deux prises de main, soit votre tour et celui d'en face —
    // « jusqu'au début de votre tour suivant ».
    expect(watch?.does === 'watch' ? watch.turns : undefined).toBe(2);
    expect(said('cycle', FR).join(' ')).toContain('début de votre tour suivant');
    expect(said('cycle', EN).join(' ')).toContain('start of your next turn');
    // La zone : la case visée et ses voisines, donc une distance de 1.
    expect(watch?.does === 'watch' ? watch.trigger.within : undefined).toBe(1);
    expect(said('cycle', FR).join(' ')).toContain('sur cette case ou sur une case voisine');
    expect(said('cycle', EN).join(' ')).toContain('on that square or next to it');
    // ⚠️ **Et la couleur, qui est toute la carte** : la phrase promet « vos
    // créatures à mana vert », donc le choix doit le demander.
    //
    // ⚠️ **« à mana vert » et non « vertes »** — tranché par l'utilisateur le
    // 2026-12-09. Ce n'est pas la créature qui est verte, c'est **son prix**,
    // et c'est exactement ce que le moteur lit : les couleurs de sa carte.
    expect(watch?.does === 'watch' ? watch.trigger.does.choices[0]?.color : undefined).toBe('green');
    expect(said('cycle', FR).join(' ')).toContain('créatures à mana vert');
    expect(said('cycle', EN).join(' ')).toContain('green-mana creatures');
  });

  /**
   * **Et pas seulement le sort : la CRÉATURE que la carte imprime** — majeur 43
   * de la relecture du 2026-12-07, qui a mesuré le trou : les trois garde-fous
   * d'à côté lisent `card.spell` et **aucun** ne lit `card.unit`. Or les deux
   * phrases écrites à la main parlent de la créature : *« des arbres qui
   * marchent »*, *« des créatures à vous »*. Retirer une clé de `unit` ne
   * faisait rougir personne.
   *
   * **Ce que la phrase PROMET de la créature, la carte doit l'imprimer.** La
   * phrase de l'Animation disait des arbres *« qui marchent »* pendant que
   * `awaken/2.json` n'imprimait **aucun** `speed` : ses arbres n'atteignaient
   * aucune case. L'utilisateur a tranché le 2026-12-08 — *« les arbres peuvent
   * marcher d'une case, c'est un minion qui peut se déplacer »* —, donc c'est
   * la **carte** qui a changé, et la phrase disait vrai avant elle.
   */
  it('keeps the hand-written sentences in step with the CREATURE their card prints', () => {
    // ⚠️ **La créature de l'Animation n'est plus sur l'Animation** *(4.6)* :
    // elle **nomme** l'Arbre, qui est une carte à lui, et c'est la seule façon
    // qu'une autre carte — celle de feu, PRD §12 — ait un nom à viser. Donc ce
    // garde-fou lit **la carte nommée**, et il épingle le lien : si l'effet
    // cessait de la nommer, ou la nommait autrement, la phrase ne parlerait
    // plus de rien.
    const raise = (CARDS.find((one) => one.id === 'awaken') as Card).spell?.effects[0];
    expect(raise?.does === 'raise' ? raise.card : undefined).toBe('tree');
    expect((CARDS.find((one) => one.id === 'awaken') as Card).brings).toEqual(['tree']);
    const tree = (CARDS.find((one) => one.id === 'tree') as Card).unit;

    // « Portée croix 1 · Déplacement 1 · Armure 3 · Dégâts 3 » : l'étiquette de
    // la carte de l'**Arbre**, et D5 dit que les chiffres ne sont pas répétés
    // dans la phrase parce qu'ils sont sur une étiquette.
    //
    // ⚠️ **L'armure a valu 1, puis 5, puis 3**, en deux jours : l'utilisateur a
    // refusé le prix que cinq jetons entraînaient et posé son plancher —
    // *« Un arbre doit être solide donc 3 armure minimum »*, D11.
    expect(tree).toEqual({ coverage: { shape: 'cross', range: 1 }, speed: 1, armor: 3, damage: 3 });
    // ⚠️ **La règle, et pas seulement la donnée** : la phrase promet que les
    // arbres **se déplacent et attaquent**, donc la carte nommée doit imprimer
    // une vitesse, et des dégâts qui valent quelque chose. Sans ces lignes,
    // retirer `speed` rendait la phrase fausse en silence — et c'est exactement
    // ce qui est arrivé, pendant une journée.
    expect(said('awaken', FR).join(' ')).toContain('peuvent se déplacer et attaquer');
    expect(said('awaken', EN).join(' ')).toContain('creatures that can move and strike');
    expect(tree?.speed).toBeGreaterThan(0);
    expect(tree?.damage).toBeGreaterThan(1);
    // Le verbe que l'utilisateur a donné — **animer** — et le **pluriel**
    // qu'il a corrigé le 2026-12-08 : *« animez vos bois »*, plusieurs arbres
    // se lèvent.
    //
    // ⚠️ **Et la phrase DIT sa zone** — *« … sur cette case et ses voisines »*,
    // décision **D8** : *tout sort de zone dit sa zone sur la carte, aucune
    // exception*. Le garde-fou de la forme, juste en dessous, épingle les deux
    // moitiés ensemble. *(Cette ligne a dit « le complément qui décrivait la
    // zone est parti — décision D8 » pendant une journée : D8 dit le
    // **contraire**, et c'est elle qui l'a remis — majeur 72 de la passe 9.)*
    expect(said('awaken', FR).join(' ')).toContain('Animez vos bois');
    expect(said('awaken', EN).join(' ')).toContain('Bring your woods to life');

    // ⚠️ **Le Cycle n'imprime PLUS de créature** *(4.7)*, et c'est le garde-fou
    // de sa phrase refaite : elle ne parle d'aucun corps à lui, elle parle de
    // ce qui **repousse**. Un `unit` qui reviendrait sur cette carte rendrait
    // « Sort » faux et remettrait les étiquettes de la copie sur la carte —
    // la faute même que la story 4.7 a réparée.
    expect((CARDS.find((one) => one.id === 'cycle') as Card).unit).toBeUndefined();
    expect(said('cycle', FR).join(' ')).toContain('repousse aussitôt sur sa case');
    expect(said('cycle', EN).join(' ')).toContain('grows back on its own square at once');
  });

  /**
   * **Et pas seulement les chiffres : la forme, le terrain, l'occupation, le
   * camp et le moment** — majeur 22 de la relecture du 2026-12-07, qui a mesuré
   * le trou : **neuf** mutations d'une clé à la fois, **0 rouge** chacune. La
   * pire était `shape: star → cross` sur `awaken/2.json`, qui fait passer la
   * zone de huit voisines à quatre — 0 rouge sur la suite entière.
   *
   * Chaque mot que les phrases écrites à la main affirment du plateau est donc
   * épinglé ici, **sur un littéral**, à côté de ce que la phrase en dit.
   *
   * ⚠️ **Et la forme est tenue DEUX fois.** Par la phrase : la décision **D8**
   * veut que tout sort de zone dise sa zone, et la fin de cette phrase dépend
   * de la forme — *« et ses voisines »* pour l'étoile de 1, *« et la zone
   * représentée »* pour toute autre. Et par le **prix** : l'utilisateur a
   * tranché le 2026-12-08, après avoir essayé l'inverse — *« retire la forme
   * de la croix finalement, il faut que ce soit une zone complète autour, on
   * réhaussera le prix de la carte s'il le faut »* *(**D11**, qui révise D7)*.
   * Il veut la **zone complète**, et accepte d'en payer le prix : l'étoile de 1
   * lève jusqu'à **neuf** arbres, mesuré sur le moteur, contre **cinq** pour la
   * croix.
   *
   * ⚠️ **Cette valeur a changé trois fois en un jour** — `star`, `cross`,
   * `star` — et c'est précisément pourquoi elle est épinglée ici : à la
   * passe 3, `star → cross` ne faisait rougir **aucun** des 2783 tests.
   */
  it('keeps the hand-written sentences in step with the SHAPE and the words on their card', () => {
    const awaken = (CARDS.find((one) => one.id === 'awaken') as Card).spell;
    const zone = awaken?.effects[0]?.does === 'raise' ? awaken.effects[0].zone : undefined;

    // L'étoile de 1 : la case et ses HUIT voisines, donc jusqu'à **neuf**
    // arbres. ⚠️ **C'est la zone, pas la portée des arbres** — `unit.coverage`
    // reste une croix de 1, et le garde-fou d'à côté l'épingle.
    //
    // ⚠️ **Et la phrase en dépend** : le patron de l'utilisateur dit *« sur
    // cette case et ses voisines (si ce sont toutes les cases voisines) ou sur
    // cette case et la zone représentée »*. Une étoile de 1 **est** toutes les
    // cases voisines, donc la carte écrit la première branche. Mettre `cross`
    // ici rend sa phrase **fausse** — une croix n'en touche que quatre sur
    // huit — et rend la carte au prix que D7 lui avait fixé.
    expect(zone).toMatchObject({ what: 'square', shape: 'star', range: 1 });
    expect(said('awaken', FR).join(' ')).toContain('sur cette case et ses voisines');
    expect(said('awaken', EN).join(' ')).toContain('on that square and on its neighbours');
    // « les bois » : le terrain est nommé, et c'est un bois.
    expect(zone?.name).toBe('wood');
    // « non occupés » : la zone exige une case libre, et elle porte du terrain.
    expect(zone?.must).toEqual(['empty', 'hasGround']);
    // « de votre héros » : la distance part du héros, pas d'une pièce.
    expect(awaken?.choices[0]).toMatchObject({ what: 'square', from: 'hero', range: 4 });

    // L'Incendie : *« une case qui porte un bois »* et *« ce bois »*. Les deux
    // renvoient à ce que la carte exige, et sa phrase le répète à la main.
    const wildfire = (CARDS.find((one) => one.id === 'wildfire') as Card).spell;
    expect(wildfire?.choices[0]).toMatchObject({ what: 'square', from: 'hero', range: 4, name: 'wood' });
    expect(wildfire?.choices[0]?.must).toEqual(['hasGround']);
    expect(wildfire?.effects[0]?.does).toBe('raze');
    expect(said('wildfire', FR).join(' ')).toContain('qui porte un bois');
    expect(said('wildfire', FR).join(' ')).toContain('Brûlez ce bois');
    expect(said('wildfire', EN).join(' ')).toContain('carrying a wood');
    expect(said('wildfire', EN).join(' ')).toContain('Burn that wood');

    // **Le Cycle, refait à la 4.7** : une zone posée sur une case, une
    // résurrection, et plus aucune réaction emboîtée.
    const cycle = (CARDS.find((one) => one.id === 'cycle') as Card).spell;
    // « Choisissez une case, à 4 cases ou moins de votre héros. »
    expect(cycle?.choices[0]).toMatchObject({ what: 'square', from: 'hero', range: 4 });
    const outer = cycle?.effects[0];
    const heard = outer?.does === 'watch' ? outer.trigger : undefined;
    // « chacune de VOS créatures à mana vert QUI MEURT » : le moment, le camp, le
    // rôle et la couleur — les quatre mots de la phrase, chacun sur la carte.
    expect(heard?.when).toBe('killed');
    expect(heard?.does.choices[0]).toMatchObject({
      what: 'unit',
      whose: 'friend',
      role: 'minion',
      color: 'green',
      from: 'event',
      range: 0,
    });
    // « repousse AUSSITÔT » : l'effet est une invocation, et non une seconde
    // réaction qui attendrait le tour suivant — c'est ce que la version 1
    // faisait, et la phrase le disait.
    expect(heard?.does.effects[0]).toMatchObject({ does: 'summon', where: 1, like: 0 });
    // « SUR SA CASE » : celle où elle est morte, et seulement si elle est libre.
    expect(heard?.does.choices[1]).toMatchObject({ what: 'square', from: 'event', range: 0 });
    expect(heard?.does.choices[1]?.must).toEqual(['empty']);
  });
});

describe('the cards that do not say it the way the engine would', () => {
  /**
   * **Une langue n'est pas générique, et un mot du moteur l'est.** `unground`
   * vaut pour tout terrain qui s'en va, donc il ne sait dire que *« perd son
   * terrain »* ; `summon` vaut pour toute carte qui invoque, donc il ne sait
   * dire que *« invoque X »*. D'où `CardName.instead` : une phrase propre à une
   * carte, rangée sous le mot du moteur qu'elle remplace.
   *
   * ⚠️ **Et le Mur de force disait FAUX, pas seulement mal** : le moteur garde
   * ce que le mur recouvrait et le remet au balayage *(`restores`,
   * `end-of-turn.ts`)*, donc une case qui portait un bois ne « perd » rien —
   * elle retrouve son bois.
   *
   * ⚠️ **L'Animation n'en porte plus** *(2026-12-07)* : remplacer un mot ne
   * suffisait pas, c'est sa phrase entière qui a été refusée. Elle écrit
   * maintenant tout son sort, comme le Cycle, et les deux sont épinglées
   * ci-dessous **sur des littéraux**.
   */

  it('makes the Druid’s woods awaken, in both languages', () => {
    expect(said('awaken', FR)).toEqual([
      'Choisissez une case, à 4 cases ou moins de votre héros.',
      'Animez vos bois sur cette case et ses voisines.',
      'Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer.',
    ]);
    expect(said('awaken', EN)).toEqual([
      'Choose a square, within 4 squares of your hero.',
      'Bring your woods to life on that square and on its neighbours.',
      'The trees are now creatures that can move and strike.',
    ]);
  });

  it('makes the Mage’s wall lose the WALL, not “its terrain”', () => {
    expect(said('force-wall', FR)).toContain('Cette case perd son mur de force à la fin du tour adverse.');
    expect(said('force-wall', EN)).toContain('That square loses its force wall at the end of the opposing turn.');
  });

  it('keeps a card with no sentence of its own on the engine’s template', () => {
    // La Futaie pose du terrain comme l'Animation en lève, et elle n'a aucune
    // phrase à elle : elle reste sur le modèle générique.
    //
    // ⚠️ **Ce test tient le REPLI, pas le cloisonnement par carte** — et son
    // premier titre, *« leaves every other card on the engine's own words »*,
    // promettait le second. Mesuré le 2026-11-05, en cassant la ligne de
    // `text.ts` :
    //
    // | La ligne cassée | Ce qui rougit |
    // |---|---|
    // | le repli pointe sur un autre mot du moteur | **46**, dont celui-ci par son nom |
    // | la phrase de l'Animation est appliquée à toute carte | **1**, et ce n'est pas celui-ci : c'est *« each read as one imperative sentence »*, dans `text.test.ts` |
    //
    // Le cloisonnement est donc tenu, mais ailleurs — et le titre dit
    // maintenant ce que ce test-ci prouve.
    expect(said('grove', FR)).toContain(
      'Chaque case libre parmi la case de ce minion et ses voisines devient un bois qui arrête les tirs.',
    );
  });
});
