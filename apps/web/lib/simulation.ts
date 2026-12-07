/**
 * **La simulation, côté serveur** — story 4.1.1.
 *
 * Le navigateur ne parle pas à la base : la clé qui l'ouvre est la clé de
 * service, et elle ne doit jamais partir au navigateur. Donc la page envoie la
 * ligne qu'on a tapée, et ce fichier-ci fait pour elle ce que
 * `scripts/match.ts` fait pour le terminal : il répond, et il garde.
 *
 * ⚠️ *(Récrit le 2026-12-04, constat 48 : le motif écrit était « le navigateur
 * ne lit pas le disque, et les parties sont des fichiers ». La prémisse est
 * fausse depuis la 4.3 — une partie est une ligne de `match` — et c'était elle
 * qui servait de raison à tout le fichier. La conclusion, elle, ne change
 * pas.)*
 *
 * ⚠️ **Il n'écrit aucun verbe et aucune règle.** `answer()` et
 * `replayAnswer()` sont dans `@card/simulation`, et c'est le même code que la
 * ligne de commande appelle, à la lettre. Si une ligne de logique de jeu
 * apparaît ici, la story est ratée.
 *
 * ⚠️ **Il tourne sur le serveur, jamais dans le navigateur** : il touche au
 * disque, par le paquet. La route qui l'appelle est la frontière.
 */
import { randomInt } from 'node:crypto';
import {
  type CardStore,
  type Scope,
  LOCAL,
  SCOPES,
  answer,
  cardStore,
  catalogueOf,
  appendAll,
  RENAME_GAME,
  checkedToKeepAsDemo,
  checkedToRename,
  everyNameTaken,
  checkedToWrite,
  storeChosen,
  contextOnDisk,
  heldInMatch,
  idOfShipped,
  keepCursor,
  namedInLine,
  overStore,
  replayAnswer,
  replayingOnDisk,
  seenOf,
  shippedAsTyped,
  standingOf,
  type HeldInMatch,
  type MatchListed,
  type PositionSeen,
  type Replaying,
  type SavedMatch,
  type Standing,
  type StartStore,
  type StartsInHand,
} from '@card/simulation';
import { type Chosen, type MatchStore, FROM, keptInBase } from '@card/simulation';
import { type LinePlayed, newMatchId } from '@card/match-log';
import type { ScopeLink } from './cards';
import { DEMO_GAME, REPLAY, beginsAMatch } from './simulation-line';

