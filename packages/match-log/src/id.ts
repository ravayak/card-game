/**
 * **L'identifiant d'une partie** — story 4.2.
 *
 * C'est un UUID de **version 7** : ses six premiers octets sont l'heure de sa
 * naissance, en millisecondes, et le reste est tiré au hasard. Deux
 * conséquences, et ce sont les deux raisons de le choisir :
 *
 * - **deux identifiants nés dans l'ordre se rangent dans cet ordre**, même
 *   comparés comme du texte. La base écrit donc à la fin de son index au lieu
 *   de le fragmenter, et « les dernières parties » se lit sans trier ;
 * - **on retrouve l'heure dans l'identifiant**, sans aller lire la ligne.
 *
 * ## ⚠️ Pourquoi c'est ici et pas dans la base
 *
 * Postgres sait fabriquer un UUID au hasard (`gen_random_uuid()`), mais pas un
 * UUID de version 7 : il faudrait l'extension `pg_uuidv7`, et **elle n'est pas
 * livrée dans l'image Supabase** — mesuré le 2026-11-29, `create extension`
 * répond *« extension "pg_uuidv7" is not available »*. L'`uuidv7()` natif de
 * Postgres n'arrive qu'en version 18, et nous sommes en 17.
 *
 * L'avoir voudrait donc dire fabriquer notre propre image Postgres, et parier
 * qu'elle existe aussi côté hébergé. Quinze lignes ici coûtent moins cher, et
 * c'est déjà le serveur qui crée la partie.
 *
 * ## ⚠️ L'heure et le hasard sont des PARAMÈTRES
 *
 * `matchIdFrom` ne lit ni l'horloge ni le générateur de hasard : on les lui
 * donne. C'est ce qui la rend entièrement vérifiable — un identifiant attendu
 * s'écrit en dur dans un test. `newMatchId` est la seule à toucher à la
 * plateforme, et elle ne fait que ça.
 *
 * C'est la même frontière que dans le moteur, qui reçoit sa graine au lieu de
 * la tirer.
 */

/** Combien d'octets de hasard un identifiant demande. */
export const RANDOM_BYTES = 10;

/** La plus grande milliseconde qui tienne sur les 48 bits réservés à l'heure. */
export const LAST_MILLISECOND = 2 ** 48 - 1;

/** Le numéro de version, dans les quatre bits de poids fort du septième octet. */
const VERSION = 0x70;

/** Les deux bits qui disent « c'est un UUID », dans le neuvième octet. */
const VARIANT = 0x80;

/** Où les tirets tombent dans les trente-deux caractères. */
const DASHES = [8, 13, 18, 23] as const;

const hex = (byte: number): string => byte.toString(16).padStart(2, '0');

/**
 * **L'identifiant d'une partie, à cette heure, avec ce hasard.**
 *
 * Elle refuse une heure ou un hasard qu'elle ne peut pas écrire, plutôt que de
 * rendre un identifiant tronqué : un identifiant faux est pire qu'une erreur,
 * parce qu'il s'écrit en base et qu'on ne s'en aperçoit jamais.
 */
export function matchIdFrom(at: number, random: Uint8Array): string {
  if (!Number.isInteger(at)) throw new Error(`match id needs a whole millisecond, not ${at}`);
  if (at < 0 || at > LAST_MILLISECOND) throw new Error(`match id cannot hold the millisecond ${at}`);
  if (random.length !== RANDOM_BYTES) throw new Error(`match id needs ${RANDOM_BYTES} random bytes, got ${random.length}`);

  const bytes = new Uint8Array(16);

  // Les six premiers octets : l'heure, du poids le plus fort au plus faible.
  // `Math.floor(at / 2 ** 8)` plutôt qu'un décalage de bits : un décalage
  // travaille sur 32 bits en JavaScript, et une milliseconde en demande 48.
  let left = at;
  for (let i = 5; i >= 0; i -= 1) {
    bytes[i] = left % 256;
    left = Math.floor(left / 256);
  }

  // Le septième octet porte la version dans ses quatre bits de poids fort, et
  // du hasard dans les quatre autres.
  bytes[6] = VERSION | ((random[0] as number) & 0x0f);
  bytes[7] = random[1] as number;

  // Le neuvième porte les deux bits de variante, et du hasard dans les six
  // autres.
  bytes[8] = VARIANT | ((random[2] as number) & 0x3f);

  for (let i = 0; i < 7; i += 1) bytes[9 + i] = random[3 + i] as number;

  const written = Array.from(bytes, hex).join('');
  let said = '';
  for (let i = 0; i < written.length; i += 1) {
    if ((DASHES as readonly number[]).includes(said.length)) said += '-';
    said += written[i];
  }
  return said;
}

/**
 * ⚠️ **Il y avait ici un lecteur, `timeOfMatchId`, qui relisait la milliseconde
 * d'un identifiant. Il a été retiré le 2026-11-30 : personne ne l'appelait, et
 * un lecteur que rien ne lit est du code mort** — relecture de la story 4.2,
 * constat 7.
 *
 * Ce qu'il prouvait est prouvé autrement, et mieux : les tests de ce fichier
 * confrontent `matchIdFrom` à des identifiants **écrits en dur**, donc la place
 * de la milliseconde est épinglée sans qu'aucun code du dépôt la relise. Le
 * jour où quelqu'un en aura besoin — pour dater une partie sans ouvrir sa ligne
 * — il se récrit en six lignes.
 */

/**
 * **Un identifiant neuf**, à l'heure qu'il est.
 *
 * ⚠️ **La seule fonction de ce paquet qui touche la plateforme.** `crypto` et
 * `Date` y sont, comme `Math` — ce ne sont pas des dépendances, et c'est ce qui
 * garde ce paquet utilisable au terminal, dans le navigateur et sur le serveur.
 */
export function newMatchId(): string {
  return matchIdFrom(Date.now(), crypto.getRandomValues(new Uint8Array(RANDOM_BYTES)));
}
