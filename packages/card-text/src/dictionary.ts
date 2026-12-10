/**
 * **Une langue, comme donnée.** Aucune phrase du jeu ne vit dans le code.
 *
 * Une langue porte un modèle par mot que le moteur peut imprimer sur une carte,
 * la glu qui les tient en phrases, et un nom par carte. Toute table dont la
 * liste du moteur est **fermée** l'est ici aussi : ajouter un effet au moteur
 * casse la compilation de **chaque** langue jusqu'à ce que quelqu'un ait dit ce
 * qu'il raconte au joueur.
 *
 * Trois tables restent **ouvertes**, pour la raison qui les laisse ouvertes
 * dans le moteur : les **couleurs** viennent des réglages (ADR-17), les **noms
 * de terrain** sont des données depuis la 3.16, et les **noms de carte** sont
 * ce que la langue ajoute. Un mot sans phrase s'affiche en anglais, et la
 * partie continue.
 */
import {
  type CardId,
  type ChangeType,
  type Does,
  type ItemKind,
  type MoveKind,
  type Must,
  type Shape,
  type When,
} from '@card/engine';

/**
 * Le genre d'un nom, parce que les mots qui l'entourent s'y accordent — « la
 * case choisie », « le minion choisi ».
 *
 * Il appartient à la **langue**, jamais à la carte : le moteur ne sait pas ce
 * qu'est un genre, et l'anglais n'en a pas.
 */
export const FEMININE = 'f';
export const MASCULINE = 'm';
export const NEUTER = 'n';
export const GENDERS = Object.freeze([FEMININE, MASCULINE, NEUTER] as const);
export type Gender = (typeof GENDERS)[number];

/**
 * Un nom : comme on le nomme la première fois, comme on y renvoie ensuite, et
 * ce avec quoi il s'accorde.
 *
 * ⚠️ **`again` est ce qui tue « la cible 1 ».** Une carte qui touche deux fois
 * la même chose la nomme, puis dit « cette unité » — jamais un numéro.
 */
export type Noun = {
  readonly says: string;
  readonly again: string;
  /** Le nom nu, sans article — « chaque unité amie ». */
  readonly bare: string;
  /** Le nom au pluriel — « deux unites amies ». */
  readonly many: string;
  readonly gender: Gender;
};

/** Le nom d'une carte, et son genre. Pas de renvoi : une carte se nomme. */
export type CardName = {
  readonly says: string;
  readonly gender: Gender;
  /**
   * **Une phrase propre a cette carte**, qui remplace celle du mot du moteur,
   * sous le mot qu'elle remplace.
   *
   * ⚠️ **Elle existe parce qu'un mot du moteur est generique et qu'une langue
   * ne l'est pas.** `raise` vaut pour toute carte qui leve un terrain en
   * creature, donc son modele ne peut pas dire mieux que *« se leve en X »* ;
   * le francais, lui, a un verbe pour l'Animation — *« s'anime »* — et
   * l'utilisateur l'a tranche le 2026-11-05 : *« on ne traduit pas
   * litteralement »*. Pareil pour `unground`, qui disait *« perd son
   * terrain »* la ou la carte perd **son mur de force**.
   *
   * Les deux listes du moteur ne partagent aucun mot, donc une seule table
   * suffit pour un effet comme pour un changement.
   */
  readonly instead?: Readonly<Partial<Record<Does | ChangeType, string>>>;
  /**
   * **Le sort de cette carte, dit à la main, en entier** — une ligne par
   * entrée, toutes au même niveau.
   *
   * ⚠️ **Trois cartes en ont besoin.** Deux pour une raison de forme : le
   * **Cycle**, parce qu'**aucun mot du moteur ne dit « une copie »** — `like`
   * est le numéro d'un choix, pas une phrase —, et l'**Animation**, qui
   * empilait une phrase de vingt mots avant son verbe. Les modèles du moteur
   * sont justes dans les deux cas, et l'ensemble illisible.
   *
   * ⚠️ **La raison du Cycle a changé à la story 4.7**, et ces deux lignes
   * disaient encore l'ancienne : il était *« la seule du dépôt dont une
   * réaction pose une réaction »*, et la carte **refaite ne les emboîte plus**.
   * **Aucune carte du dépôt ne le fait**, et `every-card.test.ts` le dit —
   * *« is the only card whose reaction puts down a COPY… »*, dont la première
   * assertion est `expect(nested).toEqual([])`. La troisième, l'**Incendie**, parce que l'utilisateur
   * a **dicté deux phrases** et son propre verbe — *« Brûlez ce bois »*, D9 —
   * et qu'un `instead` les rendait à une seule ligne, sans la ligne du choix.
   * Une carte à un seul niveau — la Nécrose, la Vieille souche — se lit très
   * bien, et remplace **un seul mot** par `instead`.
   *
   * ⚠️ **Le compte se mesure, il ne se recopie pas** : il s'est fauxé **cinq
   * fois** dans la seule story 4.5. La liste qui fait foi est épinglée par
   * `every-card.test.ts`, *« names every card that writes its own sentence, and
   * every card that replaces one word »*.
   *
   * ⚠️ **Elle ne couvre que `Card.spell`**, pas le pouvoir d'une pièce posée :
   * aucun pouvoir n'emboîte de réaction, donc rien ne le demande.
   *
   * ⚠️ **Le prix de ce champ est qu'il peut mentir** : la phrase ne se recalcule
   * pas quand la carte change. C'est le même prix qu'`instead`, et il est payé
   * par les garde-fous de `every-card.test.ts` — les chiffres des phrases, la
   * créature que la carte imprime, les mots qu'elles affirment du plateau, la
   * forme qui les rend nécessaires, et la liste des cartes qui en portent une.
   * **Ils sont nommés un par un, et comptés, à un seul endroit** :
   * [`Docs/moteur/lire-une-carte.md`](../../../Docs/moteur/lire-une-carte.md).
   *
   * La décision, ses mots et les trois formulations refusées sont dans
   * [STORY-4.5](../../../artifacts/stories/STORY-4.5-le-texte-des-cartes.md).
   */
  readonly spellSays?: readonly string[];
  /**
   * **Comment s'appelle la créature que cette carte pose**, quand ce n'est pas
   * la carte elle-même qu'on nomme *(4.6, décision H)*.
   *
   * ⚠️ **Deux cartes en portent une.** La Nécrose fait pousser *« un spore »*
   * et la Vieille souche *« une souche »* : leurs phrases emploient déjà ces
   * mots, et la ligne des dégâts les reprend. Le **Cycle**, lui, pose une
   * créature *« identique à celle-ci »* — aucun mot à emprunter, donc il n'en
   * porte pas, et la ligne reprend le nom de la carte.
   *
   * ⚠️ **Absent, c'est `says` qui sert** — jamais l'identifiant. Et une carte
   * qui NOMME une autre carte n'a rien à voir ici : la ligne lit alors le nom
   * de la carte nommée, l'Arbre pour l'Animation.
   *
   * La décision et ses mots sont dans
   * [STORY-4.6](../../../artifacts/stories/STORY-4.6-les-degats-et-la-carte-de-l-arbre.md).
   */
  readonly creature?: string;
};