/** Ce que la page reçoit à chaque échange : le texte, et de quoi se redessiner. */
export type Simulation = {
  /** Ce que la commande aurait imprimé — refus compris. */
  readonly text: string;
  /**
   * **Vrai quand la commande n'a pas pu prendre la ligne du tout** — ce qu'elle
   * aurait imprimé sur sa sortie d'erreur, avec un code de sortie 1 : un verbe
   * qu'elle ne connaît pas, une partie qui n'existe pas, un journal abîmé.
   *
   * ⚠️ **Le refus du MOTEUR n'est pas ça.** Jouer `upper endTurn` quand c'est
   * à `lower` sort en 0 au terminal, imprime `refused endTurn by upper: it is
   * not upper to play` suivi du plateau, **et la ligne est enregistrée dans le
   * journal de la partie** — mesuré le 2026-10-25. C'est une réponse, pas une
   * panne, et elle arrive donc dans `text` comme toutes les autres.
   */
  readonly failed: boolean;
  /** Les parties de cet environnement, la plus récente en premier. */
  readonly matches: readonly MatchListed[];
  /**
   * **Les parties que le jeu livre**, par leur nom (4.1.7) — on les rejoue, on
   * n'y joue pas, et la base le refuse par deux déclencheurs.
   *
   * ⚠️ **Deux listes, et jamais un drapeau sur une liste commune.** La page en
   * fait deux cartes ; un drapeau obligerait chaque lecteur à refaire le tri,
   * et le premier qui l'oublierait montrerait les boutons d'écriture sur une
   * partie livrée.
   */
  readonly shipped: readonly MatchListed[];
  /**
   * **Les parties de démonstration** (4.3.3) — marquées depuis la page, dans
   * cet environnement. La carte « Regarder une partie de démonstration » les
   * montre avec celles que le jeu livre : on ne fait que les regarder, les
   * deux. Ce qui les sépare, c'est ce qu'on peut en faire — et chaque ligne
   * le porte, par `MatchListed.demo`.
   */
  readonly demos: readonly MatchListed[];
  /**
   * Les débuts de partie, **résumés** — ce que la page montre au survol. Tout y
   * est compté de leur ligne, rien n'y est écrit, et un début illisible porte
   * la phrase de la commande au lieu de faire tomber la page.
   */
  readonly positions: readonly PositionSeen[];
  /**
   * **Où le rejeu en est** — absent quand aucun n'est ouvert, ce qui est l'état
   * normal. `at === 0` grise *back*, `at === played` grise *next* et *end*.
   */
  readonly replay?: Standing;
  /** La partie que la ligne a créée, s'il y en a une — la page l'ouvre. */
  readonly began?: string;
  /** La partie que la ligne a effacée, s'il y en a une — la page la referme. */
  readonly removed?: string;
  /**
   * **La main et la pioche de chaque camp**, pour la partie dont la dernière
   * ligne a parlé — story 4.1.5. La page en fait des pastilles qu'on clique
   * pour ouvrir la carte.
   *
   * ⚠️ **Elles ne sont JAMAIS cherchées dans le texte imprimé.** Y retrouver
   * `snare` et `bolt` voudrait dire que la page apprenne la forme des phrases
   * du paquet : `bolt` se ferait attraper au milieu d'un refus ou d'un
   * identifiant de pièce, et le jour où une phrase change les pastilles
   * disparaîtraient **en silence**.
   *
   * ⚠️ **Et elles portent le nom de leur partie** : un rejeu ne parle pas de
   * celle que la page a ouverte.
   *
   * Absentes avant qu'une ligne ait été jouée, comme la fenêtre est vide avant
   * qu'une ligne ait été jouée.
   */
  readonly inHand?: HeldInMatch;
  /** Le dossier des parties, pour que la page dise où elles vivent. */
  readonly where: string;
};

/**
 * **L'état de la simulation à l'ouverture, ou la phrase qui dit pourquoi on ne
 * l'a pas** *(4.3, relecture constat 15)*.
 *
 * ⚠️ **La base peut ne pas tourner**, et la page ne doit pas tomber pour
 * autant : elle affiche alors ce que la commande imprimerait — par exemple
 * qu'il manque une variable, ou qu'on ne joint personne.
 *
 * ⚠️ **Elle vit ici, et non dans `page.tsx`.** Une page Next est un point
 * d'entrée : elle ne porte aucune logique, et rien ne la mesure. Ce `catch`
 * est la seule chose qui tient la page debout quand la base est éteinte — donc
 * il lui faut un test, et pour ça il lui faut être dans un fichier mesuré.
 *
 * `open` est passée en argument plutôt qu'appelée ici pour la même raison
 * qu'ailleurs dans ce fichier : un test donne une fonction qui casse, et il
 * n'a besoin ni de base ni d'environnement pour éprouver le repli.
 */
export async function openedOr(
  open: () => Promise<{ store: MatchStore; starts: StartStore; cards: CardStore }>,
  chosen: Chosen,
): Promise<{ opening: Simulation; cards: CardStore }> {
  try {
    const { store, starts, cards } = await open();
    return { opening: await simulationNow(store, starts, chosen, cards), cards };
  } catch (error) {
    // ⚠️ **Et un catalogue vide, pas rien** *(4.4, relecture passe 1, constat
    // 12)* : la page montre les cartes de la même ouverture, donc elle a
    // besoin d'un store même quand la base n'a pas répondu. Sans ça elle
    // relisait la table une seconde fois, par un second client.
    return {
      opening: {
        text: (error as Error).message,
        failed: true,
        matches: [],
        shipped: [],
        demos: [],
        positions: [],
        where: whereMatchesLive(chosen),
      },
      cards: cardStore(catalogueOf([])),
    };
  }
}

