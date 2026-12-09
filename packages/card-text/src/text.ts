/**
 * **Une carte, écrite pour un joueur.**
 *
 * Il reçoit **la carte elle-même** — jamais un chemin, jamais une requête — et
 * **une langue comme donnée**. Il ne sait pas d'où la carte vient : un fichier,
 * une base, ou une carte inventée à l'exécution. C'est tout ce que
 * « générique » veut dire.
 *
 * ## La règle de compréhension — story 4.1.6, posée le 2026-11-03
 *
 * > **Un joueur qui n'a jamais vu ce jeu comprend-il cette phrase, seul ?**
 *
 * Une première version traduisait la **structure de la donnée** : `unit` +
 * `spell` donnait « unité et sort », un effet portant `to: 0` donnait « la
 * cible 1 », un `watch` donnait « surveille ». Exact, et illisible.
 *
 * Six règles, prises sur Hearthstone, Duelyst, et sur les documents de
 * conception de ce jeu :
 *
 * 1. **Une phrase, un verbe, à l'impératif**, le verbe en premier.
 * 2. **La cible vit DANS la phrase** — « Tue un minion ennemi à portée 4 »,
 *    jamais « choisis un minion · tue la cible 1 ».
 * 3. **Aucun mot du code** : `watch`, `zone`, `hold`, « cible 1 » n'existent pas.
 * 4. **Les caractéristiques sont des étiquettes**, pas des phrases — le « 3/4 ».
 * 5. **Une carte qui pose une créature EST une créature**, son texte dessous.
 * 6. **Un mot-clé** quand le jeu en a un — « Obstacle ».
 *
 * ⚠️ **Rien ne se concatène ici.** Le code remplit des trous ; c'est le modèle
 * de la langue qui décide de l'ordre des mots. Deux exceptions, et elles
 * passent par `Intl` ou par la langue : une **énumération** (`ListFormat`) et
 * la **majuscule** d'un début de phrase, que la langue autorise ou non.
 */
import {
  ARMOR,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  type Card,
  type CardId,
  type Change,
  DISCARD,
  type Effect,
  FACE,
  FROM_EVENT,
  FROM_SELF,
  GIVE_ACTIVATION,
  GROUND,
  type Ground,
  HAS_GROUND,
  HOLD,
  KILL,
  LAY,
  PUSH,
  RAISE,
  RANGE,
  RAZE,
  STAR,
  SQUARE,
  SUMMON,
  SWAP_PLACES,
  type Spell,
  type Must,
  type Target,
  TELEPORT,
  UNIT,
  type Trigger,
  type UnitTemplate,
  type What,
  WATCH,
  type Zone,
} from '@card/engine';

import { type CardName, type Dictionary, MASCULINE, type NounKey, type Phrase } from './dictionary';
import { fill, type Values } from './message';

/**
 * Une ligne du texte d'une carte.
 *
 * `depth` est une **donnée**, pas une marge inventée par un composant : une
 * carte à tiroirs — *Cycle* en a deux — se lit comme des tiroirs.
 */
export type Line = {
  readonly says: string;
  readonly depth: number;
};

/** Un prix, couleur par couleur. */
export type Price = {
  readonly color: string;
  readonly count: number;
  readonly says: string;
};

/** Une carte, telle qu'un joueur la lit. */
export type CardText = {
  readonly id: CardId;
  readonly name: string;
  readonly cost: readonly Price[];
  /** « Créature » ou « Sort » — jamais les deux. */
  readonly type: string;
  /** Les étiquettes d'une créature : « Croix 1 », « Déplacement 1 », « Armure 1 ». */
  readonly stats: readonly string[];
  /** Les mots-clés : « Obstacle ». Expliqués une fois ailleurs, pas sur la carte. */
  readonly keywords: readonly string[];
  /** Ce que la carte fait, en phrases. */
  readonly text: readonly Line[];
};

/** La langue prête à écrire, et le nom de la carte qu'on lit. */
type Pen = {
  readonly words: Dictionary;
  readonly plural: Intl.PluralRules;
  readonly list: Intl.ListFormat;
  readonly card: CardName;
};

/**
 * Les choix d'UN sort, et ceux qu'on a déjà nommés.
 *
 * Un sort imbriqué ouvre le sien : ses choix sont les siens, et ses numéros ne
 * veulent rien dire chez le voisin.
 */
type Scope = {
  readonly choices: readonly Target[];
  readonly named: Set<number>;
};

const NOTHING = '';

/** Une portée de zéro : une seule case possible, donc aucun choix à faire. */
const NO_RANGE = 0;
const MINUS = 'minus';
const NEIGHBOURS = 1;

/**
 * Lit une carte dans une langue.
 *
 * `brought` — **les cartes que celle-ci peut nommer** *(4.6, décision G)*. Une
 * carte qui invoque une créature nommée doit dire **ses dégâts et son armure**,
 * et il faut pour ça lire la carte nommée : ce paquet ne sait pas où les cartes
 * vivent, donc on les lui **donne**, comme la langue.
 *
 * ⚠️ **Vide par défaut, et c'est sans conséquence** : une carte qui ne nomme
 * personne n'en a pas besoin, et une carte qui en nomme une qu'on ne donne pas
 * se lit comme avant, sans la ligne. Le validateur, lui, exige que la carte
 * nommée existe et soit `brings`ée.
 */
