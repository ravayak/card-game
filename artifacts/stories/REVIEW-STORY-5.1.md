# Review — STORY 5.1 : La partie vue par un camp

*Relu le 2026-12-13 — **passe 1**.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-13, vérifié à la passe 2

Les **sept** défauts de la passe 1 — 3 majeurs, 4 mineurs — sont traités, le
septième écarté avec une raison que j'ai essayée. **Avant** : la règle « une
carte montrée une seule fois » laissait 0 rouge sur 2989, le filet de recherche
rendait `flat.includes('king') === false`, et quatre textes donnaient la mauvaise
raison à la barrière du compilateur. **Après** : 1 rouge pour la première, 1
rouge pour la seconde, et une sonde de types qui confirme deux barrières
indépendantes — `npm run verify` vert, 92 fichiers · 2989 tests, couverture
100 % (4798/3376/886/4052). Le détail est au bas de ce fichier, *« Passe 2 »*.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le travail est là et il est mesuré : les deux fonctions existent, les quatre
vérifications sont vertes, la couverture est à 100 %, et **les dix brisures
annoncées par le compte rendu se reproduisent toutes, au test près** — je les ai
rejouées une par une. Ce qui ne tient pas : **une règle que le code s'est donnée
n'est tenue par rien** *(une carte montrée une seule fois)*, **la recherche du
secret « dans la vue entière » est aveugle au plateau**, et **la garantie du
compilateur n'est pas celle qui est écrite** dans trois documents à la fois.

---

## Les mesures