/**
 * **Une partie livrée avec le jeu, sous l'identifiant que la base lui donne**
 * — *recette à la main du 2026-12-03, et rien d'autre ne l'a vue.*
 *
 * Une partie livrée a **deux noms qu'on peut taper** : `mate-in-nine`, et
 * l'empreinte que `idOfShipped()` en calcule, qui est sa clé en base. Le
 * signet du rejeu garde **ce qui a été tapé**. La page, elle, compare cet
 * identifiant à la liste des parties livrées, qui ne porte que l'empreinte —
 * donc, ouverte par son nom, la partie du §11 s'affichait *« mate-in-nine ·
 * une des vôtres »*, et par son empreinte *« le mat du §11 du PRD · une
 * partie livrée avec le jeu »*. **La même partie, deux étiquettes, dont une
 * fausse** — et c'est précisément la distinction que la 4.3.1 a construite.
 *
 * ⚠️ **Ici, et pas dans le paquet.** Ce que le terminal imprime suit ce qu'on
 * a tapé, et c'est bien : *« replaying mate-in-nine »* répond à la ligne. La
 * page, elle, ne cherche pas à répéter la ligne — elle **désigne une partie**
 * dans une liste, et il lui faut la clé de cette liste.
 *
 * ⚠️ **Et l'empreinte d'un identifiant qui n'est pas un nom livré ne figure
 * dans aucune liste**, donc une partie à soi traverse sans rien changer.
 */
const asTheBaseKnowsThem = (said: Simulation): Simulation => {
  const real = (id: string): string => {
    const print = idOfShipped(id);
    return said.shipped.some((one) => one.id === print) ? print : id;
  };
  return {
    ...said,
    ...(said.replay === undefined ? {} : { replay: { ...said.replay, id: real(said.replay.id) } }),
    ...(said.inHand === undefined ? {} : { inHand: { ...said.inHand, id: real(said.inHand.id) } }),
  };
};

/**
 * **L'environnement, relu comme le terminal le relit.**
 *
 * Il arrive en un champ — un paramètre de requête, un champ de formulaire —
 * et on le remet en option pour le passer à `storeChosen` : **une seule
 * relecture** pour le terminal et pour la page, donc les deux refusent
 * exactement la même chose — un environnement qu'on ne connaît pas, ou pas
 * d'environnement du tout.
 *
 * ⚠️ **Ici, et plus dans la route** *(4.4, relecture passe 1, constat 4)* :
 * la page des cartes en a besoin elle aussi, et elle écrivait `local` en dur
 * — donc les lignes `prod` que le seed pose n'étaient lues par personne.
 */
export const chosenIn = (scope: string | undefined, words: readonly string[]): Chosen =>
  storeChosen([...(scope === undefined ? [] : ['--scope', scope]), ...words]);

/**
 * L'état de la simulation, sans rien jouer — ce que la page demande en s'ouvrant.
 *
 * ⚠️ **Il ne compte et ne résume plus rien lui-même** (4.1.3). Lire un journal
 * sans lui faire confiance et compter les pièces d'une position sont le métier
 * du paquet, pas celui de l'application : la ligne de commande veut les mêmes
 * réponses.
 */
export async function simulationNow(
  store: MatchStore,
  starts: StartStore,
  chosen: Chosen,
  cards: CardStore,
): Promise<Simulation> {
  // ⚠️ **Le rejeu se lit sur la porte choisie, lui aussi** (4.2.2). Le signet
  // reste un fichier — il n'y en a qu'un, et il ne porte qu'un identifiant —
  // mais **la partie qu'il montre** vit là où le choix dit. Sans ça, ouvrir un
  // rejeu sur une partie de la base n'affichait aucune barre de rejeu : la
  // page allait chercher un fichier qui n'existe pas.
  const replay = standingOf(await replayingOver(store, chosen, cards));
  return asTheBaseKnowsThem({
    text: '',
    failed: false,
    // ⚠️ **Par la porte, pas par le disque** (4.2.2). C'est ce qui fait que
    // choisir la base change ce que la liste déroulante montre — sinon le
    // choix n'aurait d'effet que sur l'écriture, et la page proposerait des
    // parties qu'elle ne sait plus ouvrir.
    matches: [...(await store.listed())].reverse(),
    // **Par leur nom, pas à l'envers** : un nom n'est pas une horloge, donc le
    // plus récent ne veut rien dire ici.
    // **Les parties livrées avec le jeu, et les débuts de partie** — lus en
    // base depuis la 4.3, comme tout le reste. C'est la **migration de seed**
    // qui les y pose, jouée par `npm run db:reset` *(4.3.1)*.
    shipped: [...(await store.shipped())],
    // **Les démonstrations, les plus récentes en premier** — comme vos
    // parties, et pour la même raison : c'est celle qu'on vient de marquer
    // qu'on veut montrer.
    demos: [...(await store.demos())].reverse(),
    positions: [...seenOf(await starts.all())],
    ...(replay === undefined ? {} : { replay }),
    where: whereMatchesLive(chosen),
  });
}