export function cardText(card: Card, words: Dictionary, brought: readonly Card[] = []): CardText {
  const pen: Pen = {
    words,
    plural: new Intl.PluralRules(words.locale),
    list: new Intl.ListFormat(words.locale, { type: 'conjunction' }),
    card: words.cards[card.id] ?? { says: card.id, gender: MASCULINE },
  };

  return {
    id: card.id,
    name: pen.card.says,
    cost: priceOf(card, pen),
    type: say(pen, card.unit === undefined ? 'type.spell' : 'type.unit'),
    stats: card.unit === undefined ? [] : statsOf(card.unit, pen),
    keywords: card.unit === undefined ? [] : keywordsOf(card.unit, pen),
    text: [
      ...(card.unit === undefined ? [] : unitText(card.unit, pen)),
      // ⚠️ **Une phrase écrite à la main remplace tout le sort**, quand les
      // modèles du moteur s'empilent en quelque chose d'illisible, ou quand
      // l'utilisateur dicte la phrase. **Le compte ne s'écrit plus ici** : il
      // vit dans `every-card.test.ts`, *« names every card that writes its own
      // sentence, and every card that replaces one word »*, qui épingle la
      // liste — recopié à la main, il s'est fauxé cinq fois. Voir
      // `CardName.spellSays`, qui dit pourquoi chaque carte en porte une.
      ...(card.spell === undefined
        ? []
        : pen.card.spellSays === undefined
          ? spellText(card.spell, pen, 0)
          : pen.card.spellSays.map((says) => ({ says, depth: 0 }))),
      // ⚠️ **Après la phrase écrite à la main, et c'est voulu** : la ligne est
      // **engendrée**, lue sur la créature, donc elle ne peut pas mentir quand
      // cette créature change — là où une phrase à la main le peut.
      ...summonsText(card, pen, brought),
    ],
  };
}

/**
 * **Ce qu'une carte dit de la créature qu'elle pose** — ses dégâts et son
 * armure *(4.6, décisions G et H)*.
 *
 * ⚠️ **Un seul chemin pour les deux sortes de cartes** *(décision H, tranchée
 * par l'utilisateur le 2026-12-09)*. Une carte qui **nomme** une autre carte
 * — l'Animation nomme l'Arbre — lit les chiffres sur elle ; une carte qui
 * **imprime sa propre unité** — le Cycle, la Nécrose, la Vieille souche — les
 * lit sur elle-même. Les deux écrivent **la même phrase**, avec le même
 * modèle : deux codes qui écrivent la même phrase se contrediraient un jour.
 *
 * ⚠️ **Et les défauts du jeu se disent en clair.** Les trois cartes qui
 * impriment leur unité ne portent **ni `damage` ni `armor`**, donc la ligne dit
 * *« 1 dégât et aucune armure »* — ce que le moteur applique. C'était la raison
 * pour laquelle on les avait d'abord écartées : leurs étiquettes étaient
 * censées montrer ces chiffres, et **elles ne les montrent pas** *(relecture du
 * 2026-12-09, constat 22)*.
 *
 * ⚠️ **Une ligne par créature, sans doublon** : deux effets qui posent la même
 * créature n'en disent les chiffres qu'une fois.
 *
 * ⚠️ **Et une exception, une seule : une carte qui pose une COPIE** — voir
 * `COPIES` juste en dessous.
 */
function summonsText(card: Card, pen: Pen, brought: readonly Card[]): readonly Line[] {
  const said = new Set<CardId | undefined>();
  const lines: Line[] = [];

  if (COPIES.has(card.id)) return [];

  for (const named of putsDown(card.spell)) {
    if (said.has(named)) continue;
    said.add(named);

    const laid = creatureLaid(named, card, pen, brought);
    if (laid === undefined) continue;

    lines.push({
      says: sentence(
        say(pen, 'summons.stats', {
          name: laid.name,
          damage: laid.unit.damage ?? ONE_TOKEN,
          armor: laid.unit.armor ?? NO_ARMOR,
        }),
        pen,
      ),
      depth: 0,
    });
  }
  return lines;
}

/**
 * **Les cartes qui posent une COPIE d'une autre créature**, et qui ne peuvent
 * donc dire aucun chiffre : ils sont ceux de la créature copiée, **inconnus au
 * moment où la carte s'écrit**.
 *
 * ⚠️ **Une seule carte, le Cycle**, et c'est l'utilisateur qui l'a tranché le
 * 2026-12-09 : *« ca n'a absolument aucun sens »*, parce que *« on n'a pas
 * besoin d'afficher sur cette carte les points de dégâts et d'armure puisque ce
 * sont ceux de la créature ciblée »*.
 *
 * ⚠️ **Pourquoi une liste et non une règle lue sur la carte.** La règle serait
 * *« la carte identifie la créature qu'elle pose »* — par son nom, ou en
 * imprimant le corps qu'elle pose. **Le Cycle ne la viole pas : sa DONNÉE
 * mentira jusqu'à la story 4.7.** Son `summon` est écrit sans nommer personne,
 * donc le moteur pose une copie du Cycle lui-même, et rien dans le fichier ne
 * dit *« une copie de la créature ciblée »* — le moteur n'a pas encore ce mot.
 * Une règle lue sur la carte ne pourrait donc que se tromper. Cette liste
 * **disparaît avec la 4.7**, quand l'effet dira ce qu'il copie et que le
 * lecteur pourra le lire.
 *
 * **Mesuré le 2026-12-09** : **quatre** cartes du dépôt posent une créature.
 * **Trois** l'identifient — l'Animation la **nomme** *(`card: "tree"`)*, la
 * Nécrose et la Vieille souche **impriment** le corps qu'elles posent. **Une**
 * pose une copie, et c'est celle-ci.
 */
