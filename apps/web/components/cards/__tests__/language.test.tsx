// @vitest-environment happy-dom
/**
 * **Le sélecteur de langue, à l'écran** — story 4.1.6.1.
 *
 * > *« ben non les 2 le but étant de pouvoir basculer dans différentes langues
 * > … il faut que ce soit modulable, on rajoutera d'autres langues par la
 * > suite »* — l'utilisateur, le 2026-11-12.
 *
 * ## ⚠️ Pourquoi ce fichier existe
 *
 * *(Relecture du 2026-11-12, constat 1 — bloquant.)*
 *
 * La demande ci-dessus n'était tenue par **aucun** test. Celui qui prétendait
 * la tenir vivait dans `lib/`, comparait `languagesOffered()` à `LANGUAGES` —
 * deux expressions de la **même** liste —, et surtout **ne regardait jamais
 * l'écran** : une liste `fr / en` recopiée à la main dans le sélecteur passait
 * sans un seul rouge. Mesuré par la relecture.
 *
 * Donc le garde-fou est ici, et il **dessine** le sélecteur.
 *
 * ## Ce qu'il peut prouver, et ce qu'il ne peut pas
 *
 * Il prouve que l'écran montre **exactement** les langues du jeu : par le
 * nombre, par les codes, et dans l'ordre. Le jour où une troisième langue
 * entre dans `LANGUAGES`, un sélecteur qui porterait sa liste à la main
 * **rougit ici**.
 *
 * ⚠️ **Il ne peut pas voir une liste recopiée qui est juste aujourd'hui** —
 * aucun test ne peut, et je ne le prétends pas : on ne peut pas ajouter une
 * langue au jeu depuis un test sans fabriquer un faux jeu. C'est la même
 * garantie qu'un test de complétude, pas plus.
 */
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FRENCH, LANGUAGES } from '@card/card-text';
import { LANGUAGE_KEPT } from '@/lib/language';
import { LanguagePicker, useLanguage } from '../language';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

/** Les boutons du sélecteur, et le code que chacun porte dans le DOM. */
const buttons = (): readonly HTMLElement[] =>
  Array.from(screen.getByLabelText('the language cards are read in').querySelectorAll('button'));

describe('the language selector on the screen', () => {
  it('draws one button per language the game declares, and NOTHING else', () => {
    render(<LanguagePicker language={FRENCH} choose={() => {}} />);

    // ⚠️ Les codes sont lus **sur l'écran**, jamais redemandés à la fonction
    // qu'on juge : c'est toute la différence avec le test d'avant.
    expect(buttons().map((one) => one.getAttribute('data-language'))).toEqual(
      LANGUAGES.map((language) => language.code),
    );
    expect(buttons()).toHaveLength(LANGUAGES.length);
  });

  it('writes each language’s own name on its button', () => {
    render(<LanguagePicker language={FRENCH} choose={() => {}} />);

    // Écrits à la main : la plateforme les rend, et on vérifie qu'on rend bien
    // les siens. Une troisième langue fait échouer cette ligne, et c'est le
    // but — quelqu'un doit venir regarder.
    expect(buttons().map((one) => one.textContent)).toEqual(['English', 'Français']);
  });

  it('marks the language in use as pressed, and the others not', () => {
    render(<LanguagePicker language={FRENCH} choose={() => {}} />);

    expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('hands the chosen code back, and not the name written on the button', async () => {
    const user = userEvent.setup();
    const chosen: string[] = [];
    render(<LanguagePicker language={FRENCH} choose={(code) => chosen.push(code)} />);

    await user.click(screen.getByRole('button', { name: 'English' }));

    expect(chosen).toEqual(['en']);
  });
});

/**
 * **Le choix survit au rechargement, et il est le même sur les deux écrans** —
 * story, ligne 69. *(Relecture du 2026-11-12, constat 7.)*
 *
 * `lib/__tests__/language.test.ts` tient le navigateur lui-même ; ici on tient
 * **le branchement** : que le hook l'écrive quand on clique, et le relise au
 * montage. Un écran remonté est, pour React, exactement un rechargement.
 */
describe('the choice, from one screen to the other', () => {
  /** Un écran minuscule qui ne fait que ce que les deux vrais font. */
  function Screen() {
    const [language, choose] = useLanguage();
    return (
      <>
        <span data-slot="read-in">{language.code}</span>
        <LanguagePicker language={language} choose={choose} />
      </>
    );
  }

  const readIn = (): string | null | undefined => document.querySelector('[data-slot="read-in"]')?.textContent;

  it('starts in French, writes the pick in the browser, and reads it back once remounted', async () => {
    const user = userEvent.setup();
    render(<Screen />);

    expect(readIn()).toBe('fr');

    await user.click(screen.getByRole('button', { name: 'English' }));

    expect(readIn()).toBe('en');
    expect(window.localStorage.getItem(LANGUAGE_KEPT)).toBe('en');

    // Remonté : c'est ce que fait un rechargement, et ce que fait l'autre
    // écran quand on y arrive.
    cleanup();
    render(<Screen />);

    expect(readIn()).toBe('en');
  });

  it('starts in French again when the browser kept nothing', () => {
    render(<Screen />);

    expect(readIn()).toBe('fr');
  });
});