Toutes relancées par moi, après avoir vérifié que la base locale tourne
*(`supabase_db_card-game` debout, `.env.local` présent)*.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **92 fichiers · 2989 tests · 0 rouge** *(21 s)* |
| `npm run coverage` | **100 %** — 4798/4798 instructions · 3376/3376 branches · 886/886 fonctions · 4052/4052 lignes |
| `npm run typecheck` | 0 erreur *(dépôt + `apps/web`)* |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run check-cards` | `no problem in 39 cards` |
| `packages/engine/src/match/seen.test.ts` | **28 tests**, comptés au rapport JSON de vitest *(`assertionResults`)* |

**Les quatre chiffres du compte rendu sont exacts**, à l'unité : 92/2989,
4798/3376/886/4052, 39 cartes, 28 tests. Aucune mesure embellie.

⚠️ **Le mot « assertions » du compte rendu désigne des `it`**, pas des `expect` :
il y a 28 tests et davantage d'assertions. C'est de la terminologie, pas une
fausse mesure.

### État du dépôt après la relecture

J'ai cassé huit lignes de `seen.ts` et deux de `spell.ts` pour mesurer, puis
restauré :

```
git diff --shortstat -- . ':!.claude/settings.json'  →  7 files changed, 73 insertions(+), 4 deletions(-)
```

et les trois sommes de contrôle sont celles d'avant mutation *(`seen.ts`
216c6a61…, `spell.ts` fce652ae…, `match.ts` 3eb980ef…)*. **Rien n'est resté
cassé.**

⚠️ **Un huitième fichier est modifié, et ce n'est pas du code** :
`.claude/settings.json` a gagné deux règles d'autorisation *(`cmp`, `cp`)* posées
par le système de permissions pendant ma session. Je n'y touche pas : ce sont les
réglages de l'utilisateur, pas le lot de la story. Hors ce fichier, le compte est
exactement celui annoncé.

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `matchSeenBy` et son test livrés, **100 % de couverture** | ✅ | `packages/engine/src/match/seen.ts` + `seen.test.ts` ; `npm run coverage` à 100 % sur les quatre colonnes |
| `npm run verify` vert — les quatre vérifications | ✅ | les quatre relancées, toutes à zéro |
| Les six décisions du §4 tenues, **chacune par un test nommé** | ⚠️ | A, B, C, F ont chacune leurs tests *(mesurés par brisure : 3, 4, 3+1, 1 rouges)*. D *(spectateur : rien ici)* et E *(le nom)* n'ont rien à tenir, ce qui est normal, mais le critère promet « chacune » |
| `Docs/moteur/reference.md` à jour, ses comptes **mesurés** | ⚠️ | la section 1 bis est écrite et la table des matières corrigée *(les ancres pointent bien sur les titres)* ; mais le titre d'une de ses sous-sections **compte quatre événements là où il y en a cinq** — constat 4 |
| Compte rendu écrit, avec les chiffres et la table des brisures | ✅ | `HANDOVER-STORY-5.1.md` ; dix brisures, **les dix vérifiées ci-dessous** |

### Les dix brisures du compte rendu, rejouées

| La règle cassée | Annoncé | **Obtenu** | Qui s'en aperçoit |
|---|---|---|---|
| la main d'en face est un nombre *(`common` → `mine`)* | 4 | **4** | 4 tests |
| aucune pioche ne descend *(clé `deck` ajoutée à `common`)* | 3 | **3** | 3 tests **et** `tsc` *(TS2353 : `deck` n'existe pas sur `SideSeen`)* |
| la graine n'est pas dans la vue *(`draws` remis)* | 1 | **1** | 1 test ; `typecheck:engine` reste **muet** — l'aveu du compte rendu est exact |
| un objet que l'autre cache sort du plateau *(`!==` → `===`)* | 2 | **2** | 2 tests |
| le plateau de la vue est plié *(`boardInForce` → `match.board`)* | 1 | **1** | 1 test |
| seules les cartes qu'un camp peut connaître *(filtre retiré)* | 4 | **4** | 4 tests |
| ce que ces cartes amènent *(`withWhatTheyBring` non appelée)* | 2 | **2** | 2 tests **et** `tsc` *(TS6133)* |
| une carte jouée entre dans `shown` *(l'ajout retiré)* | 1 | **1** *(suite entière)* | 1 test |
| un refus ne part qu'à celui qui a joué *(`by === side` → `true`)* | 1 | **1** | 1 test |
| la carte piochée n'est pas dite à l'autre *(`event.side === side` → `true`)* | 3 | **3** | 3 tests |

**Aucun écart.** Et la correction que le compte rendu avoue — le test du plateau
plié qui ne tenait rien sans modificateur — est bien faite : avec
`modifiers: [{ change: { does: 'range', by: 1 } … }]`, la brisure est attrapée
*(seen.test.ts:154-162)*.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/engine/src/match/spell.ts:183-185` · `packages/engine/src/match/seen.test.ts:217-220` | **La règle « une carte montrée une seule fois » n'est tenue par rien.** J'ai remplacé le ternaire par un ajout inconditionnel — `{ ...played, shown: [...match.shown, card.id] }` — et relancé **la suite entière** : **0 rouge sur 2989**. Le test qui porte son nom, *« say a card once, however many times it is played »*, ne la joue pas : il fabrique `shown: ['bolt']` à la main et vérifie que `cards` ne porte qu'un `bolt` — ce qui est vrai quoi qu'il y ait dans `shown`, puisque `cardsSeenBy` **filtre `match.cards`** et ne peut pas dupliquer. L'assertion serait encore vraie avec la règle cassée | le commentaire *« Once, never twice »* promet une règle que rien ne garde ; et un test au titre trompeur fait croire qu'elle est tenue. C'est la forme exacte que `build-test-dev-commands.md` appelle « un test qui ment » — une assertion voisine de la règle, pas la règle |
| 2 | 🟠 majeur | `packages/engine/src/match/seen.test.ts:83-85` | **La recherche du secret « dans la vue entière » est aveugle au plateau.** `everything()` passe la vue à `JSON.stringify` ; or `Board` range ses pièces, son terrain et ses objets dans des `ReadonlyMap` *(`board/board.ts:423`)*, que `JSON.stringify` rend **vides**. Mesuré : la chaîne vaut 1291 caractères, le plateau y est `{"unitsBySquare":{},"terrainBySquare":{},"itemsBySquare":{},…}`, et `flat.includes('king')` vaut **`false`** | les deux assertions de recherche *(lignes 98 et 105-111)* et celle de la graine *(141)* ne couvrent en fait que `sides` et `cards`. Elles attrapent bien les fuites qui existent — mesuré, 3 rouges — mais la phrase du compte rendu, *« un secret qui fuit ne fuit pas là où l'on regarde »*, promet une exhaustivité que le filet n'a pas : un secret posé sur une pièce du plateau passerait à travers |
| 3 | 🟠 majeur | `packages/engine/src/match/seen.ts:21-22` · `seen.test.ts:293-299` · `Docs/moteur/reference.md:64` · `.claude/rules/language.md` *(entrée « la partie vue par un camp »)* | **La garantie du compilateur n'est pas celle qui est écrite.** Les quatre endroits disent : *« il lui manque `draws` et `shown`, donc `play(vue, action)` ne compile pas »*. J'ai remis **les deux** dans le type et dans l'objet : `npm run typecheck:engine` reste **vert**, le `@ts-expect-error` n'est pas signalé inutile, et la suite ne rougit que d'**un** test *(celui de la graine)*. Ce qui refuse réellement `play(vue)` est `sides` — `SideSeen` n'a pas de `deck` — et `seenBy`. Deuxième phrase fausse, dans le même bloc : *« the test turns red »* — vitest ne vérifie pas les types *(aucun bloc `typecheck` dans `vitest.config.ts`)*, donc ce qui s'en aperçoit est `npm run typecheck`, jamais `npm test` | la story appelle ça *« la garantie la plus solide de cette story »*. Elle tient, mais **pas par la raison écrite** : quelqu'un qui retirerait `draws` de l'`Omit` en se fiant à ce texte croirait casser une barrière, et ne casserait rien. Une justification qui ne se reproduit pas vaut une justification fausse — et le doute n° 2 du compte rendu donne lui aussi la mauvaise cause *(« parce qu'il manque encore `shown` »)* |
| 4 | 🟡 mineur | `Docs/moteur/reference.md:67` · `.claude/rules/language.md` *(entrée « ce qu'un camp a le droit qu'on lui dise »)* | **« Quatre » là où il y en a cinq.** Le titre dit *« Les quatre événements qu'un camp ne reçoit pas »* et la table qui suit en nomme **cinq** — `drew`, `discarded`, `kept`, `laid`, `refused`. Le glossaire fait pire, dans une seule phrase : *« **Quatre** sont retirés … : `drew`, `discarded`, `kept`, `laid` **et** `refused` »* | un nombre recopié à la main, faux le jour où il est écrit, dans le document de référence du moteur — exactement ce que `doc-du-moteur.md` appelle « faux de la pire façon : il a l'air exact ». Rien ne le vérifie : §8 ne porte pas cette liste |
| 5 | 🟡 mineur | `artifacts/stories/STORY-5.1-….md:82` | **La story se contredit.** Sa table champ par champ écrit `sides[son camp]` → **« tout, sans retrait »**, alors que sa propre décision A, douze lignes plus bas, dit *« Donc un nombre, pour les deux camps »* — et que le code retire bien la pioche au camp qui regarde *(`SideSeen = Omit<…, 'hand' \| 'deck'>`)*. Le code et `reference.md` sont justes ; c'est la ligne de la story qui est fausse | un relecteur suivant lira la table avant les décisions, et croira à une fuite. La story est le plan : une ligne qui dit le contraire de son arbitrage se retourne contre elle |
| 6 | 🟡 mineur | `packages/engine/src/match/seen.ts:66` · `STORY §2` · `HANDOVER` *(« Les écarts »)* | **`seenBy` est un champ de plus que la story n'annonce pas.** Sa table champ par champ ne le liste nulle part, et la table des écarts du compte rendu ne le déclare pas non plus. Il est bien écrit dans `reference.md` et dans le glossaire, et il est testé *(seen.test.ts:132)* — c'est un écart **non déclaré**, pas un champ caché | la règle du dépôt veut qu'un écart soit écrit noir sur blanc. Celui-là est bénin et justifié *(« une vue dit pour qui elle est »)* : il suffit de l'écrire |
| 7 | 🟡 mineur | `packages/engine/src/match/seen.ts:150-170` | **Un `brings` écrit comme une forme rend des cartes de la pioche d'en face.** `withWhatTheyBring` passe **toutes** les cartes de la partie au filtre, donc une carte à moi qui amène « tout ce qui coûte au plus 1 » me fait recevoir les cartes de l'adversaire qui y répondent — ce qui entame la décision B. C'est **déclaré** dans le code et dans le doute n° 3 du compte rendu, et c'est borné aujourd'hui : la seule carte du dépôt qui porte un `brings` le fait **par nom** *(`packages/cards/awaken/3.json`, vérifié)* | rien à faire tant qu'aucune carte n'écrit une forme. Le jour où l'une le fera, il faudra marquer les cartes tirées pour elle — et la ligne du code le dit déjà |