/*
 * ⛔ **CETTE LISTE NE REÇOIT JAMAIS UN SECOND NOM.**
 *
 * Une deuxième carte qui pose une copie appelle **la story 4.7** — apprendre au
 * moteur à dire ce qu'il copie —, pas une ligne de plus dans ce `Set`. Un nom
 * ajouté « juste une fois » transforme une exception datée, d'une carte, en
 * règle de jeu écrite dans un lecteur de texte, et plus personne n'aura de
 * raison de la retirer.
 *
 * *Limite posée par la relecture de la passe 5, le 2026-12-09, en validant le
 * compromis.*
 */
const COPIES: ReadonlySet<CardId> = new Set(['cycle']);

/**
 * **La créature qu'un effet pose, et son nom.**
 *
 * `named` absent veut dire *l'unité que la carte imprime* : son nom est alors
 * celui que la langue lui donne — *« un spore »* — ou, à défaut, le nom de la
 * carte. Une carte nommée qu'on ne nous a pas donnée ne rend rien : la ligne ne
 * s'écrit pas, plutôt que de dire des chiffres inventés.
 */
function creatureLaid(
  named: CardId | undefined,
  card: Card,
  pen: Pen,
  brought: readonly Card[],
): { readonly unit: UnitTemplate; readonly name: string } | undefined {
  if (named === undefined) {
    return card.unit === undefined ? undefined : { unit: card.unit, name: pen.card.creature ?? pen.card.says };
  }

  const other = brought.find((one) => one.id === named);
  if (other?.unit === undefined) return undefined;
  return { unit: other.unit, name: pen.words.cards[named]?.says ?? named };
}

/**
 * **Ce qu'un sort pose, où que ce soit** — pouvoirs et réactions comprises.
 *
 * L'identifiant d'une carte nommée, ou `undefined` pour l'unité que la carte
 * imprime elle-même.
 */
function putsDown(value: unknown): readonly (CardId | undefined)[] {
  if (Array.isArray(value)) return value.flatMap((one) => putsDown(one));
  if (value === null || typeof value !== 'object') return [];

  const here = value as Record<string, unknown>;
  const mine =
    here.does === SUMMON || here.does === RAISE ? [typeof here.card === 'string' ? here.card : undefined] : [];
  return [...mine, ...Object.values(here).flatMap((one) => putsDown(one))];
}

/** Un coup retire un jeton sans l'écrire, et aucune armure s'écrit zéro. */
const ONE_TOKEN = 1;
const NO_ARMOR = 0;

function priceOf(card: Card, pen: Pen): readonly Price[] {
  return Object.entries(card.cost).map(([color, count]) => ({
    color,
    count,
    says: say(pen, 'cost', { count, color: fill(pen.words.colors[color] ?? color, { count }, pen.plural) }),
  }));
}

// --- la créature qu'une carte imprime ---------------------------------------

/** Les étiquettes — ce qui se lit d'un coup d'œil, et ne fait pas une phrase. */
function statsOf(unit: UnitTemplate, pen: Pen): readonly string[] {
  // ⚠️ **La portée est une ÉTIQUETTE, et rien d'autre** *(tranché par
  // l'utilisateur le 2026-12-07)*. Elle a eu une phrase pendant un mois — une
  // par forme, héritée par **toutes** les créatures —, et elle est supprimée : aucune
  // des formulations essayées ne se comprenait. La carte dit donc sa portée
  // comme elle dit son déplacement et son armure : une étiquette, sur la même
  // ligne que les deux autres.
  return [
    ...(unit.coverage === undefined
      ? []
      : [say(pen, 'stat.reach', { shape: pen.words.shapes[unit.coverage.shape], range: unit.coverage.range })]),
    ...(unit.speed === undefined ? [] : [say(pen, 'stat.speed', { speed: unit.speed })]),
    ...(unit.armor === undefined ? [] : [say(pen, 'stat.armor', { armor: unit.armor })]),
    // ⚠️ **Écrit seulement quand la carte le dit** : un coup retire un jeton
    // sans l'écrire *(4.6)*, donc une étiquette « Dégâts 1 » répèterait la
    // règle au lieu de dire ce qui s'en écarte.
    ...(unit.damage === undefined ? [] : [say(pen, 'stat.damage', { damage: unit.damage })]),
  ];
}

/**
 * **Obstacle** — une créature qui n'imprime rien du tout : elle occupe sa case,
 * elle arrête les rayons, elle ferme le passage, et elle ne fera jamais rien
 * d'autre. Le Pavois, le spore. Un mot-clé plutôt qu'une phrase, parce qu'un
 * mot-clé s'explique une fois pour toutes les cartes.
 */
function keywordsOf(unit: UnitTemplate, pen: Pen): readonly string[] {
  return Object.keys(unit).length === 0 ? [say(pen, 'keyword.obstacle')] : [];
}

