/**
 * **Ce que tout test reçoit avant de commencer** — story 4.3.
 *
 * Les tests qui touchent la base parlent à **la vraie base locale** depuis le
 * 2026-12-01, et il leur faut son adresse et sa clé. Elles vivent dans
 * `.env.local`, à la racine, comme pour les deux commandes et pour Next.js.
 *
 * ⚠️ **Donc `npm test` demande que la pile Supabase tourne** — `npm run
 * db:start`. C'est la décision de l'utilisateur : *« c'est intolérable, il
 * faut réaliser des tests qui testent la vraie base »*.
 *
 * ⚠️ **Ce qui est déjà dans l'environnement gagne** : `loadEnvFile` ne
 * remplace rien, donc viser une autre base pour une exécution reste possible.
 */
import { join } from 'node:path';

import { beforeEach } from 'vitest';

/**
 * **Chaque test commence avec un navigateur qui n'a rien gardé** — demandé par
 * l'utilisateur le 2026-12-09, après la story 4.6.
 *
 * ⚠️ **La langue choisie est gardée dans `localStorage`**, et elle fuyait d'un
 * test à l'autre : un test qui clique « English » laissait `'en'` derrière lui,
 * donc tout test joué **après** lui ouvrait ses cartes en anglais — et le même
 * test joué **seul** les ouvrait en français. **Cinq tests tombaient en ordre
 * mélangé** *(`--sequence.shuffle.tests`)*, dans trois fichiers, et aucun ne
 * s'en apercevait dans l'ordre habituel.
 *
 * **Donc c'est ici et pas dans un fichier de test** : un `beforeEach` par
 * fichier soigne ce fichier-là et laisse le suivant malade. Un test qui dépend
 * de son rang dans la suite mentira un jour dans l'autre sens.
 *
 * ⚠️ **Et il y a des tests sans navigateur** — le moteur, les commandes, la
 * base : `localStorage` n'y existe pas, d'où la question posée avant de vider.
 */
beforeEach(() => {
  if (typeof localStorage !== 'undefined') localStorage.clear();
});

try {
  process.loadEnvFile(join(import.meta.dirname, '.env.local'));
} catch {
  // Pas de fichier : les tests qui en ont besoin le diront, en nommant la
  // variable qui manque.
}
