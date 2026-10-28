/**
 * **Où vivent les fichiers de la simulation** — story 4.1.1.
 *
 * C'est la règle neuve de cette story, et elle n'a l'air de rien : **les
 * chemins ne dépendent plus du dossier où la commande est lancée.** Avant, ils
 * étaient relatifs, et deux dossiers `matches/` pouvaient coexister et
 * diverger ; et le serveur Next, qui tourne dans `apps/web`, aurait cherché
 * `apps/web/matches/`.
 *
 * ⚠️ **Les chemins attendus sont écrits en clair**, jamais recalculés avec la
 * fonction qu'on teste : une assertion qui rappelle `matchesAt()` serait vraie
 * quoi que la fonction rende. Vitest tourne depuis la racine du dépôt — c'est
 * sa configuration qui le dit — donc le chemin attendu est connu.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';
import {
  CARDS_IN_PLAY,
  HOME_VARIABLE,
  MATCHES,
  POSITIONS,
  cardsInPlayAt,
  dataAt,
  matchesAt,
  matchesNamed,
  named,
  positionAt,
  positionsNamed,
  simulationHome,
} from './home';

/** La racine du dépôt : le dossier d'où vitest lance tout. */
const ROOT = process.cwd();
/** Le paquet, écrit en clair — c'est ce que les chemins doivent viser. */
const PACKAGE = join(ROOT, 'packages', 'simulation');

const detour = (where: string | undefined): void => {
  if (where === undefined) delete process.env[HOME_VARIABLE];
  else process.env[HOME_VARIABLE] = where;
};

afterEach(() => detour(undefined));

describe('where the simulation lives', () => {
  it('is this package, and the path is absolute', () => {
    expect(simulationHome()).toBe(PACKAGE);
    // Une implémentation relative au dossier courant rendrait `matches`.
    expect(matchesAt()).toBe(join(PACKAGE, 'matches'));
    expect(matchesAt('an-id', 'match.json')).toBe(join(PACKAGE, 'matches', 'an-id', 'match.json'));
  });

  it('points at files that are really there', () => {
    // Un chemin juste qui ne mène nulle part ne sert à rien : les deux données
    // commitées de la simulation doivent être au bout.
    expect(existsSync(cardsInPlayAt())).toBe(true);
    expect(existsSync(positionAt('checkmate-in-the-corner'))).toBe(true);
    expect(cardsInPlayAt()).toBe(join(PACKAGE, CARDS_IN_PLAY));
    expect(positionAt('the-name')).toBe(join(PACKAGE, POSITIONS, 'the-name.json'));
  });

  it('moves the matches when the variable says so', () => {
    detour('/elsewhere');

    expect(simulationHome()).toBe('/elsewhere');
    expect(matchesAt('an-id')).toBe(join('/elsewhere', MATCHES, 'an-id'));
  });

  /**
   * **Ce que le dossier détourné ne contient pas est lu dans le paquet.**
   *
   * C'est ce qui rend un dossier temporaire **vide** utilisable : il ne
   * détourne que ce qu'on écrit, et on joue avec les vraies cartes et les
   * vraies positions.
   */
  it('reads a datum from the package when the diverted folder has none', () => {
    detour('/elsewhere');

    expect(dataAt(CARDS_IN_PLAY)).toBe(join(PACKAGE, CARDS_IN_PLAY));
    expect(dataAt(POSITIONS, 'checkmate-in-the-corner.json')).toBe(
      join(PACKAGE, POSITIONS, 'checkmate-in-the-corner.json'),
    );
  });

  /**
   * **Et ce qu'il contient passe devant** — ce qu'exigeait la relecture de la
   * story 3.8.2 : *« la liste de ces tests, pas celle du dépôt »*.
   */
  it('takes the diverted folder’s own datum first', () => {
    // Le paquet lui-même fait un dossier détourné qui porte ses données : donc
    // le chemin rendu est celui du détour, et il existe.
    detour(PACKAGE);

    expect(dataAt(CARDS_IN_PLAY)).toBe(join(PACKAGE, CARDS_IN_PLAY));

    // Et avec un détour qui porte une donnée que le paquet n'a pas, c'est bien
    // le détour qui répond : `package.json` est à la racine du dépôt, pas dans
    // le paquet.
    detour(ROOT);
    expect(dataAt('package.json')).toBe(join(ROOT, 'package.json'));
  });
});

