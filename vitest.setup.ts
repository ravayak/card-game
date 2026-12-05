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

try {
  process.loadEnvFile(join(import.meta.dirname, '.env.local'));
} catch {
  // Pas de fichier : les tests qui en ont besoin le diront, en nommant la
  // variable qui manque.
}
