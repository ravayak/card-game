/**
 * **Which language the screens read the cards in** — story 4.1.6.1.
 *
 * ⚠️ **The package never chooses.** `cardText(card, language)` requires its
 * language, and `languageCalled(code)` returns `undefined` when it cannot find
 * it: the caller decides, and the caller is the screen. This file is that
 * decision, and nothing else.
 *
 * ## ⚠️ The simulation is not the game
 *
 * *Settled by the user on 2026-11-12:*
 *
 * > *« On doit différencier la simulation du jeu, où le jeu est identifié par
 * > un compte. On en est à la simulation […] qui reste un outil de test. »*
 *
 * `/simulation` and `/cards` **have no user** — `needsNoAccount` lets them
 * through the proxy on purpose. The choice therefore lives in **the browser**,
 * and this is not a stopgap: there will never be anybody to recognise on those
 * two screens. The game itself will read the language **of the account** once
 * accounts exist (Epic 5), by calling the same reader.
 *
 * ## ⚠️ And one more language is one more piece of DATA
 *
 * *« il faut que ce soit modulable, on rajoutera d'autres langues par la
 * suite »* — the user, on 2026-11-12.
 *
 * Nothing here writes `fr` or `en`: the list offered **is** `LANGUAGES`, and
 * the displayed name comes from the platform. Listing `de.ts` in `LANGUAGES`
 * makes the button appear, without touching a line of screen code — and a test
 * requires it.
 */
import { type Dictionary, LANGUAGES } from '@card/card-text';

/** Where the browser keeps the choice. A single place, read by both screens. */
export const LANGUAGE_KEPT = 'card-game.language';

/**
 * **The starting language** — ✅ confirmed by the user on 2026-11-12:
 * *« Ok pour français langue de départ, je suis français »*.
 */
export const STARTS_IN = 'fr';

/** A language as a button offers it: its code, and its own name. */
export type LanguageOffered = {
  readonly code: string;
  readonly says: string;
};

/**
 * **The name of a language, in that language** — « Français », « English »,
 * « Deutsch ».
 *
 * `Intl.DisplayNames` is in the platform and knows them all: nobody writes
 * these names, and a language added tomorrow names itself. The capital follows
 * what the language says about itself, like the sentences on the cards —
 * French gives « français », and a button wants « Français ».
 */
export function nameOf(language: Dictionary): string {
  // ⚠️ `fallback: 'none'` — without it, the platform **invents** a name for a
  // code it does not know (« zz-made-up » becomes « Zz (Made, UP) »).
  // We would rather show the code as it is: it is wrong, but it shows.
  const named = new Intl.DisplayNames([language.locale], { type: 'language', fallback: 'none' });
  const said = named.of(language.code) ?? language.code;
  return language.capitalizes ? said.charAt(0).toLocaleUpperCase(language.locale) + said.slice(1) : said;
}

/** What the selector offers: the languages of the game, and nothing else. */
export function languagesOffered(): readonly LanguageOffered[] {
  return LANGUAGES.map((language) => ({ code: language.code, says: nameOf(language) }));
}

/**
 * **What the browser kept from the last visit**, or `null`.
 *
 * ⚠️ **Here and not in a component** *(review of 2026-11-12, finding 7)*:
 * « a single choice, which survives a reload » is a **decision**, and what
 * decides lives in `apps/web/lib/`, which is measured. In a `.tsx` file, the
 * `catch` below was a branch nothing ever ran.
 *
 * A browser may refuse its own storage — private window, cookies blocked —,
 * and then we stay in the starting language: a tool does not fall over for a
 * button.
 */
export function languageFromBrowser(): string | null {
  try {
    return window.localStorage.getItem(LANGUAGE_KEPT);
  } catch {
    return null;
  }
}

/**
 * **Keep the choice for the next visit**, and for the other screen.
 *
 * Refused by the browser, the choice holds for this visit and that is all —
 * what the caller has just put in its state stays correct.
 */
export function keepLanguage(code: string): void {
  try {
    window.localStorage.setItem(LANGUAGE_KEPT, code);
  } catch {
    // Same reason as above: nothing to recover, nothing to say.
  }
}

/**
 * The language this code names, or the starting one.
 *
 * `kept` is what the browser kept: absent on the first visit, and out of date
 * the day a language is removed from the game. Both cases return the starting
 * language rather than leaving a screen without words.
 */
export function languageKept(kept: string | null): Dictionary {
  return LANGUAGES.find((language) => language.code === kept) ?? (LANGUAGES.find((language) => language.code === STARTS_IN) as Dictionary);
}