### Les cinq doutes du compte rendu — ce que j'en dis

1. **`Match.shown` se déduit-il ?** Non, et je l'ai mesuré : en retirant l'ajout,
   **un seul** test rougit sur 2989, celui de l'Éclair — la carte part, le
   plateau ne garde rien, les modificateurs non plus. Le champ est justifié.
2. **La graine, tenue par un seul test.** C'est exact, et c'est assez *pour la
   graine* ; ce qui ne va pas est la **raison écrite** à côté — constat 3.
3. **Le `brings` écrit comme une forme** — constat 7, déclaré, borné.
4. **Les cristaux de l'adversaire.** Rien dans le PRD ne les dit secrets, et aux
   échecs la position de l'autre est publique. Ce n'est pas un défaut ; si
   l'utilisateur veut en faire un secret, c'est une décision de jeu, pas une
   correction de relecture.
5. **`byName`.** Une ligne, une question posée une seule fois, commentée comme
   telle. Rien à dire.

---

## Ce qui est bien fait

- **Les dix brisures annoncées se reproduisent toutes, au test près.** C'est la
  première fois que je relis une table de brisures sans en trouver une qui
  s'effondre. Et l'aveu « la graine n'est tenue que par un test, `tsc` reste
  muet » est **exact** : mesuré, `typecheck:engine` passe.
