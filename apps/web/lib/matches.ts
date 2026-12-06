/**
 * **Ce qu'une ligne de la liste des parties dit** — story 4.3.4.
 *
 * ⛔ **Pourquoi ce fichier existe.** La liste n'affichait qu'un nom, ou qu'un
 * identifiant de trente-six caractères. Deux parties à zéro coup étaient donc
 * indiscernables, et l'utilisateur a conclu — logiquement — qu'un renommage
 * fabriquait un doublon. Il n'en fabriquait pas : le renommage était juste, et
 * c'est la liste qui ne savait pas dire de quelle partie elle parlait.
 *
 * Ce qu'il a écrit ce jour-là est cité dans la story, pas ici — voir
 * `implementation-artifacts/STORY-4.3.4-la-liste-des-parties.md`, « Ce qui ne
 * va pas ». Un commentaire de code ne prouve aucune attribution.
 *
 * ⚠️ **Ici, et pas dans le composant.** La couverture ne mesure pas les
 * `.tsx` ; ce qui décide vit donc dans `apps/web/lib/`, qui est à 100 %.
 *
 * ⚠️ **Et ce fichier n'importe que le type d'une partie listée** : il tourne
 * dans le navigateur, donc il ne peut toucher ni au disque ni à la base.
 */
import type { MatchListed } from '@card/simulation';

/**
 * **Les douze premiers caractères d'un identifiant**, et c'est assez.
 *
 * Un identifiant de partie est un `uuid` de version 7 : ses 48 premiers bits
 * sont **la milliseconde de sa naissance**, donc deux parties ne peuvent pas
 * partager ce début. Trente-six caractères, eux, ne tiennent pas dans une
 * liste.
 */
export const shortId = (id: string): string => id.slice(0, SHORT);

/** Douze caractères et le tiret qui suit : `01a2457b-a4e2`. */
const SHORT = 13;

/**
 * **Quand la partie est née, pour un humain** — `05/12 09:14`.
 *
 * ⚠️ **Sans l'année**, et c'est voulu : la liste sert à reconnaître une partie
 * parmi celles d'hier et d'aujourd'hui, pas à dater une archive. Une date
 * illisible rend la chaîne telle quelle plutôt que `Invalid Date`.
 */
export const bornOn = (iso: string): string => {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return iso;
  const two = (count: number): string => String(count).padStart(2, '0');
  return `${two(at.getDate())}/${two(at.getMonth() + 1)} ${two(at.getHours())}:${two(at.getMinutes())}`;
};

/** Ce qu'une partie montre d'elle-même, en trois morceaux au plus. */
export type MatchRow = {
  /** Son nom libre, s'il en a un. */
  readonly name?: string;
  /** Son identifiant court — **toujours là**, nommée ou pas. */
  readonly id: string;
  /** Sa date de naissance, quand la liste la connaît. */
  readonly born?: string;
  /** Combien de coups elle porte, déjà en français. */
  readonly played: string;
};

/**
 * **La ligne d'une partie.**
 *
 * ✅ **L'identifiant est TOUJOURS là** — tranché par l'utilisateur le
 * 2026-12-05 : *« d'afficher l'uuid en complément de manière optionnel sur une
 * partie renommée »*, et « optionnel » veut dire **en complément du nom**, pas
 * derrière un réglage. C'est lui qu'on recopie pour taper une commande au
 * terminal.
 */
export const rowOf = (one: MatchListed): MatchRow => ({
  ...(one.name === undefined ? {} : { name: one.name }),
  id: shortId(one.id),
  ...(one.born === undefined ? {} : { born: bornOn(one.born) }),
  played: howMany(one.played),
});

/** `0 coup`, `3 coups` — le pluriel se décide ici, pas dans un composant. */
export const howMany = (count: number): string => `${count} ${count === 1 ? 'coup' : 'coups'}`;

/** La ligne, mise bout à bout — ce qu'une liste déroulante peut afficher. */
export const rowSays = (one: MatchListed): string => {
  const row = rowOf(one);
  return [row.name, row.id, row.born, row.played].filter((piece) => piece !== undefined).join(' · ');
};

/**
 * **Ce qu'une suppression groupée efface** — la phrase de la confirmation.
 *
 * ⚠️ **Elle les NOMME**, elle ne les compte pas : « supprimer 3 parties ? »
 * ne dit pas lesquelles, et une case cochée par erreur ne se verrait jamais.
 */
export const aboutToErase = (chosen: readonly MatchListed[]): string =>
  chosen.map((one) => rowSays(one)).join('\n');

/**
 * **`1 partie`, `3 parties`** — le pluriel d'une liste de parties.
 *
 * ⚠️ **Ici, et pas dans le composant** *(relecture du 2026-12-05, constat 5)* :
 * il y vivait, donc hors mesure, et il s'appelait `howMany2` — deux mots pour
 * deux concepts voisins, ce que [`language.md`](../../.claude/rules/language.md)
 * interdit. Son jumeau {@link howMany} compte des **coups**, celui-ci des
 * **parties**, et les deux noms le disent maintenant.
 */
export const howManyMatches = (count: number): string => `${count} partie${count === 1 ? '' : 's'}`;

/**
 * **Comment on appelle une partie à l'écran** — son nom, ou son identifiant
 * court.
 *
 * ⚠️ **Une seule façon de la nommer, et elle est mesurée** *(relecture du
 * 2026-12-05, constat 11)*. Il en existait deux : celle-ci, et un `asClock`
 * qui ne savait lire que l'ancien identifiant d'horloge
 * `2026-10-25T10-00-00-000Z`. Devant un `uuid` de version 7 — le seul que la
 * base produise depuis la 4.2 — il rendait les **trente-six caractères
 * bruts**, donc l'invite et la confirmation d'une suppression montraient
 * l'empreinte entière juste à côté d'une liste qui, elle, l'abrégeait. `asClock`
 * est supprimé.
 */
export const titleOf = (one: MatchListed): string => one.name ?? shortId(one.id);
