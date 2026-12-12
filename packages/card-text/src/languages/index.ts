/**
 * **The list of the game's languages**, and nothing else.
 *
 * ⚠️ **This is what the completeness test walks through**, not the languages
 * that exist in the code. A test language — the one that proves the three-form
 * plural — lives in a test and **does not belong here**: otherwise the test
 * would demand from it the 39 cards and the whole list of the engine's words.
 *
 * A language added here must be complete. A half-translated language is worse
 * than a missing one: the screen would show a mix of the two without saying
 * anything.
 */
import { type Dictionary } from '../dictionary';
import { ENGLISH } from './en';
import { FRENCH } from './fr';

/** **English first: it is the game's base language** (2026-11-03). */
export const LANGUAGES: readonly Dictionary[] = Object.freeze([ENGLISH, FRENCH]);

/** The language bearing this code, or nothing — the caller decides on its fallback. */
export function languageCalled(code: string): Dictionary | undefined {
  return LANGUAGES.find((language) => language.code === code);
}

/** The language itself, for whoever wants it by name. */
export * from './en';
export * from './fr';