- **Le test du plateau plié a été récrit parce que la mesure l'a imposé**, et le
  compte rendu le raconte au lieu de le taire. C'est la bonne façon de rendre
  compte.
- **Les deux camps sont joués dans les deux sens** *(seen.test.ts:130-135)*, et
  la branche qui compose `sides` en dépend : la brisure `common` → `mine` fait
  bien rougir le test du camp haut.
- **L'Éclair est joué pour de vrai** *(lignes 207-215)* — `consecrate` puis
  `playCard`, la pièce quitte le plateau, `shown` vaut `['bolt']` : la raison
  d'être de `Match.shown` est jouée, pas construite à la main.
- **La citation attribuée au code est vraie** : le commentaire que `seen.ts` cite
  pour justifier le retrait de `laid` existe bien, et il est antérieur à ce lot
  *(`spell.ts:543-544`)*.
- **La correction de la table des matières de `reference.md`** — « vingt-huit
  refus », « quarante événements » — était due : les titres disent trente et
  quarante-huit, et les deux ancres pointent juste.

---

## Ce que je recommande

1. **Tenir la règle du constat 1, ou la retirer.** Soit un test qui joue **deux
   fois la même carte** par `play` et vérifie que `shown` ne la porte qu'une fois
   — et alors la brisure doit rougir —, soit l'ajout inconditionnel et le
   commentaire *« Once, never twice »* supprimé. En l'état, le code promet une
   règle que rien ne garde. **Et le titre du test de `seen.test.ts:217` est à
   récrire** : il annonce la règle de `playCard` et n'en teste aucune part.