/**
 * **Le contexte d'un rejeu, par la porte choisie.**
 *
 * La partie que le signet montre est chargée avant, parce que `standingOf` et
 * `replayAnswer` sont synchrones — c'est le même pli qu'au terminal.
 */
async function replayingOver(store: MatchStore, chosen: Chosen, cards: CardStore): Promise<Replaying> {
  // ⚠️ **Plus d'exception pour les parties livrées avec le jeu** (4.3) :
  // elles sont en base comme les autres, donc la porte les rend comme les
  // autres. C'est tout ce que « tout en base » voulait dire.
  const disk = replayingOnDisk(cards);
  const on = disk.cursor?.id;
  const named = on;
  const loaded = named === undefined ? undefined : await store.read(named);
  return overStore(chosen, disk, named, loaded);
}

/**
 * **Où les parties vivent, dit à la page** — la base et son environnement, et
 * rien d'autre *(corrigé le 2026-12-04, constat 49 : il annonçait « un
 * dossier, ou la base », et la branche du dossier est morte avec le support
 * fichier à la 4.3 — le corps n'est que `keptInBase(chosen.scope)`)*. La page l'imprime sous la liste, et elle disait « les
 * fichiers » quoi qu'il arrive avant la 4.2.2.
 */
export const whereMatchesLive = (chosen: Chosen): string => keptInBase(chosen.scope);

/**
 * **Une ligne, jouée.**
 *
 * Les mots sont ceux du terminal, à l'identique. Un refus n'est pas une panne :
 * la commande casse par une exception, et on rend son message comme la commande
 * l'imprime sur sa sortie d'erreur.
 */
export async function play(
  store: MatchStore,
  starts: StartStore,
  held: StartsInHand,
  chosen: Chosen,
  cards: CardStore,
): Promise<Simulation> {
  const { words } = chosen;
  const now = await simulationNow(store, starts, chosen, cards);
  if (words.length === 0) return { ...now, text: 'type a line, as in lower endTurn', failed: true };

  try {
    const shipped = (await store.shipped()).map((one) => one.id);
    const done =
      words[0] === REPLAY
        ? await onReplay(store, chosen, cards, words.slice(1))
        : await onMatch(store, starts, held, shipped, chosen, cards, words);
    return asTheBaseKnowsThem({ ...(await simulationNow(store, starts, chosen, cards)), ...done });
  } catch (error) {
    // ⚠️ **Pas de second cas, et c'est voulu.** Tout ce qui est jeté ici est
    // une `Error` : le paquet n'en jette pas d'autre, et `JSON.parse` jette une
    // `SyntaxError`, qui en est une. Un `error instanceof Error ? … : …` ajoute
    // une branche qu'aucun test ne peut atteindre — du code mort, dans un dépôt
    // à 100 %. Et `String(error)` ne ferait pas l'affaire : il rendrait
    // « Error: there is no match called… », là où la commande imprime le
    // message nu, et la page doit répondre **mot pour mot** comme elle.
    return asTheBaseKnowsThem({
      ...now,
      text: (error as Error).message,
      failed: true,
      ...(await stillHeld(store, chosen, cards, words, now)),
    });
  }
}