/**
 * **Les quatre noms sur lesquels un choix se construit.** Ce sont les mots des
 * deux listes du moteur : `WHATS` pour une case ou une unité, `ROLES` pour un
 * héros ou un minion.
 */
export const NOUNS = Object.freeze(['square', 'unit', 'hero', 'minion'] as const);
export type NounKey = (typeof NOUNS)[number];

/**
 * **La glu** — tout modèle que le lecteur demande et qui n'est pas un mot du
 * moteur.
 *
 * Liste fermée, parce que le test de complétude la parcourt : une clé que le
 * lecteur réclame et qu'une langue n'a pas écrite sortirait en `{…}` sur une
 * carte, et seulement sur celle qui l'emploie.
 */
export const PHRASES = Object.freeze([
  /** Ce que la carte EST — « Créature » ou « Sort », jamais « unité et sort ». */
  'type.unit',
  'type.spell',
  /** Un prix, une ligne par couleur. */
  'cost',
  /** Les étiquettes d'une créature — le « 3/4 » de Hearthstone. */
  'stat.reach',
  'stat.speed',
  'stat.armor',
  /**
   * **« Dégâts 3 »** — combien de jetons d'armure son coup retire (4.6).
   * Écrit seulement quand la carte le dit : un coup en retire **un** sans
   * l'écrire, et une étiquette qui répète la règle ne dit rien.
   *
   * Le mot est **dégâts**, tranché deux fois par l'utilisateur — *« non on
   * garde degats »* — contre « la force d'un coup » et « Coup 3 ».
   */
  'stat.damage',
  /**
   * **Ce qu'une carte qui invoque une créature NOMMÉE dit d'elle** — ses dégâts
   * et son armure (4.6, décision G). *« Chaque Arbre a 3 dégâts et 3 jetons
   * d'armure. »*
   *
   * Les mots de l'utilisateur, le 2026-12-09 : *« la carte indique qu'elle
   * invoque des arbres 3/3 3 attaque 3 armure. point final »*, et *« chaque
   * fois qu'on invoquera une créature via un sort on indiquera attaque/armure
   * de cette manière »*.
   *
   * ⚠️ **La ligne est ENGENDRÉE, lue sur la carte nommée**, et elle s'ajoute
   * **après** une phrase écrite à la main : c'est ce qui l'empêche de mentir
   * quand la créature change. Une carte qui imprime sa **propre** unité n'en a
   * pas besoin — son étiquette les montre déjà.
   *
   * ⚠️ **Les icônes épée et bouclier qu'il demande sont de l'ÉCRAN**, pas
   * d'ici : ces feuilles sont du texte pour un terminal, et aucun caractère
   * d'icône n'y est inventé. Epic 5.
   */
  'summons.stats',
  /** Le mot-clé d'un corps qui ne fait qu'occuper sa case. */
  'keyword.obstacle',
  /** Ce qu'une créature est, en une phrase, quand ce n'est pas une étiquette. */
  'unit.controlsNothingAfterMoving',
  'unit.followsHero',
  'unit.letsHeroThrough',
  'unit.moves',
  'unit.gives.speed',
  'unit.gives.crystalsIfHeroStayed',
  'unit.power',
  /** Une cible, telle qu'elle se lit DANS la phrase qui la touche. */
  'target',
  'target.range',
  'target.at.hero',
  'target.at.self',
  'target.at.event',
  'target.at.target',
  'target.same',
  'target.two',
  'target.from.hero',
  'target.from.self',
  'target.from.event',
  'target.sight',
  'target.must',
  'target.ground',
  'target.named',
  /**
   * Ce qu'un effet touche : **la zone, le centre compris** — `squaresOfZone`
   * fait `.with(around)`. Deux tournures, selon que le centre est une case ou
   * une pièce : « sur une case … et sur ses voisines » contre « sur la case
   * d'un minion … et sur ses voisines ».
   */
  'zone.each',
  /** Comment on nomme le centre : une case telle quelle, une pièce par sa case. */
  'zone.centre.square',
  'zone.centre.unit',
  /**
   * Et la préposition, qui dépend de ce que la zone **touche** : une unité est
   * **sur** une case, une case est **parmi** les cases touchées.
   */
  'zone.neighbours.square',
  'zone.neighbours.unit',
  'zone.shape.square',
  'zone.shape.unit',
  /** Une réaction : quand elle part, ce qui la retient, combien de temps. */
  'trigger.piece',
  'trigger.within',
  'watch.while',
  'watch.there',
  'watch.turns',
  /**
   * **Combien de temps un changement tient, dans les mots d'un joueur.**
   * `turns` compte des prises de main : `2` couvre ton tour et celui d'en
   * face. Une table, deux emplois — une durée (« jusqu'à la fin … ») et une
   * date (« à la fin … »), pour un changement qui n'arrive qu'alors.
   */
  'endOf',
  'duration',
  /** Ce qu'une carte pose. */
  'hidden',
  'ground',
  'ground.blocksNobody',
  'ground.blocksEverybody',
  'ground.blocksEnemies',
  'ground.blocksSight',
  'ground.moveCost',
  'ground.rangeBonus',
  'ground.named',
  /** Et le terrain qui n'a pas de nom : la langue le nomme. */
  'ground.anonymous',
  'ground.traits',
  /** Le filet de sécurité : un choix qu'aucun effet ne nomme. */
  'choose',
] as const);
export type Phrase = (typeof PHRASES)[number];