2. **Corriger les quatre textes du constat 3** pour qu'ils disent ce qui refuse
   vraiment `play(vue)` — `sides` et `seenBy`, pas `draws` et `shown` — et
   remplacer *« the test turns red »* par **`npm run typecheck`**, qui est ce qui
   s'en aperçoit.
3. **Dire ce que `everything()` ne regarde pas** *(constat 2)*, dans son propre
   commentaire : le plateau n'est pas dans la chaîne, parce que ses cartes de
   pièces sont des `Map`. Le compte rendu doit cesser de promettre une recherche
   exhaustive. *(Et c'est une chose à savoir pour la 5.22 : sérialiser une vue en
   JSON perd le plateau entier.)*
4. **Compter cinq événements** dans `reference.md` et dans le glossaire
   *(constat 4)*.
5. **Corriger la ligne 82 de la story** *(constat 5)* et **déclarer `seenBy`**
   dans la table des champs et dans les écarts du compte rendu *(constat 6)*.

**Aucun défaut bloquant** : les cinq commandes passent, la couverture est à
100 %, et chaque décision de l'utilisateur est tenue par du code et par un test.
Les trois majeurs portent sur ce que le dépôt **affirme** de ses propres
garanties — ce qui, ici, est précisément ce qu'une relecture doit attraper.

**La story ne passe pas DONE à cette passe.** Les trois fichiers gardent leur
statut.

---

# Passe 2 — le 2026-12-13

## Verdict : ✅ CONFORME

**Les sept défauts de la passe 1 sont traités, et les trois majeurs sont
traités par une mesure, pas par une phrase** : la règle du constat 1 est
désormais tenue par un test qui joue la carte **deux fois pour de vrai** *(1
rouge quand on casse la ligne)*, le filet du constat 2 regarde le plateau et
porte une assertion positive qui le prouve *(1 rouge)*, et la garantie du
constat 3 dit maintenant ce que j'ai moi-même mesuré avec ma propre sonde de
types. Aucun défaut neuf.

