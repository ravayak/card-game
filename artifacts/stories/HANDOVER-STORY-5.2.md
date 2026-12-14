# Compte rendu — STORY 5.2, l'étude Colyseus

## Statut : ✅ **DONE** — le 2026-12-14, clos par la relecture ; remis le 2026-12-14, puis corrigé le même jour à chaque passe, et tous les constats sont traités

*Le développeur n'a touché à aucun statut : c'est la relecture qui a clos, à la passe 9.*

> ⚠️ **Le premier défaut de cette story est à moi, et il est de méthode.** L'étude a été livrée le 2026-12-13 **sans ses fichiers de story** : ni `STORY-5.2`, ni ce compte rendu. Je m'étais appuyé sur le précédent de l'étude Babylon.js, qui **ne porte pas de numéro** dans l'epic, alors que la 5.2 en porte un. L'utilisateur l'a vu le 2026-12-14 — *« ou est la 5.2 dans artifacts/stories/ ? »* — puis : *« mais c'est toi qui a commis une erreur énorme et donc c'est à toi à tout corriger !!?? »*. Les deux fichiers ont donc été écrits **après** le travail, ce qui inverse le cycle de [`story-workflow.md`](../../.claude/rules/story-workflow.md).

---

## En une phrase

Une étude qui tranche ce qui descend du serveur vers les deux navigateurs — **le `Schema` porte ce que l'écran dessine**, ni l'état du moteur recopié ni ses seuls événements —, et un diagramme qui dessine ce qui circule.

## Les fichiers livrés

| Fichier | Son rôle | Lignes |
|---|---|---|
| `artifacts/etudes/etude-colyseus.md` | **neuf** — l'étude : neuf décisions, neuf sections, vingt sources numérotées | **494** *(mesuré le 2026-12-14 après la passe 6 ; c'était 453 à la livraison, et 490 après la passe 2 — les relectures l'ont allongée)* |
| `Docs/architecture/a-match-over-the-network.md` | **neuf** — ce qui circule, en quatre diagrammes mermaid *(demandé par l'utilisateur le 2026-12-13)* | **178** *(mesuré le 2026-12-14 ; c'était 170 à la livraison)* |
| `Docs/colyseus/README.md` | §4 : le client est `@colyseus/sdk` · §9 : la question est tranchée · §10 : les quatre points « à creuser » sont instruits | modifié |
| `Docs/architecture.md` | ADR-09 : le penchant écrit devient la décision prise, et elle est l'inverse | modifié |
| `Docs/babylon/README.md` | §9.6 : la décision de l'utilisateur sur l'animation, et le fait que la file reçoit désormais ses événements du réseau | modifié |
| `artifacts/epics/EPIC-05-ecran-de-jeu.md` | la ligne 5.2 dit ce qui est tranché et ce que ça change dans les stories 5.13, 5.22 et 5.25 | modifié |
| `Docs/architecture/move-flow.md` | renvoie vers le nouveau diagramme · **et une ligne fausse corrigée** : il écrivait que la base est écrite « à la fin de chaque tour », là où l'epic exige une écriture par coup *(story 5.23)* | modifié |
| `.claude/rules/project-structure-module-organization.md` | les trois diagrammes de `Docs/architecture/` sont listés ; deux ne l'étaient pas | modifié |
| `.claude/rules/parler-clair.md` | deux mots interdits de plus, relevés par l'utilisateur ce jour-là | modifié |
| `.claude/rules/language.md` | quatre phrases corrigées, qui employaient une image que l'utilisateur a refusée | modifié |

**Aucun fichier de `packages/` ni d'`apps/` n'est touché.** Cette story ne produit pas de code.

## Les mesures annoncées

Prises le **2026-12-14**, après la dernière modification.

| Commande | Résultat |
|---|---|
| `npm test` | **92 fichiers, 2989 tests, tous verts** |
| `npm run verify` | les quatre muets — `test`, `typecheck`, `typecheck:engine`, `lint` |
| `npx vitest run scripts/documented-paths.test.ts` | **47 assertions vertes** ⚠️ **et elles ne disent rien des documents de ce lot** *(corrigé le 2026-12-14, constat 6)* : ce test lit **cinq fichiers nommés en dur** — `Docs/commandes/README.md`, `Docs/moteur/simulation.md` et trois règles — et il ne vérifie que deux choses, qu'un chemin supprimé n'est nommé que pour dire qu'il est parti, et que les ancres internes d'une page existent. **Il n'ouvre ni l'étude ni le diagramme neuf, et il ne vérifie jamais qu'un chemin cité existe.** Il est ici parce qu'il doit rester vert, pas parce qu'il couvre ce lot |
| les liens markdown des **seize** fichiers touchés | **133 liens locaux, 0 mort** *(remesuré après la passe 6 ; cette ligne a écrit « les dix fichiers » et aucun nombre jusqu'à la passe 5 — constat 35 —, puis 130, un lien avant la correction du 39)* |
| l'analyseur mermaid, sur les deux fichiers touchés | **4 blocs + 1 bloc, les cinq lus sans erreur** |

⚠️ **Et `npm test` a d'abord rendu 38 tests rouges**, parce que la base locale était éteinte : c'est exactement le nombre que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) annonce dans ce cas. `npm run db:start`, et les 2989 repassent.

## Les écarts par rapport à la story

