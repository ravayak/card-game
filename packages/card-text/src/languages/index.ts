/**
 * **La liste des langues du jeu**, et elle seule.
 *
 * ⚠️ **C'est elle que le test de complétude parcourt**, pas les langues qui
 * existent dans le code. Une langue d'essai — celle qui prouve le pluriel à
 * trois formes — vit dans un test et **n'entre pas ici** : sinon le test
 * exigerait d'elle les 38 cartes et la liste entière des mots du moteur.
 *
 * Une langue ajoutée ici doit être complète. Une langue à moitié traduite est
 * pire qu'une langue absente : l'écran montrerait un mélange des deux sans
 * rien dire.
 */
import { type Dictionary } from '../dictionary';
import { ENGLISH } from './en';
import { FRENCH } from './fr';

/** **L'anglais d'abord : c'est la langue de base du jeu** (2026-11-03). */
export const LANGUAGES: readonly Dictionary[] = Object.freeze([ENGLISH, FRENCH]);

/** La langue qui porte ce code, ou rien — l'appelant décide de son recours. */
export function languageCalled(code: string): Dictionary | undefined {
  return LANGUAGES.find((language) => language.code === code);
}

/** La langue elle-même, pour qui la veut nommément. */
export * from './en';
export * from './fr';
