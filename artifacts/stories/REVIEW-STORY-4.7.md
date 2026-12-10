# Review — STORY 4.7 : Le Cycle recycle les créatures à mana vert

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-10, clos à la **passe 8**

**Huit passes, et il ne restait qu'un mot.** Le dernier mineur — *« neuf »* là où la mesure dit
**sept** — est traité **et la méthode est écrite à côté du chiffre, aux deux endroits** : j'ai refait
le compte moi-même sur `git show HEAD:scripts/match-command.test.ts` et je tombe sur **sept**, par les
mêmes cinq appels. **Aucun fichier de code n'a changé depuis la passe 7** — les quatre empreintes
qu'elle avait relevées sont identiques et seul le compte rendu est plus récent que son rapport —, et
toutes les mesures sont reprises : **2864 / 0 / 87**, **100 %** sur 4645 · 3250 · 854 · 3923, zéro
erreur de types et de style, 39 cartes, 120 tests de base, **zéro partie en base**.

**Avant / après, sur le seul point du lot** : `HANDOVER-STORY-4.7.md` écrivait *« il respecte neuf
fois ailleurs »* à deux lignes ; il écrit **sept**, avec le compte détaillé — quatre tests plus les
trois qui passent par `aStartOfTheMate()`. **Aucun constat sur le code depuis la passe 2.**

*(Passe 7 : 0 · 0 · 1. Passe 6 : 0 · 1 · 0. Passe 5 : 0 · 0 · 1. Passe 4 : 0 · 1 · 0. Passe 3 :
0 · 2 · 2. Passe 2 : 0 · 3 · 3. Passe 1 : 0 · 5 · 6.)*

*Relu le 2026-12-10, huit passes. Les huit rapports se suivent ci-dessous, aucun n'est effacé.*

---

## La passe 1

*Rapport écrit au fur et à mesure de la relecture. Le verdict est en fin de fichier.*

### Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2853** verts / **0** rouge / **87** fichiers — compté par `vitest --reporter=json`, pas par `grep` ✅ conforme |
| `npm test -- --sequence.shuffle.tests --sequence.shuffle.files` | **2853 / 0**, **trois exécutions sur trois** ✅ |
| `npm run coverage` | **100 %** — 4642 instructions · 3250 branches · 852 fonctions · 3921 lignes ✅ les quatre chiffres exacts |
| `npm run typecheck` | **0** ✅ |
| `npm run typecheck:engine` | **0** ✅ |
| `npm run lint` | **0** ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` ✅ |
| `npm run db:reset` | **non lancé** — l'utilisateur travaille en parallèle et un reset emporterait ses parties. `db:test` seul, et la base porte bien les cartes |
| `npm run write-card-seed` (depuis `main`) | **reproductible à l'octet** : `2647ae51f66a7a25a339070b9d32b4fb` avant **et** après · `grep -c "::jsonb"` = **86** = 43 × 2, et 43 est **compté** sur le disque (`find packages/cards -regex '.*/[0-9]+\.json'`) ✅ |
| `git diff --cached` | **vide** ✅ |
| `git diff --stat vitest.config.ts` | **vide** — aucune exclusion neuve de la couverture ✅ |

**Les neuf mesures annoncées par le compte rendu sont exactes**, chiffre pour chiffre.

### Pourquoi l'ordre mélangé passe maintenant

La fuite trouvée à la passe 5 de la story 4.6 — un test qui clique « English » et laisse `'en'`
dans `localStorage` — **est réparée, et elle l'était avant ce lot** : le commit **`b385009`
*« fix(tests): no test depends on what the one before it kept »*** a posé un
`beforeEach(() => { if (typeof localStorage !== 'undefined') localStorage.clear(); })` dans
`vitest.setup.ts`. Ce fichier est **inchangé** dans ce lot (`git status` muet, `git log` le
confirme), donc l'interdit a été respecté : la réparation est antérieure, pas de ce lot.
Et elle tient : trois exécutions mélangées, 2853 verts chacune.

### Le périmètre, confronté au compte rendu

La boucle que le compte rendu de la story 4.6 a écrite, relancée telle quelle, rend **une seule
ligne** : `artifacts/stories/STORY-le-mode-spectateur.md`, qui est écarté par la consigne de
relecture *(fichier de l'utilisateur, apparu pendant la nuit)*. **Aucun fichier modifié n'échappe
au compte rendu.**

J'ai refait le contrôle à côté : la liste des 40 entrées de `git status` est identique à celle
d'avant ma relecture, **plus mon seul rapport**. `diff` entre les deux listes rend une ligne,
`artifacts/stories/REVIEW-STORY-4.7.md`.

| Vérification demandée | Constaté |
|---|---|
| `git diff packages/cards/` ne montre que `cycle/2.json` | ✅ `packages/cards/` ne porte que `classes.test.ts` *(un test)* modifié et `cycle/2.json` **non suivi**. **Aucune carte existante n'est touchée** |
| `grep -rn "creatures-vertes" artifacts/ Docs/ .claude/ packages/ apps/ scripts/` | **une** occurrence, dans `HANDOVER-STORY-4.7.md:82`, qui **explique le renommage** en citant l'ancien nom. Ce n'est pas un renvoi : la phrase dit *« il s'appelait … »*. Pas un défaut |
| le diff de `HANDOVER-STORY-4.6.md` ne porte que le chemin de la 4.7 | ✅ **une seule ligne** changée, le chemin de la story |
| `cycle/1.json` intacte et jouable | ✅ non modifiée · `problemsWith([cycle v1])` rend `[]` · la partie du §11 se rejoue |
| la partie du §11 du PRD se rejoue | ✅ `npm run replay -- --scope local --from mate-in-nine` puis `end` : *« the match is over »*, **aucune dérive signalée** |
| aucune partie laissée en base | ✅ `select count(*) from public.match where scope='local' and not shipped` → **0**. Je n'ai joué que la partie livrée |
| aucun fichier jetable à la racine | ✅ `ls *.tmp.ts` → rien. Le `review47c.tmp.ts` de la tentative perdue n'existe plus |

---

### Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| A — c'est un **sort** : plus d'unité imprimée, ni portée, ni déplacement | ✅ | `cycle/2.json` n'a pas de clé `unit` · la feuille dit `Cycle (cycle) — Sort — 4 cristaux verts` et **aucune étiquette** · un test l'épingle : `expect(…cycle…unit).toBeUndefined()` |
| B — ça **recycle** : une résurrection, pas une copie choisie d'avance | ✅ | joué : un arbre vert meurt sur `c4`, et `summoned` arrive **dans la même réponse** |
| C — **seules les créatures à mana vert** | ✅ | `color: "green"` sur le premier choix · brisure « filtre vert retiré » = **5 rouges**, dont *« does NOT grow a creature that is not green »* |
| D — la zone fait **9 cases** | ✅ | `within: 1` · un test nomme les deux cas : zone sur `b4` → repousse, zone sur `a4` → rien. Brisure `within: 1 → 8` = **4 rouges** |
| E — **tes créatures seulement** | ✅ | `whose: "friend"` · test *« does NOT grow a creature of the other camp, green or not »* |
| F — elle repousse **tout de suite** | ✅ | les événements d'un seul coup : `moved activationsSpent sprung killed triggered summoned`. **Mesuré moi-même**, pas lu |
| G — la carte passe au **vert**, à **4** | ✅ | `cost: { green: 4 }` · `Docs/classes/druid.md` la déplace du Druide blanc au Druide vert |
| `npm test` vert, coverage 100 %, typecheck/lint 0, check-cards, db:test 120 | ✅ | table des mesures ci-dessus |
| la suite passe **en ordre mélangé** | ✅ | trois exécutions sur trois |
| `Docs/moteur/reference.md` porte `like`, `color`, `colors`, `color-green`, et §8 **mesuré** | ✅ | §2 `color-green` · §6 `color?` et `like?` · §8 la dix-huitième liste, tenue par `scripts/engine-reference.test.ts` |
| le glossaire porte **la couleur d'une pièce** | ✅ | trois entrées neuves dans `.claude/rules/language.md` |
| `Docs/classes/druid.md` porte la carte neuve, et dit ce qui a changé | ⚠️ | la carte y est, la rupture est datée et expliquée — **mais la ligne 78 renvoie à une section qui n'existe pas** *(constat 6)* |
| le seed refait, **43 versions**, reproductible | ✅ | 86 lignes `::jsonb`, 43 versions comptées sur le disque, md5 identique après réexécution |
| les deux feuilles refaites, **sans aucun chiffre qui ne soit à lui** | ✅ | les deux feuilles relues : le Cycle ne porte aucune étiquette |
| **les tests attendus** | ⚠️ | **deux de la liste manquent et ne sont pas déclarés** *(constat 3)* |

---

### Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `Docs/commandes/README.md:3024` · `Docs/commandes/README.md:247` · `Docs/commandes/README.md:339` · `scripts/write-card-seed.ts:14` · `.claude/rules/language.md:216` · `packages/card-text/src/text.ts:312` · `Docs/moteur/lire-une-carte.md:98` | **Sept comptes faux au présent**, tous faussés par ce lot et aucun relevé. ① `README.md:3024` dit *« 42 versions × 2 = 84 lignes »* ; mesuré : **43 × 2 = 86**. ② `write-card-seed.ts:14` dit *« **84** **aujourd'hui**, pour 42 versions »* — « aujourd'hui », et c'est faux. ③ `language.md:216` dit *« les dix-sept listes et leurs 181 mots »* ; le lot en a fait **18 et 183**, et il a modifié ce fichier même. ④ et ⑤ `README.md:247` et `:339` disent *« 17 listes · 181 mots »*, alors que la page affiche **18 listes · 183 mots**, épinglé par `screen.test.tsx:1100`. ⑥ `text.ts:312` dit *« 19 créatures gagnent leurs deux étiquettes »* ; comptées sur la feuille et sur le disque : **18** — la dix-neuvième **était le Cycle**, que ce lot a cessé de faire imprimer une unité. ⑦ `lire-une-carte.md:98` dit *« Dix-neuf créatures ont gagné leurs deux étiquettes »*, même faute | ⚠️ **C'est mot pour mot le défaut qui a coûté une passe à la story 4.6** *(son majeur 2, sur la ligne `README.md:3024` elle-même)*. Un lecteur qui vient chercher ce compte le lit faux, et `write-card-seed.ts:14` est **dans le code** |
| 2 | 🟠 majeur | `Docs/moteur/lire-une-carte.md:264` · `:269` · `:278` · `:290` · `:292` · `:316` | **Le document qui se déclare « le seul endroit du dépôt où ce compte est écrit » n'a pas suivi le lot.** ① l'exemple de `CardName.spellSays` (`:264`) montre **l'ancienne phrase du Cycle** — *« Jusqu'à la fin du deuxième tour adverse, … »* —, que le lot a supprimée. ② `:269` donne la raison pour laquelle le Cycle écrit sa phrase : *« une réaction qui pose une réaction »* — **le lot a justement supprimé cet emboîtement**, et son propre test l'affirme (`expect(nested).toEqual([])`). ③ `:278` dit *« Le fichier en porte **24** au total, comptés avec vitest »* ; mesuré avec vitess : **25**. ④ et ⑤ la table des sept garde-fous nomme deux tests sous **leurs anciens titres** : *« says the Cycle in **one** sentence »* → renommé *« in two sentences »*, et *« is the only card whose reaction **poses a reaction** »* → renommé *« puts down a COPY »* — et `:316` nomme le premier une **sixième** fois, dans une table de brisure | La règle `doc-du-moteur.md` veut que les exemples marchent et que les comptes soient mesurés. Ici l'exemple est périmé, la raison est devenue fausse, le compte est faux, et **deux noms de tests ne se retrouvent plus par `grep`** — ce qui est précisément le service que cette table rend |
| 3 | 🟠 majeur | `packages/cards/classes.test.ts` · liste des tests attendus de la story, lignes 408 et 411 | **Deux tests que la story exige nommément sont absents, et ni la story ni le compte rendu ne le déclarent.** ① *« **La case occupée** : si quelque chose se tient déjà là, rien ne pousse, et le moteur le **dit** — `noSquareToPick` »* : aucun `noSquareToPick` dans `classes.test.ts`. ② *« **Une créature empoisonnée qui meurt ne revient pas empoisonnée** »* : aucun test ne joue le poison avec le Cycle. ⚠️ **J'ai joué le second moi-même, et le comportement est juste** — un arbre vert avec `dies` meurt au balayage, repousse avec `armor: 3` et `modifiers: []`. Donc le défaut est le **trou de test**, pas le moteur. Pour le premier je n'ai pas su construire de position atteignable *(une créature meurt sur sa propre case, que la mort libère)*, ce qui est peut-être une bonne raison de l'écarter — **mais elle n'est écrite nulle part** | La story est la spécification, et deux de ses lignes ne sont ni tenues ni déclarées. C'est le défaut qui a coûté trois passes à la 4.6 : deux fichiers du dépôt qui n'énoncent pas la même règle |
| 4 | 🟠 majeur | `packages/engine/src/cards/card.ts:177` et `:194` — `colorsOf` | **Deux règles énoncées dans le même commentaire, et aucune des deux n'est tenue par un test.** ① *« **Sorted where they are born.** A canonical position is unique … »* — j'ai retiré le `.sort()` : **0 rouge** sur la suite entière. ② *« **A colour whose count is zero is not a colour** … a piece must not come out green for it »* — j'ai retiré `count > 0` : **0 rouge**. *(Témoin : retirer l'exclusion de `generic` donne bien **2 rouges**, donc cette troisième règle-là est tenue.)* Le comportement est juste aujourd'hui — mesuré : `colorsOf({white:1,green:2})` rend `["green","white"]`, `colorsOf({green:2,generic:3,red:0})` rend `["green"]` | « Une branche exécutée n'est pas une branche éprouvée », et la couverture est à 100 % sur ces deux lignes. La première compte : une carte **bicolore** rendrait une position non canonique au premier rendu, et c'est exactement ce que le commentaire promet d'empêcher |
| 5 | 🟠 majeur | `Docs/moteur/reference.md:465` · `.claude/rules/language.md:309` *(entrée « poser la copie d'une pièce »)* · `packages/engine/src/cards/effect.ts:214` | **« Un identifiant neuf » est faux sur un chemin réel, et je l'ai mesuré.** Les trois endroits affirment que la copie porte *« un identifiant neuf »* / *« a fresh id »*. Joué : un arbre `tree-1` empoisonné meurt au balayage et **repousse sous le nom `tree-1`** — `freshId` prend le premier nom libre, et la mort vient de libérer celui-là. *(Sur un autre chemin — l'arbre tué par un piège pendant son propre tour — il sort `tree-2`, parce que le plateau entendu porte encore le mort. Donc le résultat **dépend du chemin**.)* Le seul test qui épingle l'identifiant *(`spell.test.ts:2368`, `not.toBe('call-pikeman-1')`)* joue le cas où **l'original est encore vivant**, donc il ne dit rien du cas de la carte | Le compte rendu déclare ce doute *(son n° 4)* **et écrit quand même l'affirmation dans le glossaire**, qui est normatif. Une promesse plus forte que la preuve est un défaut à part entière |
| 6 | 🟡 mineur | `Docs/classes/druid.md:78` | *« Ils sont gardés plus bas, sous **« ce que l'ancien Cycle a appris »** »* — **cette section n'existe pas** : `grep` ne la trouve nulle part. Les trois paragraphes ont été laissés juste en dessous, sans titre | Un renvoi vers un titre qui n'existe pas |
| 7 | 🟡 mineur | `packages/engine/src/match/spell.ts:724-732` | **Deux blocs de documentation empilés, et le premier est orphelin.** Le docblock de `putDown` *(« The card whose unit is put down (4.6) … See `match/caught-first.test.ts` »)* est resté en place quand `whatLands` s'est glissé entre lui et sa fonction. Résultat : il documente **`whatLands`** pour qui lit, et **`putDown` n'a plus de documentation** | Un commentaire trompeur, exactement là où le lot a changé le chemin du code |
| 8 | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.7.md` *(deux fois : « Les onze tests du Cycle neuf », « Les onze tests du Cycle jouent la carte du dépôt »)* | **Il y en a neuf**, comptés avec vitest dans le `describe` *« Cycle — your green creatures come back where they died (4.7) »*. La règle du dépôt dit que les comptes d'un compte rendu se prennent avec vitest | Un chiffre du compte rendu qui ne se vérifie pas |
| 9 | 🟡 mineur | `packages/engine/src/cards/problems.ts:902` | Le problème rendu pour une couleur de choix inconnue est **`unknownCostColor`**, dont le glossaire dit qu'il nomme le **prix** d'une carte *(« pas `unknownColor`, qui est le refus d'une consécration »)*. Une couleur demandée par un **choix** n'est pas un coût | Un nom qui ne dit plus ce qu'il nomme. Le glossaire ne mentionne pas ce second emploi |
| 10 | 🟡 mineur | `Docs/classes/druid.md:74` · le titre du `describe` de `packages/cards/classes.test.ts:802` | L'utilisateur a corrigé *« créatures vertes »* en *« créatures à mana vert »* le 2026-12-09, et la story en fait une règle. Le mot corrigé survit dans la prose neuve : `druid.md:74` écrit *« il ne recycle que des créatures **vertes** »*, et le `describe` s'appelle *« your green creatures come back where they died »* | La décision est appliquée aux deux feuilles et aux deux langues, pas à la prose que le même lot a écrite |
| 11 | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.7.md:184` | La citation est **raccourcie et retouchée** : *« il faut prévoir le cas »*, là où l'utilisateur a écrit *« Et il **fuat** prévoir le cas ou une créature affecte une créature d'une autre couleur et ou un sort peut affecter n'importe quelle couleur »*. ⚠️ **La citation entière est bien dans la story, ligne 336**, donc elle est vérifiable — mais `parler-clair.md` interdit la citation coupée | Une citation présentée comme des mots de l'utilisateur, et qui n'est pas ses mots |

**Les six brisures du compte rendu, refaites sur la suite entière** *(`npx vitest run`, 2853 tests,
87 fichiers, aucune commande qui tronque)*. **Les six chiffres sont exacts** :

| La ligne cassée | Annoncé | Mesuré | Les rouges nommés |
|---|---|---|---|
| les couleurs sur la pièce | 2 | **2** | `classes.test.ts` *« grows the dead creature back AT ONCE »* · `spell.test.ts` *« carries a card's colour onto the piece it summons »* |
| le filtre de couleur ignoré | 9 | **9** | *« does NOT grow a creature that is not green »* + les 7 de `target.test.ts` + la chaîne de bout en bout |
| `like` ignoré | 8 | **8** | 5 du Cycle + les 3 de `spell.test.ts` |
| les étiquettes conditionnelles | 4 | **4** | les **deux feuilles commitées**, + les deux tests d'étiquettes |
| la zone du Cycle de 1 à 8 | 4 | **4** | *« hears a death in the nine squares »* + les deux tests du seed + le garde-fou des chiffres de la phrase |
| le filtre vert retiré de la carte | 5 | **5** | *« does NOT grow a creature that is not green »* + 2 du seed + 2 garde-fous de la phrase |

**Et sa trouvaille est confirmée** : la première brisure ne vaut **2** que grâce au test neuf
*« carries a card's colour onto the piece it summons, where a colour filter finds it »*. Sans lui,
la chaîne **carte → pièce → filtre** n'était tenue par rien, parce que les tests du Cycle écrivent
`/color-green` à la main dans leur position. Il a eu raison de le chercher, et il a eu raison de
l'écrire.

#### Les quatre questions sur les clés neuves

| La clé | Qu'accepte-t-elle ? | Que produit son écriture ? | L'aller-retour tient-il ? | La chaîne de bout en bout ? |
|---|---|---|---|---|
| `Unit.colors` | une liste de mots ; `generic` et un compte nul écartés par `colorsOf` | écrite par `summoned()` depuis la carte **résolue** ; **rien** au déploiement, et un test joue la raison | ✅ `/color-green` écrit et relu, **tenu par 2 tests** *(brisure du rendu = 2 rouges)*. ⚠️ mais le **tri** n'est tenu par rien côté `colorsOf` *(constat 4)* | ✅ **tenue** — `spell.test.ts` invoque une créature rouge et un second sort qui ne tue que du rouge la trouve, avec son cas témoin gris. Brisure = 2 rouges |
| `Target.color` | une couleur des réglages · `same` · `other` · absente. Le validateur refuse le reste, et refuse la clé sur un choix de **case** — **6 tests** | filtre dans `allows()` ; une pièce sans couleur n'est ni `same` ni `other` | — *(pas de notation)* | ✅ pour la couleur nommée *(la carte du dépôt)*. Pour `same` et `other` : **pas depuis une carte du dépôt**, mais j'ai prouvé qu'une **donnée de carte** y arrive — voir ci-dessous |
| `summon.like` | le numéro d'un choix qui vise une `unit` ; refusé avec `card`, refusé sur une case, refusé sur un numéro inexistant — **6 tests** | lit la pièce sur le plateau **entendu**, retrouve sa carte, l'invoque | — | ✅ les 9 tests du Cycle jouent **la carte du dépôt**, du pas sur le piège jusqu'à la repousse |
| la notation `/color-green` | `color-<mot>`, un mot par couleur, refuse une couleur deux fois, refuse un mot mal formé | un mot par couleur, dans l'ordre | ✅ mesuré à la main : une pièce bicolore sort `…/color-green/color-white`, et un second rendu donne la même chaîne | ✅ |

#### `same` et `other` sont-ils du code mort ? — **non, et voici la mesure**

**Le critère de la story 4.5 est « une donnée peut-elle l'atteindre ? », et la réponse est oui.**
J'ai écrit **une vraie carte de donnée** — une créature verte dont le pouvoir vise
`{ what: 'unit', whose: 'enemy', color: 'same' }` —, je l'ai donnée au validateur et je l'ai jouée :

```
problems : []
samebanner  -> c4 (ennemi vert)      : powerUsed killed
samebanner  -> d4 (ennemi rouge)     : refused:badChoice
samebanner  -> e2 (ennemi sans couleur) : refused:badChoice
otherbanner -> c4 (ennemi vert)      : refused:badChoice
otherbanner -> d4 (ennemi rouge)     : powerUsed killed
otherbanner -> e2 (ennemi sans couleur) : refused:badChoice
```

Les six lignes sont celles que la story décrit, **y compris la règle « une pièce sans couleur n'est
ni l'une ni l'autre »**. Rien n'est simulé : le validateur accepte, le moteur joue, le refus arrive.
**Le chemin est vivant**, exactement comme les six modèles que la 4.5 a gardés.

**Et la citation qui l'a demandé est vérifiable** — `STORY-4.7…md:336` : *« Et il fuat prévoir le
cas ou une créature affecte une créature d'une autre couleur et ou un sort peut affecter n'importe
quelle couleur »*. `other` est **nommément demandé** ; `same` répond à sa question d'avant,
citée ligne 334.

**Mon avis, franc : on les garde.** Trois raisons.

1. **L'utilisateur les a demandés, par écrit, dans la story.** Les supprimer serait défaire un
   arbitrage.
2. **Une donnée les atteint**, et c'est le seul critère que ce dépôt applique. Les douze modèles
   `reach.*` de la 4.5 ont été supprimés parce que **rien** ne pouvait les atteindre ; ici une carte
   de dix lignes y arrive, et je l'ai jouée.
3. **Ils sont éprouvés, pas seulement exécutés** : sept tests avec leurs cas témoins, et la brisure
   du filtre en fait rougir neuf.

**Ce que je garderais à l'œil** : `Aiming.acts` *(son doute 2)* n'existe que pour eux, et il traverse
trois appelants. C'est le prix, il est faible, et il tombera avec eux si une story les retire.
L'asymétrie qu'il relève au doute 3 — `Zone` n'a pas de `color` — **n'est pas un défaut** : aucune
carte ne le demande, et la story 4.7 ne l'a jamais promis. Elle mériterait une ligne du glossaire,
pas une clé de plus.

#### Les 19 créatures qui disent « Armure 0 »

**La décision existe, elle est datée, et ce sont les mots de l'utilisateur** —
`STORY-4.7…md:221-231`, trois messages du 2026-12-09 :

> *« rajoute dans la story qu'il y a plein de cartes qui n'affichent pas encore leurs dégats parmi
> les créatures (archer arquebusier etc etc etc) il faut toute les faire »* · *« ni leur armure
> d'ailleurs »* · *« Par défaut non 0 point d'armure mais forcément 1 poitn de dégat »*

**Donc le chantier est autorisé, et l'armure est demandée explicitement.** Pas de constat là-dessus.

**Est-ce 19 ? Non : 18.** Les deux feuilles portent **18** lignes `— Créature —` / `— Creature —`,
et le disque dit la même chose : 18 dossiers dont la dernière version porte une clé `unit`. **La
dix-neuvième était le Cycle**, que ce lot a cessé de faire imprimer une unité. Le chiffre est faux
dans trois endroits — constat 1.

**« Armure 0 » est-il une information ou du bruit ? Une information, et je la trouve bonne.** Un
joueur qui lit *« Dégâts 1 · Armure 0 »* sur l'Archer apprend deux choses qu'aucune autre page ne
lui dit : qu'un coup retire un jeton, et que cette créature **meurt du premier coup**. Sans elle, la
seule carte qui parle d'armure est le Pavois, et le joueur en déduirait que les autres en ont *une
non précisée*. La règle de compréhension de la 4.1.6 est tenue : la phrase est une étiquette, elle
emploie des mots français, et elle ne nomme aucun mot du code. **Et le choix de lire le défaut du
moteur plutôt que d'écrire 18 fichiers est le bon** : il ne touche ni les cartes, ni le seed, ni la
partie du §11, et la brisure des deux `??` fait rougir **les deux feuilles commitées**.

Un seul reproche de forme, et il ne vaut pas un constat : *« Armure 0 »* dit « zéro armure » quand la
ligne engendrée par `summons.stats` dit *« aucune armure »* pour la même chose. Deux façons de dire
le même défaut sur la même carte.

#### L'écart déclaré sur les couleurs au déploiement — **vérifié, et il est juste**

| Ce qu'il affirme | Ce que j'ai mesuré |
|---|---|
| la mise en place refuse toute carte qui demande une couleur | ✅ `setup.ts:235` — `generic()` lève *« only generic cards are bought before turn one »*, et **deux** tests le jouent |
| un test tient la raison | ✅ `setup.test.ts:77` — *« puts down no colour at all »* lit `colors` **absent** sur deux pièces déployées **et** joue le refus sur une carte colorée. Casser le refus fait rougir ce test nommément |
| l'écart est déclaré **dans la story**, pas seulement dans le compte rendu | ✅ `STORY-4.7…md:207-216`, sous un titre à lui. **Les deux fichiers disent la même règle** |

Un détail : le commentaire de `setup.ts:304` cite *« (PRD 9) »* là où `setup.test.ts:111` et le
commentaire de `setup.ts` lui-même citent *« PRD 7.1 »*. Deux renvois pour la même règle ; je ne le
compte pas comme constat, mais l'un des deux est faux.

---

### Ce qui est bien fait

- **Les douze mesures annoncées sont exactes**, les quatre chiffres de couverture compris. Je n'ai
  trouvé aucune mesure embellie.
- **Les six brisures sont exactes**, et la septième — celle qu'il a cherchée lui-même — est la
  meilleure chose de ce lot : il a trouvé que ses propres tests du Cycle ne prouvaient que le
  filtre, jamais le chemin, et il a écrit le test qui manquait **au lieu de l'écrire dans ses
  doutes**.
- **Les neuf tests du Cycle jouent la carte du dépôt**, et **chacun a son cas témoin** : la carte
  jamais jouée, une créature grise, une créature d'en face, une mort une case trop loin, une mort
  après l'extinction. C'est la discipline que le dépôt demande, appliquée sans qu'on la réclame.
- **Les sept tests du filtre de couleur** portent tous leur témoin, y compris le cas que personne
  n'aurait pensé à écrire : `acts` **absent** et non vide.
- **Les onze refus du validateur** sont tous là, chacun avec son nom de problème — la liste de la
  story est tenue ligne pour ligne.
- **Le défaut de l'ancienne carte est épinglé nommément** : le test lit les quatre chiffres de ce
  qui repousse, et ce sont ceux de l'Arbre. La version 1 posait une copie du Cycle, et aucun test ne
  s'en apercevait depuis la story 3.15.
- **La suppression de `COPIES` est propre** : la liste part, son test part, et ce qui la remplace est
  **lu sur la donnée**, avec son cas témoin dans le même test.
- **Aucune carte n'a été touchée**, et c'est vérifié : `packages/cards/` ne porte qu'un test modifié
  et le fichier neuf.

---

### Ce que je recommande

1. **Corriger les sept comptes du constat 1** — et les **mesurer**, pas les recompter : 43 versions,
   86 lignes, 18 listes, 183 mots, 18 créatures. Les deux premiers sont la faute que la 4.6 a déjà
   payée une fois.
2. **Remettre `Docs/moteur/lire-une-carte.md` en phase** *(constat 2)* : l'exemple de `spellSays`,
   la raison pour laquelle le Cycle écrit sa phrase, le compte de 25 tests, et les deux titres
   renommés.
3. **Écrire le test du poison** *(constat 3)* — le comportement est juste, je l'ai joué, il ne
   manque que la preuve. Et **déclarer** la case occupée : soit un test, soit une ligne qui dit
   pourquoi elle n'est pas atteignable.
4. **Tenir les deux règles de `colorsOf` par un test** *(constat 4)* : une carte bicolore dont le
   coût est écrit dans l'autre ordre, et un coût à `0`. Les deux brisures doivent rougir.
5. **Trancher ou retirer « un identifiant neuf »** *(constat 5)* : soit un test épingle le
   comportement voulu dans le cas de la résurrection, soit les trois phrases disent ce que le moteur
   fait — *« une pièce neuve, qui peut reprendre le nom du mort »*. ⚠️ **C'est une question de jeu si
   l'identifiant est visible au joueur** ; sinon c'est une correction de documentation.
6. **Les cinq mineurs** 6 à 10, et la citation du 11 à rétablir en entier.

**`same` et `other` se gardent** — la mesure est au-dessus, et je recommande de ne rien supprimer.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 1 close le 2026-12-10

**Ce qui tient** : les sept décisions de l'utilisateur sont dans la carte et **mesurées sur le
moteur**, les douze mesures annoncées sont exactes au chiffre près, les six brisures se reproduisent
à l'identique, et la chaîne carte → pièce → filtre est tenue de bout en bout par un test que le
développeur a trouvé lui-même. **Ce qui ne tient pas** : sept comptes faux au présent dans six
fichiers — dont la ligne même que la story 4.6 avait déjà fait corriger —, un document de référence
qui décrit des tests sous leurs anciens noms, deux tests exigés par la story qui manquent sans être
déclarés, deux règles de `colorsOf` qu'aucun test ne protège, et une affirmation du glossaire que
j'ai mesurée fausse.

**Aucun bloquant.** Le jeu fait ce que l'utilisateur a demandé ; c'est la prose et deux trous de
test qui restent.

| Gravité | Combien |
|---|---|
| 🔴 bloquant | **0** |
| 🟠 majeur | **5** |
| 🟡 mineur | **6** |

### Ce que j'ai touché, et rendu

Onze brisures, chacune restaurée depuis une copie prise avant, et **l'empreinte confrontée après** :

| Fichier | md5 avant | md5 après |
|---|---|---|
| `packages/engine/src/match/spell.ts` | `cc9e23e717d219727780e75fad6a941a` | **identique** |
| `packages/engine/src/cards/target.ts` | `c9021238a32a66e116ded8be8d3aa40b` | **identique** |
| `packages/card-text/src/text.ts` | `162111a5fffca258846647e69447a7a6` | **identique** |
| `packages/cards/cycle/2.json` | `313899afe4dfc7cb76fa6d14b0047c26` | **identique** |
| `packages/engine/src/board/notation.ts` | `c7a94d1314d1af036a796c90dd53dcb5` | **identique** |
| `packages/engine/src/cards/card.ts` | `d2e2a7b5dcb4c5b13a470046e2b69fc1` | **identique** |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | `2647ae51f66a7a25a339070b9d32b4fb` | **identique** après `write-card-seed` |

**La suite est laissée verte** : dernière exécution après toutes les restaurations, **2853 verts / 0
rouge / 87 fichiers**, `typecheck` à 0. Aucune partie laissée en base *(0 ligne)*, aucun fichier
jetable à la racine, aucun serveur de développement démarré. **Rien n'est stagé, rien n'est
commité.**

---

## La passe 2

*Relue le 2026-12-10. Rapport écrit au fur et à mesure. Le verdict et la ligne de statut qui fait
foi sont en fin de fichier.*

### Les mesures de la passe 2

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2862** verts / **0** rouge / **87** fichiers — `vitest --reporter=json`, `numTotalTests` lu dans le fichier, aucune commande qui tronque | 2862 / 0 / 87 ✅ |

| `npm run coverage` | **100 %** — **4645** instructions · **3250** branches · **854** fonctions · **3923** lignes | les quatre chiffres exacts ✅ |
| `npm run typecheck` | **0** | ✅ |
| `npm run typecheck:engine` | **0** | ✅ |
| `npm run lint` | **0** | ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` | ✅ |
| `git diff --cached` | **vide** | ✅ |
| `git diff --stat vitest.config.ts vitest.setup.ts` | **vide** — aucune exclusion neuve, et `vitest.setup.ts` n'appartient pas à ce lot, comme la consigne l'exige | ✅ |

---

### 1 — L'identifiant réemployé : sa mesure, rejouée, et son arbitrage

#### Sa mesure se reproduit, à la ligne près

J'ai rejoué la position qu'il décrit, et j'ai mesuré **les trois états** : la ligne cassée, le cas
témoin sans le Cycle, et le code corrigé. *(Script jetable à la racine, supprimé après — voir « Ce
que j'ai touché ».)*

| L'état | L'unité sur `c3` après la mort | `watchOver` au balayage | `watching` après |
|---|---|---|---|
| **la ligne cassée** *(`freshId` ne lit ni `watching` ni `blessingSpent`)* | **`tree-1`** — le nom du mort | `true` | **`['old-stump']`** ⛔ la souche survit |
| **le cas témoin : sans le Cycle** | *(vide)* | `true` | `[]` ✅ elle est balayée |
| **le code corrigé** | **`tree-2`** — un nom neuf | `true` | `[]` ✅ elle lâche |

**Les trois lignes sont mot pour mot celles qu'il annonce.** La copie reprenait `tree-1`, et après le
balayage `watching` portait encore `old-stump` ; sans le Cycle, la souche est balayée. **Le défaut
était réel, et il est réparé.**

**La brisure, refaite sur la suite entière** *(2862 tests, 87 fichiers, `--reporter=json`, aucune
commande qui tronque)* : **1 rouge nommé**, exactement comme annoncé —

> `classes.test.ts :: … Cycle — your green-mana creatures come back where they died (4.7) ::`
> *« comes back under a name nobody wore, so a reaction hung on the dead one ENDS »*

#### Son arbitrage : **règle déjà actée, et il avait le droit de corriger sans demander**

J'ai cherché la règle qu'il invoque. **Elle est écrite à trois endroits du dépôt, et dans les mots
qu'il cite :**

| Où | Ce qui y est écrit |
|---|---|
| `.claude/rules/language.md:463` | *« **toute réaction posée finit** (3.15 — accrochée à une pièce, **ou** datée) »* |
| `artifacts/stories/STORY-3.15-les-trois-cartes-du-druide.md:89` | *« **Toute réaction qu'un sort pose doit finir** : elle est accrochée à une pièce, ou elle porte une date. »* |
| `Docs/moteur/reference.md:489` | *« **Toute réaction posée doit finir** : accrochée à une pièce, **ou** datée. … Et une réaction accrochée à une pièce **réagit une dernière fois à la mort de cette pièce** »* |

**Et la story 3.15 nomme déjà le mode de défaillance exact**, ligne 91 : *« une réaction que le camp
porte sans date ne s'arrête jamais, et **si ce qu'elle produit peut mourir, elle se relance toute
seule** — mesuré sur *Cycle* le 2026-10-19, douze tours de suite »*.

**Mon jugement : ce n'est pas une règle neuve, c'est une règle actée que le moteur ne tenait pas.**
Trois raisons, et je les ai vérifiées une par une :

1. **Aucune règle de jeu n'est inventée.** La décision — une réaction accrochée à une pièce finit
   quand cette pièce quitte le plateau — est écrite depuis la story 3.15. Le moteur la contredisait
   par un accident de nommage.
2. **Aucun chiffre, aucun mot de carte, aucune liste fermée ne change.** La correction ajoute deux
   lectures à une fonction privée ; `cycle/2.json` n'est pas touchée.
3. **Le comportement corrigé est celui que le dépôt promettait déjà**, et le cas témoin le prouve :
   sans le Cycle, la souche lâchait **déjà**. La réparation ne fait que rendre les deux chemins
   identiques.

**Donc aucun constat là-dessus.** Il a eu raison de corriger le code plutôt que la phrase, et il a eu
raison de ne pas remonter la question : il n'y avait pas de choix de jeu à faire.

#### Ce que `freshId` n'écarte TOUJOURS pas — **j'ai balayé les listes, une par une**

Il en nomme deux. **J'ai inventorié tout ce qui, dans `Match`, retient un identifiant de pièce** —
le type `Match` (`packages/engine/src/match/match.ts:233-311`), le type `SideState` (`:80-157`), et un
balayage de l'arbre du moteur sur `readonly string[]`, `on?: string` et `id: string`.

| Ce qui retient un identifiant de pièce | `freshId` le lit ? |
|---|---|
| `board.units()` | ✅ |
| `modifiers[].on.unit` | ✅ |
| `watching[].on` | ✅ *(ajouté par ce lot)* |
| `blessingSpent[]` | ✅ *(ajouté par ce lot)* |
| `sides[*].movedThisTurn` | ✅ |
| `sides[*].mayWalkAgain` | ✅ |
| `sides[*].usedPowerThisTurn` | ✅ |
| `sides[*].inert` | ✅ |
| `sides[*].paying[].id` | ✅ |
| **`sides[*].walkedAgain`** | ❌ **non** |
| **`sides[*].mayStrikeFree`** | ❌ **non** |

**Il y a donc bien deux listes de plus, et sa phrase « les cinq listes d'un camp » en compte cinq sur
sept.** Mais **aucune des deux ne peut cacher un identifiant**, et c'est démontrable sur le code, pas
par un essai :

- les deux ne sont écrites qu'**au même endroit**, `packages/engine/src/match/activation.ts:252` et
  `:254`, **dans le même objet littéral** qui ajoute `unit.id` à `movedThisTurn` *(`:249`)` — que
  `freshId` lit ;
- les deux sont vidées **au même moment** que `movedThisTurn`, `packages/engine/src/match/turn.ts:144-146`.

**Elles sont donc en permanence un sous-ensemble de `movedThisTurn`.** Un identifiant qui s'y trouve
y est forcément aussi, donc `freshId` l'écarte déjà. *(Et les deux ne portent que des héros — le pas
libre du Chasseur et la charge du Guerrier —, qui ne sont jamais invoqués et dont la mort finit la
partie.)*

**Verdict du balayage : la liste de deux ne cache pas de troisième endroit.** Aucun constat de jeu.
🟡 Un seul reproche, de forme : le compte rendu écrit *« les cinq listes d'un camp ✅ oui »*, ce qui
laisse croire que les listes d'un camp sont toutes couvertes. Il y en a **sept**, et les deux
restantes sont couvertes **par conséquence**, pas par lecture — ce qui mérite une ligne, puisque
c'est exactement le raisonnement qu'un lecteur futur devra refaire. *(Constat 12, mineur.)*

---

### 2 — Le faux test confessé, et la même forme cherchée partout ailleurs

#### Le test récrit tient, et la brisure se reproduit

Le test qu'il a récrit — *« comes back under a name nobody wore, so a reaction hung on the dead one
ENDS »*, `packages/cards/classes.test.ts:955-1001` — monte la partie **à la main** et verrouille
trois choses avant de regarder le nom :

| La ligne | Ce qu'elle empêche |
|---|---|
| `expect(stump.match.watching.map(w => w.on)).toEqual(['tree-1'])` | la souche est bien accrochée à **cet** arbre |
| `expect(types(laid.events)).toEqual(['cardPlayed','crystalsSpent','watchLaid'])` | **le Cycle est bien joué**, et non refusé faute de vert — c'est exactement ce qui faisait passer le faux test |
| `expect(grown).toBeDefined()` | l'arbre **repousse pour de vrai** avant qu'on lise son nom — c'est la ligne qui interdit l'assertion vraie d'une case vide |

**Brisé : 1 rouge, nommé**, et c'est ce test-là. ✅ Sa confession est exacte et sa correction est la
bonne.

#### Les onze tests du Cycle, lus un par un — **la question : seraient-ils vrais d'un plateau vide ?**

Comptés avec vitest *(`assertionResults` du `describe` « Cycle — your green-mana creatures come back
where they died (4.7) »)* : **onze**, et le compte rendu dit onze. ✅

| # | Le test | Vrai d'un plateau vide / de rien joué ? | Ce qui l'empêche |
|---|---|---|---|
| 1 | *grows the dead creature back AT ONCE, on its own square* | ❌ **non** | liste d'événements **exacte** `['cardPlayed','crystalsSpent','watchLaid']`, puis la liste exacte du coup ; et `expect(grown?.coverage).toEqual({shape:'cross',range:1})` échoue sur `undefined` |
| 2 | *leaves it dead when the card was never played — the control case* | ❌ **non** *(c'est le cas témoin)* | liste exacte `['moved','activationsSpent','sprung','killed']` : l'arbre a bien marché et bien crevé |
| 3 | *gives it back the armour its CARD prints* | ❌ **non** | `expect(…?.armor).toBe(3)` échoue sur `undefined` si rien ne repousse |
| 4 | *is inert the turn it comes back* | ❌ **non** | `expect(inert).toContain(grown?.id)` échoue sur `undefined` si rien ne repousse |
| 5 | *does NOT grow a creature that is not green* | ❌ **non** | liste exacte des quatre événements du pas ; **et la brisure du filtre vert le fait rougir** *(mesuré à la passe 1 : 9 rouges, celui-ci nommé)* |
| 6 | *does NOT grow a creature of the other camp* | ❌ **non** | liste exacte `['killed','activationsSpent']` ; **et j'ai cassé `whose: "friend"` moi-même : 4 rouges, celui-ci nommé** |
| 7 | *hears a death in the nine squares, and not one square further* | ❌ **non** | le cas **dedans** et le cas **dehors** sont dans le **même** test : le premier exige `summoned`, donc le second ne peut pas passer par inaction |
| 8 | *watches until the start of your next turn, then lets go* | ❌ **non** | `expect(laid.watching).toHaveLength(1)` puis `toContain('watchOver')` |
| 9 | *comes back under a name nobody wore …* | ❌ **non** | les trois verrous du tableau ci-dessus |
| 10 | *does not come back poisoned — a copy is its CARD put down again* | ❌ **non** | `expect(hit.match.modifiers).toEqual([{change:{does:'dies'},on:{unit:'tree-1'},until:3}])` **puis** `toContain('summoned')` **puis** `armor === 3` |
| 11 | *grows one creature per death, and hears a death on the enemy turn too* | ❌ **non** | `toContain('summoned')` **et** `toBeDefined()` sur les deux morts |

**Zéro sur onze serait vrai d'un plateau vide.** Chacun porte une assertion qui échoue si rien ne
s'est passé — une liste d'événements exacte, un `toBeDefined()`, ou une lecture de valeur qui tombe
sur `undefined`.

**Ce que j'ai vérifié en plus, parce que c'est la forme exacte qu'il confesse** : les deux tests
**négatifs** 5 et 6 n'exigent **pas** `cardPlayed` dans leurs propres lignes. J'ai donc mesuré si le
Cycle y est réellement posé, en rejouant leurs deux positions hors de vitest :

```
test 5 (piquier gris)   -> ['cardPlayed', 'crystalsSpent', 'watchLaid']
test 6 (arbre d'en face) -> ['cardPlayed', 'crystalsSpent', 'watchLaid']
```

**Il l'est.** Et les deux règles qu'ils annoncent sont tenues par la brisure : le filtre vert fait
rougir le 5, `whose: "friend"` fait rougir le 6. **Pas de constat**, mais je le note : ces deux-là
reposent sur le fait qu'un **autre** test du même `describe` *(le 1)* prouve que `played('cycle', …)`
pose bien la carte. C'est tenu, c'est vérifié, et c'est une dépendance qu'il vaut mieux savoir.

---

### 3 — La case occupée : son écartement, sa raison, et son essai

**Sa raison est juste, et je l'ai vérifiée sur la donnée, pas sur sa parole.**

**Combien de cartes du dépôt portent un déclencheur ? Quatre, et pas une de plus** — mesuré en
lisant les 43 versions du disque : `cycle/1.json`, `cycle/2.json`, `necrosis/1.json`,
`old-stump/1.json`. **Aucune autre carte du jeu ne porte ni `trigger` ni `triggers`**, et **aucun
déclencheur du dépôt ne déplace une pièce** — pas un `push`, pas un `teleport`, pas un `swapPlaces`.
Donc rien d'autre ne peut agir dans la même vague qu'une mort.

| Le candidat | Peut-il prendre la case du cadavre ami avant le Cycle ? |
|---|---|
| **la Nécrose** | ❌ **non** — son premier choix est `whose: "enemy"` : elle n'entend que les morts d'en face. **Lu dans le fichier**, pas sur sa parole |
| **la Vieille souche** | ❌ **non** — son second choix est `{ from: "self", range: 1, must: ["empty"] }`, et `from: 'self'` **exclut la case de la pièce elle-même** *(le glossaire : « jamais la pièce elle-même : une case n'est pas sa propre voisine »)*. Elle est accrochée à l'arbre, donc elle pousse **à côté** du cadavre, jamais dessus |
| **le Cycle lui-même, version 1** | ❌ **non** — et c'est le seul point que son écartement ne nomme pas. Elle réagit bien à `killed`, mais son effet est un **second `watch`** sur `turnBegan` : elle pousse **au tour suivant**, pas dans la vague. Et c'est une version remplacée : une partie ne porte qu'une version courante |

**Donc son « il n'y a pas de troisième candidat » est exact pour ce qui peut courir dans la même
vague.** Son essai — un arbre entouré de huit pièces, une Vieille souche accrochée à lui, trois
graines — est cohérent avec ce que la donnée dit, et il est écrit avec sa commande et son résultat,
ce que `story-workflow.md` exige.

**Et le mécanisme est bien tenu ailleurs, comme il l'affirme** :

| Ce qu'il affirme | Vérifié |
|---|---|
| `noSquareToPick` est joué par les tests de la Nécrose et de la Vieille souche | ✅ `packages/engine/src/match/triggers.test.ts:611-612` et `:987` — liste d'événements exacte, et l'événement entier confronté champ par champ |
| `every-card.test.ts` exige `must: ['empty']` sur le second choix du Cycle | ✅ `packages/card-text/src/every-card.test.ts:508` — `expect(heard?.does.choices[1]?.must).toEqual(['empty'])` |

**Pas de constat.** L'écartement est motivé, l'essai est écrit, la raison se vérifie sur la donnée, et
le mécanisme a sa preuve ailleurs. 🟡 Un seul manque de forme : la raison ne nomme pas `cycle/1.json`,
la quatrième carte à déclencheur, alors qu'elle écrit *« il n'y a pas de troisième candidat »*. Je ne
l'appelle pas un constat — elle ne peut pas courir — mais une relecture suivante refera le balayage.

---

### 4 — Les quatre autres majeurs de la passe 1, et le mineur 9

#### Majeur 1 — les comptes : six sur sept corrigés, **et le balayage à motifs nus en trouve un huitième**

**Les comptes, mesurés indépendamment sur le disque** *(jamais recopiés)* :

| Ce qui se compte | Mesuré à la passe 2 | Comment |
|---|---|---|
| dossiers de cartes | **39** | `packages/cards/*/` |
| **versions** | **43** | `find packages/cards -regex '.*/[0-9]+\.json'` |
| lignes du seed | **86** | `grep -c "::jsonb"` = 43 × 2 |
| **créatures** | **18** | dossiers dont la **dernière** version porte une clé `unit` — `archer arquebusier banneret bastion chamberlain confessor escort halberdier herald jester necrosis old-stump pavise pikeman rider scout slinger tree` |
| lignes `— Créature —` / `— Creature —` dans les deux feuilles | **18** et **18** | `grep -c` sur les deux feuilles |
| listes de mots du moteur · mots | **18** · **183** | `verbs.test.ts`, et la page l'épingle |
| tests de `every-card.test.ts` | **26** | **vitest**, `assertionResults.length` |

**Les six comptes corrigés le sont bien.** Et le test qu'il annonce existe :
`packages/card-text/src/every-card.test.ts:249` — *« writes the two numbers on every creature of the
repository, defaults and all »*. Il **épingle 18 sur un littéral** *(`expect(creatures).toHaveLength(18)`)*,
exige les deux étiquettes sur **chacune des 18, dans les deux langues**, et porte son cas témoin
*(l'Archer muet dit « Dégâts 1 · Armure 0 », l'Arbre dit « Dégâts 3 »)*.

**Cassé** — les deux étiquettes redeviennent conditionnelles — : **5 rouges**, dont celui-ci nommément.
✅ *« c'est lui qui tient ce compte maintenant, pas une phrase »* est exact.

🟡 **Mais sa propre table de brisures n'a pas suivi son propre ajout** : elle annonce **4** pour
*« les deux étiquettes ne s'écrivent plus que si la carte le dit »* *(`HANDOVER-STORY-4.7.md:158`)*.
C'était 4 à la passe 1 ; depuis qu'il a ajouté ce test, c'est **5**. La règle du dépôt veut que les
mesures d'un compte rendu se prennent **en dernier**. *(Constat 13, mineur.)*

🟠 **Et le balayage à motifs nus trouve un huitième compte faux, que son balayage ne pouvait pas
voir.**

| Motif | Ce qu'il rend |
|---|---|
| `\b84\b` | **propre** — deux chemins SVG, et la ligne du compte rendu qui décrit la correction |
| `\b181\b` | **propre** — la seule occurrence est celle du compte rendu |
| `\b19\b` · `\b24\b` | **propres** — de la géométrie du plateau, un prix d'exemple, des notes historiques datées |
| **`\b42\b`** | **un vrai défaut** — `Docs/commandes/README.md:460` |

> `Docs/commandes/README.md:460` : *« `/cards?scope=prod` … **C'est le seul chemin qui les lit** :
> sans lui, **les 42 lignes** que le seed y pose ne seraient regardées par personne »*

**Le seed en pose 43 par environnement depuis ce lot.** La ligne était juste la veille, elle est
fausse aujourd'hui, elle est **au présent**, et elle est dans **le fichier même** que le majeur 1
de la passe 1 a fait corriger à deux endroits.

⚠️ **Et la cause est dans le compte rendu** : il écrit avoir balayé avec *« `\b84\b`, `\b42 versions`,
`\b181\b`, `19 créatures` »*. **`\b42 versions` n'est pas un motif nu** — il ne peut pas rencontrer
*« les 42 lignes »*. Deux de ses quatre motifs sont des expressions, pas des nombres, et c'est
exactement ce que la consigne de relecture demandait d'éviter. *(Constat 14, majeur.)*

#### Majeur 2 — `lire-une-carte.md` : les extraits sont propres, **et deux phrases se contredisent**

**Ce qui est tenu, et je l'ai vérifié à la machine :**

| Ce qu'il annonce | Constaté |
|---|---|
| les **26** tests du fichier, mesurés avec vitest | ✅ **26** — `assertionResults.length` du fichier, lu dans le rapport JSON de la suite entière |
| la phrase neuve du Cycle dans l'exemple de `spellSays` | ✅ `:88-89`, **recopiée au caractère près** de `cards.fr.txt` |
| les extraits de feuilles marchent | ✅ **les 14 lignes de feuille du document** confrontées une par une aux deux feuilles commitées, par un script : **zéro introuvable** |
| la raison récrite — *« aucun mot du moteur ne dit une copie »* | ✅ `:269`, et elle dit ce qui a changé et pourquoi |
| les deux titres périmés corrigés | ✅ `:316` nomme *« says the Cycle in **two sentences** »* et *« … puts down a COPY »* — et les deux se retrouvent par `grep` |
| la table des brisures remesurée à **8** rouges | ✅ `:316` : *« remesuré … le 2026-12-10 après la story 4.7 : toujours **8**, sur 2862 »* |

**Mais le document se contredit lui-même, et c'est ce lot qui l'a fait** :

| Où | Ce qui est écrit | Ce qu'il en est |
|---|---|---|
| 🟠 `Docs/moteur/lire-une-carte.md:121` | *« ou qu'elle **imprime** sa propre unité (**le Cycle**, la Nécrose, la Vieille souche) »* | **le Cycle n'imprime plus d'unité** — `cycle/2.json` n'a pas de clé `unit`. Et **cinq lignes plus bas**, `:126`, le même document écrit : *« une carte qui pose une COPIE n'écrit aucun chiffre … C'est le cas du **Cycle**, et de lui seul »* |
| 🟠 `Docs/moteur/lire-une-carte.md:122` | *« **Les trois cartes** qui impriment leur unité n'écrivent ni `damage` ni `armor` »* | **deux** : la Nécrose et la Vieille souche. Et c'est **son propre test qui le dit** — `every-card.test.ts:304` : `expect(carrying(words, 'creature')).toEqual(['necrosis', 'old-stump'])` |
| 🟡 `Docs/moteur/lire-une-carte.md:310` | *« Les rouges ci-dessous sont comptés sur la SUITE ENTIÈRE — `npx vitest run`, **2782 tests**, 87 fichiers »* | **2862**. Et `:316`, six lignes plus bas, écrit *« sur 2862 »* : le document annonce deux portées différentes pour la même table |

**C'est le même document, et la même faute, pour la troisième story de suite** — quatre passes à la
4.5, deux à la 4.6, et la passe 1 de celle-ci. *(Constats 15, 16 et 17.)*

#### Majeur 4 — les trois règles de `colorsOf`, et `cardOfUnit` : **les brisures refaites**

Chaque brisure a été jouée sur **la suite entière** *(`npx vitest run --reporter=json`, 2862 tests,
87 fichiers)*, et chaque rouge est nommé.

| La ligne cassée dans `packages/engine/src/cards/card.ts` | Annoncé | Mesuré | Le rouge nommé |
|---|---|---|---|
| **le `.sort()` retiré** | 1 | **1** ✅ | `card.test.ts :: sorts them, whatever order the cost was written in` |
| **`count > 0` retiré** *(une couleur à zéro est gardée)* | 1 | **1** ✅ | `card.test.ts :: leaves out a colour the cost asks none of` |
| **l'exclusion de `generic` retirée** *(témoin de la passe 1)* | 2 *(passe 1)* | **3** | `card.test.ts :: leaves out \`generic\` — grey is the absence of a colour` + les deux de `spell.test.ts` |

**Les deux règles qui ne faisaient rougir personne à la passe 1 sont désormais tenues**, chacune par
son test nommé. ✅ La troisième en fait rougir **3** au lieu de 2, le test neuf s'ajoutant aux deux
d'avant.

| **`cardOfUnit` sans son retrait de `-<n>`** | *(deux tests neufs)* | **10 rouges** | les 5 du Cycle + `spell.test.ts :: puts down a copy of the piece a choice designates` + 4 autres |

✅ Et `cardOfUnit` a bien ses deux tests, dont le cas de l'identifiant à tiret —
`packages/engine/src/cards/card.test.ts:92-95`, `old-stump-2` → `old-stump`.

#### Mineur 9 — `unknownWord` : **son choix est le bon, et voici le seul critère appliqué**

*« Le message imprimé est-il assez précis pour qu'un auteur de carte trouve son erreur ? »*
**Je l'ai imprimé.** Carte fabriquée avec `color: "purple"`, donnée à `problemsWith`, puis passée au
rapport que `npm run check-cards` imprime :

```
check-cards — 3 problems in 40 cards

  mycard        a choice asks for the colour purple, which the rules do not list
```

**C'est suffisant, et plus précis qu'un nom de problème ne l'aurait été.** La phrase dit les quatre
choses dont l'auteur a besoin : **quelle carte**, que c'est **un choix**, **quel mot** est en cause
*(`purple`)*, et **pourquoi** *(les réglages ne le listent pas)*.

**Et le nom du problème n'atteint jamais l'auteur** : `scripts/card-report.ts:56` n'imprime que
`problem.says`, jamais `problem.is`. Donc ajouter un `ProblemKind` aurait coûté trois écritures de
plus — `Docs/moteur/reference.md` §8, l'index de la page, le glossaire — **pour une ligne que
personne ne lit**.

**Son raisonnement est juste sur le fond, aussi** : `unknownWord` est exactement la réponse que cette
même fonction donne déjà pour *« pas de tel camp »*, *« pas de tel rôle »*, *« pas de telle
condition »* — **un mot qu'un choix emploie et que les réglages ne connaissent pas**. Et
`unknownCostColor`, que la passe 1 relevait, aurait été **faux** : le glossaire dit qu'il nomme le
**prix** d'une carte. **Mineur 9 : traité, et bien traité.** Rien à faire.

---

### Les mesures de la passe 2, en entier

| Commande | Résultat obtenu | Annoncé | |
|---|---|---|---|
| `npm test` | **2862** / 0 / **87** fichiers | 2862 / 0 / 87 | ✅ |
| `npm test -- --sequence.shuffle.tests --sequence.shuffle.files` | **2862** / 0 / 87 fichiers | 2862 | ✅ |
| `npm run coverage` | **100 %** — 4645 · 3250 · 854 · 3923 | les quatre mêmes | ✅ |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0** · **0** · **0** | 0 | ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` | idem | ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | 120 PASS | ✅ |
| `npm run db:reset` | **non lancé** — l'utilisateur travaille en parallèle, un reset emporterait ses parties. `db:test` seul, comme la consigne l'autorise, et la base porte bien les cartes | — | — |
| `npm run write-card-seed` *(depuis `main`)* | **reproductible à l'octet** : `2647ae51f66a7a25a339070b9d32b4fb` avant **et** après · `grep -c "::jsonb"` = **86** = 43 × 2, et **43 est compté sur le disque** | 86 lignes | ✅ |
| `git diff --cached` | **vide** | vide | ✅ |
| `git diff --stat vitest.config.ts vitest.setup.ts` | **vide** | — | ✅ |
| la partie du §11 du PRD | `npm run replay -- --scope local --from mate-in-nine` puis `end` : *« the match is over »*, **aucune dérive** | — | ✅ |
| parties laissées en base | `select count(*) … scope='local' and not shipped` → **0** | — | ✅ |
| fichiers jetables à la racine | **aucun** — `ls *.tmp.ts` ne rend rien | — | ✅ |

**Les dix mesures annoncées sont exactes, au chiffre près.** Je n'ai trouvé aucune mesure embellie.

### Le périmètre, confronté au compte rendu

La boucle du compte rendu, relancée telle quelle, ne rend que **`artifacts/stories/STORY-le-mode-spectateur.md`**
— le fichier de l'utilisateur, écarté par la consigne — *(plus mes deux scripts jetables pendant qu'ils
existaient, supprimés depuis)*.

**Le contrôle refait à côté, ligne par ligne** : les **44** entrées de `git status` sont, nom pour nom,
celles du début de ma relecture. Aucun fichier que j'ai touché n'est laissé modifié, et aucun fichier
modifié n'échappe au compte rendu. ✅

### Les onze défauts de la passe 1 — un par un

| # | Gravité passe 1 | Traité ? | La preuve que j'ai prise |
|---|---|---|---|
| **1** | 🟠 | ⚠️ **six sur sept** | les sept comptes sont corrigés *(43 · 86 · 18 listes · 183 mots · 18 créatures, chacun remesuré)*, **et le test qui tient le compte existe et rougit** — mais le balayage à motifs nus trouve un **huitième** compte faux, `README.md:460`. **Constat 14** |
| **2** | 🟠 | ⚠️ **en partie** | les **26** tests mesurés avec vitest ✅ · les **14 lignes de feuille** du document confrontées aux feuilles commitées, **zéro introuvable** ✅ · la raison récrite ✅ · les deux titres retrouvables par `grep` ✅ · la table à **8** rouges ✅ — **mais le document se contredit lui-même en deux endroits. Constats 15 et 16** |
| **3** | 🟠 | ✅ **oui** | le test du poison est écrit et joué pour de vrai ; la case occupée est écartée **avec son essai**, et sa raison se vérifie sur la donnée |
| **4** | 🟠 | ✅ **oui** | les trois brisures de `colorsOf` refaites : **1 rouge nommé** chacune pour les deux qui n'en faisaient aucun · `cardOfUnit` : **10 rouges** |
| **5** | 🟠 | ✅ **oui, et bien** | sa mesure rejouée à l'identique, son cas témoin vérifié, **1 rouge nommé**, et la règle qu'il invoque est écrite à trois endroits du dépôt |
| **6** | 🟡 | ✅ | `Docs/classes/druid.md:78` — le renvoi est remplacé par ce qu'il voulait dire, et l'oubli est daté |
| **7** | 🟡 | ✅ | `spell.ts:754-767` — `putDown` a de nouveau sa documentation, `whatLands` a la sienne, et l'incident est daté dans le bloc |
| **8** | 🟡 | ✅ | **onze**, comptés par moi avec vitest *(`assertionResults` du `describe`)*, et la méthode est dite |
| **9** | 🟡 | ✅ **et son avis est le bon** | j'ai **imprimé** le message : il nomme la carte, le choix, le mot et la raison. Le nom du problème n'atteint jamais l'auteur |
| **10** | 🟡 | ✅ | `grep "créatures vertes\|green creatures"` sur `Docs/classes/`, `packages/` et le glossaire : **zéro** |
| **11** | 🟡 | ✅ | `HANDOVER-STORY-4.7.md:243` rend la citation entière, *« fuat »* compris |

---

### Les constats de la passe 2

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 14 | 🟠 majeur | `Docs/commandes/README.md:460` | **Un huitième compte faux au présent, que ce lot a faussé** : *« sans lui, **les 42 lignes** que le seed y pose ne seraient regardées par personne »*. Le seed en pose **43** par environnement depuis `cycle/2.json`. ⚠️ **Et la cause est dans le compte rendu** : il déclare avoir balayé avec *« `\b84\b`, **`\b42 versions`**, `\b181\b`, **`19 créatures`** »* — **deux de ses quatre motifs ne sont pas des nombres nus**, et `\b42 versions` ne peut pas rencontrer « les 42 lignes ». Le motif nu `\b42\b` la trouve en une seconde | C'est la **troisième fois** que ce fichier porte un compte faussé par un lot : majeur 2 de la story 4.6 *(ligne 3024)*, majeur 1 de la passe 1 *(trois lignes)*, celle-ci. Un lecteur qui vient chercher combien le seed pose de lignes le lit faux |
| 15 | 🟠 majeur | `Docs/moteur/lire-une-carte.md:121` et `:122` | **Le document de référence de la lecture d'une carte se contredit, et c'est ce lot qui l'a fait.** ① `:121` écrit *« ou qu'elle **imprime** sa propre unité (**le Cycle**, la Nécrose, la Vieille souche) »* — **le Cycle n'imprime plus d'unité**, `cycle/2.json` n'a pas de clé `unit`, et **cinq lignes plus bas** le même document écrit *« une carte qui pose une COPIE n'écrit aucun chiffre … C'est le cas du Cycle, et de lui seul »*. ② `:122` écrit *« **Les trois cartes** qui impriment leur unité »* ; il y en a **deux**, et **son propre test le dit** — `every-card.test.ts:304` : `expect(carrying(words, 'creature')).toEqual(['necrosis', 'old-stump'])` | Le document est le seul endroit où le compte des garde-fous est écrit, et il énonce la règle inverse de celle que son test tient. C'est le même document pris en défaut **quatre passes à la 4.5, deux à la 4.6, et à la passe 1 de celle-ci** |
| 16 | 🟠 majeur | `artifacts/stories/STORY-4.7…md:123` · `:330` · `:414` · `:430` | **Un écart non déclaré entre la spécification et le code.** La story écrit la notation **`/green`** à **quatre** endroits, dont son critère de fin *(`:430` : « `Docs/moteur/reference.md` porte les mots neufs — `like`, `color`, `colors`, **`/green`** »)*. Le code écrit **`/color-green`**, un mot clé par couleur. ⚠️ **Le code a raison** — le glossaire exige `mot-valeur` et non un mot nu, *« sinon toute faute de frappe deviendrait un nom de terrain »* —, mais **la story n'a pas été corrigée et l'écart n'est déclaré nulle part** : il n'est pas dans les trois écarts du compte rendu, qui emploie `/color-green` partout **sans dire que la story disait autre chose** | `story-workflow.md` : *« Un écart tu, découvert par le relecteur, est un défaut majeur. »* Et le critère de fin `:430` est, **à la lettre**, non tenu : `reference.md` ne porte pas `/green`. Son intention l'est |
| 17 | 🟡 mineur | `Docs/moteur/lire-une-carte.md:310` | *« Les rouges ci-dessous sont comptés sur la SUITE ENTIÈRE — `npx vitest run`, **2782 tests**, 87 fichiers »*, alors que la suite en porte **2862** — et `:316`, **six lignes plus bas**, écrit *« remesuré … le 2026-12-10 : toujours 8, **sur 2862** »*. Le document annonce deux portées pour la même table | La ligne existe précisément pour qu'un lecteur retrouve le compte en refaisant la brisure. Avec deux nombres, il ne sait pas lequel viser |
| 18 | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.7.md:209` | *« le plateau, les modificateurs, **les cinq listes d'un camp** ✅ oui »*. Un `SideState` en porte **sept** : `movedThisTurn`, `mayWalkAgain`, **`walkedAgain`**, **`mayStrikeFree`**, `usedPowerThisTurn`, `inert`, `paying`. `freshId` en lit **cinq** ; les deux autres sont couvertes **par conséquence** — elles ne sont écrites qu'avec `movedThisTurn` et vidées avec elle — **et non par lecture**. ⚠️ **J'ai vérifié : aucune des deux ne peut cacher un identifiant**, donc ce n'est pas un défaut du jeu | C'est le raisonnement qu'une relecture suivante devra refaire depuis zéro, faute d'être écrit. Et la phrase laisse croire que les listes d'un camp sont toutes lues |
| 19 | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.7.md:158` | La table des brisures annonce **4** pour *« les deux étiquettes ne s'écrivent plus que si la carte le dit »*. C'était 4 à la passe 1 ; **depuis qu'il a ajouté son propre test du compte des créatures, c'est 5** — mesuré : `every-card.test.ts :: writes the two numbers on every creature of the repository` s'y ajoute | `build-test-dev-commands.md` : *« Les mesures d'un compte rendu se prennent en dernier, après la dernière modification. »* Il a ajouté un test **après** sa mesure et n'a pas repris le chiffre |

**Aucun bloquant.** Les sept décisions de l'utilisateur sont tenues, mesurées, et chaque règle neuve
est éprouvée en cassant la ligne qui la tient. **Les trois majeurs sont de la prose** — deux comptes
faux au présent et un écart de spécification non déclaré — et aucun ne touche le jeu.

---

### Ce qui est bien fait, à la passe 2

- **Sa correction du moteur est la meilleure chose de ce lot.** Il a posé la question que je lui
  demandais de poser, **il y a répondu par une mesure**, il a trouvé que la réponse était *oui, c'est
  dangereux*, et il a corrigé **le code** au lieu de la phrase. Sa mesure se rejoue à l'identique, son
  cas témoin est juste, et la règle qu'il invoque est écrite à trois endroits du dépôt depuis la
  story 3.15.
- **Il a confessé un faux test de lui-même, avec sa mécanique exacte** — `played()` ne donne les
  cristaux que d'une carte, le Cycle était refusé, et l'assertion était vraie d'une case vide. Le test
  récrit porte **trois** verrous avant l'assertion qui compte. C'est la forme que `build-test-dev-commands.md`
  demande, appliquée à lui-même sans qu'on le réclame.
- **Les onze tests du Cycle, lus un par un : aucun ne serait vrai d'un plateau vide.** Chacun porte
  une liste d'événements exacte, un `toBeDefined()`, ou une lecture qui tombe sur `undefined`.
- **Son écartement de la case occupée est le modèle du genre** : il dit ce qu'il a essayé, avec sa
  position, ses trois graines et son résultat — et sa raison se vérifie **sur la donnée**, que j'ai
  relue : quatre cartes seulement portent un déclencheur dans tout le dépôt, et aucune ne peut
  prendre la case du cadavre.
- **Les dix mesures sont exactes au chiffre près**, les quatre chiffres de couverture compris, et
  l'ordre mélangé passe.
- **Son avis sur `unknownWord` est juste, et pour la bonne raison** : il a regardé ce que l'auteur
  d'une carte **lit**, pas ce que la liste fermée contient.

### Ce que je recommande

1. **`Docs/commandes/README.md:460`** — *« les 42 lignes »* → **43**. Et refaire le balayage avec des
   **nombres nus**, `\b42\b` et non `\b42 versions` : c'est la différence entre trouver et ne pas
   trouver.
2. **`Docs/moteur/lire-une-carte.md:121-122`** — retirer le Cycle de la liste des cartes qui
   impriment leur unité, et passer *« les trois cartes »* à **deux**. Le compte est déjà tenu par
   `every-card.test.ts:304` : il suffit de le lire.
3. **Déclarer l'écart `/green` → `/color-green`** dans la story, avec sa raison *(la notation veut un
   mot clé, pas un mot nu)*, et corriger les quatre lignes — dont le critère de fin.
4. **`lire-une-carte.md:310`** — *« 2782 tests »* → **2862**, pour que les deux lignes de la même
   table disent la même portée.
5. **Les deux mineurs du compte rendu** : *« les cinq listes d'un camp »* → dire qu'il y en a sept et
   pourquoi les deux dernières n'ont pas à être lues ; et la brisure des étiquettes → **5**.

### Ce que j'ai touché, et rendu

Six brisures, chacune restaurée depuis une copie prise avant, et **l'empreinte confrontée après** :

| Fichier | md5 avant | après restauration |
|---|---|---|
| `packages/engine/src/match/spell.ts` | `7233681371abc85d6c3e4f0b37a90391` | **identique** *(deux brisures)* |
| `packages/cards/cycle/2.json` | `313899afe4dfc7cb76fa6d14b0047c26` | **identique** |
| `packages/card-text/src/text.ts` | `e1653f09687035a3323485d82d7617ad` | **identique** |
| `packages/engine/src/cards/card.ts` | `d2e2a7b5dcb4c5b13a470046e2b69fc1` | **identique** *(quatre brisures)* |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | `2647ae51f66a7a25a339070b9d32b4fb` | **identique** après `write-card-seed` |

Deux scripts jetables à la racine — `ctrl47rev.tmp.ts` et `probe47rev.tmp.ts` — **supprimés**
*(`ls *.tmp.ts` ne rend rien)*. **La suite est laissée verte** : dernière exécution après toutes les
restaurations, **2862 verts / 0 rouge / 87 fichiers**. Aucune partie laissée en base *(0 ligne)*,
aucun serveur de développement démarré, **jamais `--scope prod`**. **Rien n'est stagé, rien n'est
commité, et aucun des trois statuts n'est passé DONE** — il reste des défauts.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 2 close le 2026-12-10

**Ce qui tient** : les onze défauts de la passe 1 sont traités, et les cinq que je devais rejouer se
rejouent à l'identique — sa mesure de l'identifiant réemployé, son cas témoin, les trois brisures de
`colorsOf`, les 26 tests de `lire-une-carte.md`, et les 14 extraits de feuilles confrontés aux
feuilles commitées. **Sa correction du moteur est méritée** : la règle qu'il invoque est écrite à
trois endroits du dépôt depuis la story 3.15, donc il n'avait aucun choix de jeu à soumettre. **Et
aucun de ses onze tests du Cycle ne serait vrai d'un plateau vide.**

**Ce qui ne tient pas** : un huitième compte faux au présent, dans le fichier même qui a déjà payé
cette faute deux fois, et que son propre motif de balayage ne pouvait pas trouver ; un document de
référence qui, en deux lignes voisines, dit du Cycle l'inverse de ce que son propre test tient ; et
un écart entre la story et le code — `/green` contre `/color-green` — que le code a raison de porter
mais que personne n'a déclaré.

| Gravité | Combien |
|---|---|
| 🔴 bloquant | **0** |
| 🟠 majeur | **3** *(14, 15, 16)* |
| 🟡 mineur | **3** *(17, 18, 19)* |

**La story n'est pas close.** Les trois fichiers restent en 🔨 **EN COURS** : il reste trois majeurs,
et aucun n'est du jeu — c'est de la prose et une spécification à remettre d'accord avec son code.

---

## La passe 3

*Relue le 2026-12-10. Rapport écrit au fur et à mesure. La ligne de statut qui fait foi est en fin de fichier.*

**Le point de départ** : la passe 2 avait rendu 0 bloquant, 3 majeurs, 3 mineurs, et aucun ne touchait
le jeu. Cette passe-ci vérifie les six corrections, **juge le remède qu'il a posé contre la cause** —
un test qui tient les chiffres de `Docs/moteur/lire-une-carte.md` — et cherche la troisième forme du
défaut de famille de ce lot : *une affirmation plus forte que ce qu'on peut reproduire*.

### Les mesures de la passe 3

| Commande | Résultat obtenu | Annoncé | |
|---|---|---|---|
| `npm test` *(`vitest --reporter=json`, jamais `grep`)* | **2863** verts / **0** rouge / **87** fichiers | 2863 / 0 / 87 | ✅ |
| `npm test -- --sequence.shuffle.tests --sequence.shuffle.files` | **cinq exécutions** : 2863/0 · 2863/0 · 2863/0 · 2863/0 · **et une à 2862/1** | *« 2863 — l'ordre mélangé passe aussi »* | ❌ **constat 20** |
| `npm run coverage` | **100 %** — **4645** instructions · **3250** branches · **854** fonctions · **3923** lignes | les quatre mêmes | ✅ |
| `npm run typecheck` · `typecheck:engine` | **0** · **0** | 0 | ✅ |
| `npm run lint` | **0** | 0 | ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` | idem | ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | 120 PASS | ✅ |
| `npm run db:reset` | **non lancé** — l'utilisateur travaille en parallèle, et un reset emporterait ses parties. `db:test` seul, comme la consigne l'autorise | — | — |
| `npm run write-card-seed` *(branche `main`)* | **reproductible à l'octet** : `2647ae51f66a7a25a339070b9d32b4fb` avant **et** après · `grep -c "::jsonb"` = **86** · **43 versions comptées sur le disque** *(39 dossiers de cartes)* · **17 cartes communes**, le chiffre que `Docs/commandes/README.md:468` écrit | 86 lignes, 43 versions | ✅ |
| la partie du §11 du PRD | `npm run replay -- --scope local --from mate-in-nine` puis `end` → *« the match is over »*, **aucune dérive** | — | ✅ |
| `git diff --cached` | **vide** | vide | ✅ |
| `git diff --stat vitest.config.ts vitest.setup.ts` | **vide** — aucune exclusion neuve de la couverture | — | ✅ |
| parties laissées en base | `select … from public.match` → **deux lignes, les deux `shipped`** *(« le mat du §11 du PRD », `local` et `prod`)*. **Zéro partie non livrée** | — | ✅ |
| fichiers jetables à la racine | **aucun** — `ls *.tmp.ts` ne rend rien | — | ✅ |

**Neuf des dix mesures annoncées sont exactes au chiffre près.** La dixième — l'ordre mélangé — ne se
reproduit pas toujours : voir le **constat 20**.

### 1 — Le remède contre la cause : **il tient, et il tient dans les deux sens**

C'est le point principal de cette passe. Je lui avais demandé de trouver **ce qui fait rouiller**
`Docs/moteur/lire-une-carte.md`, pris en défaut huit fois en trois stories, plutôt que la ligne.

Sa réponse — les comptes vivent dans une table en chiffres, et `every-card.test.ts`,
*« keeps the counts of lire-une-carte.md in step with the data »*, la lit et la confronte à la donnée.

#### Les deux brisures qu'il annonce, refaites

| Ce que j'ai cassé | Rouges nommés |
|---|---|
| le **document** dit **19** créatures au lieu de 18 *(`:317`)* | **1** — `keeps the counts of lire-une-carte.md in step with the data` |
| le **document** dit **4** cartes à `instead` au lieu de 3 *(`:319`)* | **1** — le même |
| la **donnée** perd un `creature` *(`fr.ts:324`, `'spore'` retiré)* | **5**, dont le même — et avec lui `names every card that writes its own sentence…`, `names the creature as the language names it…`, `says nothing for a card that poses a COPY…` et la feuille française |

**Les deux sens rougissent.** Le document ne peut plus mentir sur ces cinq chiffres, ni la donnée
dériver sans que le document suive.

#### ⚠️ La question qui compte : **que fait ce test quand il ne trouve rien ?**

C'est la façon dont un test qui lit un fichier mente le plus facilement. **J'ai cassé sa lecture de
quatre façons, et elle rougit les quatre fois** :

| Ce que j'ai fait au document | Ce que le test a fait |
|---|---|
| **le libellé renommé** — `` `spellSays` `` → `` `spellsays` `` | ❌ **rouge**, 1 nommé |
| **une ligne dupliquée** — deux lignes `` `creature` ``, l'une à 2, l'autre à 9 | ❌ **rouge**, 1 nommé |
| **la table entière supprimée** *(les cinq lignes)* | ❌ **rouge**, 1 nommé |
| un chiffre changé *(ci-dessus)* | ❌ **rouge**, 1 nommé |

La mécanique est juste, et elle est dans le code : `counted()` n'accepte qu'**une** ligne de deux
colonnes dont la seconde est un nombre nu — `rows.length === 1 ? … : undefined` — et une boucle
exige ensuite que **les cinq libellés** rendent une valeur définie :

```ts
for (const what of ['les cartes du dépôt', 'posent une créature', '`spellSays`', '`instead`', '`creature`']) {
  expect(counted(what), `no row says « ${what} »`).toBeDefined();
}
```

**C'est exactement la garde qui manquait.** Sans ces cinq lignes, un libellé renommé aurait rendu
`undefined` et le test aurait comparé `undefined` à `undefined` : vert sur rien. Et le piège qu'il
déclare avoir rencontré — *« le mot `instead` paraît dans trois autres tables du document »* — se
vérifie : `grep -n instead` rend bien quatre lignes, dont une seule est une ligne de deux colonnes.

**Verdict sur le remède : il tient.** C'est la bonne réponse à la bonne question, et c'est la
meilleure chose de cette passe.

#### Mais la table ne couvre pas tout, et le document se trompe sur ce qu'elle laisse dehors

La table porte **cinq** chiffres. Restent **hors d'elle**, dans le même document :

| Ce qui reste dehors | Tenu par quoi ? | Juste aujourd'hui ? |
|---|---|---|
| les **rouges d'une brisure** — 4 · 3 · 8 *(`:331-334`)* | rien, et le document le dit | ✅ **les trois se reproduisent** — voir ci-dessous |
| le **nombre de tests** du fichier *(`:278`)* | rien, et le document le dit | ❌ **non — constat 22** |
| les **sept garde-fous** *(`:276`)*, remplacés par un *« critère vérifiable »* | **rien, et le document ne le dit pas** | ❌ **le critère est faux — constat 21** |

**Les trois rouges d'une brisure, remesurés sur la suite entière** — et les noms de tests que le
document écrit sont exacts, un par un :

| La ligne cassée | Rouges | Les noms |
|---|---|---|
| un **effet** ne lit plus la phrase de sa carte *(`text.ts:406`)* | **4** ✅ | `reads Nécrose in English…` · `rents each line in by its OWN depth` · les **deux** feuilles |
| un **changement** ne lit plus la phrase de sa carte *(`text.ts:584`)* | **3** ✅ | `makes the Mage's wall lose the WALL…` · les deux feuilles |
| une carte n'écrit plus **tout son sort** *(`text.ts:173`)* | **8** ✅ | les six nommés par le document, plus les deux feuilles |

### 2 — Mon jugement sur le retrait de la taille de la suite : **c'est un bon retrait**

Il a retiré *« 2782 tests »* de l'en-tête de la table des brisures, au motif que *« ce qui compte est
la portée de la mesure, pas le total »*.

**C'est juste, et pour trois raisons que j'ai vérifiées :**

1. **Ce qu'un lecteur a besoin de savoir pour refaire la brisure est la portée, et elle est restée**
   écrite en clair : *« comptés sur la SUITE ENTIÈRE — `npx vitest run`, tous les fichiers — et non
   sur `packages/card-text` seul »*. J'ai refait les trois brisures avec cette seule indication et
   **j'ai retrouvé 4, 3 et 8**.
2. **Le nombre retiré était faux** *(2782 contre 2862)*, et il se refaussait à chaque story — y
   compris à l'intérieur de cette story, où la suite est passée de 2862 à 2863.
3. **Aucune information actée n'est partie avec lui**, et c'est ce qui le sépare du retrait de trois
   nombres de la story 4.5 : là-bas, les chiffres retirés portaient quelque chose. Ici, le total de
   la suite ne sert à aucun raisonnement — il n'entre dans aucune comparaison, et les trois chiffres
   qui comptent sont restés, avec le nom de chaque test qui rougit.

**Ce n'est pas une perte.** Un nombre qu'on ne peut pas tenir et qui ne sert à rien est mieux dehors.

### 3 — Les trois majeurs et les trois mineurs de la passe 2, un par un

| # | Gravité | Traité ? | La preuve que j'ai prise |
|---|---|---|---|
| **14** | 🟠 | ✅ **oui** | `Docs/commandes/README.md:460` dit **43** lignes. ⚠️ **Et j'ai refait le balayage moi-même, depuis la racine, avec des nombres nus** — `\b42\b`, `\b84\b`, `\b181\b`, `\b19\b`, `\b24\b`, plus `\b2782\b`, `\b2820\b`, `\b2853\b` — sur tout le dépôt. **Aucun compte faux ne reste** dans ce fichier : `43 × 2 = 86` *(`:3024`)*, `18 listes · 183 mots` *(`:247`, `:339`)*, `39 cartes` *(`:453`, `:466`)*, `17 cartes communes` *(`:468`)* — ce dernier recompté sur le disque, et il est juste |
| **15** | 🟠 | ✅ **oui** | `lire-une-carte.md:121` ne nomme plus le Cycle parmi les cartes qui impriment leur unité *(« la Nécrose, la Vieille souche »)*, et `:122` ne dit plus « les trois cartes ». La contradiction avec `every-card.test.ts:304` est levée |
| **16** | 🟠 | ✅ **oui** | `grep -rn "/green\b"` sur le dépôt : **plus un seul**. Les quatre endroits de la story portent `/color-green` *(`:123`, `:330`, `:414`, `:430`)*, **et l'écart est déclaré deux fois** — dans la story elle-même *(`:123`, avec sa raison : le glossaire exige `mot-valeur`, et la leçon de la 3.16 sur le nom d'un terrain)* et dans la section des écarts du compte rendu *(écart 3)* |
| **17** | 🟡 | ✅ **oui** | *« 2782 tests »* est parti, et c'était le bon geste — voir ma section 2 |
| **18** | 🟡 | ✅ **oui, et il a refait la démonstration au lieu de la croire** | Sa table dit **sept** listes, et c'est le chiffre : `match.ts:93-150` en porte sept. Et sa démonstration est juste, vérifiée ligne par ligne : `activation.ts:247` ajoute `unit.id` à `movedThisTurn`, `:252` et `:254` ajoutent **le même** `unit.id` à `walkedAgain` et `mayStrikeFree` **dans le même objet littéral**, et `turn.ts:144-147` vide les trois ensemble. Les deux que `freshId` ne lit pas sont donc en permanence un sous-ensemble de celle qu'il lit : **rien ne peut s'y cacher.** `mayStrikeFree` n'est touchée ailleurs qu'en retrait *(`:567`)* |
| **19** | 🟡 | ✅ **oui** | La brisure des étiquettes, refaite — les deux `??` remis en conditions : **5 rouges**, exactement ceux que sa table nomme désormais *(`writes the two numbers on every creature…`, `are labels, not sentences…`, `say « Obstacle »…`, et les deux feuilles)* |

### 4 — Ce que la chasse à la troisième forme a donné

La question posée : *qu'est-ce qui, dans cet état, est affirmé sans être tenu ?* — et la piste
donnée : **il vient d'écrire un test qui lit un document**, et un tel test mente de deux façons.

**La première façon — ne rien trouver et se taire — n'existe pas ici** : je l'ai cherchée de quatre
côtés et elle rougit les quatre fois *(section 1)*. **Il a bouché le trou que je venais lui
demander.**

**Mais la troisième forme est là, et elle est au même endroit que les deux premières** : le lot a
ajouté des tests à `every-card.test.ts` **après** avoir écrit la prose qui les compte. Le fichier en
porte **27** ; le document dit **26**, et le *« critère vérifiable »* qui remplace un test pour les
sept garde-fous est **faux depuis le test qu'il vient d'écrire**. C'est exactement la mécanique du
majeur 19 de la passe 2 — *une mesure prise avant la dernière modification* —, pour la troisième
fois dans ce lot, et dans le document que cette passe devait justement mettre à l'abri.

### Les constats de la passe 3

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 20 | 🟠 majeur | `scripts/match-command.test.ts:544` | **L'ordre mélangé ne passe pas toujours.** Cinq exécutions de `npm test -- --sequence.shuffle.tests --sequence.shuffle.files` : quatre à **2863/0**, et une à **2862 verts / 1 rouge** — *« the three verbs of 4.1.3, run for real > writes a name into the log, and keeps the folder where it was »*, `expected 1 to be +0` : le `rename-game` lancé en sous-processus a rendu **1** au lieu de 0. ⚠️ **Ce n'est pas de ce lot** : ce fichier est **inchangé** par rapport à `HEAD` *(absent de `git status`)*, il parle à la **vraie base locale** en sous-processus, et le défaut **ne se reproduit pas** en le lançant seul, mélangé, trois fois sur trois. Aucune autre partie de la base ne portait le nom `le mat du PRD` au moment de ma mesure *(j'ai interrogé la table : deux lignes, les deux `shipped`, nommées « le mat du §11 du PRD »)*. ⚠️ **Et le compte rendu annonce *« 2863 verts — l'ordre mélangé passe aussi »***, ce qui est vrai quatre fois sur cinq et faux une fois sur cinq | **Le critère de fin de la story n'est pas tenu à la lettre** : *« La suite passe aussi en ordre mélangé »*. ⚠️ **Pourquoi je ne le mets pas en 🔴** : `npm test` dans l'ordre du dépôt est vert **cinq fois sur cinq**, le test qui tombe est dans un fichier que ce lot n'a jamais touché, et rien du Cycle n'est en cause. Mais `build-test-dev-commands.md` dit *« Ne jamais laisser une suite de tests rouge derrière soi »*, et un test qui tombe une fois sur cinq est pire qu'un test qui tombe toujours : personne ne le croira |
| 21 | 🟠 majeur | `Docs/moteur/lire-une-carte.md:276` | **Le *« critère vérifiable »* des sept garde-fous est faux, et c'est le test que ce lot vient d'écrire qui le casse.** Le document écrit : *« ce sept n'est pas un compte du fichier : c'est une sélection par sujet … **Le critère est donc vérifiable : tout test de ce fichier qui nomme l'une des trois, ou la clé `spellSays`, est dans la table ; les autres n'y sont pas.** »* ⚠️ **Deux tests du fichier le satisfont et ne sont pas dans la table** : ① `every-card.test.ts:262`, *« keeps the counts of lire-une-carte.md in step with the data »* — **le test neuf de ce lot** —, qui nomme la clé à `:288` : `expect(counted('`spellSays`')).toBe(carrying('spellSays'))` ; ② `every-card.test.ts:319`, *« counts the cards that pose a creature… »*, qui nomme **deux** des trois cartes à `:324` : `toEqual(['awaken', 'cycle', 'necrosis', 'old-stump'])` *(celui-là est antérieur au lot — `git show HEAD` le porte déjà)*. Appliquer le critère rend **neuf** lignes, pas sept. ⚠️ **Et `:322` en découle** : *« **Deux** comptes qu'aucun test ne peut tenir »* — il y en a **trois**, le sept des garde-fous étant tenu par rien du tout maintenant que son critère est faux, et il n'est pas dans la liste des deux | Ce critère est **la seule chose qui tient le sept**, puisque le document dit expressément qu'aucun test ne le tient. Un lecteur qui l'applique obtient neuf, conclut que la table est fausse, et ne peut pas savoir laquelle des deux l'est. C'est le même document, pour la **troisième** story de suite |
| 22 | 🟡 mineur | `Docs/moteur/lire-une-carte.md:278` | *« **Le fichier en porte 26 au total**, comptés avec **vitest** »*. **Il en porte 27.** Mesuré deux fois, comme le document lui-même l'exige — `npx vitest run packages/card-text/src/every-card.test.ts --reporter=json`, `assertionResults.length` = **27**, et `numTotalTests` = 27. Le vingt-septième est `keeps the counts of lire-une-carte.md in step with the data`, **ajouté à la passe 2 après que ce 26 a été écrit** — la suite est passée de 2862 à 2863 dans le même geste | C'est **le seul des trois comptes hors table que le document déclare lui-même devoir remesurer à la main**, et il est faux le jour où il l'écrit. `build-test-dev-commands.md` : *« Les mesures d'un compte rendu se prennent en dernier, après la dernière modification. »* |
| 23 | 🟡 mineur | `Docs/moteur/lire-une-carte.md:310` · `artifacts/stories/HANDOVER-STORY-4.7.md:264` · `packages/card-text/src/every-card.test.ts:256` | **Trois phrases de ce lot emploient deux tournures que `parler-clair.md` interdit** : *« il **recopie des comptes de la donnée** … et **aucune machine ne les relit** »*. L'entrée qui les interdit porte la date du **2026-12-10** et les mots de l'utilisateur — *« Incompréhensible. des comptes?? »* — et dit quoi écrire à la place : *« des nombres recopiés à la main »*, et *« rien ne le vérifie »*, ou mieux *« un test qui recompte les créatures et échoue si le document dit un autre nombre »*. ⚠️ **Je le mets en mineur et pas en bloquant** parce que l'entrée est arrivée **pendant ma relecture** : `.claude/rules/parler-clair.md` était **propre** à mon premier `git status` et modifié au suivant | Trois lignes à récrire, dans les mots que l'utilisateur a demandés. La règle vise d'abord les documents, et les trois phrases sont dans un document, un compte rendu et un commentaire de test |

**Aucun bloquant.** Les sept décisions de l'utilisateur sont tenues, les onze tests du Cycle sont là
*(comptés avec vitest : le `describe` « Cycle — your green-mana creatures come back where they died
(4.7) » en porte **onze**)*, les quatre mesures de couverture sont exactes, et **le remède contre la
cause tient dans les deux sens et rougit quand il ne trouve rien**. Ce qui reste est un test qui
tombe une fois sur cinq en ordre mélangé — **et qui n'est pas de ce lot** — et trois phrases fausses
ou interdites, toutes dans le même document.

### Ce qui est bien fait, à la passe 3

- **Il a répondu à la question posée, pas à la ligne.** On lui demandait la cause ; il a nommé la
  cause, posé un test qui la tient, et **mis la garde qui empêche ce test de se taire** — les cinq
  `toBeDefined`. C'est la seule fois de ce lot où une correction vaut mieux que ce qu'on demandait.
- **Les deux brisures qu'il annonce se reproduisent à l'identique**, 1 rouge nommé chacune, et la
  brisure de la **donnée** aussi, que je n'avais pas demandée.
- **Les trois rouges de la table des brisures — 4, 3, 8 — se reproduisent tous les trois**, et chaque
  nom de test que le document écrit est exact. Je les ai refaits avec la seule portée que le document
  donne, sans le total de la suite : ça marche.
- **Sa démonstration sur les sept listes d'un camp est juste**, refaite ligne par ligne sur
  `activation.ts` et `turn.ts`.
- **Son balayage à nombres nus a tenu** : le mien, refait depuis la racine sur huit nombres, n'a rien
  trouvé de plus.
- **Le seed est reproductible à l'octet** et les deux comptes qui le décrivent — 43 et 86 — se
  mesurent, l'un sur le disque, l'autre dans le fichier.

### Ce que je recommande

1. **`scripts/match-command.test.ts:544`** — comprendre pourquoi `rename-game` rend 1 une fois sur
   cinq en ordre mélangé, et le réparer. Ce n'est pas de cette story, mais c'est le critère de fin de
   cette story. La piste : ce test parle à la **vraie base locale** dans un sous-processus, pendant
   que d'autres fichiers y écrivent — la faute que le dépôt a déjà payée le 2026-12-02 sur les quatre
   tests de `save-as` qui partageaient un nom.
2. **`Docs/moteur/lire-une-carte.md:276`** — le *« critère vérifiable »* est faux. Deux choix : soit
   mettre les deux tests manquants dans la table *(elle en porterait neuf)*, soit resserrer le critère
   pour qu'il désigne vraiment les sept — par exemple *« les tests qui LISENT une phrase écrite à la
   main »*, ce qui écarte ceux qui n'en comptent que le nombre. Et corriger `:322` : **trois** comptes
   hors table, pas deux.
3. **`Docs/moteur/lire-une-carte.md:278`** — *« 26 »* → **27**, remesuré avec vitest.
4. **Les trois phrases interdites** — *« des comptes »*, *« aucune machine ne les relit »* — récrites
   dans les mots que l'utilisateur a donnés le 2026-12-10.

### Ce que j'ai touché, et rendu

Neuf brisures, chacune restaurée depuis une copie prise avant, **et l'empreinte confrontée après** :

| Fichier | md5 avant | après restauration |
|---|---|---|
| `Docs/moteur/lire-une-carte.md` | `94f8f291858140d9dbda08fc3da35301` | **identique** *(quatre brisures)* |
| `packages/card-text/src/languages/fr.ts` | `eaa69083d44b3d62e91b4530b9872a93` | **identique** *(une brisure)* |
| `packages/card-text/src/text.ts` | `e1653f09687035a3323485d82d7617ad` | **identique** *(quatre brisures)* |
| `packages/card-text/src/languages/en.ts` | `e579bee09eff7512195409f6f96a8ae9` | **identique** *(non touché)* |
| `packages/cards/cycle/2.json` | `313899afe4dfc7cb76fa6d14b0047c26` | **identique** *(non touché)* |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | `2647ae51f66a7a25a339070b9d32b4fb` | **identique** après `write-card-seed` |

`md5sum -c` rend « Réussi » sur les cinq. **La suite est laissée verte** — dernière exécution après
toutes les restaurations : **2863 verts / 0 rouge / 87 fichiers**. **Aucune partie créée**, donc
aucune à effacer *(la base ne porte que ses deux lignes livrées)*, **jamais `--scope prod`**, aucun
serveur de développement démarré, aucun fichier jetable laissé à la racine. **Rien n'est stagé, rien
n'est commité.**

### Le périmètre, confronté au compte rendu

La boucle du compte rendu, relancée telle quelle, rend **deux** lignes :

- `artifacts/stories/STORY-le-mode-spectateur.md` — le fichier de l'utilisateur, **écarté par la
  consigne** ;
- `.claude/rules/parler-clair.md` — **apparu pendant ma relecture**. Il était **propre** à mon
  premier `git status` et modifié au suivant : une entrée neuve, datée du 2026-12-10, avec les mots
  de l'utilisateur. **Ce n'est donc pas un fichier tu par le compte rendu** — il n'existait pas quand
  le compte rendu a été écrit. Je ne le juge pas et je n'y touche pas ; il donne seulement le
  constat 23.

**Le contrôle refait à côté, ligne par ligne** : les **45** entrées de `git status` sont celles du
début de ma relecture *(44)*, plus `parler-clair.md`. **Et le contrôle inverse** — chaque chemin de
fichier que le compte rendu nomme existe-t-il et est-il bien modifié ? — ne rend qu'une seule
anomalie : `review47c.tmp.ts`, que le compte rendu dit être *« à la racine »* et qui **n'y est plus**
*(la session de relecture de la passe 1 l'a supprimé)*. Ce n'est pas un défaut du développeur : c'est
une phrase sur un fichier qui n'était pas à lui. **Aucun fichier livré n'échappe au compte rendu.**

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 3 close le 2026-12-10

**Ce qui tient** : les six défauts de la passe 2 sont traités, et le remède qu'il a posé contre la
cause — un test qui confronte les cinq chiffres de `Docs/moteur/lire-une-carte.md` à la donnée —
**tient dans les deux sens et rougit quand il ne trouve rien** : libellé renommé, ligne dupliquée,
table supprimée, chiffre faux, donnée changée — cinq façons de le faire mentir, cinq rouges nommés.
Les trois rouges de sa table des brisures se reproduisent tous les trois, les onze tests du Cycle
sont là, et les dix mesures sont exactes au chiffre près, sauf une.

**Ce qui ne tient pas** : l'ordre mélangé est tombé **une fois sur cinq**, sur un test que ce lot n'a
jamais touché, et le compte rendu l'annonce vert ; et le document que cette passe devait mettre à
l'abri porte encore **deux affirmations fausses** que le lot a lui-même cassées en ajoutant un test
après avoir écrit la prose — le *« critère vérifiable »* des sept garde-fous, et *« 26 tests »* là où
il y en a 27. Plus trois phrases dans les tournures que l'utilisateur a interdites aujourd'hui.

| Gravité | Combien |
|---|---|
| 🔴 bloquant | **0** |
| 🟠 majeur | **2** *(20, 21)* |
| 🟡 mineur | **2** *(22, 23)* |

**La story n'est pas close.** Les trois fichiers restent en 🔨 **EN COURS**. **Rien du jeu n'est en
cause** : la carte, le moteur, les quatre formes du filtre de couleur et la copie d'une pièce sont
tenus par des tests que j'ai cassés un par un. Ce qui reste est un test qui tombe une fois sur cinq
et de la prose fausse — mais la prose fausse est, pour la troisième story d'affilée, dans le même
document, et le critère qui devait la tenir ne la tient pas.

---

## La passe 4

*Relue le 2026-12-10. Rapport écrit au fur et à mesure ; les mesures ci-dessous ont été reprises
**deux fois** — une première sur l'état de 14h10, une seconde sur l'état final, parce que l'arbre a
changé en cours de relecture *(voir « L'état sur lequel je conclus », à la fin)*.*

### 1 — Le constat 20 : ce que j'ai vérifié, et ce que l'utilisateur a tranché pendant la passe

**L'écartement du constat 20 était déclaré, et ses quatre essais se reproduisent.** Puis
**l'utilisateur l'a annulé en cours de relecture** — *« bah non tu corrige immédiatement un test qui
plante »* — et le défaut est devenu une **correction**. Les deux états sont jugés ci-dessous.

#### Ce que j'ai vérifié avant l'annulation

| Ce que la consigne demandait | Ce que j'ai constaté |
|---|---|
| `git diff scripts/match-command.test.ts` vide | ✅ **vide** à 14h10 — le fichier était bien intact |
| l'écartement déclaré dans le compte rendu, avec ce qui a été essayé | ✅ **aux quatre endroits** : la table des quatre essais *(`:336-340`)*, l'écart 4 *(`:157`)*, la ligne de mesure qui porte la réserve *(`:120`)*, et « ce qui n'a pas été fait » *(`:366`)*. Le critère de fin de la story porte la réserve aussi *(`:428`)* |
| aucune partie en base | ✅ `select count(*) … scope='local' and not shipped` → **0** |

**Et j'ai refait ses quatre essais, un par un :**

| L'essai | Ce que j'ai obtenu |
|---|---|
| poser à la main une partie `le mat du PRD` dans `local`, puis lancer ce test seul | ✅ **il tombe** — `Tests 1 failed | 24 skipped (25)`, à `scripts/match-command.test.ts:544`, `expect(said.status).toBe(0)`. **Le mécanisme est prouvé.** Ligne effacée, le fichier repasse : **25 passed** |
| chercher l'autre écrivain de ce nom dans la vraie base | ✅ **il n'y en a pas.** `apps/web/lib/__tests__/simulation.test.ts:493` emploie le même littéral, mais son `store` est un `matchesHeld([], …)` *(`:66`)* — **en mémoire**. Sa réserve est juste |
| les deux fichiers ensemble, ordre mélangé | repris sur l'état final — voir les mesures |
| le fichier seul | ✅ **25 verts** |

**Mon jugement sur l'écartement, pendant qu'il tenait** : il était en règle — déclaré aux quatre
endroits, avec le mécanisme prouvé, le déclencheur non reproduit **dit comme tel**, le remède nommé
et le renvoi. C'est la forme que `story-workflow.md` exige. L'utilisateur a tranché autrement, et
c'est son droit.

### 2 — Le constat 21 : j'ai appliqué son critère aux **27** tests, un par un

Son critère, cité tel qu'il est écrit dans `Docs/moteur/lire-une-carte.md:278` :

> **Est dans la table tout test qui LIT une phrase écrite à la main** — qui en confronte le texte,
> un chiffre qu'elle annonce, ou un mot qu'elle affirme du plateau. **N'y est pas** un test qui ne
> fait que **compter** ces cartes sans lire une seule de leurs phrases.

**Je l'ai appliqué à la main aux 27 tests du fichier** — la liste des 27 vient de vitest
*(`assertionResults`)*, pas de `grep`. Voici le classement, en entier :

| # | Le test | Ce qu'il lit vraiment | Le critère | Dans la table ? |
|---|---|---|---|---|
| 1-10 | les cinq tests × deux langues de `every card` | tout le texte engendré, aucune phrase confrontée à sa carte | non | non ✅ |
| 11 | `is written without a dangling dash` | une carte fabriquée | non | non ✅ |
| 12 · 14 | `is what the reader produces today, card for card` | la **feuille commitée** contre ce que le lecteur produit. Elle **ne peut pas attraper un mensonge** : après refabrication, les deux côtés le portent | non | non ✅ |
| 13 · 15 | `holds the 39 cards of the repository` | un compte | non | non ✅ |
| 16 | `says the Cycle in two sentences…` | **la feuille du Cycle, au caractère près** | **oui** | **oui** ✅ |
| 17 | `is the only card whose reaction puts down a COPY…` | la **forme** de la carte, et que `spellSays` porte **deux** lignes | ⚠️ **ni le texte, ni un chiffre qu'elle annonce, ni un mot du plateau** | **oui** ⚠️ |
| 18 | `keeps the counts of lire-une-carte.md…` | des nombres | non | non ✅ *(c'était le ① du constat 21)* |
| 19 | `writes the two numbers on every creature…` | des étiquettes **engendrées** | non | non ✅ |
| 20 | `counts the cards that pose a creature…` | la liste, et une ligne **engendrée** *(« Chaque … »)* | non | non ✅ *(c'était le ②)* |
| 21 | `names every card that writes its own sentence…` | ⚠️ **la seule présence des clés** — `words.cards[id]?.[key] !== undefined`. **Aucune phrase.** Sa propre colonne du document le dit : *« la liste des cartes »* | ⚠️ **non — et sa seconde moitié l'écarte** : un test qui énumère ces cartes sans lire une seule de leurs phrases | **oui** ⚠️ |
| 22 · 23 · 24 | `keeps the hand-written sentences in step with…` | **les chiffres · la créature · la forme**, confrontés à la carte | **oui** | **oui** ✅ |
| 25 | `makes the Druid’s woods awaken…` | **les trois lignes de l'Animation, sur des littéraux** | **oui** | **oui** ✅ |
| 26 | `makes the Mage’s wall lose the WALL…` | une phrase `instead`, sur des littéraux — **et le document réserve *« une phrase écrite à la main »* aux trois `spellSays`** *(`:120`)*, donc le critère ne l'attrape pas | non, en contexte | non ✅ |
| 27 | `keeps a card with no sentence of its own…` | le modèle **générique**, pas une phrase de carte | non | non ✅ |

#### Ma réponse, en une phrase : **il n'en rend que six sur sept, et il n'en rend aucun de trop.**

**Ce qui est réparé, et c'est l'essentiel** : les **deux** tests que la passe 3 avait trouvés en trop
— le 18 et le 20 — sont **tous deux écartés** par la seconde moitié du critère. Il ne rend plus
**neuf** lignes pour une table de sept, et **aucun test du fichier qui lit une phrase n'échappe à la
table**. L'implication qui comptait est exacte.

**Ce qui reste** : deux des sept lignes ne **découlent** pas du critère — la 17, qui lit une
**forme**, et la 21, qui lit une **liste** —, et la colonne *« ce qu'il lit »* du document le dit
elle-même pour les deux. Pour la 21, la seconde moitié du critère irait même jusqu'à l'écarter si
l'on lit *« énumérer »* comme *« compter »*.

**Je ne le compte pas comme un défaut, et voici pourquoi** — ce n'est pas de l'indulgence, c'est la
différence entre une phrase fausse et une phrase incomplète :

1. **Aucune des deux moitiés du critère n'est démentie** : aucun test qui lit une phrase n'est hors
   de la table, et aucun test qui ne fait que compter n'y est. Le défaut de la passe 3 — *« appliquer
   le critère rend neuf »* — a disparu.
2. **Les sept lignes sont exactes, une par une** : les sept titres existent dans le fichier *(je les
   ai confrontés à la liste vitest des 27)*, et ce que la colonne annonce de chacun est ce que le test
   fait vraiment — je les ai relus tous les sept.
3. **Le document déclare lui-même la faiblesse qui reste**, et dans les bons termes : *« ce n'est pas
   une mesure, c'est une sélection par sujet »*, et *« le troisième est le plus fragile des trois …
   un critère qu'on relit à la main est plus faible qu'un test »*. Une faiblesse déclarée n'est pas
   une affirmation fausse.

#### ⚠️ Et la question qu'on m'a posée : **un test pourrait-il tenir ce critère ?**

**Une moitié, oui — et ce serait utile.** Pas la sélection *« lit une phrase »*, qui demande de
comprendre ce qu'un test fait. Mais **les sept titres, eux, se tiennent** : un test peut lire la
première colonne de cette table, en extraire les sept titres, et exiger que chacun soit le titre
d'un test du fichier. C'est exactement ce que fait déjà `counted()` pour la table des chiffres, et
c'est le trou qui reste : **aujourd'hui, renommer un de ces sept tests ne rougit rien**, et ce
document a déjà payé cette faute — *« les deux titres de tests périmés »*, passe 1, et *« majeur 59
de la passe 6 »* de la story 4.5.

**Je le mets en recommandation, pas en constat** : le critère n'affirme rien de faux aujourd'hui, et
cette garde est un travail à part, de la taille du test des chiffres.

### 3 — Les trois nombres hors table, et la chasse au quatrième

**Les trois sont nommés dans une table** *(`lire-une-carte.md:328-332`)*, avec pourquoi aucun test ne
les tient. **Et je les ai vérifiés tous les trois :**

| Le nombre | Porte-t-il sa commande ? | Juste aujourd'hui ? |
|---|---|---|
| les **rouges d'une brisure** | ⚠️ **pas dans sa ligne** — elle dit *« on casse, on compte, on écrit la date »*. Mais **la table qu'elle désigne la porte** : *« comptés sur la SUITE ENTIÈRE — `npx vitest run`, tous les fichiers »* *(`:340`)*, et la passe 3 a refait les trois brisures avec cette seule indication et retrouvé 4, 3 et 8 | ✅ |
| le **nombre de tests** de `every-card.test.ts` | ✅ **oui** — `npx vitest run … --reporter=json`, puis la longueur de `assertionResults` | ✅ **27** — c'est ce que j'ai mesuré, par cette commande exactement. **Le constat 22 est traité** |
| les **sept garde-fous** | ✅ *« on relit le fichier contre le critère »* — ce n'est pas une mesure, et le document le dit | ✅ les sept titres existent |

**Et je n'en ai pas trouvé de quatrième dans ce document.** J'ai relevé tous les nombres de
`lire-une-carte.md` : hors de la table des chiffres et de ces trois-là, il ne reste que des nombres
**recopiés d'une carte** — « 4 cristaux verts », « Dégâts 1 · Armure 0 », « 3 jetons d'armure » —,
et ceux-là **sont tenus** : les deux feuilles commitées et les trois garde-fous `… in step with …`
les confrontent à la donnée.

#### La chasse au nombre écrit comme un fait, dans tout le lot

J'ai pris **tous** les nombres de dix et plus que le lot ajoute, fichier par fichier
*(`git diff -U0` sur chacun, puis les nombres nus)*, et j'ai cherché ce qui les tient :

| Le nombre | Où | Qui le tient |
|---|---|---|
| **18** listes · **183** mots | `.claude/rules/language.md` · `Docs/commandes/README.md:247` et `:339` | ✅ `verbs.test.ts:369` et `:378`, sur des littéraux |
| **seize** phrases · **onze** · **cinq** | `.claude/rules/language.md` | ✅ `caught-first.test.ts` **lit la prose** et la confronte aux longueurs des listes — `WRITES_THE_COUNT`. C'est le modèle même du remède |
| **18** créatures | `packages/card-text/src/text.ts:…` *(commentaire)* · `lire-une-carte.md` | ✅ `every-card.test.ts:299`, `toHaveLength(18)`, et la table des chiffres |
| **43** versions · **86** lignes | `Docs/commandes/README.md:3024` · `scripts/write-card-seed.ts` | ⚠️ **rien ne lit cette prose** — mais **les deux sont justes**, mesurés : 43 fichiers de version sur le disque, 86 lignes `::jsonb` dans le seed |
| **39** cartes | `lire-une-carte.md` | ✅ la table des chiffres |

**Donc il reste deux nombres qu'un test pourrait recompter et que rien ne lit** — le 43 et le 86 de
`Docs/commandes/README.md`. **Je ne les compte pas comme un défaut** : ils sont **vrais**, et le
remède que le lot a promis portait sur `lire-une-carte.md`, le document qui mentait. Étendre la garde
à `Docs/commandes/README.md` est un travail à part, et c'est une recommandation.

### 4 — Les tournures interdites, balayées sur tout le lot

J'ai passé **vingt-huit** entrées de [`parler-clair.md`](../../.claude/rules/parler-clair.md) sur les
fichiers du lot — l'entrée *« des comptes »* du 2026-12-10 comprise. **Aucune ne reste** :

- *« des comptes »* et *« aucune machine ne les relit »* ne paraissent plus que **dans la citation du
  défaut lui-même** *(le compte rendu, constat 23)* et dans `HANDOVER-STORY-4.6.md`, **story close**,
  qu'on ne récrit pas ;
- les trois endroits que le constat 23 nommait portent maintenant les mots de l'utilisateur :
  `every-card.test.ts:256-257` *« retape à la main des nombres qui se lisent dans la donnée … rien ne
  les vérifie »*, `lire-une-carte.md:314` à l'identique, et le compte rendu ;
- *« bon marché »*, *« ça achète »*, *« un don »*, *« arracher »*, *« un écrivain »*, *« décrocher »*,
  *« le couvert »*, *« tuer une mutation »*, *« image dressée »*, *« plateau tout prêt »* : **zéro**
  dans les fichiers du lot.

### 5 — ⚠️ Ce que j'ai trouvé en mesurant : **un SECOND test du même fichier plante, et le nom n'y est pour rien**

**`npm test`, dans l'ordre du dépôt, m'a rendu 2862 verts / 1 rouge** à ma première exécution — et le
rouge n'est **pas** celui du constat 20 :

```
scripts/match-command.test.ts:666
the three verbs of 4.1.3, run for real
  > refuses a name already taken, and leaves the file untouched
AssertionError: expected '[{"name":"armies-deployed","written":…' to be '[{"name":"armies-deployed","written":…'
```

**Ce test porte déjà un nom à lui** — `aNameOfItsOwn()`, ligne 655 —, donc la correction des trois
littéraux ne le protège pas. **Sa cause est ailleurs, et elle est dans son assertion** :

```ts
const before = JSON.stringify(await startsInBase().all());   // :660 — TOUTE la table
…
expect(JSON.stringify(await startsInBase().all())).toBe(before);   // :666
```

`startsInBase().all()` rend **tous les débuts de partie de `local`**, pas les siens. Entre les deux
lectures, **un autre fichier de tests écrit dans la même table** : `packages/simulation/src/start-store.test.ts`
appelle `startsInDatabase(theBase(), LOCAL)` et y pose des débuts *(`:32`, `:53`, `:76`)*, et
`vitest.config.ts` ne borne pas le parallélisme entre fichiers — pas de `fileParallelism: false`.
Le témoin de la comparaison change donc sous les pieds du test.

**Reproduit — quatre rouges sur sept exécutions**, et le rouge est toujours ce test :

| Ce que j'ai lancé | Ce que j'ai obtenu |
|---|---|
| la suite entière, ordre du dépôt, **avant** la correction des noms | **2862 / 1** — ce test, `HEAD:651`, qui est la même ligne que `:666` aujourd'hui |
| la suite entière, ordre du dépôt, par `npm run coverage` | **2863 / 0** |
| `match-command.test.ts` **seul** | **25 verts** |
| `match-command.test.ts` + `start-store.test.ts` + `verbs.test.ts`, **trois fois de suite** | **1 rouge sur 96, les trois fois** |
| le même trio, une quatrième fois | **96 / 0** |
| `match-command.test.ts` + `start-store.test.ts` | **29 / 0** |

⚠️ **Les trois exécutions du trio sont postérieures à la correction des trois noms** : le fichier
portait déjà `aNameOfItsOwn()` partout *(empreinte `3ae26f98179666a4b583e2cc8ef2a77a`)*, et ce
test-ci le portait **avant** la correction. **Donc la correction est juste et ne suffit pas** : elle
traite le nom partagé, pas la lecture globale d'une table partagée.

⚠️ **Et c'est bien un hasard de temps, pas un reste** : la base locale était à **zéro** partie et
**zéro** début avant chacune de ces exécutions, et le test passe seul.

**Le remède est de la même famille que celui de l'utilisateur** : ne comparer que **ses** lignes —
`startsInBase().all()` filtré sur `mine` —, ou lire la ligne par son nom. Trois autres endroits du
même fichier lisent la table entière *(`:585`, `:619`, `:626`, `:647`, `:869`)*, mais ceux-là ne font
qu'un `toContain` / `not.toContain` sur **leur** nom : ils sont insensibles à ce qu'écrivent les
autres. **Seul `:660`/`:666` compare la table entière à elle-même.**

### 6 — Le périmètre, et l'état sur lequel je conclus

**L'arbre a changé deux fois pendant cette passe**, et il faut le dire pour qu'on sache ce qui a été
jugé :

| Quand | Ce qui a bougé |
|---|---|
| **14h08** | la story et le compte rendu, récrits pour déclarer l'écartement du constat 20 *(j'avais lu la story juste avant : je l'ai relue)* |
| **14h16** | `scripts/match-command.test.ts` — l'utilisateur a annulé l'écartement, et la correction est entrée dans le lot |
| **14h21** | le compte rendu et la story, récrits une seconde fois : le constat 20 devient une **correction**, et l'écart déclaré est retiré |

**L'état sur lequel je conclus**, relevé à **14h23** et **inchangé depuis** *(je l'ai confronté par
`md5sum` sur les 45 fichiers après mes mesures : identique)* :

- **47 entrées** dans `git status`, dont **41 fichiers modifiés** et 6 non suivis ;
- `scripts/match-command.test.ts` → `3ae26f98179666a4b583e2cc8ef2a77a` ;
- `supabase/migrations/20261206120100_seed_data_cards.sql` → `2647ae51f66a7a25a339070b9d32b4fb`,
  **reproductible à l'octet** par `npm run write-card-seed` ;
- `vitest.config.ts` et `vitest.setup.ts` : **aucun des deux n'est modifié** ;
- `git diff --cached` : **vide**.

**La boucle du compte rendu, relancée sur cet état, rend une seule ligne** :
`artifacts/stories/STORY-le-mode-spectateur.md`, le fichier de l'utilisateur, **écarté par la
consigne**. Les deux fichiers que la session de relecture a écrits — `STORY-4.8-les-hooks-git.md` et
`.claude/rules/parler-clair.md` — sont **tous deux déclarés** dans le compte rendu, section *« un
fichier de l'arbre qui n'est PAS de ce lot »*, et la boucle ne les signale donc pas.

**Le contrôle refait à côté, ligne par ligne** : les 47 entrées sont celles de mon relevé de 14h23
plus `scripts/match-command.test.ts`, qui est **nommé dans la liste des fichiers livrés** *(`:66`)*
avec la raison — *« le seul fichier de ce lot qui ne sert pas la story 4.7 »*. **Aucun fichier livré
n'échappe au compte rendu.**

### 7 — La correction du constat 20, éprouvée au lieu d'être crue

| Ce que la session annonce | Ce que j'ai constaté |
|---|---|
| les **trois** noms en dur passent par `aNameOfItsOwn()` | ✅ le fichier porte **huit** appels à `aNameOfItsOwn()`, dont les trois neufs, et plus un seul `'essai'` ni `'le mat du PRD'` |
| rien d'autre n'a changé dans ce fichier | ✅ `git diff` : **23 insertions, 8 suppressions**, et les huit lignes retirées sont exactement les six assertions et deux appels qui portaient les littéraux, plus les commentaires |
| le helper rend un nom unique | ✅ `aNameOfItsOwn = () => \`test-${randomUUID()}\`` — `db.testing.ts:50`. **Rien ne peut plus occuper le nom qu'un test va prendre**, ni un reste, ni un autre fichier |
| ⭐ **l'essai retourné** : la partie `le mat du PRD` reposée dans `local`, le test relancé | **à refaire sur l'état final — voir les mesures** |
| les deux littéraux qui restent sont légitimes | ✅ **les deux, et je les ai vérifiés** : `armies-deployed` *(`:869`)* est un début de partie **que le seed livre**, qu'aucun test ne crée et qu'un déclencheur de la base refuse d'effacer — le test vérifie justement ce refus ; `nope` *(`:191`, `:194`)* est un nom dont tout l'intérêt est de **ne pas exister**, et **rien dans le dépôt n'en crée un** *(cherché sur tout l'arbre)* |
| un seul fichier était en cause | ⚠️ **vrai pour les NOMS, faux pour la base partagée** — voir le constat 24 |

### 8 — Et une observation qu'on m'a demandée : **les restes en base, et ce qu'un reste peut encore faire tomber**

**Ce que j'ai mesuré** : la base locale est passée de **0** à **21** parties sans nom pendant mes
exécutions, et **redescend à 0 d'elle-même** dès que la suite atteint son `afterAll`. Je l'ai
constaté quatre fois. **Le ménage des tests marche donc**, et il n'y a aucun défaut de ménage à
signaler : les restes que nous avons vus aujourd'hui viennent d'exécutions **interrompues** — j'en ai
interrompu moi-même deux. C'est bien l'hypothèse de la session de code sur le déclencheur du
constat 20, et elle tient.

**La question posée : un reste peut-il encore faire tomber un test ?** J'ai cherché, et la réponse
est **non, plus un seul** — après la correction d'aujourd'hui :

| Le test qui parle à la vraie base | Ce qu'un reste lui fait |
|---|---|
| les huit tests nommés de `match-command.test.ts` | **rien** : leur nom est tiré au hasard, donc aucun reste ne peut l'occuper |
| `:869` — *« il est toujours en base »* | **rien** : `toContain('armies-deployed')`, un début **livré**, et un reste n'en retire aucun |
| `:191` — `start-game-from nope` | **rien** : rien du dépôt ne crée ce nom |
| `start-store.test.ts` | **rien** : il filtre sur **son** nom, et sa seule comparaison exacte porte sur `startsHeld`, en mémoire |
| `match-store-db.test.ts` | **rien** : ses comparaisons exactes *(`:271`, `:335`)* parlent à un **faux Postgres** — `aDatabase()`, en mémoire |
| `replay.test.ts` · `route.test.ts` · `replays.test.ts` | **rien** : par identifiant, ou en lecture seule |
| ⚠️ **`:666`** — *« refuses a name already taken, and leaves the file untouched »* | **rien non plus d'un reste** — un reste est dans les **deux** photographies. Mais **une écriture simultanée**, elle, le fait tomber : **c'est le constat 24** |

**Donc la distinction que le hook de la story 4.8 devra faire est celle-là** : un **reste** est
inoffensif depuis aujourd'hui ; ce qui reste dangereux est une **lecture globale d'une table que deux
fichiers de tests partagent**, et il n'y en a qu'une dans tout le dépôt.

### Ce qui est bien fait, à la passe 4

- **La correction du constat 20 est faite comme il faut** : le remède était déjà dans le dépôt
  *(`aNameOfItsOwn()`)*, il est employé aux trois endroits, et **la preuve est l'essai retourné** —
  celui qui démontrait le défaut démontre la réparation. C'est la bonne forme de preuve, et je l'ai
  refaite.
- **Le compte rendu ne cache pas que le défaut lui était antérieur** et garde les deux faits qui ne
  l'arrangent pas : qu'il a fallu la décision de l'utilisateur pour le corriger ici, et que **ma
  piste sur le fichier coupable était fausse**. Un compte rendu qui conserve l'erreur du relecteur
  est un compte rendu qu'on peut relire.
- **Le critère des sept garde-fous est réellement réparé dans ce qui comptait** : les deux tests que
  la passe 3 trouvait en trop sont écartés, et **aucun test qui lit une phrase n'échappe à la table**.
- **Les trois phrases interdites sont récrites dans les mots de l'utilisateur**, et il en a trouvé
  trois de plus, dont une antérieure à son lot. Mon balayage de vingt-huit tournures n'a rien trouvé
  de plus.
- **Le « 27 » est juste**, mesuré par la commande que le document lui-même prescrit.
- **Les trois extraits de feuille de `lire-une-carte.md` sont identiques au caractère** à
  `cards.fr.txt` et `cards.en.txt` — confronté par programme, et les trois du compte rendu, de la
  story et de `druid.md` aussi : **six extraits, zéro écart**.

### Ce que je recommande, à la passe 4

1. **`scripts/match-command.test.ts:660` et `:666`** — ne comparer que **ses** lignes, pas la table
   entière. Une ligne : `(await startsInBase().all()).filter((one) => one.name === mine)`. C'est le
   même remède que celui de ce matin, appliqué à la deuxième moitié du même problème : un test ne
   regarde que ce qu'il a écrit. **C'est le seul constat de cette passe.**
2. *(recommandation, pas un défaut)* **un test qui tient les sept titres** de la table des garde-fous
   de `Docs/moteur/lire-une-carte.md` contre `every-card.test.ts`, comme `counted()` tient les cinq
   chiffres. Aujourd'hui, renommer un de ces sept tests ne rougit rien, et ce document a déjà payé
   deux titres périmés.
3. *(recommandation)* **le 43 et le 86 de `Docs/commandes/README.md`** — les deux seuls nombres du lot
   qu'un test pourrait recompter et que rien ne lit. Ils sont **justes aujourd'hui**, et c'est le
   même geste que la table des chiffres, dans un autre fichier.

### Les constats de la passe 4

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 24 | 🟠 majeur | `scripts/match-command.test.ts:660` et `:666` | **Un second test du même fichier plante, et pour une autre cause que celle corrigée ce matin.** *« refuses a name already taken, and leaves the file untouched »* photographie **toute** la table `match_start` de `local` — `const before = JSON.stringify(await startsInBase().all())` — puis exige qu'elle soit identique après. Or **un autre fichier de tests écrit dans cette table en même temps** : `packages/simulation/src/start-store.test.ts` y pose des débuts par `startsInDatabase(theBase(), LOCAL)` *(`:32`, `:53`, `:76`)*, et `vitest.config.ts` ne borne pas le parallélisme entre fichiers. **Mesuré : quatre rouges sur sept exécutions** — une fois sur la suite entière dans l'ordre du dépôt *(`HEAD:651`, la même ligne)*, et **trois fois sur trois** en lançant ce fichier avec `start-store.test.ts` et `verbs.test.ts`. ⚠️ **Le nom n'y est pour rien** : ce test portait **déjà** `aNameOfItsOwn()` avant la correction, et les trois exécutions du trio sont **postérieures** à elle. La base était à zéro partie et zéro début avant chacune | **Un test qui tombe pour une raison étrangère à ce qu'il prouve**, et la règle de l'utilisateur du 2026-12-10 est sans réserve : *« bah non tu corrige immédiatement un test qui plante »*. C'est aussi le seul endroit du dépôt où une telle lecture globale subsiste — les cinq autres lectures de cette table, dans ce fichier même, font un `toContain` sur **leur** nom et sont insensibles aux autres. **Le remède est une ligne** : filtrer sur `mine`. ⚠️ **Et c'est précisément ce que le hook de la story 4.8 ne saura pas distinguer d'un vrai défaut** |

### Les mesures de la passe 4

**Toutes reprises sur l'état final** *(empreintes confrontées après : identiques)*.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2863** verts / **0** rouge / **87** fichiers — compté par `vitest --reporter=json`, `numTotalTests`, jamais par `grep` ✅ |
| `npm test -- --sequence.shuffle.tests --sequence.shuffle.files --sequence.seed=<n>`, **cinq graines** : 7 · 13 · 21 · 29 · 37 | **2863 / 87 à chaque fois** ✅ — **le critère de fin sur l'ordre mélangé est tenu**, et l'écart déclaré à 14h08 n'a donc plus lieu d'être |
| `npm run coverage` | **100 %** — **4645** instructions · **3250** branches · **854** fonctions · **3923** lignes, lus dans `coverage/coverage-summary.json` ✅ **les quatre chiffres exacts** |
| `npm run typecheck` · `npm run typecheck:engine` | **0** ✅ |
| `npm run lint` | **0** ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` ✅ · `npm run db:reset` **non lancé** — l'utilisateur travaille en parallèle. La base porte bien les **43** versions de cartes par environnement, et le Cycle y a ses **deux** versions |
| `npm run write-card-seed` *(depuis `main`)* | **reproductible à l'octet** — `2647ae51f66a7a25a339070b9d32b4fb` avant **et** après · **86** lignes `::jsonb` = 43 × 2, et **43** est compté sur le disque *(`find packages/cards -regex '.*/[0-9]+\.json'`)* ✅ |
| `npm run replay -- --scope local --from mate-in-nine` | **54 coups**, aucune dérive, `the match is over` ✅ **la partie du §11 du PRD se rejoue encore** |
| `npx vitest run packages/card-text/src/every-card.test.ts --reporter=json` | **27** `assertionResults` ✅ — le document dit 27 |
| ⭐ **l'essai retourné** : `le mat du PRD` reposé dans `local`, le test relancé | **`Tests 1 passed | 24 skipped (25)`** ✅ — là où il rendait `1 failed` avant la correction. **La réparation est prouvée**, et la ligne est effacée derrière moi |
| `git diff --cached` | **vide** ✅ |
| `git diff --stat vitest.config.ts vitest.setup.ts` | **vide** — aucune exclusion neuve de la couverture, aucun garde-fou déplacé ✅ |
| la boucle du compte rendu | **une ligne** : `STORY-le-mode-spectateur.md`, le fichier de l'utilisateur, écarté par la consigne ✅ |
| les extraits de feuille, confrontés par programme aux deux feuilles commitées | **six extraits** *(trois dans `lire-une-carte.md`, un dans la story, un dans le compte rendu, un pour l'Archer)*, **zéro écart au caractère** ✅ |
| `select count(*) from public.match where scope = 'local' and not shipped` | **0** ✅ — et **0** début de partie, et **0** en `prod`. **Aucune partie laissée derrière moi** |

⚠️ **La seule mesure du compte rendu que je n'ai pas retrouvée, et c'est le constat 24** : ma
**première** exécution de la suite entière, dans l'ordre du dépôt, a rendu **2862 / 1**. Elle portait
sur l'état d'**avant** la correction, et le rouge n'était **pas** le test que cette correction
répare : c'était `HEAD:651`, la photographie de la table entière. Sur l'état final, la suite entière
est verte **six fois sur six** — mais le trio qui concentre les deux fichiers de base tombe encore
**trois fois sur trois**.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 4 close le 2026-12-10

**Ce qui tient.** Les quatre défauts de la passe 3 sont traités, et **le plus gros l'a été par
l'utilisateur plutôt que par un écartement** : le test qui portait un nom écrit en dur dans la vraie
base est **réparé**, et la réparation est prouvée en retournant l'essai qui prouvait le défaut —
`1 failed` devient `1 passed` avec la même partie posée dans la base, je l'ai refait moi-même.
**L'ordre mélangé passe maintenant sur cinq graines, 2863 verts chacune**, donc le critère de fin de
la story est tenu et l'écart qu'il avait déclaré n'a plus d'objet. Le critère des sept garde-fous ne
rend plus de ligne en trop, les **27** tests sont bien 27, les trois tournures interdites sont
récrites dans les mots de l'utilisateur, et **les douze autres mesures sont exactes au chiffre près**
— 2863 / 87, 100 % sur 4645 · 3250 · 854 · 3923, zéro partie laissée en base, le seed reproductible
à l'octet, et la partie du §11 du PRD qui se rejoue sans dériver.

**Ce qui ne tient pas, et il n'y a qu'une chose.** En mesurant, j'ai trouvé **un second test du même
fichier qui plante**, et pour une cause que la correction de ce matin ne touche pas : il photographie
**toute** la table des débuts de partie et exige qu'elle n'ait pas changé, pendant qu'un autre
fichier de tests y écrit. **Quatre rouges sur sept exécutions**, le nom n'y est pour rien, et le
remède est une ligne. La règle que l'utilisateur a posée aujourd'hui ne souffre pas d'exception :
*« bah non tu corrige immédiatement un test qui plante »*.

| Gravité | Combien |
|---|---|
| 🔴 bloquant | **0** |
| 🟠 majeur | **1** *(24)* |
| 🟡 mineur | **0** |

**La story n'est pas close.** Les trois fichiers restent en 🔨 **EN COURS**. **Rien du jeu n'est en
cause** — la carte, les quatre formes du filtre de couleur, la copie d'une pièce et les dix-huit
créatures qui disent leurs chiffres sont tenus par des tests que j'ai cassés un par un aux passes
précédentes. Ce qui reste est **une ligne dans un test**, dans le fichier que ce lot vient justement
d'ouvrir pour la même raison.

**Ce que j'ai touché, et rendu.** **Rien.** Aucune brisure à cette passe : je n'ai modifié aucun
fichier du dépôt, et l'empreinte des **45** fichiers du lot est **identique** à mon relevé de 14h23,
confrontée après toutes mes mesures. **Une partie créée, et effacée** — l'essai retourné —, **zéro
partie laissée en base**, **jamais `--scope prod`**, aucun serveur de développement démarré, aucun
fichier jetable à la racine. **Rien n'est stagé, rien n'est commité.**

---

## La passe 5

*Écrite au fur et à mesure, le 2026-12-10. Passe de clôture : je ne cherche pas un défaut, je
vérifie les trois corrections de la passe 4 et je reprends toutes les mesures sur l'état final.*

### L'état sur lequel je conclus

`git status --porcelain` rend **47 lignes** — 40 `M`, 1 `D`, 6 `??` —, dont **44 fichiers du lot**
*(un `D` et un `??` pour la story renommée, qui en font un seul)* et **trois fichiers hors
périmètre** : `STORY-le-mode-spectateur.md`,
`STORY-4.8-les-hooks-git.md` et `.claude/rules/parler-clair.md`. ⚠️ **Et `review47c.tmp.ts` n'est
plus à la racine** : le compte rendu l'y décrit encore au présent *(`HANDOVER:96`)*, mais **c'était
le fichier jetable de la session de relecture**, effacé par elle **après** que ce compte rendu a été
écrit. **Ce n'est donc pas un constat** — le développeur a écrit juste au moment où il écrivait, et
lui reprocher l'effacement d'un fichier qui n'était pas le sien serait chercher un défaut.

Les empreintes des 46 fichiers ont été relevées **avant** mes mesures et confrontées **après**.

### 1 — Le constat 24, vérifié

**La correction lit vraiment ce qu'elle dit.** `scripts/match-command.test.ts:672-675` :

```ts
const onlyMine = async (): Promise<string> =>
  JSON.stringify((await startsInBase().all()).filter((one) => one.name === mine));
```

`mine` vient d'`aNameOfItsOwn()`, et les **deux** lectures — avant et après — passent par cette même
fonction. Plus aucune ligne d'un autre fichier n'entre dans la photographie.

**Éprouvée sur le trio qui le faisait tomber 3 fois sur 3** — voir la table des mesures : **trois
exécutions, 96 verts à chaque fois**, exactement ce que le compte rendu annonce.

#### ⚠️ Y a-t-il une troisième façon pour un test de dépendre des autres ? — **non, et voici comment je l'ai cherchée**

J'ai balayé **tous** les fichiers de test qui nomment la vraie base — `theBase()`, `startsInBase`,
`rowsInSupabase`, `connectionIn` —, et il y en a **neuf**, non sept *(le compte rendu en dit sept :
il écarte `connection.test.ts` et `match-store-db.test.ts`, qui ne parlent qu'à un faux client ;
j'ai vérifié les deux)*. Sur chacun j'ai cherché les trois formes d'une dépendance : une **lecture
globale** *(`all()`, `list()`, `listed()`, `demos()`, `shipped()`, `everything()`)*, un **compte
global** *(`toHaveLength`, `.length).toBe`)*, et une **égalité exacte sur une table entière**
*(`toEqual([…])`)*.

| Ce que j'ai trouvé | Est-ce une dépendance ? |
|---|---|
| `match-command.test.ts:585 · 619 · 626 · 647 · 883` — `(await startsInBase().all()).map(…)` | ❌ non : **`toContain` / `not.toContain` sur leur propre nom**. Une ligne d'un autre fichier ne peut ni la créer ni la faire disparaître |
| `match-command.test.ts:673` | ✅ **c'est le constat 24**, et il est filtré |
| `start-store.test.ts:87 · 91` — `toEqual(['one', 'two'])` sur **toute** la liste | ❌ non : `startsHeld(…)`, **la porte tenue en mémoire** *(`:85`)*. Aucune base |
| `start-store.test.ts:38 · 45 · 60 · 80` | ❌ non : `find`/`filter`/`toContain` sur leur nom, ou sur `armies-deployed`, **que le jeu livre** et qu'aucun test ne peut écrire |
| `apps/web/lib/__tests__/simulation.test.ts:580 · 603 · 609-615 · 716 · 1023 · 1027` — des `toEqual` et une photographie **globale** | ❌ non, et c'est la seule qui demandait de la lecture : `store` et `starts` sont `matchesHeld([])` et `startsHeld()` *(`:68-69`)*, **refaits à chaque `beforeEach`** *(`:100-101`)*. **Un seul `describe` de ce fichier touche la base** *(`:398`)*, et il fait `toContain(id)` sur un identifiant qu'il vient de créer |
| `replays.test.ts:55 · 64` — `(await store.shipped())` en entier | ❌ non : `shipped` ne se pose que par **migration**, et aucun test ne peut écrire une ligne livrée — trois déclencheurs de la base le refusent *(4.3.1)* |
| `replay.test.ts:597 · 622` — `(await base().list())` en entier | ❌ non : **`.filter((one) => one === id || one === branchId)`** avant la comparaison |
| `route.test.ts` | ❌ non : il n'écrit qu'un identifiant et l'efface |
| `saved-match.test.ts` | ❌ non : ses littéraux vont à une porte en mémoire, et de la base il ne lit que les débuts **livrés** |
| `card-store-db.test.ts:64 · 104 · 129 · 132` — `everything()` avec `toEqual` | ❌ non : `base.rows`, un **faux** client. Aucun `theBase()` dans ce fichier |
| un compte de cartes pris sur la base *(« 43 versions »)* | ❌ **aucun** : la seule lecture des cartes en base est `replays.test.ts:54`, qui s'en sert pour rejouer, pas pour compter |

**Donc l'affirmation du compte rendu est juste** : les deux façons connues sont fermées, et je n'ai
pas trouvé de troisième. ⚠️ **Et je dis la limite de ma recherche** : elle porte sur les formes
ci-dessus, pas sur une dépendance qu'un test cacherait derrière une fonction d'aide — j'ai lu les
neuf fichiers, pas prouvé l'absence.

### 2 — Le test neuf, cassé dans les trois sens

`every-card.test.ts:282`, *« names seven guard-rails of lire-une-carte.md that really are tests of
this file »*. Il lit les titres de **sa propre source**, puis les lignes `| *« … »* |` du document
**après la phrase d'ancrage** *« Chacun des sept lit une chose différente »*, et exige que chaque
titre cité désigne **exactement un** test du fichier.

| La brisure | Rouges nommés |
|---|---|
| ⬅️ **le document** : *« in two sentences »* → *« in ONE sentence »* dans la table | **1**, nommément ce test — conforme au compte rendu |
| ➡️ **le code**, l'autre sens : `it('makes the Druid’s woods awaken…')` → `…woods RISE…`, **document intact** | **1**, nommément ce test ✅ **c'est le défaut qu'il devait attraper**, et il l'attrape |
| 🗑️ **la table renommée** : la phrase d'ancrage changée | **1** — `quoted` revient vide, `toHaveLength(7)` tombe ✅ **il rougit, il ne passe pas sur rien** |
| 🗑️ **la table supprimée**, ses douze lignes retirées | **1**, idem ✅ |

**La réponse à la question de la passe 3 est donc la même ici** : une table qui disparaît fait
rougir, exactement comme la boucle *« la table doit exister »* du test des chiffres. La raison est
structurelle — `expect(quoted).toHaveLength(7)` avant la boucle — et non un garde-fou ajouté à côté.

**Les quatre fichiers cassés ont été rendus octet pour octet** :
`Docs/moteur/lire-une-carte.md` = `803369b437c042e77b832bf92c6b9689` avant **et** après ·
`packages/card-text/src/every-card.test.ts` = `1bc309d5d07787777a79a60b308bcdd6` avant **et** après.

#### Ce que ce test ne tient pas — **déclaré aux deux endroits, et honnêtement**

| Où | Ce qui est écrit |
|---|---|
| `Docs/moteur/lire-une-carte.md:331` | *« le test tient les titres, pas le nombre »*, dans la table des **trois** nombres hors de portée d'un test |
| `Docs/moteur/lire-une-carte.md:334` | *« Ce qui est tenu, c'est que les titres cités existent ; ce qui ne l'est pas, c'est qu'aucun test qui lit une phrase ne manque à la table »* |
| `HANDOVER:380` | la même phrase, mot pour mot |
| `every-card.test.ts:273-277` | la même, en commentaire, **sur le test lui-même** |

**C'est honnête, et c'est la bonne moitié.** La moitié tenue est celle qui rouille : renommer un test
était invisible, et ce lot l'a fait deux fois. La moitié non tenue — qu'aucun test lisant une phrase
ne manque à la table — demanderait de deviner ce qu'« une phrase » veut dire dans un titre, ce qu'un
test ne peut pas faire ; elle est remplacée par un **critère écrit en bloc de citation**
*(`lire-une-carte.md:278`)*, ce qui est le mieux disponible et c'est dit comme tel.

### 3 — La mesure que le compte rendu me laissait : l'ordre mélangé sur l'état final

**Il a eu raison de ne pas la reprendre trop tôt, et sa ligne porte bien la réserve** :
*« **2863** verts sur **cinq** graines — 7, 13, 21, 29, 37, **mesuré avant le test neuf de la passe
4** »*. Ce n'est donc pas un chiffre présenté comme actuel : c'est une mesure datée, et elle dit de
quand elle date. **C'est la bonne conduite**, et c'est la première fois dans ce lot que la règle
*« les mesures se prennent en dernier »* est tenue par un aveu au lieu d'être enfreinte.

**Je l'ai refaite sur l'état final, cinq graines** — voir la table ci-dessous : **2864 verts, 0
rouge, 87 fichiers, à chaque fois**. Le nombre attendu est celui-là, et la ligne du compte rendu
reste à reprendre d'un chiffre *(elle n'est pas fausse, elle est datée)*.

### Les constats de la passe 5

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 25 | 🟡 mineur | `Docs/moteur/lire-une-carte.md:282` | **Un compte faux au présent, et c'est exactement celui que le document déclare fragile.** La ligne dit *« **Le fichier en porte 27 au total**, comptés avec **vitest** »* ; **mesuré sur l'état final : 28** — `npx vitest run packages/card-text/src/every-card.test.ts --reporter=json`, `assertionResults.length = 28`, **28 passés, 0 ignoré**. Le vingt-huitième est le test que **cette passe même** a ajouté, *« names seven guard-rails… »*, et c'est le n° 18 de la liste. ⚠️ **Le document prévoyait ce défaut trois lignes plus bas** : sa table *« Trois nombres de ce document restent hors de portée d'un test »* nomme **le nombre de tests de `every-card.test.ts`**, avec sa raison — *« un test ne peut pas se compter lui-même »* — et la commande pour le reprendre. **Elle n'a pas été lancée après le dernier ajout** | **Le quatrième défaut de la même famille dans ce lot**, et le second sur ce nombre précis : la passe 3 l'avait corrigé de 26 à 27 *(constat 22)*, la passe 4 a ajouté un test et n'a pas repris le compte. **Rien du jeu n'est en cause** — c'est une ligne de documentation, et le remède est un chiffre. Mais le compte rendu pose lui-même la règle à sa section *« j'ai mesuré avant de finir, pour la troisième fois »* : *« ce qui ne peut pas être tenu par un test est au moins signalé comme à remesurer »*. Il l'est — et il n'a pas été remesuré |

### Les mesures de la passe 5

**Toutes reprises sur l'état final**, après la correction du constat 24 et le test neuf.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2864** verts / **0** rouge / **87** fichiers — `numTotalTests` de `vitest --reporter=json`, **jamais `grep`** ✅ conforme au compte rendu |
| `npm test -- --sequence.shuffle.tests --sequence.shuffle.files --sequence.seed=<n>`, **cinq graines** : 7 · 13 · 21 · 29 · 37 | **2864 / 0 / 87 à chaque fois** ✅ **le critère de fin sur l'ordre mélangé est tenu**, et la ligne du compte rendu *(2863)* est **datée, pas fausse** : elle dit *« mesuré avant le test neuf de la passe 4 »* |
| ⭐ **le trio du constat 24** — `match-command` + `start-store` + `verbs`, **trois** exécutions | **96 verts / 0 rouge à chaque fois** ✅ exactement ce que le compte rendu annonce. C'est le trio qui tombait **3 fois sur 3** à la passe 4 |
| `npm run coverage` | voir la ligne du bas de cette table |
| `npm run typecheck` | **0** ✅ |
| `npm run typecheck:engine` | **0** ✅ |
| `npm run lint` | **0** ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` ✅ · **39** dossiers de cartes comptés sur le disque |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` ✅ **120** |
| `npm run db:reset` | **non lancé** — l'utilisateur travaille en parallèle dans une autre session et un reset emporterait ses parties. `db:test` seul, et la base porte bien les **86** lignes de cartes *(43 × 2)*, mesurées en base |
| `npm run write-card-seed` *(depuis `main`)* | **reproductible à l'octet** : `2647ae51f66a7a25a339070b9d32b4fb` **avant et après** · **86** lignes `::jsonb` · **43** versions comptées sur le disque *(`find packages/cards -regex '.*/[0-9]+\.json'`)* ✅ |
| `npm run replay -- --scope local --from mate-in-nine` puis `end` | **54 coups**, `the match is over`, **aucune ligne de dérive** ✅ **la partie du §11 du PRD se rejoue encore** après un lot qui touche le moteur |
| `npx vitest run packages/card-text/src/every-card.test.ts --reporter=json` | **28** `assertionResults`, 28 passés ⛔ **le document en annonce 27** — c'est le constat 25 |
| `git diff --cached` | **vide** ✅ rien n'est stagé |
| `git diff --stat vitest.config.ts vitest.setup.ts` | **vide** ✅ aucune exclusion neuve de la couverture, aucun garde-fou déplacé |
| la boucle du compte rendu | **une ligne** : `artifacts/stories/STORY-le-mode-spectateur.md`, le fichier de l'utilisateur, écarté par la consigne ✅ |
| le contrôle à côté *(chaque fichier que le compte rendu nomme existe-t-il ?)* | ✅ — les seules absences sont la story **renommée**, que le compte rendu déclare, et `review47c.tmp.ts`, qui était à la session de relecture |
| les extraits de feuille, confrontés **par programme** aux deux feuilles commitées | **trois extraits du Cycle** *(`lire-une-carte.md`, la story, le compte rendu)* et celui de l'Archer : **zéro écart au caractère** ✅ |
| `packages/cards/cycle/1.json` | **inchangée** *(`git diff --stat` vide)* ✅ une partie enregistrée avec elle se rejoue |

### Les écarts entre ce que le compte rendu affirme et ce que j'ai constaté

| Ce qu'il affirme | Ce que j'ai constaté |
|---|---|
| `npm test` **2864** / 87 fichiers | ✅ **exact** |
| ordre mélangé **2863** sur cinq graines, *« mesuré avant le test neuf de la passe 4 »* | ✅ **la réserve est portée**, et la mesure sur l'état final donne **2864** sur les cinq mêmes graines. Le chiffre est **daté, pas faux** — c'est la première fois dans ce lot que cette règle est tenue |
| `coverage` 100 % — 4645 · 3250 · 854 · 3923 | ✅ **les quatre chiffres exacts**, lus dans `coverage/coverage-summary.json` |
| `typecheck`, `typecheck:engine`, `lint` à **0** | ✅ |
| `check-cards` : `no problem in 39 cards` | ✅ |
| `db:test` : **120** | ✅ |
| seed : **86** lignes, 43 versions, reproductible | ✅ **à l'octet** |
| `git diff --cached` vide | ✅ |
| le trio du constat 24 : **96 verts**, trois fois | ✅ **96 verts, trois fois sur trois** |
| *« c'était la dernière lecture globale d'une table partagée du dépôt »* | ✅ **vérifié, et je n'ai pas trouvé de troisième façon** — voir le balayage des neuf fichiers. ⚠️ **Il en dit sept** : il y en a **neuf** qui nomment la base, dont deux ne parlent qu'à un faux client. L'écart est dans le compte, pas dans la conclusion |
| les **27** tests d'`every-card.test.ts` *(dans le document, pas dans la table des mesures)* | ⛔ **28** — **constat 25** |
| `review47c.tmp.ts` *« à la racine »* | il n'y est plus, effacé par la session de relecture **après** l'écriture de ce compte rendu. **Pas un constat** |

### Ce qui est bien fait

**Les deux corrections de la passe 4 sont méritées, et la seconde est la meilleure du lot.** Le
filtre sur `one.name === mine` ferme la dépendance par la racine au lieu de la contourner, et le
test neuf attrape **le défaut dans les deux sens** — un titre changé dans le document, **et un test
renommé dans le code**, qui est celui que personne ne voyait et que ce lot a commis deux fois.
Il rougit aussi quand la table disparaît, ce qui est la question que la passe 3 avait posée sur
l'autre lecture de document : **la réponse est la même, et elle est structurelle.**

**Et le compte rendu a laissé une mesure ouverte plutôt que d'en recopier une périmée.** C'est le
contraire des trois fois où ce lot a mesuré avant de finir, et c'est à dire.

**Le jeu, lui, est tenu depuis la passe 2** : la carte jouée pour de vrai, les quatre formes du
filtre de couleur avec leurs cas témoins, la copie qui porte l'armure imprimée et un identifiant
neuf, les dix-huit créatures qui disent leurs chiffres, et la partie du §11 du PRD qui se rejoue sur
54 coups sans dériver. **Je n'ai rien trouvé à reprendre dans le code.**

### Ce que je recommande

1. **Reprendre le `27` de `Docs/moteur/lire-une-carte.md:282` en `28`** — un chiffre, et la commande
   est écrite juste à côté, dans la table que ce document porte pour ça.
2. *(facultatif, et ce n'est pas un défaut)* reprendre la ligne de l'ordre mélangé du compte rendu
   en **2864**, en gardant sa réserve : la mesure est datée, elle n'est pas fausse.
3. *(facultatif)* le compte rendu dit **sept** fichiers de test qui parlent à la base ; il y en a
   **neuf**, dont deux ne parlent qu'à un faux client. La conclusion ne bouge pas.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 5 close le 2026-12-10

**Ce qui tient.** Les deux corrections de la passe 4 sont **méritées et vérifiées** : la lecture
globale de la table des débuts de partie est filtrée sur son propre nom, et le trio qui la faisait
tomber trois fois sur trois rend **96 verts, trois fois sur trois**. Le test neuf des sept
garde-fous rougit dans **les trois sens** que j'ai essayés — un titre changé dans le document, un
test renommé dans le code, la table supprimée —, et ce qu'il ne tient pas *(le nombre sept)* est
écrit franchement dans le document **et** dans le compte rendu. **J'ai balayé les neuf fichiers de
test qui nomment la vraie base et je n'ai pas trouvé de troisième façon pour un test de dépendre des
autres.** Toutes les mesures sont reprises sur l'état final et **exactes au chiffre près** : 2864 / 0
/ 87, **2864 en ordre mélangé sur cinq graines**, 100 % sur 4645 · 3250 · 854 · 3923, zéro erreur de
types et de style, 39 cartes sans problème, 120 tests de base, le seed reproductible à l'octet, la
partie du §11 du PRD rejouée sur 54 coups sans dérive, et **zéro partie et zéro début de partie
laissés en base**.

**Ce qui ne tient pas, et il n'y a qu'une ligne.** `Docs/moteur/lire-une-carte.md:282` annonce
**27** tests dans `every-card.test.ts` ; **il y en a 28**, et le vingt-huitième est celui que cette
passe a ajouté. **Le document prévoyait ce défaut trois lignes plus bas** — il nomme ce nombre parmi
les trois qu'aucun test ne peut tenir, avec la commande pour le reprendre — et la commande n'a pas
été relancée après le dernier ajout. **Rien du jeu n'est en cause**, et le remède est un chiffre.

| Gravité | Combien |
|---|---|
| 🔴 bloquant | **0** |
| 🟠 majeur | **0** |
| 🟡 mineur | **1** *(25)* |

**La story n'est pas close** — un mineur reste, et la règle de clôture ne fait pas d'exception pour
sa gravité. Les trois fichiers restent en 🔨 **EN COURS**. ⚠️ **Et c'est le seul obstacle** : le code
est jugé bon depuis la passe 2, et je n'ai relevé aucun constat sur lui à cette passe.

**Ce que j'ai touché, et rendu.** Quatre brisures, toutes dans deux fichiers, **rendues octet pour
octet** : `Docs/moteur/lire-une-carte.md` = `803369b437c042e77b832bf92c6b9689` avant et après ·
`packages/card-text/src/every-card.test.ts` = `1bc309d5d07787777a79a60b308bcdd6` avant et après. Les
**45** fichiers du lot ont une empreinte **identique** à mon relevé d'ouverture, confrontée après
toutes mes mesures, et `git status --porcelain` est **mot pour mot** celui du début. **La suite est
verte.** Aucune partie créée, **zéro partie laissée en base**, **jamais `--scope prod`**, aucun
serveur démarré, aucun fichier jetable à la racine. **Rien n'est stagé, rien n'est commité.**

---

## La passe 6

*Relu le 2026-12-10. Passe de clôture : la passe 5 n'avait laissé qu'un mineur de documentation.*

### Ce que je devais vérifier, et ce que j'ai trouvé

| Ce qui était à vérifier | Ce que j'ai mesuré |
|---|---|
| le nombre a-t-il disparu de `Docs/moteur/lire-une-carte.md` ? | ✅ **oui.** Plus aucune ligne n'annonce un nombre de tests pour ce fichier. `lire-une-carte.md:282` ne garde que l'histoire du retrait — *« il a été faux deux fois dans la seule story 4.7 — 26, puis 27, pour 28 »* — et `:332` l'inscrit dans la table des nombres qu'on ne tient pas |
| un autre endroit du lot l'écrit-il encore ? | ✅ **non.** `\b26\b`, `\b27\b` et `\b28\b` nus, sur les **42** fichiers du lot : **aucune** occurrence qui soit un compte de tests. Tout ce qui sort est une date *(2026-10-27, 2026-09-26)*, un numéro de constat d'une relecture antérieure, un numéro de case ou le `27` des cases d'une étoile |
| la commande mise à la place donne-t-elle bien ce nombre ? | ✅ **oui, lancée telle qu'elle est écrite** : `npx vitest run packages/card-text/src/every-card.test.ts --reporter=json --outputFile=/tmp/v.json`, puis la longueur de `assertionResults` → **28**. Et **28** aussi dans le relevé de la suite entière, par le même champ. La commande et le document s'accordent |
| l'attribution du 2864 est-elle écrite ? | ✅ **oui**, et sans détour : *« Ce chiffre-là est de la relecture, pas de moi : le mien disait 2863, pris avant le test que j'ai ajouté à la passe 4 »* |
| le 2864 en ordre mélangé, remesuré par moi | ✅ **2864 / 0 rouge / 87 fichiers, trois exécutions sur trois**, graines mélangées à chaque fois. **Le critère de fin de la story est tenu** |
| « sept fichiers parlent à la vraie base » est-il juste maintenant ? | ✅ **oui, et j'ai refait le compte autrement que lui** |
| reste-t-il un nombre écrit comme un fait que rien ne tient ? | ✅ **non.** Détail ci-dessous |
| le **43** et le **86** de `Docs/commandes/README.md:3024` sont-ils toujours vrais ? | ✅ **oui, mesurés** : `packages/cards/` porte **43** fichiers de version *(44 `.json` moins `package.json`)*, et le seed porte **86** lignes `::jsonb`. **43 × 2 = 86** |
| ❌ **et une chose que je n'avais pas à chercher** | **une phrase fausse, à deux endroits** — constat 26 ci-dessous |

### Le retrait du nombre — **c'est un bon retrait**, et voici sur quoi je le juge

Le critère est celui qu'on a déjà employé deux fois dans cette story *(la taille de la suite, passe 2 ;
la méthode de comptage, passe 3)* : **une information actée part-elle avec le nombre ?**

**Rien ne s'appuyait dessus.** Ce nombre ne servait qu'à une chose : dire que *« sept »* est une
sélection par sujet et non le compte du fichier. **Le document garde cette distinction en toutes
lettres** — *« ce sept n'est pas le nombre de tests du fichier »*, et *« le fichier en porte
davantage »* —, il garde **le critère exact** de la sélection *(est dans la table tout test qui lit
une phrase écrite à la main)*, et il garde **l'interdit de méthode** *(jamais `grep` ni `awk`, parce
que des tests sont engendrés dans une boucle)*. Ce qui partait était la seule chose qui ne pouvait
pas être tenue, et **elle avait été fausse deux fois en une story**.

**Et le remède est au bon endroit** : `lire-une-carte.md:332` inscrit ce nombre dans la table des
trois nombres qu'aucun test ne tient, avec la commande en face. Ce n'est pas un chiffre qui
disparaît en silence, c'est un chiffre qui change de statut, et le document dit lequel.

⚠️ **Et la cause est bien fermée aux deux endroits**, comme le compte rendu l'affirme. Je l'ai
vérifié nombre par nombre sur ce que le lot écrit :

| Le nombre, écrit comme un fait | Ce qui le tient |
|---|---|
| **18** listes · **183** mots *(`language.md`, `Docs/commandes/README.md`, `reference.md` §8)* | `verbs.test.ts:369` `toHaveLength(18)` et `:378` `toBe(183)` |
| **seize** phrases du moteur · **onze** devancées · **cinq** déclarées *(`language.md`)* | `caught-first.test.ts:444` — il lit `REACHABLE.length` et `NOT_CAUGHT.length` et **confronte la phrase française de `language.md`** à ce qu'il compte |
| **18** créatures qui gagnent leurs deux étiquettes *(`lire-une-carte.md`)* | `every-card.test.ts:345` `toHaveLength(18)` — et la feuille française porte bien **18** lignes `Dégâts` |
| **quatre** cartes qui posent une créature, et laquelle pose une copie | `every-card.test.ts` *« counts the cards that pose a creature… »* |
| **trois** cartes qui écrivent leur phrase | `every-card.test.ts` *« names every card that writes its own sentence… »* |
| **sept** garde-fous | ⚠️ **le nombre n'est pas tenu, et le document le dit** — c'est une sélection par sujet ; ce qui est tenu est que **les sept titres cités sont des tests de ce fichier**, par le test de la passe 4 |
| **43** versions × 2 = **86** lignes | ⚠️ **aucun test ne le tient**, mais **la commande l'accompagne** et les deux se mesurent en une ligne. Je les ai mesurés : justes |
| le nombre de tests d'`every-card.test.ts` | ✅ **n'est plus écrit du tout** |

**Il ne reste donc aucun nombre écrit comme un fait que rien ne tienne et qu'aucune commande
n'accompagne.** La phrase du compte rendu est exacte.

### Le compte des fichiers qui parlent à la base — refait autrement

Je n'ai pas repris son `grep` : j'ai cherché **qui appelle `theBase()`**, la seule porte vers la
vraie base locale *(`packages/simulation/src/db.testing.ts:44`)*.

**Sept fichiers, exactement les sept qu'il nomme** : `scripts/match-command.test.ts` ·
`packages/simulation/src/start-store.test.ts` · `apps/web/lib/__tests__/simulation.test.ts` ·
`packages/simulation/src/replays.test.ts` · `packages/simulation/src/saved-match.test.ts` ·
`scripts/replay.test.ts` · `apps/web/app/api/simulation/__tests__/route.test.ts`.

**Deux de plus conduisent un faux client**, et ce sont bien les deux qu'il nomme :
`match-store-db.test.ts` *(`rowsInSupabase` sur un `SupabaseLike` fabriqué)* et
`card-store-db.test.ts` *(un objet `rows` écrit sur place)*. **La phrase est juste.**

⚠️ **Une nuance, et ce n'est pas un constat.** Deux autres fichiers *nomment* quelque chose de la
base sans y toucher : `connection.test.ts`, qui ne lit que des variables d'environnement, et
`store-open.test.ts`, qui fabrique un client **sans ouvrir de connexion** — et son en-tête le dit
lui-même, *« Rien ici ne joint une base »*. Donc *« neuf en tout »* vaut pour la liste qu'il
énumère, pas pour tout fichier qui prononce le mot « base ». **Ça ne déplace pas sa conclusion** :
un seul des sept écrivait des noms en dur, et c'est celui qui est corrigé.

### Constat

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **26** | 🟠 majeur | `.claude/rules/language.md:376` · `packages/card-text/src/dictionary.ts:82` | Les deux disent encore que le Cycle est **« la seule du dépôt dont une réaction pose une réaction »**. **Cette story a supprimé cette forme.** `Docs/moteur/lire-une-carte.md:134` écrit l'inverse dans le même lot — *« la carte refaite ne les emboîte plus — **aucune carte ne le fait** »* — et un test de ce lot le **prouve** : `every-card.test.ts:184`, `expect(nested).toEqual([])`, où `nested` est la liste des cartes dont un `watch` en pose un second | **Deux fichiers du dépôt énoncent deux règles contraires** sur la carte même que cette story refait — ce que le développeur nomme lui-même, dans son écart 3, comme *« ce qui a coûté trois passes à la story 4.6 »*. Et l'un des deux est le **glossaire**, que le lot a édité : la règle du dépôt veut qu'il suive dans le même commit |

**Pourquoi c'est un majeur et pas un retard de documentation.** Le compte rendu affirme, dans son
défaut 1 de la passe 1, avoir récrit exactement cette raison — *« là où elle disait « une réaction
qui pose une réaction », **que ce lot a justement supprimée** »*. La correction a donc été faite en
connaissance de cause, **dans un fichier sur trois**. Ce n'est pas une phrase oubliée : c'est une
correction incomplète, et le compte rendu la présente comme faite.

⚠️ **Et c'est exactement la forme que cette story a payée quatre fois** — un fait écrit à la main à
plusieurs endroits, juste le jour où on l'écrit. La différence est qu'ici un test **dit déjà le
contraire** : il suffisait de le lire.

**Ce que je recommande**, et c'est une ligne dans chacun : remplacer la raison par celle que
`lire-une-carte.md` porte déjà — *« aucun mot du moteur ne dit « une copie »* » —, et dater ce qui
a changé. ⚠️ **Et ajouter `packages/card-text/src/dictionary.ts` à la liste des fichiers livrés du
compte rendu**, puisqu'il faudra le toucher.

### Ce qui est bien fait

- **Le retrait du nombre est le bon geste, et il est raisonné.** Le développeur a préféré supprimer
  un nombre qu'il avait eu faux deux fois plutôt que de le corriger une troisième — et il a mis à sa
  place la commande, le critère et l'interdit de méthode. **La commande marche**, lancée telle
  quelle.
- **Il attribue à la relecture un chiffre qui n'est pas de lui**, au lieu de le reprendre à son
  compte. C'est rare et ça coûte quelque chose à écrire.
- **Toutes ses mesures sont exactes au chiffre près**, sur l'état final, et je n'en ai pas trouvé
  une seule à corriger.

### Les mesures — **prises par moi, sur l'état final**

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(relevé vitest, `assertionResults`)* | ✅ **2864** verts · **0** rouge · **87** fichiers |
| `npm test -- --sequence.shuffle.tests --sequence.shuffle.files` | ✅ **2864 / 0 / 87**, **trois exécutions sur trois**, graines mélangées |
| `npm run coverage` | ✅ **100 %** — **4645** instructions · **3250** branches · **854** fonctions · **3923** lignes |
| `npm run typecheck` | ✅ **0** erreur |
| `npm run typecheck:engine` | ✅ **0** erreur |
| `npm run lint` | ✅ **0** erreur |
| `npm run check-cards` | ✅ `check-cards — no problem in 39 cards` |
| `npm run db:test` | ✅ `Files=2, Tests=120, Result: PASS` |
| `npm run write-card-seed` | ✅ **reproductible à l'octet** — `2647ae51f66a7a25a339070b9d32b4fb` avant **et** après réécriture · **86** lignes `::jsonb` = **43** versions × 2 |
| la commande du document, pour `every-card.test.ts` | ✅ **28** |
| la partie du §11 du PRD | ✅ **54** coups, `{ winner: LOWER, because: 'checkmate' }`, hallebardier en g7 et archer en e4 — lue **dans la base**, trois tests verts |
| les onze tests du Cycle | ✅ **11**, comptés par `assertionResults` du `describe` |
| la boucle du compte rendu | ✅ **une ligne**, et c'est `STORY-le-mode-spectateur.md` — **écrite par la relecture, hors périmètre** |
| `git diff --cached` | ✅ **vide** |
| base locale | ✅ **0 partie** et **0 début de partie** non livrés, en `local` |
| `vitest.config.ts` · `vitest.setup.ts` | ✅ **inchangés** — `ba73610eb80896c433b20ccfe4b9650f` · `6407e3715e013cd76f8ded5e57301f4b` |

⚠️ **`npm run db:reset` n'a pas été relancé** : la base portait déjà les migrations, `db:test` rend
**120** et la partie du §11 se lit en base. Le rejouer n'aurait rien appris de plus et aurait effacé
l'état sur lequel je conclus.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 6 close le 2026-12-10

**Ce qui tient.** Le mineur de la passe 5 est traité, et **bien** traité : le nombre a été **retiré**
plutôt que corrigé une troisième fois, la commande mise à sa place **rend 28** lancée telle qu'elle
est écrite, et **aucune information actée ne part avec le chiffre** — le document garde la
distinction, le critère et l'interdit de méthode. Les deux lignes facultatives sont faites, et
l'attribution du 2864 à la relecture est écrite noir sur blanc. **Toutes les mesures sont reprises
sur l'état final et exactes au chiffre près** : 2864 / 0 / 87, **2864 en ordre mélangé trois fois sur
trois**, 100 % sur 4645 · 3250 · 854 · 3923, zéro erreur de types et de style, 39 cartes sans
problème, 120 tests de base, le seed reproductible à l'octet, le §11 du PRD sur 54 coups, et **zéro
partie laissée en base**. **Et il ne reste aucun nombre écrit comme un fait que rien ne tienne** :
j'ai repris les huit, un par un, avec le test ou la commande qui le tient.

**Ce qui ne tient pas.** **Une phrase fausse, à deux endroits** — `.claude/rules/language.md:376` et
`packages/card-text/src/dictionary.ts:82` affirment encore que le Cycle est la seule carte du dépôt
dont une réaction pose une réaction. **Cette story a supprimé cette forme**, un autre document du
même lot écrit l'inverse, et un test de ce lot le prouve. Ce n'est pas un chiffre qui a vieilli :
c'est la correction du défaut 1 de la passe 1, faite dans un fichier sur trois et présentée comme
faite.

| Gravité | Combien |
|---|---|
| 🔴 bloquant | **0** |
| 🟠 majeur | **1** *(26)* |
| 🟡 mineur | **0** |

**La story n'est pas close.** Les trois fichiers restent en 🔨 **EN COURS**. ⚠️ **Et le code n'est
toujours pas en cause** : aucun constat sur lui depuis la passe 2. Ce qui reste est **deux lignes de
prose**, et la correction est écrite mot pour mot dans le constat 26.

**Ce que j'ai touché, et rendu.** **Rien.** Je n'ai cassé aucune ligne : le constat de cette passe
se lit, il ne se mesure pas par une brisure, et tout le reste était déjà éprouvé aux passes
précédentes. `vitest.config.ts` et `vitest.setup.ts` portent l'empreinte de mon relevé d'ouverture,
`Docs/moteur/lire-une-carte.md` aussi *(`31550248efdb392b7ea428e1646aa281` avant et après)*, et
`supabase/migrations/20261206120100_seed_data_cards.sql` est revenu à l'octet de son empreinte
d'ouverture après que je l'ai réécrit pour en éprouver la reproductibilité. **Aucun fichier du dépôt
n'a été modifié pendant cette passe.** **La suite est verte.** Aucune partie créée, **zéro partie
laissée en base**, **jamais `--scope prod`**, aucun serveur démarré, aucun fichier jetable à la
racine. **Rien n'est stagé, rien n'est commité.**

---

## La passe 7

*Passe de clôture. Un seul point à vérifier — le constat 26, fermé par un test —, toutes les mesures
reprises sur l'état final, et un balayage des déclarations de correction les plus larges du compte
rendu.*

### Les mesures — **toutes prises sur l'état final, après la correction de la passe 6**

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2864** verts / **0** rouge / **87** fichiers — compté par `vitest --reporter=json`, `assertionResults`, jamais par `grep` ✅ |
| `npm test -- --sequence.shuffle.tests --sequence.shuffle.files --sequence.seed=<n>`, **trois graines** : 11 · 2026 · 777 | **2864 / 0 / 87 à chaque fois** ✅ — **remesuré sur l'état final**, comme le compte rendu le demandait. Le critère de fin sur l'ordre mélangé est tenu |
| `npm run coverage` | **100 %** — **4645** instructions · **3250** branches · **854** fonctions · **3923** lignes ✅ les quatre chiffres exacts |
| `npm run typecheck` | **0** ✅ |
| `npm run typecheck:engine` | **0** ✅ |
| `npm run lint` | **0** ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` ✅ |
| `npm run write-card-seed` (depuis `main`) | **reproductible à l'octet** : `2647ae51f66a7a25a339070b9d32b4fb` **avant et après** · `grep -c "::jsonb"` = **86** = 43 × 2, et **43 est compté sur le disque** ✅ |
| le §11 du PRD | ✅ **54 coups**, rejoués depuis la base — `replays.test.ts`, **5** tests verts, dont *« ends on a checkmate, won by the lower camp »* |
| les 18 créatures · les 39 cartes · les 43 versions | ✅ **comptés sur le disque** : 39 cartes, 43 versions, **18** cartes en version courante qui impriment une unité |
| les onze tests du Cycle | ✅ **11**, comptés par `assertionResults` du `describe` *« Cycle — your green-mana creatures come back where they died (4.7) »* |
| `every-card.test.ts` | ✅ **28** tests — le nombre que le document a cessé d'écrire à la passe 5 |
| `git diff --cached` | ✅ **vide** |
| base locale | ✅ **0 partie** et **0 début de partie** non livrés en `local`. La table ne porte que la partie **livrée**, une par environnement. **Jamais `--scope prod`** |
| `vitest.config.ts` · `vitest.setup.ts` | ✅ **inchangés** — `ba73610eb80896c433b20ccfe4b9650f` · `6407e3715e013cd76f8ded5e57301f4b` |

⚠️ **`npm run db:reset` n'a pas été relancé** : l'utilisateur travaille en parallèle, la base portait
déjà les migrations, `db:test` rend **120**, la table `card` porte bien ses **43** lignes en `local`
et la partie du §11 se lit en base. Le rejouer n'aurait rien appris et aurait effacé l'état sur
lequel je conclus.

### 1 — Le constat 26 est fermé, et le test tient dans les trois sens

**Les trois fichiers disent la raison d'aujourd'hui, et les trois datent ce qui a changé.**

| Le fichier | La raison d'aujourd'hui | Le changement est-il daté ? |
|---|---|---|
| `packages/card-text/src/dictionary.ts:82` · `:88` | ✅ *« aucun mot du moteur ne dit « une copie » »* | ✅ *« La raison du Cycle a changé à la story 4.7, et ces deux lignes disaient encore l'ancienne »* |
| `.claude/rules/language.md:376` | ✅ la même phrase | ✅ *« et sa raison a changé à la story 4.7 »* |
| `Docs/moteur/lire-une-carte.md:134` · `:269` | ✅ la même phrase, aux deux endroits | ✅ *« la raison a changé à la story 4.7 »* |

**Et il n'y a pas de quatrième fichier oublié** : la phrase *« réaction pose une réaction »* ne
paraît plus que dans ces trois fichiers — chaque fois **citée comme l'ancienne raison** — et dans le
compte rendu.

**Les trois brisures, mesurées.** Chaque fichier cassé a été rendu **octet pour octet**, empreinte à
l'appui, et la suite est verte.

| Ce que j'ai cassé | Rouges | Ce que le rouge dit | Empreinte avant → après |
|---|---|---|---|
| **(a)** la raison d'aujourd'hui remplacée par **l'ancienne** dans `dictionary.ts` | **1 rouge nommé** | `…/dictionary.ts does not say why the Cycle writes its own sentence` ✅ **il nomme le fichier**, comme le compte rendu l'annonce | `98e91589a9efbcb164dba50c60bc2225` → **identique** |
| **(b)** la raison **retirée, rien à sa place**, dans `.claude/rules/language.md` | **1 rouge nommé** | `…/.claude/rules/language.md does not say why the Cycle writes its own sentence` ✅ **l'absence est attrapée autant que la contradiction** — c'est le sens qu'il ne mentionnait pas, et l'assertion positive tient | `86c78c809cd1cce8adc14a61a96ca84d` → **identique** |
| **(c)** `Docs/moteur/lire-une-carte.md` **retiré de l'arbre** | **3 rouges** | `Error: ENOENT: no such file or directory, open '…/lire-une-carte.md'` sur les **trois** tests qui lisent ce document ✅ **un fichier qui disparaît ne passe pas en silence** : `readFileSync` casse le test, il ne rend pas une chaîne vide | `31550248efdb392b7ea428e1646aa281` → **identique** |

**Et s'il ne trouve aucune des trois ?** La boucle exige la phrase **dans chacun**, un `expect` par
fichier : zéro sur trois donne **trois** messages, chacun nommant son fichier. **C'est la troisième
fois dans ce lot qu'on pose cette question à une lecture de fichier, et la troisième réponse est
bonne.**

### 2 — Son argument sur la citation du glossaire est **vrai**, et vérifié

Il écrit : *« Interdire l'ancienne n'aurait pas marché : le glossaire la **cite** maintenant, pour
dire qu'elle a changé. »*

✅ **Mesuré : c'est exact, et pas seulement pour le glossaire.** `.claude/rules/language.md:376`
écrit, mot pour mot, *« il était « la seule du dépôt dont une réaction pose une réaction », et la
carte refaite ne les emboîte plus »*. **Les trois fichiers citent l'ancienne raison** pour dire
qu'elle a changé — `dictionary.ts:89` et `lire-une-carte.md:134` · `:269` aussi. Une assertion
**négative**, qui aurait interdit l'ancienne phrase, aurait donc rougi sur **les trois fichiers
corrigés**. L'argument n'est pas inventé après coup : il décrit la seule assertion possible.

### 3 — La phrase de la passe 1 est corrigée, et elle dit ce qui s'est passé

✅ `HANDOVER-STORY-4.7.md:214` porte désormais : *« ⚠️ Et cette correction n'a été faite que dans UN
fichier sur trois : deux autres portaient encore l'ancienne raison, et c'est le constat 26 de la
passe 6 — ma phrase les présentait comme corrigés »*. Et la section de la passe 6 nomme la famille :
*« une correction déclarée plus large qu'elle n'était »*. **C'est le bon diagnostic, et il est
écrit.**

### 4 — Le balayage des déclarations les plus larges — **une seule est fausse, et c'est un chiffre**

J'ai reprises à la machine, une par une, les déclarations de correction les plus larges du compte
rendu. **Toutes tiennent, sauf un nombre.**

| Ce qu'il déclare | Vérifié ? |
|---|---|
| passe 1, défaut 1 — *« Corrigés : `Docs/commandes/README.md` (42 × 2 = 84 → **43 × 2 = 86**, et **deux fois** 17 listes · 181 mots → 18 · 183), `scripts/write-card-seed.ts`, `.claude/rules/language.md` »* | ✅ **les quatre endroits y sont** : `README.md:3024` dit 43 × 2 = 86, `:247` et `:339` disent 18 · 183, `write-card-seed.ts:14` dit 86 pour 43, `language.md:216` dit dix-huit · 183 |
| le balayage refait **en nombres nus** — `\b42\b`, `\b84\b`, `\b181\b`, `\b19\b`, `\b24\b` | ✅ **refait de mon côté**, élargi à `\b17\b`, `\b2820\b`, `\b2853\b`, `\b2862\b`, `\b2863\b`, sur `.claude/rules`, `Docs`, `scripts`, `packages/*/src`, `apps/web/lib` : **aucun compte périmé**. Les quelques rencontres sont légitimes *(une case du plateau, un ADR, une citation datée)* |
| passe 1, majeur 5 — *« `freshId` lit en plus `watching` et `blessingSpent` »* | ✅ `spell.ts:856-857` les lit tous les deux, à côté des cinq listes d'un camp |
| passe 2 — *« ces nombres vivent maintenant dans une table, et un test les recompte »* | ✅ `every-card.test.ts:331`, *« keeps the counts of lire-une-carte.md in step with the data »*, et `lire-une-carte.md:315` le dit avec le nom du test |
| passe 3, constat 23 — *« les trois phrases récrites, et trois autres du même mot »* | ✅ plus aucun *« des comptes »* dans ce sens dans le dépôt ; les survivants sont d'autres sens *(« comptes rendus », « demander des comptes », « désaccord des comptes »)* |
| passe 4 — *« les **sept** titres de garde-fou que `lire-une-carte.md` nomme sont tenus par un test »* | ✅ `every-card.test.ts:305` exige `toHaveLength(7)` sur les titres cités **et** qu'aucun n'en désigne plus d'un. **Le nombre sept est tenu par le test lui-même**, et le document dit ce que ce test ne tient pas |
| passe 3, constat 20 — *« les **trois** noms en dur passent par `aNameOfItsOwn()` »* | ✅ les trois — deux `'essai'` et un `'le mat du PRD'` — sont partis ; le fichier ne porte plus un seul nom libre écrit en dur, hors les deux qui n'écrivent rien |
| passe 3 — *« et qu'il respecte **neuf** fois ailleurs, avec `aNameOfItsOwn()` »* · *« neuf autres tests y employaient déjà `aNameOfItsOwn()` »* | ❌ **non — c'est sept.** Voir le constat 27 |

### Le constat de cette passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 27 | 🟡 mineur | `HANDOVER-STORY-4.7.md:312` et `:342` | **Un compte écrit comme un fait, et il est faux : « neuf ».** Les deux lignes disent que `scripts/match-command.test.ts` respectait la règle *« un nom par test »* **neuf** fois ailleurs, et que **neuf** autres tests y employaient déjà `aNameOfItsOwn()`. **Mesuré sur le fichier d'avant le lot** *(`git show HEAD:scripts/match-command.test.ts`)* : **cinq** appels à `aNameOfItsOwn()`, dont un dans le helper `aStartOfTheMate()` qu'appellent **trois** tests — donc **sept** tests portaient un nom à eux, et non neuf. Aucune autre lecture ne donne neuf : huit appels dans tout le dépôt, onze emplois d'un nom à soi dans une commande, cinq noms poussés dans `written.starts`. Et le commentaire du fichier lui-même dit *« les **quatre** tests de `save-as` »*, ce qui donne bien 4 + 3 = 7 | **Rien du jeu, rien du code, rien d'un document du dépôt** : c'est le récit d'une correction, pas une promesse dont quelqu'un dépend. Mais c'est exactement la famille que ce lot a payée **quatre fois** — passes 1 (#8), 3 (#22), 5 (#25) —, et la règle du dépôt est sans réserve : *« les comptes se mesurent, ils ne se recomptent pas »*. **Une ligne à corriger : sept, et dire comment on l'a compté** |

### Ce qui est bien fait, dans cette passe

- **Le constat 26 n'est pas seulement corrigé, sa cause est fermée** — et par le bon côté : une
  assertion **positive**, parce que les trois fichiers **citent** l'ancienne raison. J'ai vérifié
  l'argument, il est vrai, et c'était la seule assertion qui pouvait marcher.
- **Le test attrape les trois façons de le casser** : la contradiction, l'absence nue, et la
  disparition du fichier. Celle du milieu n'était pas annoncée, et elle marche.
- **Il m'a laissé la mesure de l'ordre mélangé au lieu de la rafraîchir à l'aveugle**, en disant
  pourquoi. C'est la conduite que ce lot a mis cinq passes à apprendre, et elle est tenue.
- **Toutes les autres déclarations larges tiennent**, y compris les deux que personne n'avait
  reprises — *« les sept titres »* et *« les trois noms en dur »*.

### Ce que je recommande

1. **Corriger « neuf » en « sept »** aux deux lignes `HANDOVER-STORY-4.7.md:312` et `:342`, et
   écrire comment c'est compté — *« quatre tests de `save-as`, plus les trois qui passent par
   `aStartOfTheMate()` »*. C'est la seule chose qui reste du lot entier.
2. **Rien d'autre.** Le code n'a pas de constat depuis la passe 2, les mesures sont exactes au
   chiffre près sur l'état final, et la base est propre.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 7 close le 2026-12-10

**Ce qui tient.** Le majeur de la passe 6 est traité, et **bien** traité : les trois fichiers qui
expliquent la phrase du Cycle disent la raison d'aujourd'hui, **les trois datent ce qui a changé**,
et un test l'exige désormais. **Je l'ai cassé dans les trois sens** — l'ancienne raison remise,
la raison retirée sans rien à la place, le fichier disparu — et il rougit à chaque fois en
**nommant le fichier** ; les trois empreintes sont revenues à l'octet. **Son argument de conception
est vrai et vérifié** : les trois fichiers citent l'ancienne raison, donc une assertion négative
aurait rougi sur les fichiers corrigés. **Toutes les mesures sont reprises sur l'état final et
exactes au chiffre près** : 2864 / 0 / 87, **2864 en ordre mélangé sur trois graines neuves**,
100 % sur 4645 · 3250 · 854 · 3923, zéro erreur de types et de style, 39 cartes sans problème, 120
tests de base, le seed reproductible à l'octet *(`2647ae51f66a7a25a339070b9d32b4fb` avant et après)*,
le §11 du PRD sur **54** coups, et **zéro partie laissée en base**.

**Ce qui ne tient pas.** **Un seul nombre, écrit comme un fait et faux** : *« neuf »* là où la mesure
dit **sept**, à deux lignes du compte rendu. Rien du code, rien du jeu, rien d'un document du dépôt —
mais c'est la cinquième fois que ce lot écrit un compte sans le mesurer, et la règle du dépôt ne
souffre pas d'exception.

| Gravité | Combien |
|---|---|
| 🔴 bloquant | **0** |
| 🟠 majeur | **0** |
| 🟡 mineur | **1** *(27)* |

**La story n'est pas close**, et il ne reste **qu'un mot à corriger**. Les trois fichiers restent en
🔨 **EN COURS**. ⚠️ **Le code n'est toujours pas en cause** : aucun constat sur lui depuis la
passe 2.

**Ce que j'ai touché, et rendu.** Trois fichiers cassés pour éprouver le test de la passe 6 —
`packages/card-text/src/dictionary.ts`, `.claude/rules/language.md` et
`Docs/moteur/lire-une-carte.md`, ce dernier **retiré de l'arbre** une poignée de secondes — et **les
trois sont revenus à l'octet** : `98e91589a9efbcb164dba50c60bc2225`, `86c78c809cd1cce8adc14a61a96ca84d`
et `31550248efdb392b7ea428e1646aa281`, avant et après. `supabase/migrations/20261206120100_seed_data_cards.sql`
est revenu à son empreinte d'ouverture après que je l'ai réécrit pour en éprouver la reproductibilité.
`vitest.config.ts` et `vitest.setup.ts` portent leur empreinte d'ouverture. **Aucun autre fichier du
dépôt n'a été modifié. La suite est verte.** Aucune partie créée, **zéro partie laissée en base**,
**jamais `--scope prod`**, aucun serveur démarré, aucun fichier jetable à la racine. **Rien n'est
stagé, rien n'est commité.**

---

## La passe 8 — la clôture

*Relu le 2026-12-10. La passe 7 avait écrit : « la passe 8 n'aura qu'un mot à vérifier ». C'était exact.*

### Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2864** verts / **0** rouge / **87** fichiers — compté par `vitest run --reporter=json`, `testResults.length` pour les fichiers, jamais par `grep` ✅ |
| `npm run coverage` | **100 %** — **4645** instructions · **3250** branches · **854** fonctions · **3923** lignes ✅ les quatre chiffres exacts |
| `npm run typecheck` | **0** ✅ |
| `npm run typecheck:engine` | **0** ✅ |
| `npm run lint` | **0** ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` ✅ |
| `npm run db:reset` | **non lancé** — l'utilisateur travaille en parallèle, un reset emporterait ses parties. `db:test` seul, et il passe |
| `npm test -- --sequence.shuffle…` | **non relancé, et voici pourquoi** — voir juste en dessous : aucun fichier de code n'a changé depuis mes trois graines de la passe 7 |
| `git diff --cached` | **vide** ✅ rien n'est stagé |
| base locale | `select count(*) from public.match where scope='local' and not shipped` → **0**, et **0** début de partie ✅ |

### Ce qui a changé depuis la passe 7 — **le compte rendu, et lui seul**

Le compte rendu l'affirme ; je l'ai vérifié de deux façons, et c'est **vrai**.

1. **Les quatre empreintes que la passe 7 avait relevées sont identiques** :

| Fichier | Empreinte de la passe 7 | Aujourd'hui |
|---|---|---|
| `packages/card-text/src/dictionary.ts` | `98e91589a9efbcb164dba50c60bc2225` | **identique** |
| `.claude/rules/language.md` | `86c78c809cd1cce8adc14a61a96ca84d` | **identique** |
| `Docs/moteur/lire-une-carte.md` | `31550248efdb392b7ea428e1646aa281` | **identique** |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | `2647ae51f66a7a25a339070b9d32b4fb` | **identique** |

2. **Et aucun fichier du dépôt n'est plus récent que le rapport de la passe 7**, sauf le compte rendu :

```
find . -newer artifacts/stories/REVIEW-STORY-4.7.md -type f   (hors node_modules, .git, coverage/)
→ ./artifacts/stories/HANDOVER-STORY-4.7.md
```

Le rapport de la passe 7 a été écrit à **15:21:19**, le compte rendu modifié à **15:24:06**, et le
fichier de code le plus récent du lot date de **15:18:51**. Donc l'ordre mélangé sur trois graines
neuves, le §11 du PRD sur 54 coups et le seed reproductible à l'octet, tous mesurés à la passe 7 sur
cet état-là, **portent encore**. Je le dis au lieu de le refaire, et je dis sur quoi je m'appuie.

`vitest.config.ts` *(2026-12-06)* et `vitest.setup.ts` *(2026-12-09 18:50)* sont **antérieurs à tout
le lot** : aucune exclusion de couverture n'a été ajoutée, aucun échafaudage de test touché.

### Le seul point : **sept**, et non neuf

**J'ai refait le compte moi-même, sur l'état d'avant**, comme le compte rendu le dit —
`git show HEAD:scripts/match-command.test.ts` :

| Ce que je lis | Ligne |
|---|---|
| `aNameOfItsOwn()` dans le helper `aStartOfTheMate()` | **90** *(helper déclaré en 89)* |
| `aNameOfItsOwn()` dans un test | **563** · **599** · **622** · **640** |

**Cinq appels.** Et les appels du helper :

| `aStartOfTheMate()` appelé | Dans le test |
|---|---|
| ligne **132** | `it('starts from a start of a match the base holds, in one call, and plays the mate out')` |
| ligne **162** | `it('shows a deck and refuses \`show\` nu, through the real command')` |
| ligne **430** | `it('starts from a start of a match the base holds, whatever the folder holds')` |

Les quatre appels directs tombent eux aussi dans **quatre tests distincts** — `keeps a position…`,
`erases a kept position…`, `refuses a name the folder does not list…`, `refuses a name already
taken…`. Donc **4 + 3 = sept** tests portaient déjà un nom à eux. **Le chiffre du compte rendu est
juste, et mon compte est le même que le sien.**

**Les deux endroits portent le chiffre ET la méthode**, et c'était la demande :

- `HANDOVER-STORY-4.7.md:314` — *« Sept, et voici comment c'est compté »*, avec les cinq appels, le
  helper et les trois tests qui le partagent, et la mention que le chiffre était faux avant la passe 7.
- `HANDOVER-STORY-4.7.md:342` — la ligne de la table du balayage : *« sept autres tests y portaient
  déjà un nom à eux : cinq appels à `aNameOfItsOwn()`, dont un dans un helper que trois tests
  partagent »*.
- `:436` — la table des défauts de la passe 7, qui redit le compte entier.

**Aucun troisième endroit ne dit plus neuf à tort.** `grep -n "neuf\|\bnine\b"` rend **douze** lignes,
et je les ai lues une par une :

| Ce que la ligne dit | Verdict |
|---|---|
| *« une zone de neuf cases »* *(:7)* | ✅ **juste** — le Cycle porte `within: 1`, et `within` est un bloc, donc 3 × 3 = **neuf** cases |
| *« mots neufs »*, *« test neuf »*, *« identifiant neuf »*, *« le Cycle neuf »* *(:36, :180, :187, :216, :226, :239, :273, :295, :436)* | ✅ l'**adjectif**, pas le nombre |
| *« il y en avait neuf quand la relecture a compté »* *(:219)* | ✅ un compte **daté**, avec sa méthode *(vitest, `assertionResults`)*, et le compte d'aujourd'hui — onze — vérifié à la passe 7 |
| *« il rendait neuf lignes pour une table de sept »* *(:295)* | ✅ la mesure du critère d'avant, vérifiée à la passe 6 |
| *« neuf en tout, si l'on compte ceux qui nomment une base »* *(:338, :397)* | ✅ **recompté par moi** : **sept** fichiers de test appellent `theBase()` *(`route.test.ts`, `simulation.test.ts`, `replays.test.ts`, `saved-match.test.ts`, `start-store.test.ts`, `match-command.test.ts`, `replay.test.ts`)* et **deux** conduisent un faux client *(`match-store-db.test.ts`, `card-store-db.test.ts`)* = **neuf** |

### Sa distinction — **elle est juste**, et le remède qu'il en tire est le bon

Il écrit, de ce cinquième nombre non mesuré :

> *« les quatre premiers portaient sur des nombres qu'un test peut recompter, et ils vivent
> maintenant dans des tables que des tests lisent. Celui-ci parle de l'état d'avant — rien ne peut le
> tenir, puisqu'il parle d'un passé. »*

**La première moitié est vérifiée** : `packages/card-text/src/every-card.test.ts` lit vraiment
`Docs/moteur/lire-une-carte.md` et confronte ses comptes à la donnée — *« keeps the counts of
lire-une-carte.md in step with the data »* *(:331)* et *« names seven guard-rails… »* *(:305)*. Les
nombres recomptables sont bien tenus par des tests, et non par de la prose.

**La seconde est juste aussi, et j'ai cherché à la casser.** Un test *pourrait* techniquement lancer
`git show` et compter — mais il ne tiendrait rien :

- **écrit sur `HEAD`, il serait faux dès le commit du lot.** `HEAD` bouge ; après ce commit, les trois
  noms en dur passent par `aNameOfItsOwn()` et le compte devient **dix**. Un test qui s'y accroche est
  un test qui rougit par construction, le jour même où il est juste ;
- **écrit sur une empreinte de commit figée**, il serait stable — et il ne dirait rien du jeu ni du
  code d'aujourd'hui. Il épinglerait **le passé du dépôt**, ce qu'aucune règle ne demande et ce que
  l'historique git garde déjà mieux.

Donc **sa distinction tient** : un nombre qui décrit l'état d'avant n'est pas de la même nature qu'un
nombre que la donnée porte, et **le seul remède est celui de la règle** — le mesurer avant de
l'écrire, et écrire la méthode à côté, ce qu'il a fait aux deux endroits. **Ce n'est ni un défaut
écarté ni une recommandation différée : c'est la bonne réponse.**

### La boucle du compte rendu, et le contrôle à côté

La boucle de `HANDOVER-STORY-4.7.md:105`, relancée telle quelle, rend **une seule ligne** :
`ABSENT: artifacts/stories/STORY-le-mode-spectateur.md` — le fichier de l'utilisateur, **écarté par
la consigne de relecture**. Elle rend donc **zéro ligne** sur son périmètre.

**Le contrôle à côté** — chaque fichier de `git status` confronté au compte rendu, un par un — donne
le même résultat : **les 45 fichiers du lot sont nommés dans le compte rendu**, et les deux seuls
absents sont `REVIEW-STORY-4.7.md` *(que la boucle écarte d'elle-même)* et le fichier du mode
spectateur. **Aucun écart non déclaré.**

### Constats

**Aucun.**

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| — | — | — | **rien à signaler** | — |

### Ce qui est bien fait

Le dernier mineur est corrigé **avec sa méthode à côté du chiffre, aux deux endroits** — ce qui est
plus que ce qui était demandé, et ce qui permet au lecteur suivant de refaire le compte au lieu de
me croire. Le compte rendu dit **lui-même** que ce nombre est de la cinquième fois, nomme la famille
du défaut, et distingue honnêtement ce qu'un test peut tenir de ce qu'il ne peut pas — sans écrire
*« intenable »*, mais en disant pourquoi.

### Ce que je recommande

**Rien à faire. La story est close.**

### Ce que j'ai touché, et rendu

**Aucun fichier de code n'a été modifié, aucune ligne cassée, aucune brisure à rendre.** Je n'ai
écrit que ce rapport, et les trois statuts. Les quatre empreintes de la passe 7 sont identiques,
`vitest.config.ts` et `vitest.setup.ts` sont antérieurs au lot. **La suite est verte**, dernière
exécution après tout : 2864 / 0 / 87. **Aucune partie créée en base, zéro partie laissée**, jamais
`--scope prod`, aucun serveur démarré, aucun fichier jetable dans le dépôt. **Rien n'est stagé, rien
n'est commité.**

---

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-10, clos à la **passe 8**

**Ce qui tient : tout.** Le dernier mineur de la passe 7 est traité, et sa correction porte **le
chiffre et la méthode aux deux endroits** — j'ai refait le compte moi-même sur
`git show HEAD:scripts/match-command.test.ts` et je tombe sur **sept**, par les mêmes cinq appels à
`aNameOfItsOwn()` dont un dans un helper que trois tests partagent. **Aucun fichier de code n'a
changé depuis la passe 7**, prouvé par les quatre empreintes qu'elle avait relevées et par le fait
qu'aucun fichier du dépôt n'est plus récent que son rapport, le compte rendu excepté. Toutes les
mesures sont reprises : **2864 / 0 / 87**, **100 %** sur 4645 · 3250 · 854 · 3923, **0** erreur de
types, **0** erreur de style, **39** cartes sans problème, **120** tests de base, la boucle du compte
rendu à **zéro ligne** sur son périmètre, `git diff --cached` vide, **0 partie en base**.

**Ce qui ne tient pas : rien.**

| Gravité | Combien |
|---|---|
| 🔴 bloquant | **0** |
| 🟠 majeur | **0** |
| 🟡 mineur | **0** |

**La story 4.7 est terminée.** Les trois fichiers passent en ✅ **DONE** le **2026-12-10**.

### Ce que ces huit passes ont trouvé, et ce qui a fini par le trouver

**Huit passes, 0 bloquant en tout, 5 majeurs et 11 mineurs.** Le code a cessé d'être en cause à la
**passe 2** : des six passes suivantes, aucune n'a trouvé un défaut du jeu. Ce qu'elles ont trouvé,
c'est **de la prose qui affirmait plus que la mesure** — et une seule fois un vrai défaut du jeu, le
majeur 5, *« un identifiant neuf »*, où la phrase était fausse et où c'est **le code** qui a dû
changer : un arbre ressuscité repoussait sous l'identifiant du mort.

**Ce qui l'a trouvé n'est pas la couverture.** Le dépôt était à 100 % à chaque passe. Trois outils
ont trouvé, et toujours les mêmes :

1. **casser une ligne et compter les rouges** — c'est ce qui a montré que la chaîne *carte → pièce →
   filtre de couleur* n'était tenue par **aucun** test de bout en bout, dans un dépôt à 100 % ;
2. **refaire le compte au lieu de le lire** — cinq nombres écrits comme des faits et faux, dont le
   dernier ; quatre vivent maintenant dans des tables que des tests lisent ;
3. **jouer le récit du PRD pour de vrai** — le §11 sur 54 coups, rejoué depuis la base.

**Et la leçon du lot est écrite par le développeur lui-même** : *« ce n'est pas un oubli, c'est
l'ordre dans lequel je travaille »* — la prose écrite quand le raisonnement tient, les tests
complétés après, et la prose jamais relue. La règle du dépôt dit l'inverse, et c'est elle qui avait
raison huit fois de suite.
