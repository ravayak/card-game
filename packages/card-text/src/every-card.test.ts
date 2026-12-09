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
  it('says the Cycle in one sentence, because its shape has two levels', () => {
    expect(cardSheet(CARDS.find((card) => card.id === 'cycle') as Card, LANGUAGES[1]!)).toBe(
      [
        'Cycle (cycle) — Créature — 3 cristaux blancs',
        '  Portée croix 1 · Déplacement 1',
        '  Jusqu’à la fin du deuxième tour adverse, chaque fois qu’une unité amie meurt, une créature identique à celle-ci pousse sur sa case au début de votre tour suivant, si la case est libre.',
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
  it('is the only card whose reaction poses a reaction, and it is the one that writes its own sentence', () => {
    const posesAWatch = (spell: Card['spell']): boolean =>
      (spell?.effects ?? []).some((effect) => effect.does === 'watch');
    const nested = CARDS.filter((card) =>
      (card.spell?.effects ?? []).some(
        (effect) => effect.does === 'watch' && posesAWatch(effect.trigger.does),
      ),
    ).map((card) => card.id);

    expect(nested).toEqual(['cycle']);
    // ⚠️ **Et c'est bien CETTE carte qui écrit sa phrase.** Sans cette moitié,
    // le test parlerait d'une forme sans rien dire de ce qu'on en a fait.
    expect(FR.cards.cycle?.spellSays).toHaveLength(1);
    expect(EN.cards.cycle?.spellSays).toHaveLength(1);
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
   * deviner, et un compte recopié dans une story se refausse au premier ajout.
   * Celui-ci rougit à sa place.
   *
   * | Ce que la carte fait | Dit-elle les chiffres ? |
   * |---|---|
   * | elle **nomme** la carte posée *(l'Animation nomme l'Arbre)* | oui, lus sur elle |
   * | elle **imprime** le corps qu'elle pose *(la Nécrose, la Vieille souche)* | oui, lus sur elle-même |
   * | elle pose une **copie** d'une autre créature *(le Cycle)* | **non** — ils sont ceux de la copiée, inconnus ici |
   */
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

    // Le Cycle : deux durées. La première est celle que la phrase annonce — et
    // `killed` n'est filtré par aucun camp, donc 4 prises de main valent les
    // deux tours de chacun : « jusqu'à la fin du deuxième tour adverse ».
    const watch = card('cycle').spell?.effects[0];
    expect(watch?.does === 'watch' ? watch.turns : undefined).toBe(4);
    expect(said('cycle', FR).join(' ')).toContain('deuxième tour adverse');
    expect(said('cycle', EN).join(' ')).toContain('second opposing turn');
    // La seconde : ce qui pousse le fait au début d'un de VOS tours.
    expect(watch?.does === 'watch' ? watch.trigger.does.effects[0] : undefined).toMatchObject({ does: 'watch', turns: 3 });
    expect(said('cycle', FR).join(' ')).toContain('votre tour suivant');
    expect(said('cycle', EN).join(' ')).toContain('your next turn');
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

    // Le Cycle : « une créature identique à celle-ci », donc ce qui pousse est
    // bien la carte elle-même, et sa créature marche pour de vrai.
    const cycle = (CARDS.find((one) => one.id === 'cycle') as Card).unit;
    expect(cycle).toEqual({ coverage: { shape: 'cross', range: 1 }, speed: 1 });
    expect(said('cycle', FR).join(' ')).toContain('une créature identique à celle-ci');
    expect(said('cycle', EN).join(' ')).toContain('a creature just like this one');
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

    const cycle = (CARDS.find((one) => one.id === 'cycle') as Card).spell;
    const outer = cycle?.effects[0];
    const heard = outer?.does === 'watch' ? outer.trigger : undefined;
    // « chaque fois qu'une unité amie meurt » : le moment, et le camp.
    expect(heard?.when).toBe('killed');
    expect(heard?.does.choices[0]).toMatchObject({ what: 'unit', whose: 'friend' });
    // « au début de votre tour suivant » : l'autre moment.
    const inner = heard?.does.effects[0];
    expect(inner?.does === 'watch' ? inner.trigger.when : undefined).toBe('turnBegan');
    // « si la case est libre » : ce que la seconde réaction exige pour pousser.
    const grows = inner?.does === 'watch' ? inner.trigger.does : undefined;
    expect(grows?.choices[1]?.must).toEqual(['empty']);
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