/**
 * **Ce que le panneau des cartes garde quand la ligne a été refusée** (4.1.5).
 *
 * Une ligne refusée ne change aucune partie : celle dont elle parlait est
 * toujours là, et son panneau n'a aucune raison de clignoter. Sans ça, une
 * faute de frappe l'effaçait jusqu'à la ligne suivante — **trouvé à la recette
 * à la main du 2026-10-30**, en tapant `replay show`, qui veut `show board`.
 *
 * La partie est celle que la ligne nomme, et pour une ligne de rejeu celle que
 * le rejeu montre.
 */
async function stillHeld(
  store: MatchStore,
  chosen: Chosen,
  cards: CardStore,
  words: readonly string[],
  now: Simulation,
): Promise<{ inHand?: HeldInMatch }> {
  // **Et au coup où le rejeu s'est arrêté**, pas à la fin de la partie
  // *(2026-10-31)* : sans `at`, une faute de frappe pendant un rejeu faisait
  // sauter le panneau à la main de la dernière prise de main — treize cartes
  // au lieu de quatre, sous une étiquette juste. Vu contre le serveur.
  const replaying = words[0] === REPLAY ? now.replay : undefined;
  // `play` a déjà rendu la main sur une ligne sans aucun mot, donc il y en a un.
  const id = replaying?.id ?? (words[0] as string);
  // **La partie vient de la base** (4.3) : on la charge, puis on lit sa main.
  // Elle peut ne pas exister — la ligne vient d'être refusée, après tout — et
  // la porte répond alors « rien », sans casser : il n'y a pas de panneau à
  // garder. ⚠️ **Et on n'attrape rien ici** : une base injoignable doit se
  // voir, pas se perdre dans un panneau qui ne s'affiche pas.
  const loaded = await store.read(id);
  const context = overStore(chosen, contextOnDisk(id, randomInt(0, 2 ** 32), cards), id, loaded);
  const inHand = loaded === undefined ? undefined : heldInMatch(id, context, replaying?.at);
  return inHand === undefined ? {} : { inHand };
}

/**
 * **Les mots qui décident sont dans `lib/simulation-line.ts`**, que le composant lit
 * aussi — ce fichier-ci touche au disque, donc le navigateur ne peut pas
 * l'importer. Une liste, deux lecteurs.
 */
export { REPLAY } from './simulation-line';

/**
 * Une ligne de `npm run match`, jouée et gardée.
 *
 * ⚠️ **C'est ici qu'on touche au disque, et nulle part ailleurs.** `answer()`
 * est pure : elle dit ce qu'il faudrait écrire ou effacer, et ces trois lignes
 * le font — exactement comme `scripts/match.ts` les fait de son côté.
 */