1. **La story et ce compte rendu ont été écrits après le travail** *(l'encadré du haut)*. C'est l'écart principal.
2. **La forme du `Schema` n'est pas décidée** — et c'est voulu, c'est la conclusion même de l'étude : elle appartient à la story 5.13, qui sait ce qu'il faut dessiner.
3. **L'hébergement n'est pas choisi** — l'utilisateur a tranché qu'on n'en choisit pas : la salle tourne en local.

## Ce que j'ai vérifié moi-même, et comment

Chacune de ces mesures a été faite **dans ce dépôt**, le 2026-12-13 :

| Ce que j'ai mesuré | Comment | Résultat |
|---|---|---|
| les versions publiées | `npm view <paquet> version time license` | `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · **`colyseus.js` 0.16.22, dernière publication le 2025-10-22** |
| les champs de `Match` | ⚠️ **un programme jetable qui les imprimait — et c'était la mauvaise méthode** | **15**, lus sur le type *(`match/match.ts`)*. J'avais écrit **14** : imprimer les clés d'une partie **en cours** manque `over?`, l'issue, *« Absent while the match is being played »*. Corrigé le 2026-12-14, constat 39. **Un compte de type se lit sur le type, jamais sur une valeur** |
| ce qu'une partie vue par un camp donne en JSON | `JSON.stringify` sur le retour de `matchSeenBy` | ⚠️ **Le résultat annoncé était faux, refait le 2026-12-14** *(constat 4)*. `JSON.stringify(matchSeenBy(partie, camp))` **lève** — `Do not know how to serialize a BigInt` : le plateau porte **neuf** masques de cases en `bigint`. Avec un remplaçant qui les convertit, le texte fait **1339 caractères**, et **aucune pièce n'y figure** : `unitsBySquare`, `terrainBySquare` et `itemsBySquare` sont des `Map`, qui s'écrivent `{}`. **La conclusion ne change pas** — un miroir de `Match` ne s'écrit pas — mais le chiffre et la manipulation étaient tous deux faux |
| les types exportés par le moteur | lecture de `packages/engine/src/index.ts` et des fichiers qu'il réexporte | **69**, dont **23** unions de mots |
| les branches de `Event` | lecture de `match/event.ts` | **48** |
| une position entière en texte | `renderPosition(parsePosition(texte))` | ⚠️ **Refait le 2026-12-14** *(constat 13)* : les **683 octets** ne se reproduisaient pas, le chiffre dépendant presque entièrement de **la longueur des identifiants d'unités**, que je n'avais pas donnée. Sur 16 pièces, 4 terrains et 2 objets cachés : **338 octets** avec des identifiants courts, **528** avec des identifiants réalistes, et les deux rendent **exactement le même texte** une fois relus. L'étude imprime désormais la position entière, pour qu'on puisse refaire la mesure |
| la notation peut-elle écrire `inForce` ou `exposed` ? | `grep` sur `board/notation.ts` | **non** — zéro occurrence pour le premier, une seule pour le second, dans un commentaire qui dit que ce n'est pas un mot de position |
| ce que les tests et la couverture regardent | lecture de `vitest.config.ts` et du `package.json` de la racine | **`apps/server` n'est dans aucune des deux listes**, et il n'y a pas de `typecheck:server` |
| les blocs mermaid | l'analyseur de `mermaid` lancé sur les fichiers, dans le bac à sable | les cinq passent |

## ⛔ Ce sur quoi je demande à la relecture d'insister

**Une étude ne casse aucun test.** Rien dans le dépôt ne la contredit si elle ment, et c'est tout le risque de cette story.

**Et surtout : une partie des faits de l'étude vient de deux sous-agents, pas de mes mains.** Je leur ai fait lire la documentation et le code source de Colyseus, et le second a **construit une vraie suite de tests** pour mesurer. Je n'ai **pas** refait ces mesures moi-même. Chacune porte sa source numérotée dans l'étude, donc chacune est retrouvable — mais ce sont des lectures d'agent, et elles doivent être traitées comme telles. Ce sont :

- `afterNextPatch: true`, et le `patchRate` à **50 ms** par défaut **[S6]** — **c'est le fait le plus structurant de l'étude**, celui qui impose un drapeau sur tout message descendant ;
- la garde `if (value === previousValue) return;` dans les affectateurs engendrés et dans `MapSchema.set` **[S11]**, d'où « la recopie par identité est gratuite » ;
- `assign()` qui ne descend pas, et `restore()` qui **empile** dans les collections **[S11]** — **non documenté**, lu dans la source ;
- la limite de **63 champs** par `Schema`, refusée à la définition en 0.18 **[S4]** ;
- `sendFullState(client)` à l'arrivée d'un joueur **[S12]**, et *« a full state snapshot »* dans la documentation **[S7]** ;
- `StateView` qui vit dans l'encodeur de l'état et **ne filtre pas les messages** **[S12]** ;
- le message montant borné à **4 Ko** (`maxPayload`) **[S12]** ;
- la démo officielle qui garde sa pioche **hors** de l'état **[S9]** ;
- `onCacheRoom` / `onRestoreRoom` entièrement derrière `if (isDevMode)` **[S8]**, et l'annuaire qui ne garde aucun état **[S13]** ;
- les **six tests verts en 517 ms**, le `EADDRINUSE` sur le port 2568 compté comme *« 1 passed | 1 skipped »* et non comme un échec, et les décorateurs `@type` qui échouent sous esbuild sur un message muet **[S15]** ;
- **tous les prix du §7** — Colyseus Cloud, Hetzner, et les réglages de `nginx` et de PM2.

**Deux autres points où je doute :**

1. **Les versions bougent.** Elles sont datées du 2026-12-13 dans l'étude, mais une story qui s'y fie dans trois semaines lira peut-être autre chose. La correction `colyseus.js` → `@colyseus/sdk`, elle, ne bougera pas : l'ancien paquet est figé.
2. **« Une demi-seconde de coupure ne ferme pas la liaison »** : **je ne l'ai pas mesuré**. ⚠️ **Et cette phrase était fausse dans sa seconde moitié** *(corrigé le 2026-12-14, constat 7)* : j'écrivais ici que la réserve était portée dans les fichiers livrés, et elle ne l'était **nulle part** — `a-match-over-the-network.md` titrait *« Cas 1 — la liaison TIENT (une demi-seconde, un hoquet) »* sans rien de plus. Le document porte maintenant un encadré ⚠️ qui dit que le cas 1 n'est pas mesuré, le chiffre est retiré du titre, et **la story 5.25 doit le mesurer** avec un vrai navigateur et une vraie coupure. *(J'avais d'abord écrit 5.22 ici et à la ligne du constat 7 ; c'est le constat 27 qui l'a corrigé — la reconnexion est la 5.25 —, et le constat 32 a trouvé que je ne l'avais corrigé que dans le document livré, pas dans ces deux lignes-ci.)*

## Ce qui n'a pas été fait

- **Aucun code.** `apps/server` n'existe pas : c'est la story 5.22.
- **Aucune salle n'a été écrite dans ce dépôt.** La suite de tests qui a servi de mesure a été construite **hors du dépôt**, dans le bac à sable de la session, et n'est pas livrée.
- **La reprise après la mort du processus n'est pas écrite** : l'étude dit seulement qu'elle est à nous et comment la faire — un `onCreate` qui relit les coups de la base. C'est la story 5.25.

---

## Les corrections de la passe 1 de relecture — le 2026-12-14

`REVIEW-STORY-5.2.md` a rendu **21 constats : 1 bloquant, 8 majeurs, 12 mineurs**. **Les 21 sont traités, aucun n'est écarté.** Une ligne par constat.

### Le bloquant

| # | Ce qui a changé |
|---|---|
| **1** | **« projeter » et « projection » retirés de l'étude**, aux trois lignes relevées. La règle que ce lot ajoute les interdit, et le lot les employait à trois lignes d'elle. À leur place : la phrase que `parler-clair.md` donne — *« la salle recopie, dans l'état que Colyseus envoie aux deux navigateurs, seulement ce que l'écran a besoin de dessiner »* —, `RECOPIE dans le Schema` dans le dessin, et *« un `Schema` par camp, **recopié** depuis `matchSeenBy` »*. **Vérifié par `grep` sur les dix fichiers du lot** : il ne reste que « un projet », « le projet » et `Vector3.Project`, qui sont autre chose |

### Les huit majeurs

| # | Ce qui a changé |
|---|---|
| **2** | **Le ticket `colyseus/colyseus#341` est fermé depuis le 2020-10-20**, pas ouvert. ⚠️ **Je l'ai revérifié moi-même** — `GET https://api.github.com/repos/colyseus/colyseus/issues/341` → `closed`, `state_reason: completed`, `closed_at: 2020-10-20T21:24:38Z`. Corrigé aux quatre endroits : la décision 8, le §6, le §8 et la source [S16]. **La décision 8 est redite sans lui** : elle tient sur `isDevMode` et sur l'annuaire sans état, les deux vérifiés par la relecture |
| **3** | **La recette officielle existe, et elle est sur la page que l'étude cite.** ⚠️ **Revérifiée moi-même** sur `docs.colyseus.io/faq` : *« How do I persist room data? … Load state in `onCreate()`, save in `onDispose()` »*. L'étude ne revendique plus une avance sur un manque qui n'existe pas : elle dit que **la recette est officielle, qu'elle tient en deux lignes, et qu'elle dit explicitement que c'est à nous**. Le §8 ne dit plus « aucune recette » mais « aucun code public qui l'applique à un **rejeu de coups** », qui est notre cas et qui reste vrai |
| **4** | **La mesure `JSON.stringify` est refaite** *(voir la table des mesures)*. Elle **lève** sur neuf masques `bigint` ; avec un remplaçant, **1339 caractères** et aucune pièce. La ligne du §2 dit maintenant les deux |
| **5** | **Le nom du paquet client est corrigé partout** : `Docs/colyseus/README.md` — la définition, le dessin et son explication —, `EPIC-05:16`, et `.claude/rules/supabase-legend-state-ecalis.md:112`. Les cinq lignes du commentaire français **sont sorties du bloc de code** et sont devenues un encadré ⚠️ au-dessus, ce qui traite le constat 15 du même geste. **Vérifié par `grep`** : les seules mentions de `colyseus.js` qui restent hors archives sont celles qui le nomment **pour dire qu'il est périmé** |
| **6** | **La ligne de mesure est récrite** : elle dit maintenant ce que les 47 assertions couvrent vraiment — cinq fichiers nommés en dur, et pas un de ce lot —, et que la mesure qui vaut pour le lot est celle de la relecture, `0 lien mort` |
| **7** | **La réserve est portée dans le document livré**, en encadré ⚠️, et le chiffre est retiré du titre du cas 1. Le document dit ce qui n'est pas mesuré — *à partir de quand* une coupure ferme la connexion — et charge **la 5.25** de le mesurer *(j'avais écrit 5.22 ; corrigé au constat 27, et dans cette ligne-ci au constat 32)* |
| **8** | **« comme le dépôt le fait déjà pour Babylon » est retiré.** ⚠️ **Revérifié** : `grep -rn babylon --include=package.json` ne rend rien. L'avis de fixer `@colyseus/core` reste, mais il est écrit comme un avis, et la phrase dit en toutes lettres qu'**aucun précédent du dépôt ne l'appuie** |
| **9** | **Le §5 porte un encadré ⚠️ sur sa propre provenance** : ce qui est lu dans l'archive npm, et ce qui est une **observation faite hors du dépôt, sous `vitest@5.1.2`, là où le dépôt résout `4.1.11`** *(vérifié : `npx vitest --version`)*. Et il charge le premier fichier de test de la 5.22 de **refaire les deux pièges pour de bon**, sous le vitest du dépôt |

