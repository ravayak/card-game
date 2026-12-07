import {
  DELETE_POSITION,
  ENGINE_WORDS,
  MATCH_VERBS,
  REPLAY_VERBS,
  SCOPES,
  START_GAME_FROM,
  LOCAL,
  simulationOpened,
} from '@card/simulation';
import { SimulationScreen } from '@/components/simulation/screen';
import { shownCards } from '@/lib/cards';
import { openedOr } from '@/lib/simulation';

/**
 * **La simulation sur une page** — story 4.1.1, refaite à la 4.1.3.
 *
 * Tout ce que `npm run match` et `npm run replay` font, dans le navigateur,
 * avec le même plateau en texte et les mêmes verbes. Elle lit **la même base**
 * que la ligne de commande : une partie commencée au terminal s'ouvre ici, et
 * une partie commencée ici se continue au terminal.
 *
 * ⚠️ **Elle ne marche qu'en local**, et c'est voulu : la base qu'elle sait
 * joindre est celle de la machine.
 *
 * ⚠️ **Jamais pré-fabriquée** : son contenu est l'état de la base au moment où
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
 *
 * ⚠️ **Et elle ne porte aucune logique** *(4.3, relecture constat 15)* : le
 * repli qui tient la page debout quand la base est éteinte est `openedOr`,
 * dans `apps/web/lib/simulation.ts`, qui est mesuré et éprouvé par un test.
 */
export const dynamic = 'force-dynamic';

/** La version du jeu, posée au build — elle est écrite sur toute partie neuve. */
const VERSION = process.env.NEXT_PUBLIC_GAME_VERSION ?? 'unknown';

/**
 * **La page s'ouvre sur `local`** (4.3), l'environnement où l'on essaie —
 * jamais sur celui des vraies parties. Il se change sur l'écran, et chaque
 * requête repart avec celui qu'on a choisi.
 */
const AT_FIRST = { scope: LOCAL, words: [] } as const;

export default async function Simulation() {
  // ⚠️ **Les cartes viennent de la base** *(4.4)*, et la page les ouvre une
  // fois pour les deux usages : le mémo des cartes en main, et ce que la
  // simulation joue. Lue avec la clé de service, comme tout ce que cette
  // page lit — elle passe sans compte.
  // ⚠️ **UNE ouverture, pas deux** *(relecture passe 1, constat 12)* : elle
  // appelait `cardsOpened` en plus, donc la table était lue deux fois par
  // affichage, par deux clients Supabase différents.
  const { opening, cards } = await openedOr(() => simulationOpened(AT_FIRST, process.env, VERSION), AT_FIRST);
  return (
    <SimulationScreen
      opening={opening}
      scopes={SCOPES}
      memo={{ match: MATCH_VERBS, replay: REPLAY_VERBS }}
      words={ENGINE_WORDS}
      cards={shownCards(cards)}
      startFrom={START_GAME_FROM}
      deletePosition={DELETE_POSITION}
    />
  );
}
