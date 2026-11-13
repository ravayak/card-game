/**
 * **Quelle langue les écrans lisent les cartes dans** — story 4.1.6.1.
 *
 * ⚠️ **Le paquet ne choisit jamais.** `cardText(carte, langue)` exige sa
 * langue, et `languageCalled(code)` rend `undefined` quand il ne la trouve
 * pas : c'est l'appelant qui décide, et l'appelant c'est l'écran. Ce fichier
 * est cette décision, et rien d'autre.
 *
 * ## ⚠️ La simulation n'est pas le jeu
 *
 * *Tranché par l'utilisateur le 2026-11-12 :*
 *
 * > *« On doit différencier la simulation du jeu, où le jeu est identifié par
 * > un compte. On en est à la simulation […] qui reste un outil de test. »*
 *
 * `/simulation` et `/cards` **n'ont pas d'utilisateur** — `needsNoAccount` les
 * laisse passer le proxy exprès. Le choix vit donc dans **le navigateur**, et
 * ce n'est pas une solution d'attente : il n'y aura jamais personne à
 * reconnaître sur ces deux écrans-là. Le jeu, lui, lira la langue **du
 * compte** quand les comptes existeront (Epic 5), en appelant le même lecteur.
 *
 * ## ⚠️ Et une langue de plus est une DONNÉE de plus
 *
 * *« il faut que ce soit modulable, on rajoutera d'autres langues par la
 * suite »* — l'utilisateur, le 2026-11-12.
 *
 * Rien ici n'écrit `fr` ni `en` : la liste offerte **est** `LANGUAGES`, et le
 * nom affiché vient de la plateforme. Inscrire `de.ts` dans `LANGUAGES` fait
 * apparaître le bouton, sans toucher une ligne d'écran — et un test l'exige.
 */
import { type Dictionary, LANGUAGES } from '@card/card-text';

/** Où le navigateur garde le choix. Un seul endroit, lu par les deux écrans. */
export const LANGUAGE_KEPT = 'card-game.language';

/**
 * **La langue de départ** — ✅ confirmé par l'utilisateur le 2026-11-12 :
 * *« Ok pour français langue de départ, je suis français »*.
 */
export const STARTS_IN = 'fr';

/** Une langue telle qu'un bouton la propose : son code, et son nom à elle. */
export type LanguageOffered = {
  readonly code: string;
  readonly says: string;
};

/**
 * **Le nom d'une langue, dans cette langue** — « Français », « English »,
 * « Deutsch ».
 *
 * `Intl.DisplayNames` est dans la plateforme et les connaît toutes : personne
 * n'écrit ces noms, et une langue ajoutée demain se nomme toute seule. La
 * majuscule suit ce que la langue dit d'elle-même, comme les phrases des
 * cartes — le français rend « français », et un bouton veut « Français ».
 */
export function nameOf(language: Dictionary): string {
  // ⚠️ `fallback: 'none'` — sans lui, la plateforme **invente** un nom pour un
  // code qu'elle ne connaît pas (« zz-made-up » devient « Zz (Made, UP) »).
  // On préfère montrer le code tel quel : c'est faux, mais ça se voit.
  const named = new Intl.DisplayNames([language.locale], { type: 'language', fallback: 'none' });
  const said = named.of(language.code) ?? language.code;
  return language.capitalizes ? said.charAt(0).toLocaleUpperCase(language.locale) + said.slice(1) : said;
}

/** Ce que le sélecteur propose : les langues du jeu, et rien qu'elles. */
export function languagesOffered(): readonly LanguageOffered[] {
  return LANGUAGES.map((language) => ({ code: language.code, says: nameOf(language) }));
}

/**
 * **Ce que le navigateur a gardé du dernier passage**, ou `null`.
 *
 * ⚠️ **Ici et pas dans un composant** *(relecture du 2026-11-12, constat 7)* :
 * « un seul choix, qui survit au rechargement » est une **décision**, et ce
 * qui décide vit dans `apps/web/lib/`, qui est mesuré. Dans un `.tsx`, le
 * `catch` ci-dessous était une branche que rien ne jouait.
 *
 * Un navigateur peut refuser son propre stockage — fenêtre privée, cookies
 * bloqués —, et alors on reste dans la langue de départ : un outil ne tombe
 * pas pour un bouton.
 */
export function languageFromBrowser(): string | null {
  try {
    return window.localStorage.getItem(LANGUAGE_KEPT);
  } catch {
    return null;
  }
}

/**
 * **Garder le choix pour le prochain passage**, et pour l'autre écran.
 *
 * Refusé par le navigateur, le choix tient pour cette visite et c'est tout —
 * ce que l'appelant vient de poser dans son état reste juste.
 */
export function keepLanguage(code: string): void {
  try {
    window.localStorage.setItem(LANGUAGE_KEPT, code);
  } catch {
    // Même raison que ci-dessus : rien à rattraper, rien à dire.
  }
}

/**
 * La langue que ce code nomme, ou celle de départ.
 *
 * `kept` est ce que le navigateur a gardé : absent au premier passage, et
 * périmé le jour où une langue est retirée du jeu. Les deux cas rendent la
 * langue de départ plutôt que de laisser un écran sans mots.
 */
export function languageKept(kept: string | null): Dictionary {
  return LANGUAGES.find((language) => language.code === kept) ?? (LANGUAGES.find((language) => language.code === STARTS_IN) as Dictionary);
}
