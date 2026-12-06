/**
 * **Ce qui empêche le mémo de la page de rouiller** — story 4.1.3.
 *
 * Le mémo de `/simulation` est dessiné depuis `MATCH_VERBS` et `REPLAY_VERBS`. Un
 * mémo écrit à la main se périme en trois semaines sans que rien ne rougisse,
 * et c'est précisément ce qu'on cherche à éviter : **l'utilisateur recopie ses
 * exemples**.
 *
 * Trois garanties, et la troisième est la vraie :
 *
 * 1. chaque verbe est **nommé par le refus** qui liste les verbes ;
 * 2. les actions d'un camp sont **celles du moteur**, jamais une copie ;
 * 3. **chaque exemple est joué pour de vrai**, et ne doit se faire refuser par
 *    aucune des phrases qui disent « je ne connais pas ce mot ».
 */
import { describe, expect, it } from 'vitest';
import { ACTIONS, type Rules } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import { cardsOnDisk } from './card-store';
import { type Context, type SavedMatch, answer, replayAnswer } from './saved-match';
import {
  CAMP_ACTIONS,
  ENGINE_WORDS,
  MATCH_VERBS,
  REPLAY_VERBS,
  VERBS,
  type Verb,
  orLast,
  orLastWithComma,
} from './verbs';

const RULES = defaultRules as Rules;
const STORE = cardsOnDisk();
const inPlay = { cards: ['archer', 'snare', 'bolt', 'pikeman'] };

/** Un début de partie écrit à la main, pour que `start-game-from` ait de quoi partir. */
const A_START = JSON.stringify({
  position: 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage',
  decks: { lower: ['snare', 'bolt'], upper: [] },
});

/**
 * Une partie fabriquée comme la commande la fabrique, sa pioche donnée.
 *
 * ⚠️ **Aucun coup joué dessus, et c'est volontaire.** `<camp> deck` ne vaut
 * qu'**avant le premier coup** — la commande le dit : *« the match has begun: a
 * deck is only given before the first move »*. Une partie entamée aurait donc
 * fait échouer un exemple parfaitement juste. Trouvé en resserrant ce test.
 */