### Les douze mineurs

| # | Ce qui a changé |
|---|---|
| **10** | La condition **« in development »** de la note 0.18.28 est rétablie, avec sa citation entière, et la phrase dit qu'**en production `DEBUG=colyseus:errors` reste nécessaire** |
| **11** | La plage de versions du §6 va maintenant **jusqu'à 0.18.30**, celle que le §1 annonce installée. **Les deux notes manquantes sont lues et ajoutées** — dont la contrainte de la 0.18.30 : *« Update `@colyseus/schema` to 5.0.51 or later as well »*, satisfaite par la 5.0.53 du §1. ⚠️ **Et la 0.18.28 portait autre chose, que j'avais manqué** : `autoBatchMessages` — tous les messages d'un même battement groupé partent en une seule écriture de socket, **dans cet ordre-là**, ce qui économise du processeur à une salle qui en envoie des centaines. ⚠️ **Ce n'est pas une garantie générale sur l'ordre des messages, et la décision 6 ne s'appuie pas dessus** mais sur `afterNextPatch` — voir le §6 de l'étude et la ligne 33 ci-dessous. *(Cette ligne-ci a gardé jusqu'au 2026-12-14 la phrase que je m'étais moi-même rétractée une heure plus tôt : « qui garantit l'ordre d'envoi … la décision 6 s'appuie dessus ». C'est le constat 33.)* Le titre passe de « trois notes » à **cinq** |
| **12** | Les trois mots de `parler-clair.md` sont remplacés : **« un vrai aller-retour »** → *« les clients envoient vraiment des octets et attendent vraiment la réponse »* · **« un instantané »**, quatre fois → *« la partie entière renvoyée »*, *« aucune copie de l'état en cours de partie »* · **« épinglée »** → *« la version n'est pas fixée »* |
| **13** | La mesure des **683 octets** est refaite et donnée par ses deux bouts, **avec la position imprimée en entier** dans le document |
| **14** | Le dessin de `move-flow.md` perd son `participant J as Journal de la partie (en mémoire du serveur)` et son `S->>J: ajoute le coup` : un coup n'est plus écrit deux fois, et la base porte désormais son vrai nom, `la table match_move` |
| **15** | Traité avec le **5** : les cinq lignes françaises sont sorties du bloc TypeScript. ⚠️ **Et j'ai traduit les trois commentaires qui restaient dans l'exemple** — `/* une unité est apparue */`, `/* le serveur signale un échec */` — ainsi que ses identifiants, qui étaient en français (`unites`, `deplacer`, `de`, `vers`) : c'est du code qu'on recopie, donc il suit [`language.md`](../../.claude/rules/language.md) |
| **16** | **Les quatre « pliée » qui restaient hors de `language.md` sont corrigés** — `Docs/architecture.md:349`, `EPIC-04:67`, `EPIC-04:161`, et **un cinquième que la relecture n'avait pas vu**, `Docs/moteur/reference.md:60`. Et le **« quatre endroits » de la règle est corrigé en « huit »**, avec l'aveu que la ligne du 2026-12-13 comptait les quatre qu'elle venait de faire |
| **17** | L'ADR-09 ne dit plus *« à choisir pendant l'Epic 5 »* : il porte la décision du 2026-12-13 avec les mots de l'utilisateur, et renvoie au §7 de l'étude pour les prix |
| **18** | **La citation est rétablie en entier** dans la story, sans points de suspension |
| **19** | **Les deux décisions de langue du 2026-12-13 entrent dans la table de la story**, avec les mots de l'utilisateur et ce que chacune a changé |
| **20** | *« il ne parlera pas correctement à un serveur 0.18 »* n'est plus écrit comme un fait. L'étude dit maintenant, aux deux endroits, que **je ne l'ai pas essayé**, et que la seule raison prouvée de changer de nom est `@colyseus/testing`, qui exige `@colyseus/sdk` |
| **21** | Rien à corriger : l'écart est déjà déclaré en tête des deux fichiers. Il reste déclaré |