## Les mesures — toutes relancées par moi

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **92 fichiers · 2989 tests · 0 rouge** |
| `npm run coverage` | **100 %** — 4798/4798 instructions · 3376/3376 branches · 886/886 fonctions · 4052/4052 lignes |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run verify` | **vert**, les quatre d'affilée |
| `npm run check-cards` | `no problem in 39 cards` |
| `packages/engine/src/match/seen.test.ts` | **28 tests**, comptés au rapport JSON de vitest *(`assertionResults`)* |

**Les sept chiffres du compte rendu sont exacts, à l'unité.** Aucune mesure
embellie, pour la seconde passe de suite.

### État du dépôt

```
git diff --shortstat -- . ':!.claude/settings.json'  →  7 files changed, 73 insertions(+), 4 deletions(-)
```

J'ai cassé deux lignes et rendu les trois fichiers touchés à l'octet près
*(`cmp` muet ; `spell.ts` fce652ae…, `seen.ts` 36d591db…, `seen.test.ts`
0544790…)*, et supprimé la sonde de types jetable. **`npm run verify` est repassé
vert après restauration.** Je n'ai pas touché `.claude/settings.json`, qui n'est
pas du lot.

## Les sept défauts de la passe 1

| # | Le défaut | Traité ? | **Ma preuve** |
|---|---|---|---|
| 1 | 🟠 la règle « une carte montrée une seule fois » n'était tenue par rien | ✅ | `seen.test.ts:236-255` joue l'Éclair **deux fois** — deux `bolt` en main, deux ennemis en `f4` et `f5`, `consecrate` puis deux `playCard` — et vérifie que **les deux pièces ont quitté le plateau** *(donc les deux coups ont bien eu lieu)* avant de lire `shown`. J'ai rendu l'ajout de `spell.ts:184-186` inconditionnel : **1 rouge sur 2989**, et c'est ce test-là, nommément — *« the cards a camp is handed say a card once, however many times it is played »*. La règle est tenue par un test, pas par le compilateur |
| 2 | 🟠 le filet de recherche était aveugle au plateau | ✅ | `everything()` *(`seen.test.ts:94-95)`* imprime `renderPosition(view.board)` à côté du JSON, et `seen.test.ts:120` porte l'assertion positive `toContain('king')`. J'ai retiré `renderPosition` du gabarit : **1 rouge**, *« leaves no identifier of its cards anywhere in the view »*. Sans cette assertion, une recherche qui ne trouve rien ne prouverait rien — et c'est elle qui rougit |
| 3 | 🟠 la garantie du compilateur n'était pas celle qui était écrite | ✅ | **Vérifié par ma propre sonde**, dans les deux sens, et elle porte un cas témoin *(voir ci-dessous)*. Les quatre textes disent maintenant la bonne raison, et *« the test turns red »* a disparu : `seen.ts:25`, `seen.test.ts:335-338`, `reference.md:65` et le glossaire disent tous **`npm run typecheck`**, jamais `npm test` |
| 4 | 🟡 « quatre » événements là où il y en a cinq | ✅ | `reference.md:67` — *« Les cinq événements qu'un camp ne reçoit pas »* ; glossaire — *« **Cinq** sont retirés »*. La phrase d'introduction de la story garde « quatre » **à bon droit** : sa table en liste quatre, et le cinquième est déclaré juste après, trouvé en relisant le code |
| 5 | 🟡 la story se contredisait sur `sides[son camp]` | ✅ | `STORY §2`, ligne 82 : *« sa main, écrite en entier — mais pas sa pioche »*, avec la date et la raison du changement. C'est ce que fait `SideSeen = Omit<…, 'hand' \| 'deck'>` |
| 6 | 🟡 `seenBy` était un écart non déclaré | ✅ | déclaré **aux deux endroits** : `STORY §2` ligne 89 *(table champ par champ)* et `HANDOVER` *(table des écarts)*, chacun avec sa raison |
| 7 | 🟡 un `brings` écrit comme une forme rend des cartes de la pioche d'en face | ✅ **écarté** | et **sa raison a été essayée, pas énoncée** : j'ai relu le code qui résout une forme — `packages/simulation/src/card-store.ts:153-157`, `broughtBy` —, et elle est bien résolue **une seule fois, à la distribution**, le résultat entrant dans `match.cards` sans marque. Le bornage est vrai aussi : `grep '"brings"' packages/cards/` ne rend qu'un fichier, `awaken/3.json`, et il nomme sa carte ; `packages/card-text/src/every-card.test.ts:497` épingle `brings` à `['tree']` |

### La sonde de types du constat 3 — ce qu'elle a répondu

Fichier jetable dans `packages/engine/src/match/`, six questions de la forme
`[A] extends [B] ? true : false`, puis `npx tsc -p packages/engine/tsconfig.json`
**à zéro erreur** — donc **les six réponses sont celles écrites ci-dessous**, et
le fichier a été supprimé.

| Ce que j'ai demandé | Réponse |
|---|---|
| `MatchSeen` est-elle un `Match` ? | **non** |
| `MatchSeen` + `draws` rendu | **non** |
| `MatchSeen` + `draws` **et** `shown` rendus — les deux mots du commentaire | **non** |
| `MatchSeen` dont `sides` est réparé, les deux mots toujours manquants | **non** |
| tout réparé — `sides`, `cards`, `draws`, `shown` | **oui** *(cas témoin : sans lui, une sonde qui répondrait « non » à tout ne prouverait rien)* |
| un `SideSeen` est-il un `SideState` ? | **non** |

**Les deux barrières sont donc bien indépendantes, et chacune suffit seule** :
`sides` refuse la vue même quand on lui rend `draws` et `shown` ; l'absence de
ces deux mots la refuse même quand `sides` est réparé. Le texte des quatre
documents dit exactement ça. Et le cas témoin prouve que ma sonde sait
distinguer les deux réponses.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `matchSeenBy` et son test livrés, **100 % de couverture** | ✅ | `seen.ts` + `seen.test.ts` ; `npm run coverage` à 100 % sur les quatre colonnes |
| `npm run verify` vert — les quatre vérifications | ✅ | relancé, code de sortie 0 |
| Les six décisions du §4 tenues, **chacune par un test nommé** | ✅ | A, B, C, F ont chacune leurs tests, mesurés par brisure. D *(le spectateur : rien ici)* et E *(le nom)* **n'ont rien à tenir** — ce n'est pas un manque, et la passe 1 l'avait déjà constaté sans en faire un défaut |
| `Docs/moteur/reference.md` à jour, ses comptes **mesurés** | ✅ | la section 1 bis est écrite, la table des matières pointe juste *(« trente refus », « quarante-huit événements », conformes aux titres)*, et le titre compte désormais **cinq** événements. Les comptes du §8 sont tenus par `scripts/engine-reference.test.ts`, vert |
| Compte rendu écrit, avec les chiffres et la table des brisures | ✅ | `HANDOVER-STORY-5.1.md` ; douze brisures, dont les **deux neuves** de cette passe, rejouées et exactes |

## Constats

**Aucun.** Rien de neuf, et rien qui reste de la passe 1.

*Une seule remarque, qui n'est pas un défaut* : la table « Les fichiers livrés »
du compte rendu écrit encore *« 28 assertions »* là où elle compte des `it`,
alors que la table des mesures a été corrigée en *« 28 tests »*. Le compte rendu
dit lui-même où il a corrigé le mot, et le nombre est juste aux deux endroits —
c'est de la terminologie, pas une fausse mesure, comme la passe 1 l'avait déjà
dit.

## Ce qui est bien fait

- **Les deux brisures neuves se reproduisent au test près**, et chacune rougit
  **nommément** sur le test qui porte le nom de la règle. C'est la demande de
  `build-test-dev-commands.md`, tenue à la lettre.
- **Le constat 1 a été corrigé par la règle, pas par le titre.** Il était plus
  simple de récrire le titre du test ou de supprimer le ternaire ; le
  développeur a choisi de **jouer la carte deux fois** et de garder la règle. Et
  les deux pièces retirées du plateau prouvent que les deux coups ont eu lieu —
  sans elles, un second `playCard` refusé en silence aurait laissé le test vert.
- **Le constat 2 est corrigé avec son propre garde-fou** : une assertion
  positive qui vérifie que le filet regarde bien quelque chose. C'est la
  différence entre un filet et un filet troué, et elle est mesurée.
- **Le constat 3 a été remesuré au lieu d'être recopié.** La raison écrite dans
  les quatre textes est celle que ma sonde a obtenue, et elle est **plus forte**
  que ce que la passe 1 avait trouvé : non seulement `sides` tient seul, mais
  l'absence des deux mots tient seule aussi.
- **Le constat 7 est écarté avec une raison qui a été essayée** — j'ai retrouvé
  la ligne de code qui la fonde — et non avec un *« c'est intenable »*.
- **Aucun statut n'a été touché par le développeur**, et son compte rendu le dit
  en première ligne.

## Ce que je recommande

**Rien à faire.** La story est close ; les trois fichiers passent ✅ **DONE**.

*(Une chose à garder pour la 5.22, déjà écrite dans le commentaire de
`seen.test.ts:86-93` : sérialiser une vue en JSON perd le plateau entier, parce
qu'un `Board` range ses pièces dans des `ReadonlyMap`.)*

## ⚠️ Et une omission de la passe 1, réparée

Ce rapport **ne portait aucune ligne `## Statut`** : `grep -H "^## Statut"
artifacts/stories/*STORY-5.1*.md` ne sortait que deux lignes sur trois, là où la
règle [`story-workflow.md`](../../.claude/rules/story-workflow.md) en exige
trois. Elle est posée en tête de ce fichier, juste sous la date de la passe 1.