const aMatch = (): SavedMatch => {
  const base = context([]);
  const begun = answer(['start-game', 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage'], base).match as SavedMatch;
  return answer([begun.id, 'lower', 'deck', 'snare,bolt'], {
    ...base,
    read: () => JSON.stringify(begun),
  }).match as SavedMatch;
};

const context = (held: readonly string[], saved?: SavedMatch): Context => ({
  rules: RULES,
  store: STORE,
  inPlay,
  readPosition: (name: string) => {
    if (name !== 'checkmate-in-the-corner') throw new Error('no such file');
    return A_START;
  },
  positions: held, shippedPositions: [],
  read: (id: string) => {
    if (saved === undefined || id !== saved.id) throw new Error('no such file');
    return JSON.stringify(saved);
  },
  now: 'a-new-match',
  seed: 2026,
});

/** Ce qu'une ligne dit, qu'elle casse ou non. */
const says = (run: () => unknown): string => {
  try {
    run();
    return '';
  } catch (error) {
    return (error as Error).message;
  }
};

describe('the two ways of joining a list', () => {
  /**
   * Écrites en clair : ce sont **deux** ponctuations, et les uniformiser
   * changerait quatre lignes épinglées par `documented-errors.test.ts`.
   */
  it('are not the same one — the replay sentences carry a comma, the match ones do not', () => {
    expect(orLast(['a', 'b', 'c'])).toBe('a, b or c');
    expect(orLastWithComma(['a', 'b', 'c'])).toBe('a, b, or c');
    expect(orLast(['a', 'b'])).toBe('a or b');
    expect(orLastWithComma(['a', 'b'])).toBe('a, or b');
    expect(orLast(['a'])).toBe('a');
    expect(orLastWithComma(['a'])).toBe('a');
    expect(orLast([])).toBe('');
    expect(orLastWithComma([])).toBe('');
  });
});

describe('the catalogue of verbs', () => {
  /** Une liste qui rétrécit en silence est une liste qui ment. */
  it('says how long it is', () => {
    // 12 verbes de partie depuis la 4.3.3, qui ajoute `demo-game` et
    // `undemo-game`. Ils étaient 10 depuis la 4.3.1 : `keep-as` était sorti,
    // et avec lui le dernier verbe qui écrivait une partie dans un dossier.
    // 5 verbes de rejeu : `full` est sorti pour la même raison.
    expect(MATCH_VERBS).toHaveLength(12);
    expect(REPLAY_VERBS).toHaveLength(5);
    expect(VERBS).toHaveLength(17);
  });

  /**
   * ### La première garantie
   *
   * Le refus qui **liste** les verbes est composé sur cette même liste. Si un
   * verbe y entre sans que la phrase le cite, c'est que la phrase ne lit plus
   * la liste — et le mémo dirait alors autre chose que la commande.
   */
  it('is named, verb by verb, by the refusal that lists the verbs', () => {
    const asked = says(() => answer([], context([])));
    for (const verb of MATCH_VERBS) {
      expect(asked, `the refusal does not name « ${verb.words} »`).toContain(verb.words);
    }

    const replaying = says(() => replayAnswer([], { rules: RULES, store: STORE, read: () => '' }));
    for (const verb of REPLAY_VERBS) {
      expect(replaying, `the replay refusal does not name « ${verb.words} »`).toContain(verb.words);
    }
  });

  /** Et ce qu'une ligne peut écrire **après avoir nommé sa partie** y est aussi. */
  it('is named again by the refusal a named match answers', () => {
    const saved = aMatch();
    const asked = says(() => answer([saved.id], context([], saved)));
    for (const verb of MATCH_VERBS.filter((one) => one.needsMatch)) {
      const named = verb.after ?? verb.words;
      expect(asked, `« ${named} » is missing from « <match> what? »`).toContain(named);
    }
  });

  /**
   * ### La deuxième garantie
   *
   * Les actions ne sont pas recopiées : c'est **la liste du moteur**. Le jour
   * où il renomme `consecrate`, le mémo le dit sans qu'on y touche.
   *
   * ⚠️ **`toBe`, et non `toEqual`.** Le titre promet qu'il n'y a **aucune
   * copie** ; `toEqual` compare les valeurs, donc une copie en dur des dix
   * chaînes le satisfaisait et le test passait en disant le contraire de ce
   * qu'il annonce *(relevé par la septième passe de relecture de la 4.1.3,
   * le 2026-10-27, qui a remplacé l'alias par une copie : 2 188 tests, 0
   * échec)*. Seule l'identité de référence dit « c'est la liste du moteur ».
   */
  it('takes the actions of a camp from the engine, never a copy', () => {
    expect(CAMP_ACTIONS).toBe(ACTIONS);
    // Et l'exemple du verbe `<camp> <action>` joue une action qui existe.
    const [form] = MATCH_VERBS.filter((verb) => verb.after === 'an action')[0]?.forms ?? [];
    const action = (form?.example ?? '').split(' ')[2]?.split(':')[0];
    expect(ACTIONS, `« ${action} » is not an action of the engine`).toContain(action);
  });
});

/**
 * ### La troisième garantie — **et c'est elle qui compte**
 *
 * Chaque exemple est **joué**. Un exemple qui ne marche pas est celui que
 * l'utilisateur recopiera d'un clic : il doit donc traverser toutes les
 * phrases qui disent « je ne connais pas ce mot ».
 *
 * ⚠️ **Il doit passer, pas seulement être compris.** Ma première version de ce
 * test cherchait une liste de phrases de grammaire — « no such verb », « not a
 * side »… — et **une mutation l'a traversée** : remplacer l'exemple de
 * `save-as` par `Mon_Essai` faisait répondre *« a position name holds lowercase
 * letters… »*, qui n'était dans aucune de ces phrases. Zéro rouge.
 *
 * ⚠️ **Et « rien n'a été jeté » ne suffisait pas non plus.** Seconde version du
 * même défaut, trouvée par la relecture : faussé en `consecrate:purple`,
 * l'exemple d'une action **ne jette rien** — une couleur inconnue est un
 * **refus**, et `answer()` le rend dans son texte : *« refused consecrate
 * purple by lower: nothing to consecrate »*. Zéro rouge, encore.
 *
 * La promesse de la page est plus simple que tout ça : **on clique l'exemple,
 * et la ligne est jouée**. Il faut donc les deux assertions — rien n'a été
 * jeté, **et** le moteur n'a rien refusé.
 */

/** Ce qu'une ligne produit : ce qu'elle a jeté, ou ce qu'elle a imprimé. */
const ran = (run: () => { readonly text: string }): { threw: string; text: string } => {
  try {
    return { threw: '', text: run().text };
  } catch (error) {
    return { threw: (error as Error).message, text: '' };
  }
};

/** Ce que le moteur imprime quand il refuse — jamais un jet, toujours du texte. */
const REFUSED = /^refused /m;

describe('every example of the memo', () => {
  it.each(MATCH_VERBS.flatMap((verb) => verb.forms.map((form) => [form.words, form.example] as const)))(
    'is a line `match` takes: "%s"',
    (_words, example) => {
      const saved = aMatch();
      const line = example.replace('<match>', saved.id);
      const words = (line.match(/"[^"]*"|\S+/g) ?? []).map((word) =>
        word.startsWith('"') && word.endsWith('"') ? word.slice(1, -1) : word,
      );
      // ⚠️ **Deux situations, et il en faut deux** : `save-position` refuse un nom
      // déjà pris, `delete-position` refuse un nom qui n'existe pas. Un seul
      // nom ferait échouer l'un des deux exemples quoi qu'on fasse. Et aucun
      // des deux n'existe réellement en base : un exemple cliquable qui efface
      // le début de partie de quelqu'un serait un piège.
      const done = ran(() => answer(words, context(['armies-deployed', 'an-old-start'], saved)));
      expect(done.threw, `« ${line} » does not work`).toBe('');
      expect(done.text, `« ${line} » is refused by the engine`).not.toMatch(REFUSED);
    },
  );

  it.each(REPLAY_VERBS.flatMap((verb) => verb.forms.map((form) => [form.words, form.example] as const)))(
    'is a line `replay` takes: "%s"',
    (_words, example) => {
      const saved = aMatch();
      const words = example.replace('<match>', saved.id).split(' ');
      const done = ran(() =>
        replayAnswer(words, {
          rules: RULES,
          store: STORE,
          cursor: { id: saved.id, at: 0 },
          read: (id: string) => {
            if (id !== saved.id) throw new Error('no such file');
            return JSON.stringify(saved);
          },
        }),
      );
      expect(done.threw, `« ${example} » does not work`).toBe('');
      expect(done.text, `« ${example} » is refused by the engine`).not.toMatch(REFUSED);
    },
  );

  /**
   * **Chaque paramètre OBLIGATOIRE s'écrit quelque part** — dans la forme, ou
   * dans l'exemple. Sinon le dépliant explique un mot que personne ne voit.
   *
   * ⚠️ **Les facultatifs, non**, et c'est ce qui les définit : `at <n>` ne
   * figure ni dans `show board` ni dans son exemple, puisqu'on peut s'en
   * passer. Exiger le contraire était ma première version de ce test, et elle
   * demandait à une option d'être obligatoire.
   */
  it.each(VERBS.flatMap((verb) => verb.forms.map((form) => [form.words, form] as const)))(
    'writes every parameter it needs: "%s"',
    (words, form) => {
      for (const one of form.needs) {
        expect(
          `${words} ${form.example}`,
          `« ${one.written} » is needed but written nowhere`,
        ).toContain(one.written);
      }
    },
  );
});

/**
 * **Le mémo ne nomme aucun verbe retiré** — story 4.3.2, relecture passe 1,
 * constat 2.
 *
 * ⚠️ **Ce que ce test attrape, et que rien d'autre n'attrapait.** Le mémo est
 * **affiché au joueur** : la page rend `verb.does` et le `says` de chaque
 * paramètre. Après le renommage des cinq verbes, deux de ces phrases disaient
 * encore *« réutilisable par `start-from` »* — un verbe refusé. Les exemples,
 * eux, étaient justes et rejoués un par un : **la prose était le seul endroit
 * sans garde-fou**, et c'est exactement là que la faute est restée.
 *
 * ⚠️ **Pourquoi une liste de morts, et non « tout mot qui ressemble à un
 * verbe ».** C'est ce que la relecture recommandait, et je l'ai écrit :
 * `/\b[a-z]+(?:-[a-z]+)+\b/` attrape `celle-ci` et `coup-là`, qui sont du
 * français. Mesuré — deux verbes rouges pour cette seule raison. Une liste de
 * mots morts, elle, ne se trompe jamais, et **elle s'allonge au prochain
 * renommage**, dans le même commit que lui.
 */
/**
 * **La décision C de la story 4.3.2, lue sur les données** — relecture passe
 * 3, constat 28.
 *
 * ⛔ **Cette frontière a été écrite fausse trois fois** : *« tout verbe, sans
 * exception »*, puis *« les autres se tapent après l'identifiant »* — faux
 * pour les cinq verbes du rejeu —, puis la même dans un docblock. Chaque fois
 * elle a été jugée à l'œil, parce que **rien ne la tenait**.
 *
 * Elle est une affirmation sur `MATCH_VERBS`, donc elle se vérifie :
 *
 * > Dans `npm run match`, un verbe qui s'écrit **en tête de ligne**
 * > *(`needsMatch: false`)* nomme son objet — une partie, ou un début de
 * > partie.
 *
 * ⚠️ **Et le cas témoin est dans le test** : les verbes du rejeu s'écrivent
 * seuls eux aussi et ne nomment rien. C'est ce qui prouve que la règle est
 * **bornée à `match`**, et non pas vraie partout — l'erreur des trois
 * versions précédentes.
 */
describe('a verb that opens a line of `match` names what it acts on', () => {
  /** Ce qu'un verbe peut viser : une partie, ou un début de partie. */
  const names = (verb: Verb): boolean => /game|position/.test(verb.words);

  const OPENS_A_LINE = MATCH_VERBS.filter((verb) => !verb.needsMatch);

  it('is the rule for every verb of match that opens a line', () => {
    expect(OPENS_A_LINE.map((verb) => verb.words)).toEqual(['start-game', 'start-game-from', 'delete-position']);
    for (const verb of OPENS_A_LINE) {
      expect(names(verb), `« ${verb.words} » opens a line and names nothing`).toBe(true);
    }
  });

  /**
   * **Le cas témoin.** Les cinq verbes du rejeu s'écrivent seuls et ne nomment
   * rien : le nom de la commande, `npm run replay`, l'a déjà dit. Si ce test
   * passait au vert en nommant leur objet, c'est que la règle aurait été
   * élargie — et elle serait fausse une quatrième fois.
   */
  it('is NOT the rule for the verbs of replay, which name nothing', () => {
    expect(REPLAY_VERBS.every((verb) => !verb.needsMatch)).toBe(true);
    expect(REPLAY_VERBS.filter(names)).toEqual([]);
  });

  /** Et il y en a dix-sept en tout depuis la 4.3.3 — le compte mesuré ici, pas recopié. */
  it('counts seventeen verbs, twelve of match and five of replay', () => {
    expect(MATCH_VERBS).toHaveLength(12);
    expect(REPLAY_VERBS).toHaveLength(5);
    expect(VERBS).toHaveLength(17);
  });
});

describe('the prose of the memo', () => {
  /**
   * Les verbes retirés, et la story qui les a retirés. **Une ligne de plus à
   * chaque renommage** : c'est le prix, et il est payé une fois.
   */
  const RETIRED = ['save-as', 'start-from', 'start', 'delete', 'rename'] as const; // 4.3.2

  /** Tout ce que la page affiche d'un verbe : sa phrase, et celles de ses paramètres. */
  const proseOf = (verb: Verb): readonly string[] => [
    verb.words,
    verb.does,
    ...verb.forms.flatMap((form) => [form.words, form.does, ...form.needs.map((one) => one.says)]),
  ];

  it.each(VERBS.map((verb) => [verb.words, verb] as const))('names no verb that was retired: "%s"', (_words, verb) => {
    for (const says of proseOf(verb)) {
      for (const dead of RETIRED) {
        // ⚠️ **Entouré de limites de mot** : le mot nu ne doit pas rougir à
        // l'intérieur du verbe qui lui a succédé, ni dans delete-position.
        expect(says, `« ${dead} » is written in the memo and is no verb any more`).not.toMatch(
          new RegExp(`(^|[^a-z-])${dead}([^a-z-]|$)`),
        );
      }
    }
  });
});

describe('the words of the engine', () => {
  /**
   * Les dix-sept listes, mesurées. **Elles ne sont pas recopiées ici** : elles
   * sont celles du moteur, et `scripts/engine-reference.test.ts` lit la même
   * table pour tenir le §8 de `Docs/moteur/reference.md`.
   */
  it('are seventeen lists, and none of them is empty', () => {
    expect(ENGINE_WORDS).toHaveLength(17);
    for (const list of ENGINE_WORDS) {
      expect(list.words.length, `« ${list.says} » is empty`).toBeGreaterThan(0);
      expect(list.says.length).toBeGreaterThan(0);
    }
  });

  /** 181 mots au total — le compte que la story annonce, mesuré et non recompté. */
  it('hold 181 words between them', () => {
    expect(ENGINE_WORDS.reduce((sum, list) => sum + list.words.length, 0)).toBe(181);
  });
});
