/**
 * **Ce qu'une partie enregistrée contient** — story 4.2.
 *
 * Aucune dépendance, aucun accès au disque, aucun accès à la base : le serveur
 * Colyseus reprendra ce paquet tel quel.
 */
export { LAST_MILLISECOND, RANDOM_BYTES, matchIdFrom, newMatchId } from './id';
export {
  type Drift,
  type LinePlayed,
  type LineTyped,
  type MoveRecorded,
  checkedToAppend,
  driftOf,
  driftSays,
  moveRecorded,
  nextMoveNumber,
  theyAgree,
  written,
} from './entry';