function unitText(unit: UnitTemplate, pen: Pen): readonly Line[] {
  const lines: Line[] = [];
  const add = (says: string): number => lines.push({ says: sentence(says, pen), depth: 0 });

  // ⚠️ **Aucune phrase de portée** *(2026-12-07)* : elle est une étiquette,
  // dans `statsOf`, et les six modèles `reach.*` sont **supprimés** des deux
  // langues et de `PHRASES` avec elle — garder des modèles que personne
  // n'imprime serait du code mort que le test de complétude ferait passer pour
  // vivant.

  if (unit.moves !== undefined) add(say(pen, 'unit.moves', { moves: pen.words.moves[unit.moves] }));
  if (unit.controlsNothingAfterMoving === true) add(say(pen, 'unit.controlsNothingAfterMoving'));
  if (unit.followsHero === true) add(say(pen, 'unit.followsHero'));
  if (unit.letsHeroThrough === true) add(say(pen, 'unit.letsHeroThrough'));
  if (unit.gives?.speed !== undefined) add(say(pen, 'unit.gives.speed', { speed: unit.gives.speed }));
  if (unit.gives?.crystalsIfHeroStayed !== undefined) {
    add(say(pen, 'unit.gives.crystalsIfHeroStayed', { crystals: unit.gives.crystalsIfHeroStayed }));
  }
  if (unit.power !== undefined) {
    add(say(pen, 'unit.power'));
    lines.push(...spellText(unit.power, pen, 1));
  }
  for (const trigger of unit.triggers ?? []) lines.push(...reactionLines(trigger, pen, 0, NOTHING));

  return lines;
}

// --- ce qu'une carte fait ---------------------------------------------------

/**
 * Le texte d'un sort : **ses effets, et rien d'autre**.
 *
 * Les choix ne s'annoncent pas — ils se lisent **dans** la phrase qui les
 * touche. Un choix qu'aucun effet ne nomme, lui, est dit quand même : il
 * existe, donc le joueur devra le faire.
 */
function spellText(spell: Spell, pen: Pen, depth: number, open?: Scope): readonly Line[] {
  const scope: Scope = open ?? { choices: spell.choices, named: new Set() };
  // ⚠️ **Un choix LONG se dit dans sa propre phrase** — tranché par
  // l'utilisateur le 2026-12-07, sur deux cartes qu'il a jugées illisibles :
  // *Bois dur* enchaînait **deux distances** dans un même groupe, *Piège*
  // mettait **27 mots** avant son verbe. Annoncé d'abord, le choix est ensuite
  // repris par « ce minion », « cette case » — ce que `Noun.again` sait dire.
  //
  // **Long veut dire deux choses, et elles se lisent sur la donnée** : un choix
  // dont **un autre choix** compte la distance, ou un choix qui porte **plus
  // d'une** condition. C'était déjà la forme de la Vieille souche, qui se
  // lisait bien, et c'est pour ça qu'elle a servi de modèle.
  const announced = spell.choices.flatMap((choice, at) =>
    scope.named.has(at) ||
    !(spell.choices.some((other) => other.from === at) || (choice.must ?? []).length > 1)
      ? []
      : [{ says: sentence(say(pen, 'choose', { target: targetSays(at, pen, scope) }), pen), depth }],
  );
  const lines = spell.effects.flatMap((effect) => effectLines(effect, pen, scope, depth));
  const forgotten = spell.choices.flatMap((_choice, at) =>
    scope.named.has(at)
      ? []
      : [{ says: sentence(say(pen, 'choose', { target: targetSays(at, pen, scope) }), pen), depth }],
  );

  return [...announced, ...forgotten, ...lines];
}

function effectLines(effect: Effect, pen: Pen, scope: Scope, depth: number): readonly Line[] {
  // La langue decide de l'elision : le code lui dit seulement si ce qu'il
  // vient d'ecrire commence par une voyelle, selon SA liste a elle.
  const vowel = (said: string): string => (pen.words.vowels.includes(said.charAt(0).toLowerCase()) ? 'yes' : 'no');
  const line = (values: Values = {}): Line => ({
    says: sentence(fill(pen.card.instead?.[effect.does] ?? pen.words.does[effect.does], values, pen.plural), pen),
    depth,
  });
  // Avec une zone, CE QUI EST TOUCHE est la zone, et la cible n'en est que le
  // centre : « les cases voisines d'un minion ami », pas « un minion ami,
  // ainsi que les cases voisines ». La premiere version disait le contraire.
  const at = (n: number): string => targetSays(n, pen, scope);
  // ⚠️ **Une zone se dit en DEUX phrases**, et c'est la forme des documents de
  // conception : *« Choisis une case : chaque bois sur cette case et sur ses
  // voisines se lève »* — `Docs/classes/druid.md`. Tout d'un trait, l'Animation
  // faisait 24 mots avant son verbe *(relecture du 2026-11-03, 2e passe)*.
  const around = (n: number, zone?: Zone): string =>
    zone === undefined ? at(n) : zoneSays(zone, pen, at(n), scope.choices[n]?.what ?? SQUARE);
  const naming = (n: number, zone?: Zone): readonly Line[] =>
    zone === undefined || scope.named.has(n) || scope.choices[n] === undefined
      ? []
      : [{ says: sentence(say(pen, 'choose', { target: at(n) }), pen), depth }];

  switch (effect.does) {
    case SUMMON:
    case RAISE: {
      const first = naming(effect.where, effect.zone);
      return [...first, line({ name: pen.card.says, where: around(effect.where, effect.zone) })];
    }
    case RAZE: {
      const first = naming(effect.where, effect.zone);
      const where = around(effect.where, effect.zone);
      return [...first, line({ where, vowel: vowel(where) })];
    }
    case GROUND:
      return [
        ...naming(effect.where, effect.zone),
        line({ where: around(effect.where, effect.zone), ground: groundSays(effect.ground, pen) }),
      ];
    case LAY:
      return [
        line({
          where: at(effect.where),
          item: pen.words.items[effect.item],
          hidden: effect.hidden === true ? say(pen, 'hidden') : NOTHING,
        }),
      ];
    case ARMOR:
      return [...naming(effect.to, effect.zone), line({ to: around(effect.to, effect.zone), count: effect.count })];
    case KILL:
      return [line({ what: at(effect.what) })];
    case TELEPORT:
      return [line({ to: at(effect.to) })];
    case PUSH:
    case FACE:
      return [line({ who: at(effect.who) })];
    case SWAP_PLACES: {
      // Deux choix ecrits a l'identique se disent « deux unites amies », pas
      // « une unite amie et une unite amie » — c'est le mot des documents de
      // conception, et c'est ce qu'un joueur lit sur un echange.
      const twins = same(scope.choices[effect.a], scope.choices[effect.b]);
      if (twins) scope.named.add(effect.b);
      if (twins) return [line({ same: 'yes', a: twoSays(effect.a, pen, scope) })];
      const [a, b] = [at(effect.a), at(effect.b)];
      return [line({ same: 'no', a, b, aVowel: vowel(a), bVowel: vowel(b) })];
    }
    case GIVE_ACTIVATION:
      return [line({ to: at(effect.to), count: effect.count })];
    case HOLD:
      return [line({ on: at(effect.on), change: changeSays(effect.change, effect.turns, pen) })];
    case DISCARD:
      return [line()];
    case WATCH: {
      const held = effect.on ?? effect.where;
      // ⚠️ **On NOMME la pièce d'abord, puis on y renvoie** — « Choisis un
      // minion ami. Tant que ce minion est en vie, … ». C'est la tournure des
      // documents de conception, et elle évite l'élision (« tant que un »).
      // ⚠️ **Une portée de 0 n'est PAS un choix** : il n'y a qu'une case
      // possible — celle d'où on compte. L'annoncer par « Choisissez une case
      // où se tient cette unité » faisait croire au joueur qu'il décide
      // quelque chose, puis la ligne suivante y renvoyait : c'est ce qui
      // rendait le Cycle illisible *(l'utilisateur, le 2026-11-13 : « ça ne
      // dit pas ce que la carte fait, c'est très mal exprimé »)*.
      //
      // La Vieille souche, elle, garde sa ligne : son minion se choisit
      // vraiment, à portée 4 du héros.
      const forced = held !== undefined && scope.choices[held]?.range === NO_RANGE;
      const names =
        held === undefined || forced || scope.named.has(held)
          ? []
          : [{ says: sentence(say(pen, 'choose', { target: at(held) }), pen), depth }];
      return [...names, ...reactionLines(effect.trigger, pen, depth, hangsOn(effect, pen, scope))];
    }
  }
}