describe('the name a path is printed under', () => {
  it('is relative to where the command was launched, when it is inside', () => {
    expect(named(join(ROOT, 'packages', 'simulation', 'matches'))).toBe('packages/simulation/matches');
    expect(matchesNamed()).toBe('packages/simulation/matches');
    expect(positionsNamed()).toBe('packages/simulation/positions');
  });

  it('stays absolute when the path is outside, rather than climbing out with ..', () => {
    // `../../tmp/x` ne dit rien à qui lit un message d'erreur.
    expect(named('/tmp/elsewhere/matches')).toBe('/tmp/elsewhere/matches');
    // Et le dossier courant lui-même se nomme en entier plutôt que par rien.
    expect(named(ROOT)).toBe(ROOT);
  });

  /**
   * **Ce que la page web imprime** — relecture 4.1.1, constat 11.
   *
   * Le serveur Next tourne dans `apps/web`, d'où les parties ne s'écrivent
   * qu'avec deux `..`. Sans le recours au dépôt, la page imprimait le chemin
   * absolu, **dossier personnel compris** ; avec, elle dit la même chose que la
   * commande.
   *
   * ⚠️ **Le compte rendu a d'abord écarté ce constat** en affirmant que vitest
   * ne permettait pas de changer le dossier courant. C'est faux, et mesuré
   * faux : `process.chdir()` marche ici — vitest 4 fourche. La raison était
   * fausse, donc la branche est écrite.
   */
  it('is written from the repository when the command speaks from somewhere else inside it', () => {
    const was = process.cwd();
    try {
      process.chdir(join(ROOT, 'apps', 'web'));

      expect(matchesNamed()).toBe('packages/simulation/matches');
      expect(positionsNamed()).toBe('packages/simulation/positions');
      // Et jamais de `..`, qui est ce que le dossier courant seul donnerait.
      expect(matchesNamed()).not.toContain('..');
    } finally {
      process.chdir(was);
    }
  });

  /**
   * **Et le dossier courant passe devant le dépôt**, dans cet ordre-là.
   *
   * Lancée **depuis le paquet**, la commande dit `matches` et non
   * `packages/simulation/matches` : les deux recours répondent, et c'est le
   * plus court qui gagne. **C'est le seul cas où l'ordre se voit** — ailleurs
   * un seul des deux répond, et les intervertir ne changerait rien.
   */
  it('prefers the folder the command was launched from, when both can answer', () => {
    const was = process.cwd();
    try {
      process.chdir(PACKAGE);

      expect(matchesNamed()).toBe(MATCHES);
      expect(positionsNamed()).toBe(POSITIONS);
    } finally {
      process.chdir(was);
    }
  });

  /**
   * **Un dossier détourné hors du dépôt se nomme par lui-même** : c'est ce
   * qu'un agent lit quand il joue dans un dossier temporaire, comme
   * `.claude/rules/build-test-dev-commands.md` le lui demande.
   */
  it('names a diverted folder outside the repository from that folder', () => {
    const was = process.cwd();
    const temporary = mkdtempSync(join(tmpdir(), 'named-'));
    try {
      // Détourné vers le dossier courant tel que le système le rend, pour que
      // le test ne dépende pas de la façon dont `/tmp` est monté.
      process.chdir(temporary);
      detour(process.cwd());

      expect(matchesNamed()).toBe(MATCHES);
    } finally {
      process.chdir(was);
      rmSync(temporary, { recursive: true, force: true });
    }
  });
});

/**
 * **La ligne la plus fragile du paquet, tenue par un test** — relecture 4.1.1,
 * constat 3.
 *
 * `inThisPackage()` lit `process.env.CARD_SIMULATION_PACKAGE` **écrit en
 * entier**, parce que Next remplace ce texte-là au moment du build. Transformé
 * en `process.env[UNE_CONSTANTE]`, il n'est plus remplacé, vaut `undefined`
 * dans le bundle, et la page `/simulation` rend une **500** — ce qui est arrivé une
 * fois, le 2026-10-25.
 *
 * ⚠️ **Et aucune commande du dépôt ne le voit** : sous vitest et sous `tsx`,
 * `import.meta.dirname` répond, donc la retombée masque la faute. Mesuré à la
 * relecture : **0 test rouge, `tsc` vert**.
 *
 * Donc on lit le fichier **en texte**, exactement comme `game.test.ts` lit
 * `next.config.ts` pour la version. C'est le patron que le dépôt avait déjà, et
 * que le compte rendu disait ne pas avoir trouvé.
 */
describe('the one line a compiled bundle depends on', () => {
  /**
   * ⚠️ **Les commentaires sont retirés avant de chercher** — relecture 4.1.1,
   * second passage.
   *
   * `home.ts` **explique** cette fragilité dans une phrase, et cette phrase
   * contient `process.env.CARD_SIMULATION_PACKAGE`. Un `toContain` sur le
   * fichier entier s'en satisfaisait : la lecture supprimée, le test restait
   * vert grâce au commentaire qui la décrit. Exactement la forme *« une
   * assertion qui regarde à côté »* de
   * `.claude/rules/build-test-dev-commands.md`.
   */
  const code = (source: string): string =>
    source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  const SOURCE = code(readFileSync(join(ROOT, 'packages/simulation/src/home.ts'), 'utf8'));
  const CONFIG = code(readFileSync(join(ROOT, 'apps/web/next.config.ts'), 'utf8'));

  it('reads the variable written out in full, so Next can replace it', () => {
    expect(SOURCE).toContain('process.env.CARD_SIMULATION_PACKAGE');
    // Et jamais par une clé calculée : c'est la forme que Next ne remplace pas.
    expect(SOURCE).not.toMatch(/process\.env\[[^\]]*CARD_SIMULATION_PACKAGE/);
    expect(SOURCE).not.toMatch(/process\.env\[\s*PACKAGE_VARIABLE/);
  });

  it('is the variable the application sets, under that very name', () => {
    // Les deux moitiés doivent porter le même mot, sinon rien n'est remplacé.
    expect(CONFIG).toContain('CARD_SIMULATION_PACKAGE:');
    expect(CONFIG).toContain("join(import.meta.dirname, '../../packages/simulation')");
  });

  /**
   * ⚠️ **`CARD_SIMULATION`, elle, se lit par clé calculée — et c'est correct.**
   * Elle n'est jamais remplacée au build : le serveur la lit à l'exécution.
   * Les deux variables ne se confondent pas.
   */
  it('keeps the other variable a runtime one, read by a computed key', () => {
    expect(SOURCE).toContain('process.env[HOME_VARIABLE]');
    expect(CONFIG).not.toContain('CARD_SIMULATION:');
  });
});