/**
 * Une langue.
 *
 * `locale` part à `Intl.PluralRules` et `Intl.ListFormat`, qui savent déjà que
 * le français a deux formes de pluriel et le russe trois. Rien ici ne les
 * compte.
 *
 * `capitalizes` dit si une phrase prend une majuscule à son premier mot. C'est
 * de la **typographie**, et elle appartient à la langue : les écritures latines
 * disent oui, une écriture sans casse dirait non.
 */
export type Dictionary = {
  readonly code: string;
  readonly locale: string;
  readonly capitalizes: boolean;
  /**
   * Les lettres devant lesquelles cette langue elide. Le code ne connait pas
   * l'elision : il dit seulement si le mot insere commence par l'une d'elles,
   * et c'est le modele qui en tire « de » ou « d' ». Vide : la langue n'elide
   * jamais, comme l'anglais.
   */
  readonly vowels: string;
  readonly does: Readonly<Record<Does, string>>;
  readonly musts: Readonly<Record<Must, string>>;
  /**
   * **Les conditions qui se collent au nom**, sans conjonction — « une case
   * libre ». Les autres sont des propositions et prennent « et » entre elles.
   * Une langue qui n'en a aucune laisse la liste vide.
   */
  readonly attaches: readonly Must[];
  readonly changes: Readonly<Record<ChangeType, string>>;
  readonly whens: Readonly<Record<When, string>>;
  readonly shapes: Readonly<Record<Shape, string>>;
  readonly moves: Readonly<Record<MoveKind, string>>;
  readonly items: Readonly<Record<ItemKind, string>>;
  readonly says: Readonly<Record<Phrase, string>>;
  readonly nouns: Readonly<Record<NounKey, Noun>>;
  /** Ouverte : les réglages listent les couleurs, le moteur n'en connaît aucune. */
  readonly colors: Readonly<Record<string, string>>;
  /** Ouverte : un terrain est nommé par la carte qui le pose, depuis la 3.16. */
  readonly grounds: Readonly<Record<string, string>>;
  /** Une par carte du dépôt — le test de complétude n'accepte aucun trou. */
  readonly cards: Readonly<Record<CardId, CardName>>;
};