/**
 * **Une réaction : sa phrase, puis ce qu'elle fait.**
 *
 * ⚠️ **Le premier choix d'un déclencheur n'est pas un choix du joueur** : s'il
 * compte depuis l'événement, c'est le **filtre** de l'événement — « chaque fois
 * qu'un minion ennemi meurt », pas « chaque fois qu'une pièce meurt · choisis
 * un minion ennemi là où ça vient de se passer ». Il entre donc dans la phrase
 * du déclencheur, et nulle part ailleurs.
 */
function reactionLines(trigger: Trigger, pen: Pen, depth: number, hangs: string): readonly Line[] {
  const scope: Scope = { choices: trigger.does.choices, named: new Set() };
  const first = trigger.does.choices[0];
  const onTheEvent = first?.from === FROM_EVENT;
  // ⚠️ Un filtre qui designe une CASE ne dit pas ce qui meurt : old-stump
  // annoncait « chaque fois qu'une case meurt ». Seul un filtre qui designe
  // une piece remplace « une piece » dans la phrase du declencheur.
  const describes = onTheEvent && (first?.what === UNIT || first?.role !== undefined);
  if (onTheEvent && !describes) scope.named.add(0);

  return [
    {
      says: sentence(
        fill(
          pen.words.does[WATCH],
          {
            hangs,
            // Le moment se remplit AVANT d'entrer dans la phrase : un trou pose
            // par une valeur n'est pas relu, et le trou sortirait tel quel.
            when: fill(
              pen.words.whens[trigger.when],
              { what: describes ? targetSays(0, pen, scope, true) : say(pen, 'trigger.piece') },
              pen.plural,
            ),
            within: within(trigger, pen),
          },
          pen.plural,
        ),
        pen,
      ),
      depth,
    },
    ...spellText(trigger.does, pen, depth + 1, scope),
  ];
}

/**
 * Ce qui retient une réaction qu'un sort a posée : une pièce, ou une durée.
 *
 * ⚠️ **« surveille depuis la cible 1 » ne veut rien dire.** Accrochée à une
 * pièce, la réaction tient **tant que cette pièce est en vie** ; datée, elle
 * tient **pendant N tours**. C'est ça qu'il faut dire.
 */
function hangsOn(
  effect: { readonly on?: number; readonly where?: number; readonly turns?: number },
  pen: Pen,
  scope: Scope,
): string {
  // Accrochee a une PIECE, la reaction tient tant qu'elle vit ; posee sur une
  // CASE, elle tient le temps imprime : une case ne meurt pas.
  if (effect.on !== undefined) return say(pen, 'watch.while', { target: targetSays(effect.on, pen, scope) });
  const lasting = (turns: number): string => say(pen, 'duration', { endOf: endOf(turns, pen) });
  if (effect.where !== undefined && effect.turns !== undefined) {
    return say(pen, 'watch.there', { target: targetSays(effect.where, pen, scope), duration: lasting(effect.turns) });
  }
  return effect.turns === undefined ? NOTHING : say(pen, 'watch.turns', { duration: lasting(effect.turns) });
}

