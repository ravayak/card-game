/**
 * **La table de jeu sur une page** — story 4.1.1.
 *
 * Tout ce que `npm run match` et `npm run replay` font, dans le navigateur,
 * avec le même plateau en texte et les mêmes verbes. Elle lit **les mêmes
 * fichiers** que la ligne de commande : une partie commencée au terminal
 * s'ouvre ici, et l'inverse.
 *
 * ⚠️ **Elle ne marche qu'en local**, et c'est voulu : déployée, le serveur n'a
 * pas de dossier de parties. L'utilisateur l'a tranché le 2026-10-25 — *« pour
 * l'instant on fait vivre les parties sur le disque car on fait du local, on
 * verra plus tard si on a besoin de mettre en place quelque chose de plus
 * évolué »*.
 *
 * ⚠️ **Jamais pré-fabriquée** : son contenu est l'état du disque au moment où
 * on l'ouvre.
 */
import { TableOfPlay } from '@/components/table-of-play';
import { tableNow } from '@/lib/table';

export const dynamic = 'force-dynamic';

export default function Table() {
  return <TableOfPlay opening={tableNow()} />;
}