### Ce que la relecture a soulevé et que je ne touche pas

- **`.claude/settings.json`.** La relecture observe qu'il gagne `Bash(cmp:*)` et `Bash(cp:*)`, et demande si c'est l'utilisateur. **Je n'y ai pas touché et je n'y touche pas** : c'est son fichier, il est hors de toute mesure et hors de tout commit. La question lui est posée dans ma réponse.
- **Le cinquième bloc mermaid que la relecture n'a pas pu lire** — `DOMPurify.addHook is not a function` sur les `flowchart`. Elle note elle-même que **les trois `flowchart` déjà commités du dépôt échouent pareil chez elle**, donc c'est son environnement. Chez moi les cinq passent, et c'est ce que la table des mesures dit. ⚠️ **Mais la raison que j'en donnais était fausse** — voir plus bas, « Et mon remède mermaid ne marchait pas » : ce qui fait passer les `flowchart` est `jsdom` posé sur `globalThis`, pas la neutralisation de `DOMPurify` que j'avais mise en avant. La passe 3 l'a confirmé en lisant les blocs du dépôt avec un vrai DOM, sans un échec. ⚠️ **Et le nombre de ces blocs a été dit trois fois, trois fois différemment** — dix, puis onze, puis douze : **il y en a douze**, dans **cinq** fichiers *(`a-match-over-the-network.md` 4 · `Docs/babylon/README.md` 4 · `Docs/colyseus/README.md` 2 · `move-flow.md` 1 · `replaying-a-match.md` 1)*, et **les douze passent**, mesuré le 2026-12-14. **Cinq** sont ceux du lot.

### Trois précisions pour la passe 2, demandées le 2026-12-14

**Les trois fichiers entrés dans le lot depuis la passe 1 — chacun rattaché à son constat, et chacun tient en un mot.** `git diff -U0` le montre :

| Fichier | Son constat | Ce qui change exactement |
|---|---|---|
| `.claude/rules/supabase-legend-state-ecalis.md` | **5** — le nom du paquet client | une ligne, un mot : `colyseus.js` → `@colyseus/sdk` dans la chaîne `SERVEUR (Room.state) → … → game$` |
| `Docs/moteur/reference.md` | **16** — le cinquième « pliée » | une ligne : *« déjà **plié** — `boardInForce` »* → *« le **plateau en vigueur** — `boardInForce` : les caractéristiques de chaque pièce y sont déjà calculées »* |
| `artifacts/epics/EPIC-04-application-et-plateau.md` | **16** | deux lignes : *« y sont déjà pliés »* → *« y sont déjà calculés »*, et *« n'est pas plié par `boardInForce` »* → *« n'est pas intégré au plateau en vigueur »* |

**Aucun changement de fond n'y est glissé** : les quatre lignes sont des reformulations d'une image interdite et d'un nom de paquet, et aucune ne touche une règle de jeu, un chiffre ou une décision.

**Mes deux dépassements de la passe 1, et comment les vérifier.** Ce sont des affirmations qui corrigent la relecture elle-même, donc personne ne les avait encore contrôlées :

| Ce que j'affirme | Comment le refaire |
|---|---|
| la note 0.18.28 porte aussi `autoBatchMessages` | `GET https://api.github.com/repos/colyseus/colyseus/releases?per_page=100`, entrée `@colyseus/core@0.18.30/29/28`. La 0.18.28 l'écrit en premier point, avant celui sur l'exception. ⚠️ **Et j'ai corrigé ma propre phrase en l'écrivant** : j'en avais tiré *« c'est la preuve que Colyseus garantit l'ordre d'envoi »*, ce que la note ne dit pas — elle dit que **le groupement conserve** l'ordre d'un même battement. La décision 6 ne s'appuie pas dessus mais sur `afterNextPatch` |
| un cinquième « pliée », dans `Docs/moteur/reference.md:60` | `git diff -U0 -- Docs/moteur/reference.md` : la ligne retirée commence par *« déjà **plié** »*. La relecture en avait trouvé trois hors de `language.md`, il y en avait quatre |

**Et `.claude/settings.json` est clos.** La session de relecture a répondu que **c'est l'utilisateur qui a ajouté `Bash(cmp:*)` et `Bash(cp:*)`**, à sa demande, pendant la relecture de la story 5.1, pour qu'un relecteur puisse vérifier à l'octet près la restauration d'un fichier qu'il a cassé pour mesurer. `git diff -U0` le confirme : **trois lignes, exactement ces deux autorisations, et rien d'autre**. ⚠️ **Mais la parole d'une session pair n'est pas celle de l'utilisateur** : la question lui reste posée, et le fichier reste hors de toute mesure et de tout commit.

---

## Les corrections de la passe 2 de relecture — le 2026-12-14

`REVIEW-STORY-5.2.md` a rendu **9 constats, numérotés 22 à 30 : 0 bloquant, 1 majeur, 8 mineurs**. **Les 9 sont traités, aucun n'est écarté.** Ils sont tous de la même famille, et la relecture l'a bien nommée : **des lignes que ce lot ajoute et qui contredisent ce que le même lot écrit ailleurs.**