/**
 * **Combien de temps un changement tient, dans les mots d'un joueur.**
 *
 * ⚠️ **`turns` compte des PRISES DE MAIN**, pas des tours de jeu : `turns: 2`
 * couvre ton tour et celui d'en face, et `turns: 4` deux de tes tours. Les
 * imprimer tels quels annonçait des durees **deux fois trop longues** — relevé
 * par la relecture du 2026-11-03, et le dépôt l'avait décidé six fois, dont
 * `Docs/classes/mage.md` : *« ACTÉ le 2026-09-26 : "2 tours" se lit ainsi, et
 * pas "deux tours pleins", qui en ferait quatre »*.
 *
 * Une seule table, deux emplois : une **durée** — « jusqu'à la fin du tour
 * d'en face » — et une **date** — « à la fin du tour d'en face », pour un
 * changement qui ne commence qu'à ce moment-là.
 */
function endOf(turns: number, pen: Pen): string {
  return say(pen, 'endOf', { turns });
}

function changeSays(change: Change, turns: number, pen: Pen): string {
  const values: Values = { duration: say(pen, 'duration', { endOf: endOf(turns, pen) }), endOf: endOf(turns, pen) };
  const written = pen.card.instead?.[change.does] ?? pen.words.changes[change.does];
  if (change.does !== RANGE) return fill(written, values, pen.plural);
  return fill(written, { ...values, sign: change.by < 0 ? MINUS : NOTHING, amount: Math.abs(change.by) }, pen.plural);
}

function within(trigger: Trigger, pen: Pen): string {
  return trigger.within === undefined ? NOTHING : say(pen, 'trigger.within', { within: trigger.within });
}

// --- la cible, DANS la phrase qui la touche ---------------------------------

/**
 * **La première fois on la nomme, ensuite on y renvoie.**
 *
 * « Donne un jeton d'armure à une unité amie à portée 4 », puis « cette
 * unité ». Jamais « la cible 1 » : un numéro est un détail du JSON.
 */
function targetSays(at: number, pen: Pen, scope: Scope, asFilter = false): string {
  const target = scope.choices[at];
  if (target === undefined) return NOTHING;

  const noun = pen.words.nouns[(target.role ?? target.what) as NounKey];
  if (scope.named.has(at)) return noun.again;
  scope.named.add(at);

  const names = target.name !== undefined;
  const carries = names && (target.must ?? []).includes(HAS_GROUND);

  // ⚠️ **`whose` et `gender` partent BRUTS dans le modèle**, jamais rendus ici :
  // le français pose l'adjectif après le nom et l'accorde — « une unité amie » —,
  // l'anglais le pose avant et choisit l'article — « an enemy minion ». Seule la
  // langue peut décider des deux, et elle le fait avec un `select`.
  // Une case a portee zero d'une autre case EST cette case. Sans ca, Cycle
  // disait « une case libre ou se tient cette case ».
  if (target.range === 0 && typeof target.from === 'number' && bothSquares(target, scope)) {
    return say(pen, 'target.same', { from: targetSays(target.from, pen, scope), must: mustSays(target, pen, carries) });
  }

  return say(pen, 'target', {
    noun: noun.says,
    whose: target.whose ?? NOTHING,
    gender: noun.gender,
    // Le filtre d'un declencheur ne redit PAS ou la chose s'est passee : la
    // phrase du declencheur le dit deja. « chaque fois qu'un minion ennemi
    // meurt », pas « ... un minion ennemi la ou ca vient de se passer meurt ».
    where: asFilter ? NOTHING : whereSays(target, pen, scope),
    sight: target.sight === true ? say(pen, 'target.sight') : NOTHING,
    must: mustSays(target, pen, carries),
    ground: !names || carries ? NOTHING : say(pen, 'target.named', { name: groundName(target.name as string, pen) }),
  });
}

/** Deux choix écrits exactement pareil — donc interchangeables pour le joueur. */
function same(a: Target | undefined, b: Target | undefined): boolean {
  return a !== undefined && b !== undefined && JSON.stringify(a) === JSON.stringify(b);
}

/** « deux unites amies » — le nom au pluriel, et son adjectif accorde par la langue. */
function twoSays(at: number, pen: Pen, scope: Scope): string {
  const target = scope.choices[at] as Target;
  scope.named.add(at);
  const noun = pen.words.nouns[(target.role ?? target.what) as NounKey];
  return say(pen, 'target.two', { noun: noun.many, whose: target.whose ?? NOTHING, gender: noun.gender });
}

/** Les deux designent-ils une case ? Alors la portee zero les confond. */
function bothSquares(target: Target, scope: Scope): boolean {
  const from = scope.choices[target.from as number];
  return target.role === undefined && target.what === SQUARE && from?.what === SQUARE && from.role === undefined;
}

/**
 * ⚠️ **Une portée de zéro ne se dit pas « à portée 0 »** : c'est la case même.
 * Sans ça, *Cycle* donnait « à portée 0 de là où ça vient de se passer ».
 */
