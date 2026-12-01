import {
  DATABASE,
  DELETE_POSITION,
  ENGINE_WORDS,
  FILES,
  MATCH_VERBS,
  REPLAY_VERBS,
  SCOPES,
  START_FROM,
  cardsOnDisk,
  matchesInFiles,
} from '@card/simulation';
import { SimulationScreen } from '@/components/simulation/screen';
import { shownCards } from '@/lib/cards';
import { simulationNow } from '@/lib/simulation';

/**
 * **La simulation sur une page** — story 4.1.1, refaite à la 4.1.3.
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
 *
 * ⚠️ **Le catalogue est lu ici aussi** (4.1.5), et pour la même raison : les
 * pastilles de la main ouvrent la carte, donc le navigateur a besoin des
 * cartes, et il ne lit pas le disque. Une carte change au déploiement, pas
 * pendant une partie — donc cette lecture-là ne repart pas à chaque ligne.
 *
 * ⚠️ **C'est ici que le mémo est lu** (4.1.3), et pas dans le composant :
 * l'index de `@card/simulation` réexporte `on-disk.ts`, qui importe `node:fs`.
 * Cette page tourne sur le serveur, donc elle peut le lire et le passer en
 * prop. Et comme c'est une constante, elle ne repart pas à chaque ligne tapée.
 */
export const dynamic = 'force-dynamic';

/**
 * **La page s'ouvre sur les fichiers** (4.2.2), et c'est le même défaut qu'au
 * terminal : jouer un coup ne doit pas demander Docker. Choisir la base se
 * fait ensuite, sur l'écran, et chaque requête repart avec ce choix.
 */
const ON_FILES = { store: FILES, words: [] } as const;

export default async function Simulation() {
  return (
    <SimulationScreen
      opening={await simulationNow(matchesInFiles(), ON_FILES)}
      scopes={SCOPES}
      store={DATABASE}
      memo={{ match: MATCH_VERBS, replay: REPLAY_VERBS }}
      words={ENGINE_WORDS}
      cards={shownCards(cardsOnDisk())}
      startFrom={START_FROM}
      deletePosition={DELETE_POSITION}
    />
  );
}