async function onMatch(
  store: MatchStore,
  starts: StartStore,
  held: StartsInHand,
  shipped: readonly string[],
  chosen: Chosen,
  cards: CardStore,
  words: readonly string[],
): Promise<{
  text: string;
  began?: string;
  removed?: string;
  inHand?: HeldInMatch;
}> {
  // **L'identifiant d'une partie neuve est un `uuid`**, comme au terminal.
  const now = newMatchId();

  // ⚠️ **La partie ET les débuts de partie sont chargés AVANT `answer()`**,
  // qui est synchrone et doit le rester. Lire la base ne l'est pas.
  const named = namedInLine(words);
  const loaded = named === undefined ? undefined : await store.read(named);
  const disk = contextOnDisk(now, randomInt(0, 2 ** 32), cards);
  const context = {
    ...overStore(chosen, disk, named, loaded),
    // **Les débuts de partie viennent de la base** (4.3), plus d'aucun dossier.
    readPosition: held.read,
    positions: held.names,
    shippedPositions: held.shipped,
  };
  const done = answer(words, context);

  // **La même porte que `scripts/match.ts`, au même endroit** (4.1.7) : avant
  // la première écriture. En oublier une des deux laisserait le défaut
  // silencieux dans la moitié de l'application.
  checkedToWrite(words, done, shippedAsTyped(words, shipped));

  // **Et on ne donne pas à une partie le nom d'une autre** (4.3.4).
  //
  // ⚠️ **Deux requêtes, et seulement pour les deux verbes qui posent un nom**
  // — `rename-game` et `demo-game` *(4.3.3, relecture
  // passe 2, constat 10)*. Ce commentaire disait *« la page a déjà la liste
  // sous la main, donc elle ne redemande rien à la base »* — et c'était vrai
  // tant que `listed()` portait toutes les parties. Depuis que les
  // démonstrations en sont sorties, la liste affichée n'en est plus que la
  // moitié : `everyNameTaken()` lit les deux, sans quoi le refus est aveugle
  // à l'autre moitié. Mesuré sur la vraie base par la relecture.
  const naming = words[1] === RENAME_GAME || words[1] === DEMO_GAME ? await everyNameTaken(store) : [];
  checkedToRename(words, done, naming);
  // **Et `demo-game` pose un nom lui aussi** *(4.3.3, tranché le 2026-12-06)*.
  checkedToKeepAsDemo(words, done, naming);

  // ⚠️ **PAR LA PORTE, comme le terminal** (4.2, relecture du 2026-11-30,
  // constat 4). Avant, cette page écrivait la partie avec `keepMatch` et
  // n'ajoutait **aucun coup au témoin** : une partie commencée au terminal puis
  // continuée ici voyait son témoin décrocher en silence de ses lignes tapées,
  // et le rejeu aurait crié au loup sur une partie saine.
  await keptBy(store, done);
  if (done.removed !== undefined) await store.forget(done.removed);
  if (done.wrote !== undefined) await starts.keep({ name: done.wrote.name, written: done.wrote.written });
  if (done.erased !== undefined) await starts.forget(done.erased);

  // Une partie neuve est celle que la ligne a nommée elle-même : `start-game` et
  // `start-game-from` sont les deux seuls verbes qui en créent une.
  const began = done.match !== undefined && beginsAMatch(words) ? done.match.id : undefined;
  return {
    text: done.text,
    ...(began === undefined ? {} : { began }),
    ...(done.removed === undefined ? {} : { removed: done.removed }),
    ...(done.held === undefined ? {} : { inHand: done.held }),
  };
}

/**
 * **La partie, et les coups qu'elle vient de jouer, gardés par la porte.**
 *
 * ⚠️ **Une fonction à elle, et pas deux `if` dans `onMatch`.** L'outil de
 * couverture comptait **−67** passages dans le `else` d'un `if` pourtant joué
 * cent fois : `v8-to-istanbul` attribue mal les régions d'un `if` qui attend,
 * dans une fonction qui a déjà attendu. Sortir les deux lignes d'ici lui rend
 * une mesure juste — et le fichier se lit mieux.
 */
async function keptBy(
  store: MatchStore,
  done: { readonly match?: SavedMatch | undefined; readonly lines?: readonly LinePlayed[] | undefined },
): Promise<void> {
  if (done.match === undefined) return;
  await store.keep(done.match);
  if (done.lines !== undefined) await appendAll(store, done.match.id, done.lines, new Date().toISOString());
}

/** Une ligne de `npm run replay`, jouée et gardée. */
async function onReplay(
  store: MatchStore,
  chosen: Chosen,
  cards: CardStore,
  words: readonly string[],
): Promise<{ text: string; inHand?: HeldInMatch }> {
  // **La partie que la ligne revoit** : celle que `--from` nomme, sinon celle
  // où le signet en est — chargée avant, pour la même raison que ci-dessus.
  const disk = await replayingOver(store, chosen, cards);
  // ⚠️ **Le seul verbe du rejeu qui NOMME une partie** : `--from`. Les autres
  // repartent du signet.
  const asked = words[0] === FROM ? words[1] : undefined;
  const loaded = asked === undefined ? undefined : await store.read(asked);
  const done = replayAnswer(words, asked === undefined ? disk : overStore(chosen, disk, asked, loaded));
  if (done.cursor !== undefined) keepCursor(done.cursor.id, done.cursor.at);
  // ⚠️ **Toujours une main** *(4.3.1)* : toute ligne du rejeu se lit sur un
  // rejeu ouvert, donc `Replayed.held` n'est plus facultative.
  return { text: done.text, inHand: done.held };
}