function whereSays(target: Target, pen: Pen, scope: Scope): string {
  if (target.range === undefined) return NOTHING;
  if (target.range > 0) {
    // Une portee comptee depuis une AUTRE CIBLE n'a pas la meme tournure que
    // depuis le heros : en francais « de ton heros » mais « d'une unite amie ».
    // L'elision appartient a la langue, donc a deux modeles, pas a une regle.
    // ⚠️ **Un seul modèle, et plus d'élision** *(2026-12-07)*. Il y en avait
    // deux, choisis sur « la distance part-elle d'une autre cible ? » — vrai
    // tant qu'une autre cible s'écrivait « une unité amie ». Depuis qu'un choix
    // long est annoncé à part et repris par « ce minion », **aucune des
    // origines ne commence par une voyelle** : ni « votre héros », ni « cette
    // pièce », ni « là où ça vient de se passer », ni aucune reprise. Le second
    // modèle était donc une branche que rien ne pouvait atteindre, et la
    // couverture l'a dit.
    return say(pen, 'target.range', { range: target.range, from: fromSays(target.from, pen, scope) });
  }

  // Une portée de zéro se dit **autrement selon d'où elle part** : la case d'une
  // autre cible est « où se tient … », celle d'un événement est « là où ça
  // vient de se passer ». Une seule tournure pour les deux serait fausse dans
  // l'une des deux.
  const from = target.from;
  if (typeof from === 'number') return say(pen, 'target.at.target', { from: targetSays(from, pen, scope) });
  if (from === FROM_SELF) return say(pen, 'target.at.self');
  if (from === FROM_EVENT) return say(pen, 'target.at.event');
  return say(pen, 'target.at.hero');
}

/**
 * ⚠️ **Absent, c'est le héros** — `Target.from` le dit : « left out with a
 * range, the range is counted from the hero all the same ».
 */
function fromSays(from: Target['from'], pen: Pen, scope: Scope): string {
  if (typeof from === 'number') return targetSays(from, pen, scope);
  if (from === FROM_SELF) return say(pen, 'target.from.self');
  if (from === FROM_EVENT) return say(pen, 'target.from.event');
  return say(pen, 'target.from.hero');
}

/**
 * **Les conditions d'une case, et comment elles se collent.**
 *
 * ⚠️ **Toutes ne se joignent pas par « et ».** « libre » est un adjectif : il
 * se colle au nom — *une case libre*. « qui contient un bois » est une
 * proposition : elle suit, et deux propositions prennent « et » entre elles.
 * Les joindre toutes de la même façon donnait *« chaque case libre ET qui
 * contient un bois »* — relevé par l'utilisateur le 2026-11-13.
 *
 * **Lesquelles se collent est une connaissance de la LANGUE**, pas du
 * composeur : `Dictionary.attaches` le dit, et une langue sans adjectif laisse
 * la liste vide.
 */
function mustSays(target: { readonly name?: string; readonly must?: readonly Must[] }, pen: Pen, carries: boolean): string {
  const said = (must: Must): string =>
    carries && must === HAS_GROUND
      ? say(pen, 'target.ground', { name: groundName(target.name as string, pen) })
      : pen.words.musts[must];
  const all = target.must ?? [];
  const attached = all.filter((must) => pen.words.attaches.includes(must)).map(said);
  const clauses = all.filter((must) => !pen.words.attaches.includes(must)).map(said);
  const together = [...attached, ...(clauses.length === 0 ? [] : [pen.list.format(clauses)])];
  return together.length === 0 ? NOTHING : say(pen, 'target.must', { must: together.join(' ') });
}

/**
 * **Une étoile de portée 1, ce sont les cases voisines**, et c'est ainsi qu'on
 * le dit.
 *
 * ⚠️ **C'est la seule forme de zone du dépôt** — mesuré le 2026-12-08 : les
 * **quatre** fichiers à zone portent `star 1`, soit `awaken/1.json`,
 * `awaken/2.json`, `bark/1.json` et `grove/1.json`. L'autre branche —
 * `zone.shape.*` — n'est donc atteinte par **aucune donnée**, et c'est un test
 * qui la tient *(STORY-4.5, mineur 53 de la passe 5)*.
 *
 * ⚠️ **Cette ligne a dit le contraire pendant une journée** : `awaken/2.json` a
 * porté une **croix** de 1 quelques heures, le temps que l'utilisateur essaie de
 * rétrécir la zone pour tenir le prix, puis revienne à la zone complète
 * *(STORY-4.5, **D7 révisée par D11**)*.
 */
/**
 * **Ce qu'une zone touche : ses propres conditions, ET la case du centre.**
 *
 * ⚠️ `squaresOfZone` fait `.with(around)` — `cards/target.ts` — donc le centre
 * **en fait partie**, et la zone porte `whose`, `role`, `must` et `name`
 * comme un choix. Les jeter annonçait l'armure de l'Écorce à **chaque** unité
 * voisine quand la carte ne la donne qu'aux **amies**, et taisait que la case
 * choisie est servie aussi *(relecture du 2026-11-03)*.
 *
 * ⚠️ **Et elle dit bien sa géométrie — TOUT sort de zone dit sa zone sur la
 * carte, sans exception.** C'est la décision **D8** du 2026-12-08, et ses mots :
 * *« LEs sorts de zone doivent préciser qu'ils sont des sorts de zone sur la
 * carte, c'est pourtant clair »*. Elle a été retirée d'ici une heure, et il
 * l'a refusé deux fois : *« c'est un sort de zone !!! »*, puis *« ca cible
 * rien »* quand on a voulu n'excepter que l'Animation.
 *
 * ⚠️ **Et la fin de la phrase dépend de la forme** : *« et ses voisines »*
 * pour l'étoile de 1, *« et la zone représentée »* pour toute autre, où
 * *« ses voisines »* serait faux. Voir STORY-4.5, décision **D8**.
 */