| # | Ce qui a changé |
|---|---|
| **22** 🟠 | **`Docs/colyseus/README.md` §10 ne dit plus que l'hébergement est « à trancher par l'utilisateur ».** Il porte la décision du 2026-12-13, avec les mots de l'utilisateur et le renvoi à l'ADR-09, et les deux voies chiffrées restent nommées « pour le jour où la question se reposera ». ⚠️ **C'est le constat 17 de la passe 1, revenu dans une ligne neuve** : j'avais corrigé l'ADR-09 et laissé la table que j'écrivais au même moment |
| **23** | **Les « 1339 caractères » portent maintenant leur position** — `e1:king@lower/hero d8:queen@upper/hero` — et la phrase dit **pourquoi** le chiffre bouge : les masques s'écrivent en chiffres décimaux, donc la longueur dépend des cases occupées *(1333 à 1345)*. **Refait de mes mains : 1339 exactement sur cette position.** Et la ligne dit ce qui compte vraiment — qu'aucune pièce n'y figure, pas le nombre |
| **24** | **Les « 528 octets » portent leur position, imprimée en entier**, comme celle des 338. **Refait : 528 à l'octet**, et les deux positions sont déjà canoniques, donc l'écrire puis la relire rend exactement le même texte. *(La reconstruction du relecteur donnait 514 parce qu'elle partait du modèle abrégé `a1:archer-lower-1@lower…`, pas de la position réelle — qui est maintenant dans le document.)* |
| **25** | *« l'instantané d'arrivée, celui du retour et la numérotation »* → *« l'envoi de la partie entière à l'arrivée d'un joueur, le même envoi quand il revient, et une numérotation des messages pour s'apercevoir qu'il en manque un »*. La relecture a raison sur le principe : **un mot se corrige partout ou nulle part** |
| **26** | **Le renvoi vers `move-flow.md` ne promet plus un dessin qui n'existe plus** : *« l'envoi de la page par l'hébergeur, le journal, la base »* → *« l'envoi de la page par l'hébergeur, le clic, le moteur, et l'écriture du coup en base »*. C'est ma correction du constat 14 qui avait rendu cette phrase fausse |
| **27** | **La mesure de la coupure est renvoyée à la story 5.25, pas à la 5.22**, et la phrase dit pourquoi : ce qui sépare les deux cas est qu'`allowReconnection` parte ou non, et c'est la 5.25 qui l'écrit. **Sans ça la mesure n'aurait pas eu lieu** — la 5.22 n'écrit pas de quoi la faire |
| **28** | **La réserve du §5 est reportée aux deux endroits où l'affirmation est reprise comme acquise** : la **décision 9** de la réponse courte, et la sortie de test du **§6** — *« Vérifié en le jouant »* devient *« vérifié dans le projet d'essai hors dépôt, sous `vitest@5.1.2` … une observation, pas une mesure que ce dépôt sait refaire »* |
| **29** | **Le remède officiel aux décorateurs est nommé, et vérifié à la source.** ⚠️ **Et la relecture n'en citait que la moitié** : `docs.colyseus.io/faq` porte **deux** entrées là-dessus et demande **deux** réglages — `"experimentalDecorators": true` **et `"useDefineForClassFields": false`**. Le second compte autant : sans lui l'état **ne se synchronise pas**, en silence, ce qui est pire que le `SyntaxError`. Et la même page dit pourquoi la recommandation ne change pas : *« The `schema()` builder does not need any tsconfig flags »* |
| **30** | **Les deux nombres de lignes sont mesurés et datés** : l'étude passe de 453 à **490** *(elle est à **494** depuis la passe 6 ; le nombre vivant est celui de la table des fichiers, en haut)*, le diagramme de 170 à **178**, avec la mention qu'ils ont été allongés par les relectures |

### Et une consigne de travail que j'accepte

La relecture a dû **figer les quinze fichiers à 13:32:29** parce que j'avais modifié l'étude treize secondes avant sa lecture. Elle a raison, et c'est une vraie gêne : **nous écrivons dans le même arbre de travail.** Désormais je n'écris plus rien tant qu'une passe tourne, et je préviens avant de livrer.

### Et mon remède mermaid ne marchait pas

J'avais écrit à la relecture que neutraliser `globalThis.DOMPurify` suffisait. **Elle l'a essayé : ça ne change rien.** Ce qui marche est **`jsdom` posé sur `globalThis` avant l'import de mermaid** — c'est ce que mon script faisait aussi, et j'ai attribué le résultat à la mauvaise ligne. Les cinq blocs du lot sont bien du mermaid valide, mais **la façon de le refaire que je donnais ne le refaisait pas.** Consigné ici pour qu'une passe suivante n'y reperde pas de temps.

### Un mot interdit que je laisse, et pourquoi

`Docs/architecture.md:595` écrit *« `dependencies.test.ts` l'**épingle** »*. C'est un mot de [`parler-clair.md`](../../.claude/rules/parler-clair.md), et ce fichier est dans le lot — **mais pas cette ligne** : je n'y ai touché que pour les constats 16 et 17, à deux endroits. Aucune relecture ne l'a relevé, et l'étendre voudrait dire reprendre un fichier de 600 lignes dans un lot dont la relecture vient de me dire qu'il a déjà grossi deux fois. **Je le signale plutôt que de le corriger en silence**, et il attend la story qui touchera cet ADR.

---

## Les corrections de la passe 3 de relecture — le 2026-12-14

**2 constats, 0 bloquant, 0 majeur. Les deux sont traités.** Et les deux sont **le même motif, pour la quatrième fois** : une nuance portée dans l'étude et pas dans les autres fichiers du lot.

| # | Ce qui a changé |
|---|---|
| **31** | **`Docs/colyseus/README.md` §10 ne dit plus « mesuré » tout court.** La ligne porte maintenant les deux nuances que les constats 28 et 29 avaient portées dans l'étude seulement : la mesure a été prise **hors du dépôt, sous `vitest@5.1.2` là où il résout `4.1.11`**, le projet d'essai n'est pas livré, **le premier fichier de la 5.22 doit revérifier les deux pièges**, et **il existe un second chemin pour les décorateurs** — `experimentalDecorators` **et** `useDefineForClassFields: false`, le second sous peine d'un état qui ne se synchronise pas en silence |
| **32** | **Les deux lignes de ce compte rendu qui chargeaient encore la 5.22 disent la 5.25**, et chacune dit en passant qu'elle a été corrigée et par quel constat. Le document livré, lui, disait déjà 5.25 depuis le constat 27 : c'est **ce fichier-ci** qui était resté en retard |

### ⚠️ Ce que les passes de relecture m'ont appris, et qui vaut d'être écrit

**Le même défaut, une fois par passe, sans exception** — à chaque fois : une correction portée à l'endroit que la relecture pointait, et laissée ailleurs.

| Le constat | Ce qui n'avait pas suivi |
|---|---|
| **5** | le nom du paquet client corrigé **à un endroit sur cinq** — la première occurrence du motif, et je ne l'avais pas comptée |
| **17** | l'ADR-09 laissait une décision ouverte que trois autres fichiers portaient |
| **22** | et la table que j'écrivais au même moment la rouvrait |
| **28** | la réserve du §5 manquait aux deux endroits où l'affirmation est reprise |
| **31** | et elle manquait encore au §10 de `Docs/colyseus/README.md` |
| **32** | la story chargée de la mesure, changée dans le document livré et pas ici |
| **33** | l'affirmation que je m'étais **moi-même** rétractée, gardée dans ce compte rendu |
| **25** | « un instantané » retiré de l'étude, réécrit dans `Docs/colyseus/README.md` par le même lot |
| **35** | le constat 30 corrigé sur deux lignes de la même table, et laissé sur la troisième |

⚠️ **Cette table en a omis deux jusqu'au 2026-12-14** — les constats **5** et **25** —, que ce compte rendu décrivait pourtant lui-même en termes de motif. *C'est le constat 40, et c'est le motif appliqué à la table du motif.*

**La leçon n'est pas « relis mieux ».** C'est : **quand une correction porte sur une affirmation, elle se cherche par `grep` sur tout le lot, pas seulement là où la relecture l'a pointée.** J'ai corrigé l'endroit nommé en laissant les autres, et **chaque passe en a retrouvé un** — y compris la passe qui ne cherchait plus que dans ce compte rendu.

⚠️ **Et cette section a elle-même été prise en faute, deux fois.** Elle disait, au moment où je l'écrivais : *« Les corrections des passes 2 et 3 sont les seules que j'aie vérifiées comme ça — d'où, cette fois, zéro reste. »* **Les deux moitiés étaient fausses**, et le dépôt le dit : les constats 31 et 32 sont nés **dans** les corrections de la passe 2, donc celles-là n'avaient rien vérifié de la sorte ; et « zéro reste » est tombé à la passe 4, par le constat 33 — une ligne de ce compte rendu qui gardait une affirmation que je m'étais rétractée moi-même.

**Donc la bonne façon d'écrire une leçon est de ne rien promettre sur les passes à venir.** Le diagnostic tient — une correction se cherche par `grep` sur tout le lot — et c'est la seule phrase de cette section qui ait survécu à sa propre relecture. ⚠️ **Et même le balayage par `grep` ne suffit pas s'il part d'une liste choisie à la main** : le mien portait sur quatre affirmations, et il laissait dehors la seule que j'avais rétractée, c'est-à-dire précisément celle dont je savais qu'elle était fausse. **La liste à balayer n'est pas celle des constats : c'est celle de tout ce que le lot affirme et qui a changé.**

---

## Les corrections de la passe 4 de relecture — le 2026-12-14

**2 constats, les deux mineurs, les deux dans ce compte rendu et parlant de ce compte rendu.** Les deux sont traités.

| # | Ce qui a changé |
|---|---|
| **33** | **La ligne 127 ne garde plus l'affirmation que je m'étais rétractée.** Elle écrivait *« `autoBatchMessages`, qui garantit l'ordre d'envoi — ajouté, parce que la décision 6 s'appuie dessus »*, **trente-trois lignes au-dessus de ma propre rétractation**, et deux fichiers à côté de l'étude qui dit le contraire. Elle dit maintenant ce que la note dit — l'ordre **à l'intérieur d'un battement groupé**, et une économie de processeur — et que **la décision 6 s'appuie sur `afterNextPatch`**, pas dessus. La phrase rétractée y figure encore, mais **citée, datée, et nommée comme la faute qu'elle est** |
| **34** | **La leçon ne promet plus rien.** Sa dernière phrase disait *« les corrections des passes 2 et 3 sont les seules que j'aie vérifiées comme ça — d'où, cette fois, zéro reste »*, et les deux moitiés étaient fausses : les constats 31 et 32 sont nés **dans** les corrections de la passe 2, et « zéro reste » est tombé au constat 33. La section porte maintenant son propre démenti, et **la règle qu'il fallait écrire** : la liste à balayer n'est pas celle des constats, c'est celle de **tout ce que le lot affirme et qui a changé** |

### Le balayage, refait comme il aurait dû l'être

Pas une liste de quatre affirmations choisies à la main : **seize** `grep`, passés sur les **seize** fichiers touchés. ⚠️ **Et cette phrase a écrit « seize motifs » devant une liste qui n'en énumérait que quatorze** — deux items en groupaient plusieurs. Les seize, un par un, pour qu'on puisse les recompter :

1. le ticket 341 donné comme ouvert · 2. « aucune recette » officielle · 3. Babylon invoqué comme précédent · 4. les 1346 caractères · 5. les 683 octets · 6. `colyseus.js` donné comme le client actuel · 7. l'hébergement « à trancher » · 8. la 5.22 chargée de mesurer la coupure · 9. l'ordre d'envoi « garanti » · 10. « projeter » / « projection » · 11. « un instantané » · 12. « un aller-retour » · 13. les 453 et 170 lignes · 14. le journal de `move-flow.md` · 15. le remède mermaid · 16. « zéro reste » lui-même.

**Tout ce qu'il reste** vit dans `REVIEW-STORY-5.2.md` *(le fichier du relecteur, auquel je ne touche pas)*, dans les entrées de `parler-clair.md` *(qui sont la règle elle-même)*, ou dans une citation explicitement marquée comme rétractée.

**Et le balayage a trouvé une chose de plus, que la relecture n'avait pas relevée** : la ligne 142 affirmait que les cinq blocs mermaid passaient chez moi *« donc c'est son environnement »*, sans dire que **la raison que j'en donnais était fausse**. Elle renvoie désormais à la section où je le reconnais.

### ⚠️ Ce que ces passes disent de ce compte rendu, et pas de l'étude

**Les constats 31, 32, 33 et 34 portent tous sur des lignes que j'ai écrites *pour rendre compte d'une correction*, jamais sur l'étude.** Depuis la passe 3, aucune ligne d'un document livré ne promet plus que le lot ne prouve — c'est la relecture qui l'écrit. Ce qui a continué de céder, c'est **le récit des corrections**, parce que je le rallongeais à chaque passe sans relire ce qu'il disait déjà.

C'est exactement ce que [`story-workflow.md`](../../.claude/rules/story-workflow.md) demande en clôturant une review, et que je n'ai pas fait avant la passe 4 : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent »*.

---

## Les corrections de la passe 5 de relecture — le 2026-12-14

**3 constats, les trois mineurs, les trois des nombres recopiés dans ce compte rendu.** Les trois sont traités — **et le balayage demandé en a trouvé un quatrième que le rapport ne nommait pas.**

| # | Ce qui a changé |
|---|---|
| **35** | **« les dix fichiers du lot » → « les seize fichiers touchés », et la mesure est écrite : à cette passe-là, 130 liens locaux, 0 mort** *(il a monté depuis — **le nombre vivant est celui de la table des mesures, en haut**, et c'est le seul endroit où il s'écrit)*. La ligne n'en portait aucune. ⚠️ **C'est le constat 30 corrigé sur deux lignes de cette table et laissé sur la troisième** — le motif, encore |
| **36** | **« seize motifs » devant une liste qui n'en énumérait que quatorze.** Les seize `grep` que j'ai réellement lancés sont maintenant **numérotés un par un**, pour qu'on puisse les recompter. Deux items en groupaient plusieurs : « les quatre mots interdits » et « les 453 et 170 lignes » |
| **37** | **Les titres ne comptent plus les passes** — ils périmaient à chaque passage. *« Ce que quatre passes m'ont appris »* → *« Ce que les passes de relecture m'ont appris »*, et de même pour l'autre. Et *« Trente-deux constats, et le même défaut quatre fois »* devient **une table nommant les sept occurrences** du motif, 17 · 22 · 28 · 31 · 32 · 33 · 35, sans aucun total qui se périme |
| **+1** | **Trouvé par le balayage, pas par le rapport** : le nombre de blocs mermaid du dépôt a été dit **trois fois, trois fois différemment** — dix, onze, douze. **Il y en a douze, dans cinq fichiers**, et les douze passent : mesuré, fichier par fichier, et le détail est écrit à côté du nombre |

### Les nombres de ce compte rendu, recomptés — le 2026-12-14

Pas les trois que le rapport nomme : **tous**, parce que les cinq passes ont montré qu'un nombre corrigé reste faux deux lignes plus loin.

| Ce que ce compte rendu écrit | Mesuré | Comment |
|---|---|---|
| **16** fichiers touchés | ✅ | `git status --porcelain` — 11 modifiés + 5 neufs, `.claude/settings.json` exclu et non compté |
| **133** liens locaux, **0** mort | ✅ | lecteur de liens sur les seize, **remesuré en dernier à chaque passe** — 130, puis 131 après le constat 39, puis 133 : chacune de mes corrections en ajoute, puisqu'elles renvoient aux fichiers qu'elles nomment |
| **494** lignes d'étude, **178** du diagramme | ✅ | `wc -l`, **remesuré après la passe 6** : le constat 39 a ajouté quatre lignes à l'étude, et ce nombre était à 490 |
| **9** décisions, **9** sections, **20** sources | ✅ | ⚠️ **la première commande que cette ligne donnait rendait 18, pas 9** *(constat 38)* : `grep -cE '^[0-9]\. \*\*'` compte **deux** listes de neuf, les décisions **et** les neuf points du §8. Il faut borner la lecture : `sed -n '/^## La réponse courte/,/^## 1\./p' … \| grep -cE '^[0-9]+\. \*\*'` → **9**, et le même `sed` sur `/^## 8\./,/^## 9\./` → **9** aussi. Les deux autres commandes, `'^## [0-9]\.'` et `'^\| \*\*\[S'`, rendent bien 9 et 20 |
| **8** majeurs et **12** mineurs à la passe 1 | ✅ | les tables de ce fichier en portent 8 et 12, et le rapport numérote 2-9 et 10-21 |
| le nombre de constats par passe | — | ⛔ **Cette ligne ne porte plus de total.** Elle écrivait « 9 à la passe 2, 2 à la 3, 2 à la 4, 3 à la 5 — **37** en tout dans le rapport », et ce total **comptait la relecture depuis l'intérieur du fichier relu** : il redevenait faux à chaque passage, et il l'était *(41, pas 37)*. **Le compte des constats vit dans [`REVIEW-STORY-5.2.md`](./REVIEW-STORY-5.2.md), qui est le seul fichier en mesure de le tenir** — chaque passe y numérote les siens à la suite, sans trou. *(Constat 42.)* |
| **16** `grep` au balayage | ✅ | les seize sont maintenant numérotés dans la liste |
| **12** blocs mermaid au dépôt, **5** du lot | ✅ | corrigé ici même : il était écrit dix, puis onze |
| **92** fichiers, **2989** tests · **47** assertions | ✅ | relancés après la dernière modification |
| **15** champs de `Match` · **69** types · **23** unions · **48** événements | ✅ | les trois derniers inchangés depuis la livraison, refaits deux fois par la relecture. **Le premier était faux à 14** jusqu'au 2026-12-14 *(constat 39)* : `sed -n '233,325p' packages/engine/src/match/match.ts` et compter les champs du type, **pas** imprimer les clés d'une valeur |
| **1339** caractères · **338** et **528** octets | ✅ | refaits à la passe 2, et **les positions sont imprimées dans l'étude** |
| **9** masques `bigint` · **8** endroits « pliée » · **5** notes de version | ✅ | les trois vérifiés par la relecture, et le premier contre son propre compte de sept |

#### Et les nombres qui ne viennent pas de ce dépôt

⚠️ **La table ci-dessus s'intitulait « **tous** les nombres », et ce n'était pas tous** *(constat 41)*. Elle laissait dehors ceux qui se lisent **ailleurs** — chez npm, dans la source de Colyseus, dans sa documentation. Ils sont d'une autre nature : **aucune commande de ce dépôt ne les mesure**, et c'est pour ça qu'ils portent chacun une source numérotée dans l'étude.

| Le nombre | Où il se revérifie | État le 2026-12-14 |
|---|---|---|
| les **six** versions — `colyseus` 0.18.12 · `@colyseus/core` 0.18.30 · `@colyseus/schema` 5.0.53 · `@colyseus/testing` 0.18.6 · `@colyseus/sdk` 0.18.10 · `colyseus.js` 0.16.22 | `npm view <paquet> version time` **[S14]** | ✅ **les six encore exactes**, relancées par la relecture |
| **50 ms** de `patchRate` | `src/Room.ts:57`, archive npm **[S6]** **[S12]** | ✅ vérifié deux fois par la relecture |
| **63** champs par `Schema` | `src/Metadata.ts:18` et `:162` **[S4]** | ✅ idem |
| **4 Ko** de message montant | `WebSocketTransport.ts:96` **[S12]** | ✅ idem |
| **517 ms** pour six tests | ⛔ **nulle part** — projet d'essai hors dépôt, non livré, sous `vitest@5.1.2` | ⚠️ **irreproductible, et le §5 le dit** |
| **38** tests rouges base éteinte | `.claude/rules/build-test-dev-commands.md` | ✅ le nombre que la règle annonce |

**C'est le seul endroit de ce compte rendu où un nombre ne peut pas être remesuré ici** : les 517 ms. Les autres se refont, mais par une commande qui sort du dépôt.

### Les deux règles que j'en tire pour la story suivante

1. **Un nombre écrit dans un compte rendu se mesure par une commande, à chaque passe, pas une fois.** Les trois constats de la passe 5 sont trois nombres qui étaient **justes le jour où je les ai tapés**.
2. **Un compte de type se lit sur le type, jamais en imprimant les clés d'une valeur.** C'est le constat 39, et c'est le seul de ces six passes qui ait rouvert un document livré : `Match` porte **quinze** champs, et une partie en cours n'en montre que quatorze parce que `over?` est absent tant qu'elle n'est pas finie. **Cinq passes ont relu ce nombre sans le comparer au type.**

---

## Les corrections de la passe 6 de relecture — le 2026-12-14

**4 constats, les quatre mineurs. Les quatre sont corrigés — y compris les deux que la relecture proposait d'écarter.**

| # | Ce qui a changé |
|---|---|
| **38** | **La seule ligne de la table des nombres dont la commande ne rendait pas le nombre.** `grep -cE '^[0-9]\. \*\*'` rend **18**, parce qu'il compte **deux** listes de neuf — les décisions et les neuf points du §8. La ligne donne maintenant la commande qui rend 9 : la même, bornée par un `sed` sur la section |
| **39** | ⛔ **`Match` porte QUINZE champs, pas quatorze** — et c'est le seul constat de ces six passes qui rouvre un document livré. ⚠️ **Vérifié de mes mains** : `packages/engine/src/match/match.ts` en porte quinze, le quinzième étant `over?`, *« Absent while the match is being played »*. **Ma mesure était un programme qui imprimait les clés d'une partie en cours** — donc elle ne pouvait pas voir un champ facultatif absent, et je l'ai écrite comme un fait sur le type. Corrigé dans l'étude §2 et aux deux endroits de ce compte rendu. **La conclusion ne bouge pas** : l'issue descend comme événement, décision 5 |
| **40** | **La table des occurrences du motif en omettait deux** — les constats **5** *(le nom du paquet corrigé à un endroit sur cinq, donc la **première** occurrence)* et **25** *(« un instantané » retiré de l'étude, réécrit dans le README par le même lot)*. Les deux sont ajoutés, et la table en porte **neuf**. *C'est le motif appliqué à la table du motif.* |
| **41** | **« Tous les nombres » n'était pas tous.** Le titre dit maintenant « Les nombres », et **une seconde table porte ceux qui ne viennent pas de ce dépôt** — les six versions, les 50 ms, les 63 champs, les 4 Ko, les 517 ms, les 38 tests rouges — chacun avec **où il se revérifie** et son état ce jour. Elle nomme aussi le seul nombre de tout ce lot qui est **irreproductible** : les 517 ms, pris dans un projet d'essai non livré |

### ⚠️ Pourquoi je n'ai écarté ni 40 ni 41, que la relecture proposait d'écarter

**Parce que les corriger coûtait moins cher que d'écrire une raison défendable de ne pas le faire.** Deux lignes de table pour le 40, une table de six lignes pour le 41. [`story-workflow.md`](../../.claude/rules/story-workflow.md) le dit : *« L'essai passe avant le motif. Si l'essai prend moins de temps que la phrase qui l'évite, la phrase n'a aucune raison d'exister. »*

**Et le 41 valait mieux qu'un écartement**, parce qu'il y avait une vraie distinction à écrire et pas seulement des nombres à ajouter : ceux-là ne se mesurent pas ici, ils se lisent chez npm et dans la source de Colyseus. Les mettre dans la même table aurait laissé croire qu'une commande du dépôt les vérifie. **Les séparer dit quelque chose ; les ajouter n'aurait rien dit.**

### Et une précision de la relecture que j'accepte contre moi-même

J'avais annoncé que le nombre de blocs mermaid avait été dit *« trois fois, trois fois différemment »*. **La relecture corrige : deux de ces trois nombres étaient justes dans leur périmètre** — 12 pour le dépôt, 11 pour les fichiers du lot. **Seul le « dix » était une erreur.** C'est elle qui a raison, et mon « quatrième défaut » était donc un tiers de défaut.

---

## La correction de la passe 7 de relecture — le 2026-12-14

**1 constat, mineur. Traité — et le balayage en a trouvé un second du même mal, que le rapport ne nommait pas.**

| # | Ce qui a changé |
|---|---|
| **42** | ⛔ **Le total « 37 en tout dans le rapport » est retiré, pas corrigé.** La relecture a raison sur le remède : l'écrire à 41 le re-périmerait au passage suivant. **Ce nombre comptait la relecture depuis l'intérieur du fichier relu** — il ne pouvait pas être juste plus d'une passe. Le compte des constats vit désormais **uniquement** dans `REVIEW-STORY-5.2.md`, qui les numérote à la suite et est le seul fichier en mesure de le tenir |
| **+1** | **Trouvé par le balayage** : **la légende du statut souffrait exactement du même mal**, dans les deux fichiers. Elle écrivait « six passes de relecture reçues, leurs 41 constats traités » — deux nombres qui comptent la relecture depuis le fichier relu, et que je réécrivais à la main à chaque passe *(sept fois)*. Les deux légendes disent maintenant **« tous les constats de la relecture sont traités »**, et renvoient au rapport pour le compte. ⚠️ **L'emoji 🔨 EN COURS n'a pas bougé** : seule la phrase qui le suit a changé |

## La correction de la passe 8 de relecture — le 2026-12-14

**1 constat, mineur. Traité, et rien d'autre : la relecture a demandé une clôture bornée à cette seule phrase.**

| # | Ce qui a changé |
|---|---|
| **43** | **La règle « un fichier ne compte pas ce qui lui arrive » rangeait deux défauts sous un remède qui n'est pas le leur**, et omettait celui qui l'illustre le mieux. L'énumération passe de *30, 35, 37, 38, 41, 42* à **30, 35, 37, 40, 42**, et un encadré dit pourquoi chacun des trois a bougé. ⚠️ **Vérifié contre les tables de ce compte rendu, pas de mémoire** : le 38 y est écrit *« le nombre écrit est juste, la commande non »*, le 41 *« “tous les nombres” n'était pas tous »* — un titre, aucun nombre — et le 40 *« c'est le motif appliqué à la table du motif »*. **Le relecteur a raison de l'écrire plutôt que de le passer** : c'est le seul paragraphe du lot destiné à resservir aux stories suivantes |

⚠️ **Et la correction elle-même a failli reproduire le défaut qu'elle décrit** : ma première rédaction renvoyait à *« quinze lignes plus haut »*, un nombre sur ce fichier, qu'une ligne ajoutée aurait faussé. Il renvoie maintenant à la **table de la passe 6**, qui ne se périme pas.

**Deux imprécisions que la relecture a trouvées et qu'elle ne compte pas comme des défauts**, consignées ici pour qu'elles ne se reperdent pas : la phrase de la passe 7 dit que les deux légendes « renvoient au rapport » alors que seule celle de la story le fait — le défaut visé, lui, a bien disparu des deux ; et **133** est écrit à deux endroits, ce qui est la raison d'être de la seconde table des nombres, et les deux disent 133.

---

### La règle que ces sept passes ont fini par dégager

> **Un fichier ne compte pas ce qui lui arrive.**

Les constats **30, 35, 37, 40 et 42** sont tous la même chose : un nombre écrit dans ce compte rendu **à propos du processus qui le relit**. Chacun était juste le jour où je l'ai tapé, chacun s'est périmé à la passe suivante, et chacun m'a demandé une correction qui en périmait un autre.

⚠️ **Cette liste en a nommé deux qui n'en sont pas, et oublié celui qui l'était le plus** *(constat 43, passe 8)*. Le **38** ne s'est jamais périmé — son nombre était juste, c'est la commande écrite à côté qui en rendait un autre ; le **41** ne porte aucun nombre, c'est un titre de table qui se disait exhaustif. Et le **40** est le motif à l'état pur — la table du motif ne comptait pas toutes ses propres occurrences —, au point que ce compte rendu l'écrit lui-même, dans la table de la passe 6 : *« C'est le motif appliqué à la table du motif. »* **Ranger deux défauts sous un remède qui n'est pas le leur fausse le seul paragraphe de ce lot qui soit écrit pour resservir.**

**Le remède n'est pas de mieux les tenir à jour, c'est de ne pas les écrire.** Un compte de passes, un total de constats, un nombre de lignes du fichier qui le porte : ils appartiennent au fichier qui les observe de l'extérieur, jamais à celui qui les subit. Les nombres qui restent ici sont ceux que **le dépôt** peut mesurer — les tests, les liens, les champs d'un type —, et chacun porte sa commande.
