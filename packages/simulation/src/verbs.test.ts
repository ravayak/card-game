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
import { ACTIONS, type Card, type Rules } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import generic from '@card/cards/generic.json';
import hunter from '@card/cards/hunter.json';
import mage from '@card/cards/mage.json';
import priest from '@card/cards/priest.json';
import druid from '@card/cards/druid.json';
import { type Context, type SavedMatch, answer, replayAnswer } from './saved-match';
import {
  CAMP_ACTIONS,
  ENGINE_WORDS,
  MATCH_VERBS,
  REPLAY_VERBS,
  VERBS,
  orLast,
  orLastWithComma,
} from './verbs';

const RULES = defaultRules as Rules;
const KITS = [...generic, ...hunter, ...mage, ...priest, ...druid] as readonly Card[];
const inPlay = { cards: ['archer', 'snare', 'bolt', 'pikeman'] };

/** Une situation de départ écrite à la main, pour que `start-from` ait un fichier. */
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
  const begun = answer(['start', 'a1:thief@lower/hero:thief e8:mage@upper/hero:mage'], base).match as SavedMatch;
  return answer([begun.id, 'lower', 'deck', 'snare,bolt'], {
    ...base,
    read: () => JSON.stringify(begun),
  }).match as SavedMatch;
};

const context = (held: readonly string[], saved?: SavedMatch): Context => ({
  rules: RULES,
  kits: KITS,
  inPlay,
  readPosition: (name: string) => {
    if (name !== 'checkmate-in-the-corner') throw new Error('no such file');
    return A_START;
  },
  positions: held,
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
    expect(MATCH_VERBS).toHaveLength(10);
    expect(REPLAY_VERBS).toHaveLength(6);
    expect(VERBS).toHaveLength(16);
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

    const replaying = says(() => replayAnswer([], { rules: RULES, read: () => '' }));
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
      // ⚠️ **Deux situations, et il en faut deux** : `save-as` refuse un nom
      // déjà pris, `delete-position` refuse un nom qui n'existe pas. Un seul
      // nom ferait échouer l'un des deux exemples quoi qu'on fasse. Et aucun
      // des deux n'est un fichier réel : un exemple cliquable qui efface une
      // situation commitée serait un piège.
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

  /** 178 mots au total — le compte que la story annonce, mesuré et non recompté. */
  it('hold 178 words between them', () => {
    expect(ENGINE_WORDS.reduce((sum, list) => sum + list.words.length, 0)).toBe(178);
  });
});