function zoneSays(zone: Zone, pen: Pen, around: string, centre: What): string {
  // Le centre peut être nommé — « une case » — ou rappelé — « ce minion » :
  // l'un élide, l'autre non. La langue tranche, comme partout ailleurs.
  const vowel = pen.words.vowels.includes(around.charAt(0).toLowerCase()) ? 'yes' : 'no';
  const noun = pen.words.nouns[(zone.role ?? zone.what) as NounKey];
  const what = say(pen, 'zone.each', {
    noun: noun.bare,
    whose: zone.whose ?? NOTHING,
    gender: noun.gender,
    must: mustSays(zone, pen, named(zone)),
  });
  // ⚠️ **Deux questions, pas une.** Le CENTRE dit comment on le nomme — une
  // case se nomme telle quelle, une pièce par la case où elle se tient. Ce que
  // la zone TOUCHE dit la préposition : une unité est **sur** une case, une
  // case n'est pas « sur » une case, elle est **parmi** les cases touchées.
  // Choisir les deux sur le centre donnait « chaque case sur cette case »
  // *(relecture du 2026-11-03, 3e passe)*.
  const middle = say(pen, centre === SQUARE ? 'zone.centre.square' : 'zone.centre.unit', { around, vowel });
  const touches = zone.what === SQUARE ? 'square' : 'unit';

  if (zone.shape === STAR && zone.range === NEIGHBOURS) return say(pen, `zone.neighbours.${touches}`, { what, middle });
  // ⚠️ **Ni la forme ni la portée ne sont passées** : le patron de
  // l'utilisateur renvoie à ce que l'écran dessine *(D8)*, pas à un nom de
  // forme. Elles l'étaient jusqu'au 2026-12-08.
  return say(pen, `zone.shape.${touches}`, { what, middle });
}

/** La condition « porte du terrain » et le nom de ce terrain se disent ensemble. */
function named(of: { readonly name?: string; readonly must?: readonly Must[] }): boolean {
  return of.name !== undefined && (of.must ?? []).includes(HAS_GROUND);
}

// --- le terrain qu'une carte pose -------------------------------------------

function groundSays(ground: Ground, pen: Pen): string {
  // Les traits d'un terrain sont une LISTE, et c'est la langue qui la joint —
  // « un terrain que personne ne traverse et qui arrete les tirs ». Collee bout
  // a bout, elle donnait une phrase sans respiration.
  const traits = [
    ...(ground.blocksMovement === undefined ? [] : [say(pen, blocks(ground.blocksMovement))]),
    ...(ground.blocksSight === true ? [say(pen, 'ground.blocksSight')] : []),
    ...(ground.moveCost === undefined ? [] : [say(pen, 'ground.moveCost', { moveCost: ground.moveCost })]),
    ...(ground.rangeBonus === undefined ? [] : [say(pen, 'ground.rangeBonus', { rangeBonus: ground.rangeBonus })]),
  ];

  return say(pen, 'ground', {
    // ⚠️ **Un terrain nommé se dit PAR SON NOM** — « un bois qui arrête les
    // tirs », et non « un terrain appelé un bois qui arrête les tirs », que
    // l'utilisateur a relevé le 2026-11-13 : *« devient un bois, plus court et
    // plus clair »*. Sans nom, le terrain est anonyme et la langue le nomme.
    named:
      ground.name === undefined
        ? say(pen, 'ground.anonymous')
        : say(pen, 'ground.named', { name: groundName(ground.name, pen) }),
    traits: traits.length === 0 ? NOTHING : say(pen, 'ground.traits', { traits: pen.list.format(traits) }),
  });
}

function blocks(whom: Ground['blocksMovement']): Phrase {
  if (whom === BLOCKS_NOBODY) return 'ground.blocksNobody';
  return whom === BLOCKS_EVERYBODY ? 'ground.blocksEverybody' : 'ground.blocksEnemies';
}

/** Le nom d'un terrain est une donnée depuis la 3.16 : sans phrase, il se dit tel quel. */
function groundName(name: string, pen: Pen): string {
  return pen.words.grounds[name] ?? name;
}

// --- la plume ----------------------------------------------------------------

/**
 * La majuscule d'un début de phrase.
 *
 * C'est de la **typographie**, et elle appartient à la langue : `capitalizes`
 * le dit. Une phrase commence souvent par sa cible — « une unité ennemie ne
 * peut plus marcher » —, donc le modèle ne peut pas la porter lui-même.
 */
function sentence(said: string, pen: Pen): string {
  // ⚠️ **Une incise qui tombe en fin de phrase ferme sur le point, pas sur sa
  // virgule** *(2026-12-07)*. La distance d'une cible est écrite entre deux
  // virgules — « une case libre, à 3 cases ou moins de votre héros, que … » —,
  // et la seconde n'a plus de raison d'être quand rien ne suit. C'est de la
  // **typographie**, elle vit donc ici, à un seul endroit, et non dans chaque
  // modèle qui pourrait finir par une incise.
  //
  // ⚠️ **Et c'est le POINT qui mange cette virgule, pas une règle de fin de
  // chaîne.** Un `.replace(/,$/u, '')` a vécu ici une journée : la relecture
  // a prouvé qu'il ne s'exécutait jamais — aucune phrase des 39 cartes ne
  // finit par une virgule nue, parce que `sentence()` reçoit toujours le
  // point. Il est supprimé. Voir STORY-4.5, décision D3 quater.
  const tidy = said.replace(/,(\s*[.,;:])/gu, '$1');
  return pen.words.capitalizes ? tidy.charAt(0).toLocaleUpperCase(pen.words.locale) + tidy.slice(1) : tidy;
}

function say(pen: Pen, phrase: Phrase, values: Values = {}): string {
  return fill(pen.words.says[phrase], values, pen.plural);
}
