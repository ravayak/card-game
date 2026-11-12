/**
 * **Lire une carte dans une langue humaine**, d'où qu'elle vienne.
 *
 * Le paquet n'importe que `@card/engine` — ses types et ses listes — et rien
 * d'autre : pas de `node:fs`, pas de DOM, aucune dépendance npm. Il tourne au
 * terminal, dans le navigateur, et demain sur le serveur. `dependencies.test.ts`
 * l'épingle.
 */
export * from './dictionary';
export * from './message';
export * from './text';
export * from './sheet';
export * from './languages';