/**
 * Ce que les types du paquet nomment, réexportés pour la route et pour la page.
 *
 * ⚠️ **Aucun n'est redéfini ici.** `MatchListed` portait un second nom —
 * `MatchOnTable` — jusqu'au renommage du 2026-10-27 : deux noms pour une
 * partie telle que la liste la montre, alors que `listedMatch` est le seul
 * lecteur et qu'il sert trois appelants, la liste, le compte que `delete-game`
 * imprime, et la page.
 */
export type { HeldInMatch, MatchListed, PositionSeen, SavedMatch, Standing };

/**
 * **L'environnement que la page des cartes ouvre** — story 4.4, *relecture
 * passe 2, bloquant 14*.
 *
 * ⚠️ **Ici, et pas dans le `.tsx`.** La couverture ne mesure pas les `.tsx` ;
 * ce qui décide vit donc dans `apps/web/lib/`, qui est à 100 %. C'est la règle
 * qui a déjà servi deux fois cette semaine.
 *
 * ⚠️ **Et dans CE fichier-ci, pas dans `lib/cards.ts`.** Je l'y avais mise, et
 * le serveur de développement est tombé au premier affichage : *« the chunking
 * context does not support external modules (request: node:fs) »*.
 * `lib/cards.ts` est lu par un composant **client**, donc il ne peut pas
 * importer `@card/simulation`, qui touche au disque. Ce fichier-ci, lui, ne
 * tourne que sur le serveur — c'est écrit en tête.
 *
 * ⚠️ **`local` par défaut, et il le faut.** La page a répondu **500** une
 * journée parce qu'elle passait le paramètre tel quel à la relecture du
 * terminal, qui refuse un environnement absent — *« --scope local or prod is
 * needed: it is never guessed »*. Or **une adresse sans paramètre doit
 * ouvrir quelque chose** : tapée à la main, mise en signet, recopiée d'un
 * compte rendu.
 *
 * *(Cette raison disait « la page d'accueil met `/cards` en lien tout
 * court » jusqu'au 2026-12-07 ; l'accueil porte `?scope=local` depuis les
 * deux liens, et le défaut reste nécessaire pour tous les autres chemins.)*
 *
 * **Pourquoi `local` et pas `prod`** : c'est l'environnement où l'on essaie,
 * jamais celui des vraies données — la même raison qu'`AT_FIRST` sur
 * `/simulation`. Et `?scope=prod` ouvre l'autre, ce qui était tout l'objet du
 * constat 4 : les lignes `prod` que le seed pose sont lisibles.
 *
 * ⚠️ **Un mot inconnu rend une PHRASE, pas un 500** : celle du terminal,
 * mot pour mot, et la page la montre à la place des cartes.
 */
export function cardsScope(asked: string | undefined): { readonly scope: Scope } | { readonly wrong: string } {
  if (asked === undefined) return { scope: LOCAL };
  try {
    return { scope: storeChosen(['--scope', asked]).scope };
  } catch (error) {
    return { wrong: (error as Error).message };
  }
}

/**
 * **Les deux liens que la page des cartes montre** — story 4.4, tranché par
 * l'utilisateur le 2026-12-07 : *« Deux liens en haut »*.
 *
 * **La règle que ça pose** : *une page qui lit un environnement dit lequel, et
 * on en change depuis la page.* `/cards` s'ouvrait sur `local` **sans le
 * dire**, et on n'en changeait qu'en tapant une adresse — donc les lignes
 * `prod` que le seed pose n'étaient lues par personne.
 *
 * ⚠️ **Des liens, pas une liste déroulante** : la page est un composant
 * serveur, et un lien ne demande aucun JavaScript. La liste déroulante de
 * `/simulation`, elle, en a besoin — elle rejoue une ligne à chaque choix.
 *
 * ⚠️ **Et ici, pas dans le `.tsx`** : la couverture ne mesure pas les `.tsx`.
 * Le composant reçoit trois faits par lien et n'a rien à décider.
 */
export const cardsScopes = (active: Scope): readonly ScopeLink[] =>
  SCOPES.map((scope) => ({ scope, href: `/cards?scope=${scope}`, active: scope === active }));
