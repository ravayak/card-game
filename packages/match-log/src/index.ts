/**
 * **What a recorded match contains** — story 4.2.
 *
 * No dependency, no access to the disk, no access to the database: the
 * Colyseus server will take this package over as it stands.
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
