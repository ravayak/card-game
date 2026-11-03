import { HERO_CLASSES } from '@card/engine';
import { cardsOnDisk } from '@card/simulation';
import { CardsIndex } from '@/components/cards';
import { cardsByClass, shownCards } from '@/lib/cards';

/**
 * **L'index des cartes** — story 4.1.5.
 *
 * Les 38 cartes du dépôt, rangées par classe, chacune dans un dépliant qui
 * montre son fichier. C'est la page que l'utilisateur a demandée le 2026-10-28,
 * à côté de `/simulation` : *« un index de toutes les cartes qui s'affichent
 * dans une autre page »*.
 *
 * ⚠️ **Un composant serveur** : il lit le catalogue par `CardStore` et le passe
 * en prop. Le navigateur ne lit aucun fichier, et ne reçoit que des cartes déjà
 * chargées.
 *
 * ⚠️ **La liste des classes vient du moteur**, jamais retapée : six classes,
 * toutes nommées même sans carte.
 *
 * ⚠️ **Et elle n'est pas `force-dynamic`, contrairement à `/simulation`.** Une
 * carte entre par un déploiement, pas pendant une partie — c'est l'arbitrage du
 * store, dans les mots de l'utilisateur le 2026-10-27 : *« Une carte change
 * quand on déploie, pas pendant une partie »*. Donc cette page se pré-fabrique,
 * et il n'y a rien à relire à chaque visite.
 */
export default function Cards() {
  return <CardsIndex sections={cardsByClass(shownCards(cardsOnDisk()), HERO_CLASSES)} />;
}
