import { HERO_CLASSES } from '@card/engine';
import { cardsOpened } from '@card/simulation';
import { CardsIndex } from '@/components/cards';
import { cardsByClass, shownCards } from '@/lib/cards';
import { cardsScope, cardsScopes } from '@/lib/simulation';

/**
 * **L'index des cartes** — story 4.1.5.
 *
 * Les 39 cartes du dépôt, rangées par classe, chacune dans un dépliant qui
 * montre son fichier. C'est la page que l'utilisateur a demandée le 2026-10-28,
 * à côté de `/simulation` : *« un index de toutes les cartes qui s'affichent
 * dans une autre page »*.
 *
 * ⚠️ **Un composant serveur** : il lit le catalogue par `CardStore` et le passe
 * en prop. Le navigateur ne lit aucune carte lui-même, et ne reçoit que des
 * cartes déjà chargées.
 *
 * ⚠️ **Et depuis la 4.4, le catalogue vient de LA BASE**, plus du dossier. La
 * page lit avec la clé de service, comme `/simulation` : c'est ce qui lui
 * permet de rester ouverte sans compte, là où une collection Legend State
 * attendrait une session.
 *
 * ⚠️ **La liste des classes vient du moteur**, jamais retapée : six classes,
 * toutes nommées même sans carte.
 *
 * ⚠️ **Et elle est `force-dynamic` depuis la 4.4** — relecture passe 1,
 * constat 3. Elle ne l'était pas : une carte entre par un déploiement, donc
 * la page se pré-fabriquait. Mais depuis que le catalogue vient de **la
 * base**, se pré-fabriquer veut dire **lire la base au build** — mesuré :
 * `npm run build` rend 1 quand rien n'écoute, avec une erreur de prérendu.
 * Un build ne doit pas dépendre d'une base joignable.
 */
export const dynamic = 'force-dynamic';
export default async function Cards({ searchParams }: { readonly searchParams: Promise<{ scope?: string }> }) {
  // ⚠️ **`?scope=` ouvre l'autre environnement** — relecture passe 1,
  // constat 4 : il était écrit `local` en dur, donc les 42 lignes `prod` que
  // le seed pose n'étaient lues par personne.
  //
  // ⚠️ **Et `local` reste le défaut** — relecture passe 2, bloquant 14 : sans
  // lui la page rendait **500** sur `/cards` tout court, et une adresse sans
  // paramètre doit ouvrir quelque chose. *(L'accueil portait ce lien nu ; il
  // porte `?scope=local` depuis le 2026-12-07, mais un signet, non.)*
  //
  // ⚠️ **Ce qui décide est dans `lib/simulation.ts`**, pas dans `lib/cards.ts`
  // — les deux sont mesurés, mais `lib/cards.ts` est lu par un composant
  // **client**, et y importer `@card/simulation` a fait tomber le serveur au
  // premier affichage. La raison est écrite au-dessus de `cardsScope`.
  const asked = cardsScope((await searchParams).scope);
  if ('wrong' in asked) return <p className="p-6 font-mono text-sm text-destructive">{asked.wrong}</p>;
  const cards = await cardsOpened({ scope: asked.scope, words: [] }, process.env);
  return (
    <CardsIndex sections={cardsByClass(shownCards(cards), HERO_CLASSES)} scopes={cardsScopes(asked.scope)} />
  );
}
