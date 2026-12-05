# Review — STORY 4.1.3 : La table de jeu qu'on peut utiliser sans la connaître

*Relu le 2026-10-26.*

## Statut : ✅ **DONE** — le 2026-10-28, **par décision de l'utilisateur**

> **Ses mots, entiers :** *« Clos passe en done »*.
>
> ⚠️ **Cette ligne n'est pas écrite par l'agent de relecture.** La huitième passe avait recommandé à l'utilisateur de clore lui-même — *« Une huitième passe de relecture irait relire trois corrections de markdown pour un coût sans rapport »* — et attendait son mot pour poser les statuts. Il l'a donné au développeur, qui les pose donc **en exécutant sa décision**, pas en la prenant. Rien d'autre de ce fichier n'est de la main du développeur : tout ce qui suit est le constat du relecteur, mot pour mot.
>
> **Sept passes de relecture.** La dernière a vérifié à la main les trois corrections qui restaient — les deux titres de compte rendu, les trois liens cassés, et la mutation sur `CAMP_ACTIONS`, *« le seul qui mordait vraiment »*.
>
> ⚠️ **Le ✅ DONE du 2026-10-26 ne couvrait pas ce qui a suivi**, et celui-ci le remplace : trois annexes, un renommage complet et environ 1 600 lignes de code s'y sont ajoutées les 2026-10-27 et 28, toutes relues depuis.
>
> **Deux choses restent en suspens, et elles ne sont pas de cette story** : rien de 4.1.1 ni de 4.1.3 n'est commité, et la ligne de statut de `STORY-4.1.1` attribue à l'utilisateur une phrase — *« on passe à la story 4.1.1 go »* — qu'il n'a pas confirmée.

Les **huit** constats de la première passe sont corrigés, chacun vérifié au code et non au compte rendu. Le bloquant est levé : `cn` est absent du `package.json`, du verrou **et** de `node_modules/`. Les trois majeurs sont rejoués comme je les avais trouvés — notamment la mutation qui avait **survécu** (`consecrate:white` → `consecrate:purple`), qui donne maintenant **1 rouge nommé**, comme les neuf autres familles d'exemple. Avant : 2163 tests, 1 mutation survivante, un paquet étranger livré. Après : **2158** tests *(−6 +1, expliqué)*, **0** mutation survivante sur les treize que j'ai rejouées, et un arbre propre.

*Le détail de la vérification est dans la section « Seconde passe » en fin de document.*

## Verdict : ✅ CONFORME

*(Verdict de première passe, conservé : ❌ NON CONFORME — 1 bloquant, 3 majeurs, 4 mineurs.)*

Le travail est solide : les quatre mesures annoncées se rejouent au chiffre près, la porte étroite de `delete` tient contre tout ce que je lui ai lancé, et la promesse « le mémo ne peut pas se périmer » est **vraie, démontrée en ajoutant un verbe et un mot du moteur**. Mais trois choses ne tiennent pas : un paquet npm étranger que le compte rendu déclare désinstallé est toujours là, une ligne de document que la story nommait explicitement n'a pas été corrigée, et le test « chaque exemple du mémo est joué » a encore un angle mort que j'ai trouvé en faussant un exemple de chaque famille.

---

## Les mesures

Toutes relancées par moi, aucune reprise du compte rendu.

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2163** tests · **56** fichiers · 0 échec *(compté avec `--reporter=json`, pas avec `grep`)* | 2163 · 56 · 0 ✅ |
| `npm run coverage` | **100 %** — 3588 instructions · 2459 branches · 575 fonctions · 3060 lignes | identique ✅ |
| `npm run typecheck` | 0 erreur | ✅ |
| `npm run typecheck:engine` | 0 erreur | ✅ |
| `npm run typecheck:web` | 0 erreur | ✅ |
| `npm run lint` | 0 erreur | ✅ |
| `npm run build` | compile en 1336 ms · `/table` et `/api/table` en **ƒ** | ✅ |

**Les 178 mots, vérifiés deux fois.** Mesurés sur `ENGINE_WORDS` : 17 listes, 178 mots. Confrontés ligne à ligne au §8 de `Docs/moteur/reference.md` : les dix-sept nombres concordent.

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` · `coverage` 100 % sur `packages/**`, `scripts/**`, `apps/web/lib/**` | ✅ | ci-dessus |
| `typecheck` · `typecheck:engine` · `typecheck:web` · `lint` · `build` | ✅ | ci-dessus |
| `forgetMatch` n'efface rien → le test qui relit `matchesOnDisk()` rougit | ✅ | **6 rouges**, nommés plus bas |
| `checkedToForget` laisse passer `..` → le test de la traversée rougit | ✅ | **11 rouges** |
| `keepPosition` perd son `flag: 'wx'` | ✅ | **1 rouge** |
| `save-as` accepte un nom déjà pris | ✅ | **4 rouges** *(le compte rendu en annonçait 2 — il a sous-compté, pas embelli)* |
| `standingIn` ne serre plus le curseur | ✅ | **1 rouge** |
| `rename` recoupe son nom sur les blancs | ✅ | **1 rouge** |
| le bouton de rejeu n'est plus grisé à 0 coup | ✅ | **1 rouge** |
| **un exemple du mémo est faussé → le test qui JOUE les exemples rougit** | ⚠️ **8 fois sur 9** | constat 3 |
| une liste disparaît de `ENGINE_WORDS` | ✅ | **4 rouges** |
| `Docs/commandes/match.md` : *« six cas »* → *« sept cas »* | ❌ | constat 2 |
| `answer()` reste pure, aucun accès disque | ✅ | aucun `node:fs`, `rmSync`, `writeFileSync` dans `saved-match.ts` ni `verbs.ts` ; les trois écritures sont dans `scripts/match.ts` et `apps/web/lib/table.ts` |
| `rmSync` n'apparaît qu'une fois en production hors `keepCursor` | ✅ | `on-disk.ts:138`, précédé de `checkedToForget` |
| le test des mots interdits lit **les six** `.tsx` | ✅ | `table-of-play.test.tsx:526-533` |
| rendre tout fichier shadcn non demandé | ⚠️ | `button.tsx` et `card.tsx` sont bien rendus (aucun diff) — mais pas le paquet, constat 1 |
| version non bumpée, rien de stagé | ✅ | `package.json` à `0.33.0`, `git status` propre de tout `A ` |

---

## Les mutations — rejouées par moi, les rouges comptés nommément

Chaque mutation a été appliquée au fichier réel, la suite relancée, puis le fichier **restauré octet pour octet** (`cmp -s` vérifié à chaque fois). L'arbre de travail est revenu à l'identique : `25 files changed, 2979 insertions(+), 642 deletions(-)`, même liste de fichiers non suivis.

| La ligne cassée | Rouges | Dont |
|---|---|---|
| `forgetMatch` n'efface rien | **6** | `takes its whole folder — the log, the cursor and the two replay files` · `takes the replay that was open on it with it` |
| `checkedToForget` laisse tout passer | **11** | `refuses « .. », whatever it looks like` · `refuses « /etc »` · `refuses «  »` |
| `keepPosition` perd `flag: 'wx'` | **1** | `refuses to write over one that is already there` |
| `save-as` accepte un nom pris | **4** | `refuses a name a committed situation already holds` |
| `standingIn` ne serre plus | **1** | `never runs past the last move played` |
| `rename` recoupe sur les blancs | **1** | `joins a name typed without quotes` |
| bouton de rejeu non grisé à 0 coup | **1** | `greys the replay button when nothing was ever played` |
| les flèches marchent depuis un champ | **1** | `leaves the arrows alone while a line is being typed` |
| une liste quitte `ENGINE_WORDS` | **4** | `names every list the engine closes, and no other` · `hold 178 words between them` |
| `checkedLog` cesse de refuser un `name` non-texte | **1** | `is refused when a hand-edited log holds something that is not text` |
| **`keepPosition` écrit par le chemin de LECTURE** *(le piège n° 3 de la story)* | **8** | `never writes into the package, even for a name the package does not hold` |

**Deux mutations de plus, que j'ai ajoutées pour éprouver la promesse « impossible à périmer ».**

| Ce que j'ai fait | Rouges |
|---|---|
| **ajouté un mot neuf à une liste du moteur** (`ITEM_KINDS`) | **4** — `gives the right number for objets de case` · `writes out every value of objets de case` · `hold 178 words between them` · `the memo … says how many words they hold` |
| **ajouté un verbe neuf à `MATCH_VERBS`** | **5** — les deux tests de `documented-errors`, `every line names its match …`, `the catalogue of verbs says how long it is`, et `every example of the memo is a line match takes: "archive"` |

**La promesse tient.** Le mémo et l'index ne sont pas des copies : un mot ajouté au moteur et un verbe ajouté à la liste font tous deux échouer `npm test` jusqu'à ce que le document et les comptes suivent.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `apps/web/package.json:25` · `package-lock.json:5549` · `node_modules/cn` | **Le paquet npm étranger `cn@0.5.0` n'est PAS désinstallé.** Le compte rendu écrit : *« Le paquet `cn` est désinstallé »*. Il est toujours déclaré en **dépendance de production** de `@card/web`, toujours dans le verrou, toujours dans `node_modules`, et **importé par rien** — `grep -rn "'cn'" apps/web` ne rend aucune ligne. Seuls les quatre `import` ont été corrigés | Un paquet tiers que personne n'a choisi part en production avec l'application, et plus personne ne le regardera une fois commité. Et une affirmation fausse dans un compte rendu est ce que `story-workflow.md` interdit nommément : *« Annoncer une mesure qu'on n'a pas obtenue … coûte plus cher que le défaut lui-même »* |
| 2 | 🟠 majeur | `Docs/commandes/match.md:525` | **La ligne dit encore « six cas » et en liste six, alors que `checkedLog` en a sept.** Le septième est `its name is not a line of text`, ajouté par cette story. La story le demandait **deux fois** — au §4 et dans la table « Les fichiers / Modifiés » — en prévenant : *« et **aucun test ne le dira** »*. Elle avait raison : rien ne le dit, et le compte rendu ne le déclare pas en écart | Le document ment sur le nombre de façons dont un journal peut être refusé. C'est exactement le genre de retard que la règle `doc-du-moteur.md` cherche à empêcher : *« un document de référence qui a trois semaines de retard est pire que pas de document : on le croit »* |
| 3 | 🟠 majeur | `packages/simulation/src/verbs.test.ts:176-187` | **Le test « chaque exemple est joué » a encore un angle mort, et il est dans la famille que le développeur n'a pas essayée.** J'ai faussé **neuf** exemples, un par famille. Huit donnent 1 rouge nommé. **Le neuvième — `consecrate:white` → `consecrate:purple` — donne 0 rouge.** Parce que le test n'exige qu'une chose : *rien n'est jeté*. Or une couleur inconnue n'est pas un jet, c'est un **refus**, que `answer()` rend en texte : `refused consecrate purple by lower: nothing to consecrate`. L'exemple est donc « joué » et ne marche pas — et c'est la ligne que l'utilisateur recopie d'un clic | C'est la **même forme** de faux test que le développeur dit avoir corrigée : l'assertion regarde à côté. Elle est passée de « l'exemple est compris » à « l'exemple ne casse rien », pas à « l'exemple marche ». **Et l'échappatoire ne tient pas : j'ai essayé le remède.** Une assertion de plus — `expect(out).not.toMatch(/^refused /m)` — laisse les 43 tests verts avec les exemples livrés, et rougit la mutation survivante *(mesuré, sortie : `expected 'refused consecrate purple by lower: u…' not to match /^refused /m`)* |
| 4 | 🟠 majeur | `packages/simulation/src/saved-match.ts` — la phrase `saved ${positionsNamed()}/${name}.json` | **La ligne de succès de `save-as` nomme un dossier où rien n'a été écrit.** Elle passe par `positionsNamed()`, bâti sur `positionsAt()` = le chemin de **lecture**, qui retombe sur le paquet tant que le dossier détourné n'existe pas. Mesuré : `CARD_SIMULATION=$W npm run match -- <id> save-as mon-essai` imprime `saved packages/simulation/positions/mon-essai.json` **alors que le fichier atterrit dans `$W/positions/`**. Le refus, lui, imprime le bon chemin — mais seulement au second appel, une fois le dossier créé. Deux phrases de la même fonction nomment donc deux dossiers différents | C'est précisément la confusion contre laquelle la story a créé `positionToWriteAt` *(piège n° 3)* : le chemin de lecture a été écarté de l'écriture, mais pas de la **phrase**. Et le dossier qu'elle nomme à tort est celui qui est **commité dans git** — un agent qui lit cette ligne croira avoir sali le dépôt. Le remède est un jumeau de `positionsNamed()` bâti sur `positionsToWriteAt()` : deux lignes |
| 5 | 🟡 mineur | `apps/web/components/table/begin.tsx:98` | **La position d'exemple est écrite deux fois, et rien ne les lie.** Le `placeholder` vaut `a1:thief@lower/hero:thief e8:mage@upper/hero:mage`, octet pour octet la chaîne `A_BOARD` de `verbs.ts` — vérifié par programme. Rien n'échoue si l'une change. C'est cette copie qui oblige le test des mots interdits à tolérer `lower`, `upper` et `hero` dans un `placeholder` — l'assouplissement que le compte rendu soumet, honnêtement, à discussion | La page reçoit déjà `MATCH_VERBS[0].forms[0].example`, qui **contient** cette chaîne. Passer le `placeholder` en donnée comme le mémo rendrait l'assouplissement inutile et supprimerait la copie |
| 6 | 🟡 mineur | `.claude/rules/language.md`, l'encadré neuf | L'exception porte *« Tranché par l'utilisateur le **2026-10-26** »*. La story range cette décision dans sa table **« Les huit décisions de l'utilisateur — 2026-10-25 »** : *« La langue du mémo \| **français**, comme `Docs/commandes/` »*. Le 2026-10-26 est le jour du « go », pas celui de l'arbitrage | `story-workflow.md` exige qu'une décision de l'utilisateur soit retrouvable **avec sa date**. Une date fausse rend la trace plus difficile à suivre que pas de date |
| 7 | 🟡 mineur | `packages/simulation/src/saved-match.ts` — deux blocs ajoutés dans `answer()` | Deux commentaires **en français** ajoutés dans un fichier dont tous les commentaires sont en anglais *(« Composée sur `verbs.ts` … », « `delete` passe AVANT la lecture du journal … »)*. `language.md` met les commentaires en anglais, et l'exception neuve ne couvre que **les phrases affichées par le mémo**, pas le code | Un fichier qui commente dans deux langues se relit mal. `verbs.ts`, lui, est en français de bout en bout, ce qui est cohérent avec `home.ts` et `on-disk.ts` : ce n'est que `saved-match.ts` qui se retrouve mélangé |
| 8 | 🟡 mineur | `apps/web/app/table/page.tsx` | L'en-tête de la story 4.1.1 a été remplacé, et sa citation de l'utilisateur a disparu avec : *« pour l'instant on fait vivre les parties sur le disque car on fait du local, on verra plus tard … »*, ainsi que la phrase *« elle ne marche qu'en local, et c'est voulu »*. `Docs/commandes/table.md` ne les reprend pas | Une décision datée et attribuée perd sa trace. Elle ne vit plus que dans `STORY-4.1.1` |

### Le défaut écarté — vérifié, et il tient

Le compte rendu écarte un point en disant qu'il *« n'est pas un défaut de cette story »* : dans un dossier détourné, après le premier `save-as`, les situations commitées disparaissent des boutons, parce que `dataAt()` est tout-ou-rien **par dossier**.

**Je l'ai essayé plutôt que de le croire.** Mesuré :

```
avec CARD_SIMULATION    → positionsOnDisk() = ['mon-essai']
sans CARD_SIMULATION    → ['checkmate-in-the-corner', 'sample-game']
```

**L'écartement est légitime, et pour une raison que le compte rendu ne donne pas** : la story l'avait **déclaré avant d'écrire une ligne**, à son piège n° 4, et l'utilisateur a validé la story ainsi. Ce n'est donc pas une raison inventée après coup.

**Deux précisions quand même**, parce que la formulation du compte rendu fait craindre pire qu'il n'y a :

- **Seule la LISTE est tout-ou-rien, pas la lecture.** `positionAt(name)` interroge le disque **fichier par fichier** : `CARD_SIMULATION=$W npm run match -- start-from sample-game` **marche toujours** après un `save-as`, je l'ai lancé. La règle de la 4.1.1 — *« ce que la variable ne contient pas est lu dans le paquet »* — n'est donc **pas** enfreinte pour ce qu'on ouvre ; elle ne l'est que pour ce qu'on énumère.
- Ce qu'un agent y perd est donc l'affichage des deux boutons, pas l'accès aux deux situations.

---

## Ce qui est bien fait

- **La porte étroite de `delete` tient.** Je l'ai attaquée par les deux bouts : au terminal avec `..`, `.`, `a/b`, `../../positions`, `/etc`, `<id>/..`, et directement sur `forgetMatch()` en sautant `answer()`. Tout est refusé, rien n'est effacé, et la vérification est bien la **première instruction** avant `rmSync`.
- **`answer()` est pure, et c'est vérifiable à l'œil** : aucun `node:fs` dans `saved-match.ts` ni `verbs.ts` ; les trois écritures tiennent en trois lignes, aux deux points d'entrée.
- **Le piège le plus dangereux de la story est tenu par huit tests.** Rebrancher `keepPosition` sur le chemin de lecture fait rougir huit tests nommés — et j'ai vu de mes yeux le fichier atterrir dans `packages/simulation/positions/`, le dossier commité, quand on le fait.
- **Les tests en sous-processus sont de vrais tests** : ils lancent `scripts/match.ts`, relisent le `match.json`, et vérifient qu'un `save-as` produit un fichier que `start-from` rejoue.
- **Radix `Select` a été mesuré, pas supposé.** Le test `shows the free name, and the id underneath` ouvre vraiment la liste sous happy-dom (`user.click(getByLabelText('a match to open'))`) et choisit une entrée. La story demandait cette mesure ; elle est là, et elle passe.
- **La palette est exactement celle du tableau de la story**, les douze valeurs, clair et sombre, `--destructive` non touché.
- **Le compte rendu n'embellit rien** sur les mutations : il a même **sous-compté** celle de `save-as` (2 annoncés, 4 obtenus). C'est le bon sens de l'erreur.

---

## Ce que je recommande

1. **Désinstaller `cn`** — `npm uninstall cn -w @card/web` — et vérifier que `apps/web/package.json`, `package-lock.json` et `node_modules` n'en portent plus trace. *(Constat 1, bloquant.)*
2. **Corriger `Docs/commandes/match.md:525`** : « six cas » → « sept cas », et ajouter *« son nom n'est pas une ligne de texte »* à l'énumération. *(Constat 2.)*
3. **Resserrer le test des exemples du mémo** avec l'assertion que j'ai essayée, et **rejouer les neuf mutations** pour montrer qu'elles rougissent toutes les neuf. *(Constat 3.)*
4. **Faire passer la phrase de succès de `save-as` par le chemin d'écriture**, et l'épingler par un test lancé sous `CARD_SIMULATION` qui compare la phrase au chemin réel du fichier. *(Constat 4.)*
5. Les quatre mineurs, si le temps le permet : passer le `placeholder` en donnée (5), corriger la date de l'exception (6), repasser les deux commentaires en anglais (7), et remettre la citation de la 4.1.1 quelque part où on la retrouve (8).

**Les statuts restent en l'état.** La relecture repassera quand les trois premiers points seront traités.

---

# Seconde passe — 2026-10-26

*Les huit constats revérifiés **au code**, les mesures reprises, et treize mutations rejouées. Rien n'a été cru sur parole.*

## Les mesures, reprises

| Commande | Première passe | **Seconde passe** | Annoncé |
|---|---|---|---|
| `npm test` | 2163 · 56 fichiers · 0 échec | **2158** · 56 · 0 | 2158 ✅ |
| `npm run coverage` | 3588 · 2459 · 575 · 3060 | **100 % — 3590 · 2459 · 576 · 3061** | identique ✅ |
| `npm run typecheck` | 0 | **0** | ✅ |
| `npm run typecheck:engine` | 0 | **0** | ✅ |
| `npm run typecheck:web` | 0 | **0** | ✅ |
| `npm run lint` | 0 | **0** | ✅ |
| `npm run build` | ƒ `/table` · ƒ `/api/table` | **ƒ `/table` · ƒ `/api/table`**, compilé en 1142 ms | ✅ |

### Pourquoi cinq tests de moins — vérifié, pas supposé

J'ai comparé les deux rapports JSON **fichier par fichier**. La totalité de l'écart est dans un seul fichier, `table-of-play.test.tsx` : **54 → 49**. Et nom par nom :

- **six tests retirés** — `writes a camp or a hero only inside a placeholder`, un par fichier. C'est **l'assouplissement du constat 5**, supprimé ;
- **un test ajouté** — `beginning a match shows the package's own example board as its prompt`.

−6 + 1 = **−5**. Le compte est entièrement expliqué, et ce qui disparaît est une **tolérance**, jamais une garantie.

## Les huit constats, un par un

| # | Ce qu'il fallait | Ce que j'ai constaté |
|---|---|---|
| **1** 🔴 | désinstaller `cn` | **Absent des trois endroits.** `grep '"cn"' apps/web/package.json` → rien · aucune clé `node_modules/cn` dans `package-lock.json`, et aucun chemin du verrou ne finit par `/cn` · `ls node_modules/cn` → inexistant. `radix-ui@^1.8.1` reste, et il est bien celui dont les quatre `.tsx` de `components/ui/` tirent leurs primitives ✅ |
| **2** 🟠 | « six cas » → « sept cas » | `Docs/commandes/match.md:525` dit **« sept cas »**, et le septième est nommé — ***« son nom n'est pas du texte »* (4.1.3)** — **à sa place dans l'énumération**, entre les pioches et les cartes, exactement l'ordre de `checkedLog` ✅ |
| **3** 🟠 | l'exemple refusé doit rougir | `REFUSED = /^refused /m`, et **les deux** tests d'exemples vérifient désormais `threw === ''` **et** `text` sans refus. **Rejoué par moi, les dix familles** — voir la table ci-dessous ✅ |
| **4** 🟠 | le chemin imprimé | `positionsToWriteNamed()` ajouté à `home.ts:177`, employé par la seule phrase concernée (`saved-match.ts:936`). Les refus gardent `positionsNamed()`, ce qui est juste : ils parlent d'un fichier **qui existe** ✅ |
| **5** 🟡 | retirer l'assouplissement | Les **dix** mots — `lower`, `upper`, `hero` compris — sont de nouveau interdits **partout**, dans les six fichiers, **sans exemption de `placeholder`**. `AN_EXAMPLE_BOARD` est exporté par `verbs.ts:137`, passé en prop par `page.tsx:35`, et `begin.tsx:106` écrit `placeholder={example}` ✅ |
| **6** 🟡 | la date | `.claude/rules/language.md:42` : *« Tranché par l'utilisateur le **2026-10-25**, en écrivant la story 4.1.3 — voir sa table "Les huit décisions de l'utilisateur" »*. La décision est désormais **retrouvable** ✅ |
| **7** 🟡 | les commentaires français | Les deux blocs de `saved-match.ts` sont en anglais (`:688` et `:707`). Les deux seules tournures françaises qui restent sont **le nom d'exemple « le mat du PRD »** et **la citation de l'utilisateur** *« justement parce qu'elle ne peut pas mentir »* — et celle-là, `story-workflow.md` exige qu'elle reste mot pour mot ✅ |
| **8** 🟡 | la citation perdue | `apps/web/app/table/page.tsx` porte de nouveau l'en-tête complet de la 4.1.1, **avec la citation datée** : *« pour l'instant on fait vivre les parties sur le disque car on fait du local … »* ✅ |

### Le constat 7 en cachait un vrai, et je l'ai vérifié à la source

Le développeur dit avoir trouvé, en traduisant, un **troisième** bloc jamais refermé. **C'est vrai.** À `HEAD`, `packages/simulation/src/saved-match.ts` lignes 96-104 ouvre un `/**` et **n'écrit aucun `*/`** : le commentaire de documentation de `SavedPosition`, juste en dessous, était avalé. Il est maintenant traduit, refermé, et porte la trace de sa découverte. **C'est un défaut antérieur à cette story, trouvé et corrigé en passant.**

### Sur le constat 6, une tension qui n'en est pas une

`verbs.ts:21` écrit encore *« exception assumée à `.claude/rules/language.md`, **posée** le 2026-10-26 »*. Ce n'est pas la même affirmation : l'utilisateur a **tranché** le 2026-10-25, la règle a été **écrite** le 2026-10-26. Les deux sont vraies. Rien à corriger.

## Les treize mutations, rejouées par moi

Chaque fichier a été muté puis **restauré octet pour octet** (`cmp -s` vérifié à chaque fois).

### Les dix familles d'exemple — le constat 3, éprouvé à fond

| L'exemple faussé | Rouges |
|---|---|
| **`consecrate:white` → `consecrate:purple`** *(celui qui avait SURVÉCU en première passe)* | **1** — `is a line \`match\` takes: "<camp> <action>"` |
| `save-as a-start-of-mine` → `Mon_Essai` | **1** — `"save-as <nom>"` |
| `start "…"` → position cassée | **1** — `"start "<position>" [<camp>]"` |
| `start-from checkmate-in-the-corner` → situation inconnue | **1** — `"start-from <nom>"` |
| `show board lower` → `show board sideways` | **1** — `"show board <camp>"` |
| `lower deck snare,bolt` → carte inconnue | **1** — `"<camp> deck <cartes>"` |
| `lower where snare` → carte inconnue | **1** — `"<camp> where <carte> [cases…]"` |
| `rename "…"` → sans nom | **1** — `"rename "<nom>""` |
| `delete` → `deleet` | **1** — `"delete"` |
| `replay next` → `nextt` | **1** — `"next"` |

**Dix familles, dix rouges nommés, zéro survivant.** L'angle mort est fermé : le test ne demande plus seulement que la ligne ne casse rien, il demande qu'**elle ne soit pas refusée**.

### Les deux autres corrections

| La ligne cassée | Rouges |
|---|---|
| la phrase de `save-as` repasse par `positionsNamed()` | **1** — `keeps a position, which start-from then plays back` |
| l'invite de `begin.tsx` redevient une chaîne littérale | **1** — `names no camp, no phase and no action of the engine: apps/web/components/table/begin.tsx` |

Et le test du constat 4 fait la **bonne** assertion : il extrait le chemin imprimé, exige qu'il ne contienne pas `packages/simulation`, puis le **résout jusqu'au fichier** et vérifie qu'il existe.

### Aucune régression — les anciennes garanties rejouées

| La ligne cassée | 1ʳᵉ passe | **2ᵉ passe** |
|---|---|---|
| `forgetMatch` n'efface rien | 6 | **6** |
| `checkedToForget` laisse tout passer | 11 | **11** |
| `keepPosition` perd `flag: 'wx'` | 1 | **1** |
| `standingIn` ne serre plus le curseur | 1 | **1** |
| `rename` recoupe sur les blancs | 1 | **1** |
| bouton de rejeu non grisé à 0 coup | 1 | **1** |
| les flèches marchent depuis un champ | 1 | **1** |
| `keepPosition` écrit par le chemin de lecture | 8 | **8** |
| une liste quitte `ENGINE_WORDS` | 4 | **9** |
| un mot neuf entre dans une liste du moteur | 4 | **9** |
| un verbe neuf entre dans `MATCH_VERBS` | 5 | **11** |

**Rien n'a été assoupli, et trois garanties se sont renforcées** : les trois dernières rougissent davantage, parce que le test des exemples en attrape maintenant plus.

Vérifié aussi : `vitest.config.ts`, `tsconfig.base.json` et le `package.json` racine sont **intacts** — aucune exclusion ni aucun seuil n'a bougé. Les comptes épinglés tiennent : `FILES_WATCHED` 4, `SENTENCES_WATCHED` 69, `ROWS_WRITTEN_DOWN` 92, `MATCH_VERBS` 9, `REPLAY_VERBS` 6, `VERBS` 15, `ENGINE_WORDS` 17 listes / **178** mots.

## La recette, refaite à la main

Dans un bac à sable, sous `CARD_SIMULATION` :

```
saved /tmp/…/tmp.L49InytBD6/positions/mon-essai.json — 2 pieces, lower opens, seed 3433428435
```

Le chemin imprimé **est** celui du fichier écrit — vérifié par `find`. `packages/simulation/positions/` n'a rien gagné. Le second `save-as` refuse en nommant le même chemin. Et sans détour, les deux aides nomment toujours `packages/simulation/positions`, donc **les phrases du document restent exactes**.

## Propreté

- Les **quatre parties** de l'utilisateur sont intactes : même empreinte md5 qu'au début des deux passes, `a5ae719ab67858719f447f4420129e93`.
- `packages/simulation/positions/` porte ses **deux** fichiers commités et rien d'autre. *(Ma propre mutation « écrire par le chemin de lecture » y a déposé un `a-start-of-mine.json` ; je l'ai supprimé.)*
- Tous les fichiers mutés restaurés **octet pour octet** ; l'arbre est revenu à `25 files changed, 3021 insertions(+), 639 deletions(-)`, même liste de fichiers non suivis.
- **Rien n'est stagé** (`git diff --cached` vide), **aucun serveur ne tourne** (rien n'écoute sur 3000 ni 3100), bac à sable supprimé.
- La version reste à `0.33.0` : rien n'est commité, donc rien n'est bumpé — c'est au commit que la règle s'applique, et la story prévoit bien deux lots, dont celui de `globals.css` en MINOR.

## Ce que je retiens de cette story

Le bloquant n'était pas une négligence : le développeur avait désinstallé `cn` **et vérifié**, puis `shadcn add select` l'a réinstallé derrière lui. Sa conclusion est juste, et elle mérite de sortir de ce document : **« les mesures d'un compte rendu se prennent en dernier » ne vaut pas que pour les chiffres des tests — ça vaut aussi pour « j'ai retiré ce paquet ».** Un état du dépôt est une mesure comme une autre.

**Les trois fichiers de la story passent en ✅ DONE, ce 2026-10-26.**

---

# Troisième passe — 2026-10-27

> Demandée parce que **la story a évolué après sa clôture** : 309 lignes ajoutées au document et ~1 600 lignes de code depuis le commit `804aa5a`. Les deux annexes neuves — « une seule fenêtre » et « un seul champ, et les situations qu'on efface » — n'avaient jamais été relues.

## Statut : ❌ **NON CONFORME** — les trois fichiers restent **en l'état**, et leur ✅ DONE du 2026-10-26 est lui-même un constat

Le **code** du 2026-10-27 est bon : les deux portes de `delete-position` tiennent, je les ai cassées une par une et comptées, et je l'ai lancé pour de vrai dans un dossier détourné. Ce qui bloque n'est pas le code : **le travail du 2026-10-27 n'a aucun compte rendu**, les trois statuts ✅ DONE datent de la veille et couvrent autre chose, et trois phrases visibles à l'écran ou au terminal ne sont tenues par rien de juste.

## Les mesures — prises par moi, ce 2026-10-27

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(`npx vitest run --reporter=json`)* | **2 184** tests · 479 blocs · **0 échec** |
| `npm run coverage` | **100 %** — 3 616/3 616 instructions · 2 473/2 473 branches · 583/583 fonctions · 3 083/3 083 lignes · code de sortie 0 |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run typecheck:web` | 0 erreur |
| `npm run lint` | propre |
| `npm run build` | compile |
| `npm run check-cards` | code de sortie 0 |

**Les quatre chiffres de couverture et le compte de tests sont exactement ceux que l'annexe 3 de la story annonce** *(2 184 · 3 616 · 2 473 · 583 · 3 083)*. Sur ce point la story ne dit rien de faux — mais c'est la **story** qui les porte, pas le compte rendu, et ce n'est pas sa place.

## Ce que la story annonce, et ce que j'ai vérifié

| Critère annoncé par les annexes 2 et 3 | Tenu ? | Preuve |
|---|---|---|
| `checkedToErase` refuse un nom que le dossier ne liste pas — **4 rouges** | ✅ | ligne retirée de `forgetPosition` → **4** rouges, nommément : `refuses « .. »`, `« . »`, `« nowhere »`, `« a-start-of-mine/.. » and erases nothing` |
| `checkedToBeHere` refuse une situation du paquet — **1 rouge** | ✅ | ligne retirée → **1** rouge : `refuses one that belongs to the package while this run writes elsewhere` |
| `delete-position` lancé pour de vrai, en sous-processus, dans un dossier détourné | ✅ | efface : `erased …/sandbox/positions/my-start.json` · refuse un absent : `there is no position to delete called nowhere` · refuse `..` par le même message · refuse le paquet : `sample-game is not in …/sandbox/positions/: it belongs to the package, and this run writes elsewhere` |
| `packages/simulation/positions/` porte toujours ses **deux** fichiers | ✅ | mêmes empreintes `22dc932f…` et `f96dd479…` au début et à la fin |
| Les deux exemples du mémo nomment des situations qui n'existent pas | ✅ | `a-start-of-mine` et `an-old-start` ; `verbs.test.ts:206` les joue contre un `context(['sample-game', 'an-old-start'], …)` **pur**, sans disque. Aucun fichier de ce nom nulle part après mon passage |
| L'interdiction de `lower` / `upper` / `hero` en chaîne littérale | ✅ **rétablie sans échappatoire** | `table-of-play.test.tsx:693` lit **les six** `.tsx` — les quatre de `components/table/`, `table-of-play.tsx`, `page.tsx` — et interdit dix mots, **sans exception pour les `placeholder`** ; `placeholder=` compté à **5**, qui est le nombre réel |
| « chaque exemple du mémo est joué » | ✅ **et renforcé** | `verbs.test.ts` exige désormais les **deux** : `threw === ''` **et** `not.toMatch(/^refused /m)` — c'était le constat 3 de la première passe |
| Les 178 mots en 17 listes face au §8 de `Docs/moteur/reference.md` | ✅ | `scripts/engine-reference.test.ts` vert ; `ENGINE_WORDS` épinglé à 17 listes, et la page affiche « 17 listes · 178 mots » |
| Les comptes épinglés, **mesurés** | ✅ | `SENTENCES_WATCHED` 69 → **73**, `ROWS_WRITTEN_DOWN` 92 → **95**, `MATCH_VERBS` 9 → **10**, `VERBS` 15 → **16** ; tous verts |
| La porte étroite de `delete` *(une **partie**)* — aucune régression | ✅ | `checkedToForget` inchangé, ses tests verts, `<partie> delete` lancé pour de vrai : `deleted … — 0 moves, and its whole folder in …/sandbox/matches/` |
| Le chemin imprimé par `save-as` est celui où l'on écrit | ✅ | `saved …/sandbox/positions/my-essay.json` sous détour — le constat 4 de la première passe reste corrigé |
| Aucun paquet npm étranger | ✅ | `cn` n'est ni dans `apps/web/package.json`, ni dans `package-lock.json`, ni dans `node_modules` |
| Le revirement de l'utilisateur écrit avec sa date et ses mots | ✅ | story annexe 3, tableau « Un arbitrage retourné » : *« non — git s'en occupe »* (2026-10-25) et *« une liste déroulante qu'on doit également pouvoir supprimer »* (2026-10-27). Repris à l'identique dans `.claude/rules/language.md`, `saved-match.ts`, `on-disk.test.ts`, `positions.tsx` et `table-of-play.test.tsx` |
| Le travail du 2026-10-27 est consigné dans un compte rendu | ❌ | **zéro occurrence de « 2026-10-27 »** dans `HANDOVER-STORY-4.1.3.md` |
| La ligne du terminal qui efface une situation est tenue par un test | ❌ | mutation : **0 rouge sur 2 184** |

## Le paquet npm neuf — ce que c'est

`apps/web/package.json` gagne **`radix-ui@^1.8.1`**, le paquet parapluie de Radix. Ce n'est **pas** un paquet étranger : c'est ce qu'importe la génération récente de shadcn, et les trois composants neufs l'écrivent — `import { Accordion as AccordionPrimitive } from 'radix-ui'` dans `accordion.tsx`, idem dans `select.tsx` et `alert-dialog.tsx`. Il est déclaré dans la story *(annexe 3, table des fichiers)*. **Il tire quarante paquets `@radix-ui/*` dans le verrou** là où la story d'origine n'en nommait que trois — un fait, pas un défaut, mais personne ne l'a écrit dans un compte rendu.

`hover-card.tsx` a bien disparu et plus rien ne le lit. Les quatre `@radix-ui/react-*` nommés qui restent servent les composants d'ancienne génération encore présents.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `implementation-artifacts/HANDOVER-STORY-4.1.3.md` | **Le travail du 2026-10-27 n'a aucun compte rendu.** Le fichier ne contient pas une fois « 2026-10-27 ». Pire que muet, il est **faux** : sa table « Les fichiers livrés » annonce `apps/web/components/table/begin.tsx` et `apps/web/components/ui/hover-card.tsx`, **tous deux supprimés ce jour-là**, et ne nomme ni `positions.tsx`, ni `verbs.ts`'s `DELETE_POSITION`, ni `forgetPosition`, ni `radix-ui`. Ses « Mesures, après correction » donnent **2 158** tests et 3 590 instructions ; la vérité est 2 184 et 3 616 | `story-workflow.md` : *« L'absence de compte rendu est en soi un défaut. »* Le relecteur n'a plus rien à confronter au code — ni écarts déclarés, ni doutes de l'auteur, ni « ce sur quoi j'insiste ». Et un document qui **nomme des fichiers qui n'existent plus** est pire qu'un document absent : on le croit |
| 2 | 🔴 bloquant | les trois fichiers de la story, ligne « Statut » | **Les trois portent ✅ DONE au 2026-10-26**, posé par la relecture précédente **avant** 309 lignes de story et ~1 600 lignes de code. Un lecteur qui ouvre `STORY-4.1.3` aujourd'hui lit « terminée et acceptée » d'un travail dont la moitié n'a jamais été relue | `story-workflow.md` : *« Un compte rendu sans statut laisse croire que le travail est encore en cours »* — un statut **périmé** fait l'inverse, et c'est plus dangereux. Rien n'indique qu'une troisième passe était nécessaire ; seul l'utilisateur l'a vu |
| 3 | 🟠 majeur | `scripts/match.ts:44` | **`if (done.erased !== undefined) forgetPosition(done.erased);` n'est tenu par aucun test.** J'ai retiré la ligne et lancé **toute** la suite : **0 rouge sur 2 184**. Au terminal, `delete-position` imprimerait alors *« erased …/x.json »* en **n'effaçant rien**. Ses trois frères — `delete`, `rename`, `save-as` — sont, eux, lancés en sous-processus par `scripts/match-command.test.ts:428, 443, 461`. Le chemin web, lui, est couvert (`apps/web/lib/table.ts:153`) | `scripts/match.ts` est **exclu de la couverture**, et `build-test-dev-commands.md` n'accorde cette exclusion qu'à un fichier *« lancé pour de vrai par un test »*. La story n'offre qu'une vérification à la main *(ligne 884 : « a été lancé pour de vrai »)* — exactement ce que la même règle refuse : *« une mesure faite une fois n'est pas un test »*. Quatre lignes dans un fichier qui en contient déjà trois pareilles |
| 4 | 🟠 majeur | `apps/web/components/table/matches.tsx:133` | **Le bouton s'appelle « sauve­sauvegarder la position ».** Ce n'est pas un mot français. Et il est **épinglé** : `table-of-play.test.tsx:544, 555, 567` en font la clé d'accès du bouton, donc **réparer le libellé casse trois tests**. `Docs/commandes/table.md:40, 80, 102` le recopie trois fois, croquis compris | C'est la story où l'utilisateur a écrit **deux fois** *« écrit français ? … ce n'est pas français »*. Un test qui tient une faute de frappe la rend durable : le prochain qui la corrige verra trois rouges et croira s'être trompé |
| 5 | 🟠 majeur | `apps/web/components/table/matches.tsx:82` | **« aucune pour l'instant — commencez-en une ci-dessus »** est resté de la carte supprimée. Au-dessus il n'y a plus que « Les situations sauvegardées », qui **ne commence rien** — son propre sous-titre le dit : *« on n'en joue aucune »*, et son bouton se contente d'**écrire** une ligne. L'endroit où l'on commence est le champ **du bas**, et `Docs/commandes/table.md:60` l'écrit en capitales : *« LE SEUL ENDROIT OÙ L'ON TAPE — une partie se commence ici »*. Aucun test ne lit cette phrase | C'est **mot pour mot le défaut que la story existe pour corriger** : *« Rien n'indique dans l'interface où on commence un match »* (2026-10-25), puis *« Ou je commence la partie?? »* (2026-10-26). Elle ne se voit que sur une page sans aucune partie — l'état exact où l'utilisateur arrivera après avoir tout supprimé |
| 6 | 🟡 mineur | `scripts/documented-errors.test.ts:242` | Deux lignes de commentaire **en français** dans un fichier dont les 65 autres sont en anglais. C'est la même famille que le constat 7 de la première passe, qui portait sur `saved-match.ts` — corrigé là, réintroduit ici | `language.md` met les commentaires du code en anglais, et l'exception du mémo ne couvre que les phrases **affichées** |
| 7 | 🟡 mineur | `STORY-4.1.3`, § « Les fichiers », lignes 478-479 | La table du corps liste encore `table/{begin,matches,replay-bar,memo,words}.tsx` et `ui/{accordion,alert-dialog,hover-card}.tsx`. `begin.tsx` et `hover-card.tsx` sont supprimés, `words.tsx` n'a jamais existé, `positions.tsx` et `select.tsx` manquent. L'annexe 3 corrige tout — **mais 370 lignes plus bas** | Les annexes sont la méthode déclarée de cette story, donc ce n'est pas un mensonge ; c'est une table qu'il faut savoir ne pas lire |
| 8 | 🟡 mineur | `STORY-4.1.3:813` contre `:47` | L'annexe 3 écrit *« La table des **sept** arbitrages plus haut »*. Le titre de cette table est *« Les **huit** décisions de l'utilisateur »*, et elle porte bien huit lignes | Un compte qui ne se recoupe pas dans le même document |
| 9 | 🟡 mineur | `STORY-4.1.3:304` | Le §6 montre `start again with: npm run match -- start-from poison-trial`. Le code imprime `start again with: start-from <nom>` — vérifié au terminal — et `Docs/commandes/match.md:197` dit la vérité | Écart hérité de la première passe, jamais déclaré. Le document fait foi, pas la story, mais la story reste une promesse non tenue |

## Ce qui est bien fait

- **Les deux portes de `delete-position` sont du travail juste.** Elles ne font pas le même métier, chacune a son test, et chacune rougit seule : 4 rouges pour la première, 1 pour la seconde, mesurés par moi. La seconde — *« il appartient au paquet, et cette exécution écrit ailleurs »* — est précisément la protection qu'un agent qui travaille sous `CARD_SIMULATION` ne peut pas contourner, et je l'ai essayée pour de vrai.
- **Le revirement de l'utilisateur est traité comme il doit l'être** : les deux phrases, leurs deux dates, la ligne d'origine **conservée** parce qu'elle était vraie ce jour-là, et la trace répétée dans le glossaire, le code, les tests et le composant. C'est l'exemple de ce que `story-workflow.md` demande.
- **Le test du mémo a été réparé à la racine.** Il exige maintenant que l'exemple ne jette rien **et** que le moteur ne le refuse pas — le constat 3 de la première passe ne peut plus revenir sous une autre forme.
- **Le test des mots interdits a retrouvé sa force** : six fichiers, dix mots, aucune exception, et le compte de `placeholder=` qui empêche de le vider en silence.
- `answer()` est restée **pure** avec le quatrième verbe : `erased` est une consigne, et les deux points d'entrée écrivent. Le piège n° 8 de la story tient.

## Ce que je recommande

1. **Écrire le compte rendu du 2026-10-27** — les fichiers réellement livrés et supprimés, les mesures que je donne plus haut, l'écart `radix-ui`, et ce dont l'auteur doute. Et **relire ses sections d'origine** : celles qui nomment `begin.tsx` et `hover-card.tsx` mentent aujourd'hui.
2. **Lancer `delete-position` en sous-processus** dans `scripts/match-command.test.ts`, à côté de ses trois frères, et vérifier que le fichier a disparu du disque. Puis **casser la ligne de `scripts/match.ts` et compter le rouge.**
3. **Corriger « sauvesauvegarder »** — dans le composant, dans les trois assertions qui l'épinglent, et dans les trois lignes de `Docs/commandes/table.md`.
4. **Réécrire « commencez-en une ci-dessus »** : l'endroit est le champ du bas. Et lui donner un test, puisque c'est la phrase qu'on lit quand on n'a rien.
5. Repasser le commentaire de `scripts/documented-errors.test.ts` en anglais ; corriger « sept arbitrages » en « huit » ; mettre la table « Les fichiers » du corps de la story d'accord avec l'annexe 3, ou y renvoyer d'une ligne.
6. **Ne pas toucher aux statuts avant la quatrième passe.** Ils restent au ✅ DONE du 2026-10-26, qui est lui-même le constat 2.

## Propreté

- Les parties de l'utilisateur dans `packages/simulation/matches/` sont **intactes**, même empreinte qu'au début de ma passe. *(Il n'y en a plus quatre mais **une**, `2026-10-27T07-49-11-053Z` : l'utilisateur a effacé les siennes lui-même avec le verbe neuf, avant que je commence.)*
- `packages/simulation/positions/` porte ses **deux** fichiers commités, mêmes empreintes `22dc932f…` et `f96dd479…`. Aucun `a-start-of-mine`, `an-old-start`, `my-start`, `my-essay` nulle part.
- Les **trois** fichiers que j'ai mutés — `packages/simulation/src/on-disk.ts` deux fois, `scripts/match.ts` une fois — sont restaurés **octet pour octet**, vérifié par `sha256sum -c`.
- `git status` est identique à celui du début : 27 fichiers modifiés, 10 non suivis, **rien de stagé**.
- Mon bac à sable est rangé. **Je n'ai lancé aucun serveur.**

---

# Quatrième passe — 2026-10-27

> Demandée pour **vérifier des corrections annoncées** : le développeur affirme que les neuf constats de la troisième passe sont traités. Je n'ai rien corrigé, rien stagé, rien commité. Les quatre fichiers que j'ai mutés sont restaurés **octet pour octet**, chacun vérifié par `sha256sum -c`.

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — les trois fichiers restent 🔨 **EN COURS**

**Huit des neuf constats sont traités pour de vrai, et le neuvième l'est à moitié.** Le défaut qui comptait — M3 — est réparé de la bonne façon : j'ai retiré la ligne moi-même et **un** test rougit, nommément, et son assertion porte sur **le fichier sur le disque**, pas sur le texte imprimé. Ce qui m'empêche de clore est M5 : la phrase est corrigée **et vraie**, mais j'ai remis mot pour mot la phrase fautive de la troisième passe et **la suite entière reste verte** — la recommandation 4 *(« et lui donner un test »)* n'a pas été suivie, et le compte rendu ne le dit pas.

## Les mesures — prises par moi, après la dernière modification

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(`npx vitest run --reporter=json`)* | **2 186** tests · 56 fichiers · 479 blocs · **0 échec** |
| `npm run coverage` | **100 %** — 3 616/3 616 instructions · 2 473/2 473 branches · 583/583 fonctions · 3 083/3 083 lignes · code de sortie 0 |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run typecheck:web` | 0 erreur |
| `npm run lint` | 0 |
| `npm run build` | compile — `/table` et `/api/table` en **ƒ** |
| `npm run check-cards` | `no problem in 7 cards`, code de sortie 0 |
| `npm run match -- delete-position`, pour de vrai sous `CARD_SIMULATION` | efface : `erased /tmp/…/positions/my-start.json — git brings it back if it was committed` · refuse : `there is no position to delete called sample-game: look in /tmp/…/positions/`, code de sortie **1** |

**Les six chiffres que le compte rendu annonce sont exacts** — 2 186 · 3 616 · 2 473 · 583 · 3 083, et `no problem in 7 cards`. Rien à redire sur ce point.

> ⚠️ **Un piège de mesure, à savoir pour la suite.** Mon **premier** `npx vitest run --reporter=json` a rendu **2 184** tests et **18** cas pour `scripts/match-command.test.ts` — c'est-à-dire que **les deux tests neufs n'étaient pas dans le rapport**. Le même fichier lancé seul en rendait **20**, et un second passage complet, **2 186 / 20**. Les deux tests existent bien et passent ; c'est la première exécution qui était incomplète. **Conséquence pratique : un compte de tests ne vaut qu'à la seconde exécution concordante.** Toutes mes mutations ci-dessous ont été lancées sur des exécutions complètes — j'ai vérifié le total de chacune.

## Les neuf constats, un par un

| # | Le constat de la troisième passe | Verdict | La preuve |
|---|---|---|---|
| **1** 🔴 | le travail du 2026-10-27 n'a aucun compte rendu, et deux lignes de celui du 2026-10-26 mentent | ✅ **traité** | `HANDOVER-STORY-4.1.3.md` porte une section « Le travail du 2026-10-27 — les trois annexes » : fichiers neufs, **supprimés**, modifiés, les mesures, dix mutations, ce qui a été vérifié à la main, trois doutes, et ce qui n'a pas été fait. Les deux lignes fautives du 2026-10-26 portent chacune leur `⚠️ supprimé le 2026-10-27`. `begin.tsx` et `hover-card.tsx` sont bien absents du disque, `positions.tsx` bien présent |
| **2** 🔴 | trois ✅ DONE du 2026-10-26 couvraient du travail non relu | ✅ **traité** | les trois lignes disent `## Statut : 🔨 **EN COURS** — rouverte le 2026-10-27`, et le développeur n'a rien clos lui-même |
| **3** 🟠 | `forgetPosition(done.erased)` n'était tenu par rien | ✅ **traité, et bien** | voir ci-dessous — **1 rouge nommé**, et l'assertion porte sur le **disque** |
| **4** 🟠 | le bouton disait « sauve­sauvegarder la position » | ⚠️ **traité, une occurrence oubliée** | `matches.tsx:136` dit `sauvegarder la position`, `:187` dit `sauvegarder` ; `Docs/commandes/table.md:40, 80, 102` sont propres. **Les trois assertions ne sont pas amollies** : `getByRole('button', { name: 'sauvegarder la position' })` et `{ name: 'sauvegarder' }`, en chaîne exacte — changer le libellé les casse. **Mais** le commentaire de `apps/web/components/__tests__/table-of-play.test.tsx:534` écrit encore *« **Sauvesauvegarder** la position d'une partie »* |
| **5** 🟠 | *« commencez-en une ci-dessus »* renvoyait à une carte supprimée | ⚠️ **traité en texte, pas en preuve** | voir ci-dessous — la phrase est juste **et vraie**, et **rien ne la tient** |
| **6** 🟡 | deux commentaires français dans `scripts/documented-errors.test.ts` | ✅ **traité** | les deux lignes visées sont en anglais. *(Il reste deux lignes françaises aux lignes 133-134 du même fichier, mais elles sont **dans `HEAD`** : héritage de la 4.1.1, pas de cette story)* |
| **7** 🟡 | la table « Les fichiers » du corps de la story avait vieilli | ✅ **traité** | `STORY-4.1.3:480` et `:481` portent chacune *« ⚠️ cette ligne a vieilli … **L'état réel est dans l'annexe 3** »*, avec le détail de ce qui a changé |
| **8** 🟡 | *« sept arbitrages »* contre *« Les huit décisions »* | ✅ **traité, et le compte est juste** | `STORY-4.1.3:817` dit *« La table des **huit** décisions plus haut »* ; j'ai compté les lignes du tableau de `:51` — **huit** |
| **9** 🟡 | `start again with: npm run match -- start-from poison-trial` | ✅ **traité** | `STORY-4.1.3:308` dit `start again with: start-from poison-trial`, ce qui est **exactement** ce que `saved-match.ts:998` compose (`` `start again with: ${START_FROM} ${name}` ``) et ce que j'ai lu au terminal : `start again with: start-from my-start` |

### M3 — le défaut qui comptait, cassé par moi

```
$ sha256sum scripts/match.ts
7106ea42ed7a79dac85cfd26792ef46eb47b5787fe658035e71e4c8c29e77098
```

Ligne 46 — `if (done.erased !== undefined) forgetPosition(done.erased);` — remplacée par un commentaire, puis **toute** la suite lancée :

> **2 186 tests · 1 échec**
> `scripts/match-command.test.ts > erases a kept position, file and all`

**Et ce test prouve bien ce que son titre annonce.** Je me suis posé la question du faux test, et l'assertion n'est pas sur le texte :

```ts
expect(said.stdout).toContain('erased');
// **Le fichier, pas seulement la phrase.**
expect(existsSync(join(home, POSITIONS, 'a-start-of-mine.json'))).toBe(false);
// Et `start-from` ne la retrouve plus.
expect(run(home, 'start-from', 'a-start-of-mine').status).toBe(1);
```

C'est bien `existsSync(…) === false` qui rougit, pas le `toContain('erased')` — la commande imprime toujours sa phrase quand on retire la ligne, et c'est exactement le faux test qu'on redoutait. Son frère, `refuses a name the folder does not list, and erases nothing`, vérifie dans l'autre sens que le fichier **est encore là** après un `../../etc`.

`scripts/match.ts` restauré, `sha256sum -c` : **Réussi**.

### M5 — la phrase est juste, et rien ne la tient

**Ce qui est bon.** `matches.tsx:83-84` dit désormais *« aucune pour l'instant — tapez `start` dans le champ du bas pour en commencer une »*, et **c'est vrai**, vérifié dans le code et non sur parole :

- le champ est bien **en bas** de la colonne de gauche — `table-of-play.tsx:251`, après la carte des situations, celle des parties, la barre de rejeu et la fenêtre ;
- il **prend** `start` : `takesNoMatchId` (`table-line.ts:68`) le reconnaît par `beginsAMatch` (`:44`), et le test `begins a match with no id in front: start "a1:x@lower/hero:thief e8:y@upper/hero:mage"` le tape pour de bon dans `a line to play` et vérifie que la ligne part **sans identifiant devant** ;
- *« elle apparaîtra en haut »* (`matches.tsx:191`) est vrai aussi : `TablePositions` est rendu **avant** `TableMatches` (`table-of-play.tsx:194` contre `:202`).

**Ce qui ne va pas.** J'ai remis la phrase fautive, mot pour mot :

```
aucune pour l’instant — commencez-en une ci-dessus
```

puis lancé la suite entière : **2 186 tests · 0 échec.** Le seul test qui lit cet endroit est `says there is none when the disk is empty`, et il cherche `/aucune pour l’instant/` — un préfixe que **les deux** phrases portent, et que `positions.tsx:93` porte aussi.

La troisième passe recommandait, en toutes lettres : *« Réécrire « commencez-en une ci-dessus » … **Et lui donner un test**, puisque c'est la phrase qu'on lit quand on n'a rien. »* La moitié a été faite ; le compte rendu l'annonce pourtant close sans réserve — sa ligne **M5** dit seulement *« remplacé par … »*. C'est un **écart non déclaré**, pas une correction fausse.

`matches.tsx` restauré, `sha256sum -c` : **Réussi**.

## Les mutations du compte rendu, rejouées par moi

Le compte rendu du 2026-10-27 annonce dix mutations. J'en ai repris **quatre**, dont les trois demandées au hasard, chacune sur une exécution **complète** de 2 186 tests.

| La ligne que j'ai cassée | Rouges annoncés | Rouges obtenus | Leur nom |
|---|---|---|---|
| `forgetPosition(done.erased)` retiré de `scripts/match.ts` | 1 | **1** ✅ | `erases a kept position, file and all` |
| `clear()` ne vide plus la fenêtre | 1 | **1** ✅ | `clears the one window` |
| le bouton des situations **joue** la ligne au lieu de l'écrire (`onPick` → `onLine`) | 1 | **1** ✅ | `writes the line into the field instead of playing it` |
| la page met un identifiant devant **chaque** ligne (`takesNoMatchId` neutralisé dans `typeIt`) | 7 | **7** ✅ | les quatre verbes du rejeu, `replay --from`, et les deux `begins a match with no id in front` |

**Les quatre comptes annoncés sont exacts, au nom près.** Par curiosité j'ai aussi cassé `beginsAMatch` lui-même, un cran plus bas : **21** rouges, dont onze dans `apps/web/lib/__tests__/table.test.ts` — la règle est tenue des deux côtés de la frontière, pas seulement dans le composant.

## Aucune régression — ce que les trois passes avaient validé tient encore

| Ce qui avait été validé | Toujours vrai ? | Preuve |
|---|---|---|
| les deux portes de `delete-position` | ✅ | `checkedToErase` et `checkedToBeHere` sont toujours appelées par `forgetPosition` (`on-disk.ts:158, 160`) et par `answer()` (`saved-match.ts:875`) ; la commande lancée pour de vrai refuse un nom que le dossier ne liste pas, code de sortie 1 |
| chaque exemple du mémo est **joué** et **non refusé** | ✅ | `verbs.test.ts:209-210` et `:229-230` exigent toujours les deux : `threw === ''` **et** `not.toMatch(/^refused /m)` |
| le test des mots interdits, sans échappatoire | ✅ | `table-of-play.test.tsx:693` lit les **six** `.tsx`, interdit les **dix** mots, aucune exception pour les `placeholder`, et le compte de `placeholder=` est toujours épinglé à **5** |
| aucun paquet npm étranger | ✅ | `cn` absent d'`apps/web/package.json`, **zéro** occurrence dans `package-lock.json`, `node_modules/cn` inexistant |
| `packages/simulation/positions/` intact | ✅ | mêmes empreintes `22dc932f…` et `f96dd479…` au début et à la fin |
| la partie de l'utilisateur intacte | ✅ | `2026-10-27T07-49-11-053Z`, même empreinte de son `match.json`, et c'est **la seule** |
| les comptes épinglés `SENTENCES_WATCHED` 73 · `ROWS_WRITTEN_DOWN` 95 | ✅ | leurs tests sont verts, donc mesurés |
| `delete-position` documenté | ✅ | `Docs/commandes/match.md` §« Effacer une situation de départ », sa ligne du tableau de tête, trois lignes de messages d'erreur, `Docs/commandes/table.md:83, 95`, et `.claude/rules/build-test-dev-commands.md:20` |

## Constats de cette passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `apps/web/components/table/matches.tsx:83` | **La phrase corrigée n'est tenue par rien.** Je l'ai remplacée par la phrase fautive d'hier — *« commencez-en une ci-dessus »* — et les **2 186** tests restent verts. Le seul test de cet endroit lit `/aucune pour l’instant/`, un préfixe commun aux deux phrases et à celle de `positions.tsx:93`. La recommandation 4 de la troisième passe demandait ce test en toutes lettres ; le compte rendu annonce M5 close sans le dire | C'est la phrase que lit l'utilisateur **quand il n'a aucune partie** — l'état exact d'où est née cette story, deux fois *(« En haut ou en bas ?? » le 2026-10-25, « Ou je commence la partie?? » le 2026-10-26)*. Une correction que rien ne retient se défait au prochain remaniement de la carte, et personne ne le verra. **Une assertion suffit** : `getByText(/tapez start dans le champ du bas/)` dans `says there is none when the disk is empty` |
| 2 | 🟡 mineur | `apps/web/components/__tests__/table-of-play.test.tsx:534` | **« Sauve­sauvegarder » survit dans un commentaire.** Le composant, les trois assertions et les trois lignes de `Docs/commandes/table.md` sont corrigés ; le titre du `describe` au-dessus, non | Le compte rendu écrit *« corrigé dans le composant, dans les trois assertions … et dans les trois lignes »* — il y en avait **quatre** endroits, pas trois. Le mot fautif reste cherchable dans le dépôt, et c'est lui qu'on recopiera |
| 3 | 🟡 mineur | `scripts/match.ts:41-42` | **Deux lignes de commentaire en français** dans un fichier dont tous les autres commentaires sont en anglais — *« Tout ce qui touche le disque est ici, jamais dans `answer()`… »*. Elles sont **neuves** : `git diff HEAD` les montre ajoutées par cette story. Même famille que le constat 6 de la troisième passe, à un fichier près | `language.md` met les commentaires du code en anglais, et l'exception du mémo ne couvre que ce qui s'**affiche**. La troisième passe avait traqué ce défaut dans `documented-errors.test.ts` sans voir celui-ci |

## Ce qui est bien fait

- **M3 a été réparé comme il fallait l'être, pas comme il fallait pour que la case soit cochée.** Deux tests en sous-processus, à côté de leurs trois frères, et l'assertion qui compte porte sur `existsSync` — le fichier, pas la phrase. Le piège du faux test *« la sortie contient le mot `erased` »* a été évité tout seul, et le commentaire du test explique **pourquoi** la ligne était invisible : point d'entrée hors couverture.
- **Les quatre comptes de mutations que j'ai rejoués tombent juste, au nom du test près.** Après trois passes où ce compte rendu a été pris en défaut, c'est le premier qui ne surestime rien.
- **Le compte rendu du 2026-10-27 est honnête jusque dans ses doutes** : il demande explicitement qu'on cherche *« d'autres lignes du point d'entrée dans le même cas que M3 »*, et il écrit ce qui n'a pas été fait — le plateau absent à l'ouverture de la page, renvoyé à une story à part.
- **Les deux lignes qui mentaient portent leur avertissement au lieu d'être effacées.** C'est la bonne façon : le document garde ce qu'il a dit le 2026-10-26, et dit à côté ce qui est vrai aujourd'hui.

## Ce que je recommande — trois gestes, et la story se clôt

1. **Donner une assertion à la phrase de la liste vide** (constat 1). Une ligne dans `says there is none when the disk is empty`, puis remettre *« commencez-en une ci-dessus »* et vérifier que **ce test-là** rougit, nommément.
2. **Corriger « Sauve­sauvegarder » dans le commentaire** de `table-of-play.test.tsx:534` (constat 2).
3. **Repasser en anglais les deux lignes de `scripts/match.ts:41-42`** (constat 3).

Les trois statuts **restent 🔨 EN COURS**. Rien d'autre ne manque : les mesures sont justes, le code tient, et les huit autres constats sont fermés pour de bon.

## Propreté

- Les **quatre** fichiers que j'ai mutés — `scripts/match.ts`, `apps/web/components/table/matches.tsx`, `apps/web/components/table-of-play.tsx` *(deux fois)*, `apps/web/components/table/positions.tsx`, `apps/web/lib/table-line.ts` — sont restaurés **octet pour octet**, chacun vérifié par `sha256sum -c` : cinq « Réussi ».
- **Aucune partie laissée** : ma seule exécution de `match` s'est faite sous `CARD_SIMULATION=$(mktemp -d)`, et le dossier est effacé. `packages/simulation/matches/` ne porte que `2026-10-27T07-49-11-053Z`, même empreinte qu'au début ; `positions/` ses deux fichiers commités, mêmes empreintes.
- **Aucun serveur lancé.** Rien n'est stagé, rien n'est commité.
- `git status` est identique à celui du début, **à un fichier près que je n'ai pas écrit** : `implementation-artifacts/STORY-4.4-les-cartes-en-base.md` est apparu à **13:28:32**, pendant mon `npm run coverage`. C'est une story de l'Epic 5, étrangère à cette relecture.

---

# Cinquième passe — 2026-10-27

> Demandée pour **vérifier trois corrections annoncées** : M10, m11, m12 de la quatrième passe. Je n'ai rien corrigé, rien stagé, rien commité. Le seul fichier que j'ai muté — `apps/web/components/table/matches.tsx` — est restauré **octet pour octet**, vérifié par `sha256sum -c`.

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — les trois fichiers restent 🔨 **EN COURS**

**Deux corrections sur trois tiennent, et la troisième n'a pas été faite.** M10, le seul majeur, est réparé exactement comme il fallait : j'ai remis l'ancienne phrase moi-même et **un** test rougit, nommément, et j'ai vérifié **l'autre sens** — la faute que le développeur dit avoir failli commettre. Ce qui m'empêche de clore est m11 : « Sauvesauvegarder » **survit à deux endroits**, et c'est la **deuxième fois de suite** que le compte de cette faute est annoncé faux.

## Les mesures — prises par moi, après la dernière modification

| Commande | Résultat obtenu |
|---|---|
| `npm test`, **première** exécution complète | **2 186** tests · 56 fichiers · 479 blocs · **0 échec** |
| `npm test`, **seconde** exécution complète | **2 186** tests · 56 fichiers · 479 blocs · **0 échec** — `scripts/match-command.test.ts` à **20** cas dans les deux |
| `npm run coverage` | **100 %** — 3 616/3 616 instructions · 2 473/2 473 branches · 583/583 fonctions · 3 083/3 083 lignes · code de sortie 0 |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run typecheck:web` | 0 erreur |
| `npm run lint` | 0 |
| `npm run build` | compile — `/table` et `/api/table` en **ƒ** |
| `npm run check-cards` | `no problem in 7 cards`, code de sortie 0 |

**Les deux exécutions concordent**, comme la quatrième passe l'exigeait, et les six chiffres du compte rendu sont exacts — 2 186 · 3 616 · 2 473 · 583 · 3 083. Sur les mesures, le compte rendu ne dit rien de faux.

## Les trois constats de la quatrième passe, un par un

| # | Le constat | Verdict | La preuve |
|---|---|---|---|
| **M10** 🟠 | la phrase de la liste vide était vraie mais **tenue par rien** | ✅ **traité, et des deux côtés** | voir ci-dessous — **1 rouge nommé** avec l'ancienne phrase, **59 verts** avec la neuve |
| **m11** 🟡 | « Sauvesauvegarder » survivait dans un commentaire | ❌ **NON TRAITÉ** | l'occurrence visée est bien partie, **deux autres sont restées** — voir ci-dessous |
| **m12** 🟡 | deux commentaires français dans `scripts/match.ts:41-42` | ✅ **traité** | `scripts/match.ts:41-42` dit *« **Everything that touches the disk is here**, never in `answer()`, which only says what should be done there (4.1.3). »* J'ai relu **tous** les commentaires du fichier (l'en-tête 1-22, les lignes 35-38, 41-42) : **aucun mot de français n'y reste**, et les quatre lignes de dépôt sur disque sont intactes. Les 20 cas de `scripts/match-command.test.ts` passent |

### M10 — cassé par moi, et vérifié dans les deux sens

```
$ sha256sum apps/web/components/table/matches.tsx
04360bc11b29273ec32e77a8be35899d391861ecc72bac44c8968cdbb5f0a341
```

**Premier sens — la règle cassée.** J'ai remis la phrase fautive d'hier, mot pour mot, à la ligne 86 :

```tsx
<CardDescription>aucune pour l’instant — commencez-en une ci-dessus</CardDescription>
```

Suite entière, exécution **complète** (2 186 cas comptés dans le rapport) :

> **2 186 tests · 1 échec**
> `apps/web/components/__tests__/table-of-play.test.tsx > the list of matches says there is none when the disk is empty`

**Un seul rouge, et c'est celui que le titre désigne.**

**Second sens — celui que le développeur dit avoir failli rater, et il a raison de le signaler.** Un test rouge dans les deux états ne tient rien. `matches.tsx` restauré, le fichier relancé seul :

> **59 tests · 0 échec** — dont `says there is none when the disk is empty` : **passed**.

Les deux sens tiennent. L'assertion ne regarde d'ailleurs pas à côté : elle lit **où l'on tape** — `getByText(/tapez start dans le champ du bas/)` — **et** vérifie que `/ci-dessus/` a disparu (`table-of-play.test.tsx:337-338`). Le préfixe commun aux deux phrases, `/aucune pour l’instant/`, n'est plus lu nulle part.

**Et le récit du `<span>` se vérifie dans le code.** `matches.tsx:78-81` porte le commentaire qui l'explique — *« Une seule chaîne, sans balise au milieu […] le mono sur un mot ne vaut pas une phrase intenable »* — et la phrase est bien un seul nœud de texte. Le développeur a déclaré un faux signal qu'il aurait pu taire : c'est la bonne façon de rendre compte, et ses chiffres (**1 rouge / 59 verts**) sont exactement les miens.

`matches.tsx` restauré, `sha256sum -c` : **Réussi**.

### m11 — « Sauvesauvegarder » est encore là, et le compte est faux une deuxième fois

Le compte rendu écrit : *« « Sauvesauvegarder » survivait dans un commentaire (`table-of-play.test.tsx:534`) : **quatre endroits, trois annoncés** — corrigé. »* Il déclare la faute éteinte.

**Elle ne l'est pas.** La faute **mesurée**, pas recomptée :

```bash
$ grep -rni "sauvesauvegarder" . --exclude-dir=node_modules --exclude-dir=.git \
    | grep -v REVIEW-STORY-4.1.3 | grep -v HANDOVER-STORY-4.1.3
Docs/commandes/match.md:190:### Sauvesauvegarder une position comme situation de départ — `save-as`
packages/simulation/src/verbs.ts:62:/** Sauvesauvegarder la position d'une partie comme situation de départ (4.1.3). */
```

*(Les quatre autres occurrences du dépôt sont dans ce rapport et dans le compte rendu, qui **décrivent** la faute. Je les écarte — ce ne sont pas des emplois.)*

**Les deux appartiennent à ce lot**, ce ne sont pas des héritages : `git diff HEAD -- Docs/commandes/match.md` montre la ligne 190 **ajoutée** par cette story, et `packages/simulation/src/verbs.ts` est un fichier **non suivi**, créé par elle. Il y en avait donc **six**, pas quatre.

Et `Docs/commandes/match.md:190` n'est pas un commentaire perdu : c'est le **titre de section** du verbe `save-as` dans la documentation de la commande — l'endroit que `Docs/commandes/README.md` envoie lire.

**Ce que ça coûte, et pourquoi je ne clos pas sur une faute de frappe.** Prise seule, c'est un 🟡 mineur. Mais le défaut n'est plus la faute, c'est **la méthode** :

- la troisième passe l'a trouvée, le développeur a annoncé **trois** endroits — il y en avait quatre ;
- la quatrième passe a trouvé le quatrième, le développeur a annoncé **quatre** — il y en avait six.

Deux comptes annoncés, deux comptes faux, **sur le même défaut**. `build-test-dev-commands.md` tranche la question depuis longtemps : *« Les comptes se mesurent, ils ne se recomptent pas à la main. »* Un `grep -rni` d'une seconde donnait les six du premier coup, et il n'a été lancé ni la première ni la deuxième fois. C'est exactement ce que `story-workflow.md` appelle une affirmation non vérifiée : *« une mesure non prise est fausse »*.

## Constats de cette passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `implementation-artifacts/HANDOVER-STORY-4.1.3.md:361` | **Le compte rendu déclare m11 close, et elle ne l'est pas.** Sa ligne dit *« quatre endroits, trois annoncés — corrigé »* ; le dépôt en porte **deux** encore vivants, tous deux de ce lot. C'est le **second** compte faux d'affilée sur ce même défaut, jamais mesuré par un `grep` | Un défaut déclaré clos a l'air traité : il est écrit, daté, assumé — et c'est ce qui le rend durable. Le relecteur suivant lira la ligne, pas le dépôt. C'est la raison précise pour laquelle `story-workflow.md` exige qu'une affirmation de clôture soit **essayée** : *« L'essai passe avant le motif »* |
| 2 | 🟡 mineur | `Docs/commandes/match.md:190` · `packages/simulation/src/verbs.ts:62` | **« Sauvesauvegarder » survit à deux endroits** : le **titre de section** de `save-as` dans la documentation de la commande, et le commentaire de la constante `SAVE_AS`. Aucun n'est un mot français | C'est la story où l'utilisateur a écrit **deux fois** *« ce n'est pas français »*. Le mot fautif reste cherchable dans le dépôt, et c'est lui qu'on recopiera — `verbs.ts` étant par construction le fichier que **deux** lecteurs consultent |
| 3 | 🟡 mineur | `scripts/match.ts:6-16` | L'en-tête du point d'entrée liste onze formes de la commande — `start`, `start-from`, `deck`, `show board`, `show deck`, `where`, `consecrate`, `at`, `rename`, `save-as`, `delete` — et **omet `delete-position`**, le verbe que cette story ajoute. Les quatre lignes de dépôt sur disque, elles, le traitent bien (`:44`) | Simple omission d'un commentaire d'exemples ; `Docs/commandes/match.md` documente le verbe correctement. Ça ne casse rien, mais la liste rouille à partir du premier verbe manquant |

## Aucune régression — ce que les quatre passes avaient validé tient encore

| Ce qui avait été validé | Toujours vrai ? | Preuve |
|---|---|---|
| M3 — `delete-position` lancé en sous-processus | ✅ | `scripts/match-command.test.ts:493, 514` — `erases a kept position, file and all` et `refuses a name the folder does not list, and erases nothing`, verts dans les deux exécutions complètes, **20** cas dans ce fichier |
| chaque exemple du mémo est **joué** et **non refusé** | ✅ | `verbs.test.ts:209-210` et `:229-230` exigent toujours les deux : `threw === ''` **et** `not.toMatch(REFUSED)` |
| le test des mots interdits, sans échappatoire | ✅ | `table-of-play.test.tsx:690-700` lit toujours les **six** `.tsx` et son commentaire porte la raison du découpage |
| aucun paquet npm étranger | ✅ | **zéro** occurrence de `"cn"` dans `apps/web/package.json` **et** dans `package-lock.json` |
| `packages/simulation/positions/` intact | ✅ | mêmes empreintes `22dc932f…` et `f96dd479…` au début et à la fin de ma passe |
| la partie de l'utilisateur intacte | ✅ | `2026-10-27T07-49-11-053Z`, `match.json` à `a4a33f3c…`, et c'est **la seule** |
| les trois statuts | ✅ | les trois disent `🔨 **EN COURS** — rouverte le 2026-10-27` ; le développeur n'a rien clos lui-même |
| la couverture à 100 % et les quatre chiffres | ✅ | 3 616 · 2 473 · 583 · 3 083, code de sortie 0 |

## Ce qui est bien fait

- **M10 a été réparé des deux côtés, et c'est rare.** Le développeur a vérifié non seulement que le test rougit quand la règle est cassée, mais qu'il **verdit quand elle est bonne** — la moitié qu'on oublie, et celle qui l'a sauvé ici. Ses deux chiffres sont les miens, au test près.
- **Le faux signal est déclaré au lieu d'être tu.** Le `<span>` qui coupait la phrase en trois nœuds rendait le test rouge **quoi qu'on écrive** ; le compte rendu l'écrit en titre, avec la leçon — *« un test rouge quoi qu'on fasse ne tient rien »*. Et le code en garde la trace : `matches.tsx:78-81`. C'est exactement ce que `build-test-dev-commands.md` demande d'un compte rendu.
- **Les deux exécutions concordantes ont été faites** parce que la quatrième passe les avait demandées. 2 186 dans les deux, 20 cas de `match-command` dans les deux : le piège de mesure de la passe précédente est fermé.
- **m12 est traité proprement** : le fichier est redevenu entièrement anglais sans qu'aucune des quatre lignes de dépôt sur disque bouge.

## Ce que je recommande — un seul geste, et la story se clôt

1. **Mesurer la faute avant de la corriger** :

   ```bash
   grep -rni "sauvesauvegarder" . --exclude-dir=node_modules --exclude-dir=.git
   ```

   puis corriger `Docs/commandes/match.md:190` et `packages/simulation/src/verbs.ts:62`, et **relancer le `grep`** — il ne doit plus rester que les lignes de ce rapport et du compte rendu, qui décrivent la faute.
2. **Corriger la ligne m11 du compte rendu** : elle annonce quatre endroits et une clôture ; il y en avait six. Un compte rendu qui a déjà menti deux fois sur le même nombre doit porter le nombre **mesuré**, pas corrigé à la main.
3. *(facultatif)* Ajouter `delete-position` à l'en-tête de `scripts/match.ts`.

Rien d'autre ne manque : M10 et m12 sont fermés pour de bon, les mesures sont justes, et les neuf constats des passes précédentes tiennent toujours. **Les trois statuts restent 🔨 EN COURS** — je ne clos pas sur un défaut vivant dont le compte a été annoncé faux deux fois.

## Propreté

- Le **seul** fichier que j'ai muté — `apps/web/components/table/matches.tsx` — est restauré **octet pour octet** : `sha256sum -c` → **Réussi**, et `git diff --stat` sur ce fichier ne montre plus rien de ma main.
- **Aucune partie créée.** Je n'ai lancé ni `match`, ni `replay`, ni `dev`. `packages/simulation/matches/` ne porte que `2026-10-27T07-49-11-053Z`, même empreinte qu'au début ; `positions/` ses deux fichiers commités, mêmes empreintes.
- **Aucun serveur lancé.** Rien n'est stagé — `git diff --cached` est vide —, rien n'est commité.
- `git status` est **identique, à l'octet près**, à celui du début de ma passe : `diff` des deux sorties → aucune ligne.

---

# Sixième passe — 2026-10-27

> Demandée pour **vérifier quatre corrections annoncées** : les deux occurrences de « Sauvesauvegarder », la ligne fausse du compte rendu, et le défaut neuf de la cinquième passe — `delete-position` absent de l'en-tête de `scripts/match.ts`, désormais tenu par un test.
>
> Je n'ai rien corrigé, rien stagé, rien commité. Les deux fichiers que j'ai mutés — `scripts/match.ts` et `packages/simulation/src/verbs.ts` — ont été restaurés **octet pour octet** et vérifiés par `sha256sum -c` immédiatement après chaque essai.
>
> **Les cinq passes précédentes ne sont pas touchées** : les 642 premières lignes de ce fichier portaient `d3b99e21…` avant que j'écrive, et les portent encore après.

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — les trois fichiers restent 🔨 **EN COURS**

**Les quatre corrections tiennent, toutes les quatre, et c'est la première passe où je n'ai rien à redire sur la story.** Ce qui m'empêche de clore ne vient pas d'elle : **pendant ma passe, l'arbre de travail a changé sous moi** — un renommage `table` → `simulation` a été posé et **stagé** à 17:35:47 par quelqu'un d'autre, le fichier de la story a été renommé, et le dépôt **ne passe plus `npm run typecheck`** (code de sortie 2).

## Les mesures — prises par moi, avant que l'arbre ne change

| Commande | Résultat obtenu | Heure |
|---|---|---|
| `npm test`, **première** exécution | **2 187** tests · 56 fichiers · **0 échec** | 17:31:19 |
| `npm test`, **seconde** exécution | **2 187** tests · 56 fichiers · **0 échec** | 17:32:35 |
| `npm run coverage` | **100 %** — 3 616/3 616 instructions · 2 473/2 473 branches · 583/583 fonctions · 3 083/3 083 lignes · code de sortie 0 | 17:33 |
| `npm run typecheck` | 0 erreur | 17:35:06 |
| `npm run typecheck:engine` | 0 erreur | 17:35:07 |
| `npm run typecheck:web` | 0 erreur | 17:35:08 |
| `npm run lint` | 0 erreur | 17:35:09 |
| `npm run check-cards` | `check-cards — no problem in 7 cards`, code de sortie 0 | 17:35:10 |
| `npm run build` | compile — `/table` et `/api/table` en **ƒ** | 17:35:20 |

**Les deux exécutions concordent**, et **les six chiffres annoncés par le compte rendu sont exacts** : 2 187 · 3 616 · 2 473 · 583 · 3 083, et 56 fichiers. Le passage 2 186 → 2 187 est bien d'**un** test, celui de l'en-tête, et la couverture ne bouge d'aucune unité — ce qui confirme que `scripts/match.ts` est hors mesure, l'argument même qui justifiait d'écrire un test plutôt que de relire.

| Après le renommage externe | Résultat |
|---|---|
| `npm test`, **troisième** exécution, 17:36:36 | **2 187** · 56 fichiers · **0 échec** |
| `npm run typecheck`, 17:37 | ❌ **code de sortie 2** — voir le constat 1 |

## Les quatre corrections, une par une

| # | Le constat de la cinquième passe | Verdict | La preuve |
|---|---|---|---|
| **1** 🟠 | la ligne m11 du compte rendu déclarait close une faute vivante | ✅ **traité** | `HANDOVER-STORY-4.1.3.md:361` dit maintenant *« ⚠️ **cette ligne était fausse quand je l'ai écrite** — voir la cinquième passe ci-dessous : la faute survivait encore à **deux** autres endroits, et c'est la deuxième fois que j'en annonçais le compte sans l'avoir mesuré »*. Elle ne corrige pas le passé en silence : elle **le date et le nomme**, et renvoie à la passe qui l'a trouvé |
| **2** 🟡 | « Sauvesauvegarder » survivait à deux endroits | ✅ **traité, et mesuré** | voir ci-dessous — **0** emploi dans tout le dépôt |
| **3** 🟡 | l'en-tête de `scripts/match.ts` omettait `delete-position` | ✅ **traité, et tenu par un test que j'ai cassé sept fois** | voir ci-dessous — **six** mutations sur sept donnent **1 rouge nommé** |
| **—** | *(recommandation 1 de la cinquième passe)* la commande de mesure écrite dans le compte rendu | ✅ **faite** | `HANDOVER-STORY-4.1.3.md:422` porte `grep -rn "auvesauve" --include="*.ts" --include="*.tsx" --include="*.md" . \| grep -v node_modules`, sous la phrase *« pour que personne n'ait à la redeviner »* |

### 2 — « Sauvesauvegarder », compté et non recompté

C'est la troisième fois que le compte de cette faute est annoncé. Je ne reprends aucun chiffre : je mesure.

```
$ grep -rni "sauvesauve" . --exclude-dir=node_modules --exclude-dir=.git | wc -l
13
$ grep -rni "sauvesauve" . --exclude-dir=node_modules --exclude-dir=.git -c | grep -v ':0$'
implementation-artifacts/REVIEW-STORY-4.1.3.md:11
implementation-artifacts/HANDOVER-STORY-4.1.3.md:2
$ grep -rni "sauvesauve" . --exclude-dir=node_modules --exclude-dir=.git \
    | grep -vc "REVIEW-STORY-4.1.3\|HANDOVER-STORY-4.1.3"
0
```

**Zéro emploi.** Les treize lignes restantes sont dans ce rapport et dans le compte rendu, qui **décrivent** la faute — c'est leur travail. Rien dans `Docs/`, rien dans `.claude/rules/`, rien dans `planning-artifacts/`, rien dans la story, rien dans le code.

Les deux endroits visés sont bien réparés, et par le bon mot :

| Où | Ce qu'il dit maintenant |
|---|---|
| `Docs/commandes/match.md:190` | `### Sauvegarder une position comme situation de départ — save-as` |
| `packages/simulation/src/verbs.ts:62` | `/** Sauvegarder la position d'une partie comme situation de départ (4.1.3). */` |

### 3 — le test de l'en-tête, cassé sept fois

C'est un test **neuf**, donc la seule question qui vaut est celle de `build-test-dev-commands.md` : *« cette assertion serait-elle encore vraie si la règle que le titre annonce était cassée ? »*. Je l'ai posée sept fois.

```
$ sha256sum scripts/match.ts
0c53b6e627af46055d30ee0e3974573485c5452c083f189ab8dded22cd357e8f
```

**D'abord l'état sain**, parce qu'un test rouge dans les deux états ne tient rien — c'est le faux signal de la passe précédente :

> `✓ the header of scripts/match.ts > names every verb of a match` — **1 passé**, 20 ignorés.

**Puis les sept essais.** À chaque fois, `scripts/match.ts` est restauré depuis une copie prise avant, et le test est relancé seul :

| # | Ce que j'ai cassé | Ce qui rougit |
|---|---|---|
| 1 | la ligne `npm run match -- delete-position an-old-start` retirée de l'en-tête | **1 rouge nommé** — *« delete-position is missing from the header of scripts/match.ts »* |
| 2 | la ligne `npm run match -- <match> delete` retirée, **`delete-position` laissée** | **1 rouge nommé** — *« delete is missing… »* |
| 3 | `rename` écrit `renam` | **1 rouge nommé** — *« rename is missing… »* |
| 4 | la ligne `<match> lower deck snare,bolt,archer` retirée | **1 rouge nommé** — *« `<camp> deck` is missing… »* |
| 5 | `save-as` écrit `saveas` | **1 rouge nommé** — *« save-as is missing… »* |
| 6 | **toutes** les lignes d'exemple retirées | **1 rouge** — c'est le garde-fou `expect(named.length).toBeGreaterThan(0)` qui tombe, donc un en-tête vidé ne passe pas en silence |
| 7 | une ligne d'exemple **en trop** ajoutée — `npm run match -- <match> burn-the-disk` | **vert** — le test contrôle l'**oubli**, pas la **péremption**. Voir le constat 2 |

**L'essai n° 2 est celui qui compte, et le développeur a raison de le mettre en avant.** Avec `delete-position` seul dans l'en-tête, le verbe `delete` rougit : la comparaison est bien une **égalité de mot** (`toContain` sur un tableau de chaînes), pas une sous-chaîne. Un `\bdelete\b` aurait trouvé `delete` **dans** `delete-position` — le tiret est une frontière de mot — et le test aurait menti sans que personne ne le voie.

**Et la liste vient bien de la source commune.** Le test importe `MATCH_VERBS` de `@card/simulation`, il n'en recopie pas une. Je l'ai prouvé par un huitième essai, sur l'**autre** fichier : j'ai ajouté un verbe `archive` à `MATCH_VERBS` dans `packages/simulation/src/verbs.ts`, sans toucher à l'en-tête.

> **1 rouge nommé** — *« archive is missing from the header of scripts/match.ts »*.

Donc le jour où un verbe s'ajoutera, l'en-tête rougira tout seul : c'est exactement la rouille que le constat visait. *(`verbs.ts` restauré, `sha256sum -c` → **Réussi**.)*

**Sa façon d'extraire « le premier mot utile » est juste pour les douze formes**, et pas par hasard : elle retire `<match>` et tout mot de `SIDES`, puis prend le premier reste. Les douze lignes donnent `start`, `start-from`, `delete-position`, `deck`, `show`, `show`, `where`, `consecrate:white`, `at`, `rename`, `save-as`, `delete` — et les **neuf** verbes exigibles de `MATCH_VERBS` y sont tous. `<camp> <action>` est écarté par `if (word.startsWith('<')) continue;`, avec sa raison écrite à côté : les actions sont celles du moteur, et `scripts/engine-reference.test.ts` les tient déjà.

## Constats de cette passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | l'arbre de travail, **pas la story 4.1.3** | **L'arbre a changé sous moi pendant la passe, et il est rouge.** À **17:35:47** (`.git/index`), un renommage `table` → `simulation` a été **stagé** par quelqu'un d'autre : treize `R100` dont `apps/web/lib/table.ts` → `simulation.ts`, `apps/web/app/table/` → `app/simulation/`, `components/table-of-play.tsx` → `components/simulation/screen.tsx`, et **le fichier de la story lui-même** → `STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md`. Par-dessus, `apps/web/lib/simulation.ts` porte 79 insertions / 48 suppressions non stagées et **ne compile pas** : `simulation.ts(18,3) TS2440: Import declaration conflicts with local declaration of 'MatchListed'` et `(174,15) TS2484`. `npm run typecheck` sort **2** | **Je ne peux pas clore une story sur un dépôt que je n'ai pas mesuré.** Mes neuf mesures valent pour l'arbre de 17:35:20 ; celui de 17:37 est un autre arbre, à moitié renommé, et il ne passe pas le `typecheck` qui est un critère de fin. Et écrire ✅ DONE dans un fichier qu'un autre est en train de renommer écraserait son travail ou le mien |
| 2 | 🟡 mineur | `scripts/match-command.test.ts:559-586` | **Le test contrôle l'oubli, pas la péremption.** Essai n° 7 : une ligne d'exemple pour un verbe **qui n'existe pas** (`burn-the-disk`) laisse le test **vert**. L'en-tête ne peut donc plus manquer un verbe, mais il peut en garder un que la commande ne connaît plus | C'est exactement la moitié du problème que le constat visait, et c'est celle qui comptait : le défaut trouvé était un **oubli**. Le sens inverse se fermerait d'une ligne — exiger que chaque mot extrait soit un verbe connu — mais ça coûterait de traiter `consecrate:white` et `at`, qui n'en sont pas. Ça se discute, ça ne se corrige pas en passant |

### Ce qui n'est **pas** un constat, et pourquoi je le dis

- **Les commentaires français du nouveau test.** Le bloc `describe` ajouté (`:549-557`, `:581`) est en français, et trois passes ont déjà relevé ce défaut ailleurs (`saved-match.ts`, `documented-errors.test.ts`, `scripts/match.ts`). Le critère qu'elles employaient était *« un fichier dont tous les autres commentaires sont en anglais »* — et `scripts/match-command.test.ts` n'en est pas un : sa version **dans `HEAD`** porte déjà **48** lignes de commentaire en français, à commencer par son en-tête. Le bloc neuf suit la langue du fichier. Ce n'est pas un écart de cette correction ; c'est une question à trancher pour le fichier entier, un autre jour.
- **Les deux erreurs `.next/types/validator.ts`** du `typecheck` d'après-renommage viennent de **mon** `npm run build` de 17:35:20, qui a engendré les types de `/table` juste avant que la route soit renommée. Elles disparaîtront au prochain build. **Les deux erreurs de `apps/web/lib/simulation.ts`, elles, sont dans la source** et ne me doivent rien.

## Aucune régression — ce que les cinq passes avaient validé tient encore

| Ce qui avait été validé | Toujours vrai ? | Preuve |
|---|---|---|
| M10 — la phrase de la liste vide, tenue des deux côtés | ✅ | 2 187 verts, trois exécutions ; `table-of-play.test.tsx` *(renommé `screen.test.tsx` à 17:35 par le refactor externe)* passe entier |
| m12 — `scripts/match.ts` entièrement en anglais | ✅ | relu ligne à ligne : l'en-tête 1-22, `:35-38`, `:41-42`. **Aucun mot de français.** Les quatre lignes de dépôt sur disque (`:44-47`) sont intactes |
| M3 — `delete-position` lancé en sous-processus | ✅ | les 20 cas de `scripts/match-command.test.ts` passent, plus le 21ᵉ neuf |
| chaque exemple du mémo est **joué** et **non refusé** | ✅ | `verbs.test.ts` vert dans les trois exécutions |
| `packages/simulation/positions/` intact | ✅ | `22dc932f…` et `f96dd479…`, mêmes empreintes au début et à la fin |
| la partie de l'utilisateur intacte | ✅ | `2026-10-27T07-49-11-053Z`, `match.json` à `a4a33f3c…`, et c'est **la seule** |
| les trois statuts | ✅ | les trois disent `🔨 **EN COURS** — rouverte le 2026-10-27` ; le développeur n'a rien clos lui-même |
| la couverture à 100 % et les quatre chiffres | ✅ | 3 616 · 2 473 · 583 · 3 083, code de sortie 0 |

## Ce qui est bien fait

- **Les quatre corrections sont justes, et la quatrième est la meilleure de toute la story.** Un défaut de commentaire qu'on aurait pu réparer en trois secondes a reçu un test, dans un fichier **hors mesure de couverture** où rien ne l'obligeait. Sept de mes huit essais le font rougir, chacun avec le bon nom.
- **La mutation n° 2 a été trouvée par le développeur, pas par moi.** Il a vu de lui-même qu'une comparaison par expression régulière aurait fait passer `delete` pour présent à cause de `delete-position`, et il a écrit l'essai qui le prouve. C'est un piège qu'aucune relecture n'aurait cherché.
- **La ligne fausse du compte rendu n'a pas été effacée, elle a été datée.** `HANDOVER:361` dit *« cette ligne était fausse quand je l'ai écrite »* et renvoie à la passe qui l'a trouvé. Récrire l'histoire eût été plus flatteur et moins utile.
- **Le compte de la faute est désormais une commande, pas un souvenir.** Trois annonces fausses d'affilée se terminent par un `grep` écrit dans le compte rendu. C'est la bonne fin.

## Ce que je recommande

1. **Finir le renommage `table` → `simulation`, ou le défaire** : `apps/web/lib/simulation.ts` ne compile pas (`MatchListed` importé **et** déclaré localement, lignes 18 et 174). Tant qu'il est rouge, aucune story ne peut être close sur cet arbre.
2. **Puis redemander la clôture de la 4.1.3** — il n'y aura rien d'autre à vérifier que les neuf mesures ci-dessus, sur un arbre qui tient. **Les quatre corrections, elles, sont acquises.**
3. *(facultatif, constat 2)* décider si l'en-tête de `scripts/match.ts` doit aussi être protégé contre un verbe **périmé**, en plus d'un verbe **oublié**.

## Propreté

- **Les deux fichiers que j'ai mutés sont restaurés octet pour octet**, et ça a été vérifié par `sha256sum -c` juste après chaque essai : `scripts/match.ts` → **Réussi**, `packages/simulation/src/verbs.ts` → **Réussi**.
  ⚠️ `verbs.ts` **diverge de nouveau depuis**, d'**une seule ligne** — `| la page \`/table\` |` est devenu `| la page \`/simulation\` |` à la ligne 9. Son horodatage est **17:36:15**, soit trois minutes après ma restauration vérifiée, et le changement appartient au renommage externe du constat 1. Ce n'est pas de ma main.
- **Aucune partie créée.** Je n'ai lancé ni `match`, ni `replay`, ni `dev` — seulement `vitest`, qui joue dans ses propres dossiers temporaires. `packages/simulation/matches/` ne porte que `2026-10-27T07-49-11-053Z`, même empreinte qu'au début.
- **Aucun serveur lancé**, donc aucun à tuer.
- **Rien n'est stagé de ma main.** `git diff --cached` n'était **vide** qu'avant 17:35:47 ; les treize renommages qu'il porte maintenant ont été stagés par un autre, et je les ai laissés exactement en place.
- `git status` **n'est pas identique** à celui du début de ma passe, et c'est le constat 1 : la différence est le renommage `table` → `simulation`, entièrement extérieur à moi.

# Septième passe — 2026-10-27

> Demandée pour **trancher la clôture** : les trois points que la sixième passe laissait ouverts — l'arbre à moitié renommé, le mineur de l'en-tête, et le renommage lui-même.
>
> Je n'ai rien corrigé, rien stagé, rien commité. Les trois fichiers que j'ai mutés — `scripts/match.ts`, `packages/simulation/src/verbs.ts`, `packages/engine/src/match/action.ts` — ont été restaurés **octet pour octet**, vérifiés par `sha256sum -c` après chaque essai.
>
> **Les six passes précédentes ne sont pas touchées** : les 792 premières lignes de ce fichier portaient `a02d8270…` avant que j'écrive, et les portent encore après.

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — les trois fichiers restent 🔨 **EN COURS**

**Les trois points de la sixième passe sont traités, et je les ai tous les trois rejoués moi-même.** L'arbre est vert de bout en bout, les deux tests de l'en-tête font chacun leur travail et **pas celui de l'autre**, et le renommage tient dans le code. **Ce qui m'empêche de clore est un constat neuf, et il est dans un fichier que cette story a créé** : `verbs.test.ts:150` annonce *« never a copy »* et **reste vert quand on remplace l'alias par une copie en dur** — toute la suite reste verte, 2 188 tests.

## Les mesures — toutes prises par moi, le 2026-10-27 entre 18:18 et 18:30

| Commande | Résultat obtenu |
|---|---|
| `npm test`, **première** exécution | **2 188** tests · 56 fichiers · **0 échec** · code 0 |
| `npm test`, **seconde** exécution | **2 188** tests · 56 fichiers · **0 échec** · code 0 |
| `npm run coverage` | **100 %** — 3 616/3 616 instructions · 2 473/2 473 branches · 583/583 fonctions · 3 083/3 083 lignes · code 0 |
| `npm run typecheck` | 0 erreur, code 0 — **et encore 0 relancé après le `build`**, là où la sixième passe sortait 2 |
| `npm run typecheck:engine` | 0 erreur, code 0 |
| `npm run typecheck:web` | 0 erreur, code 0 |
| `npm run lint` | 0 erreur, code 0 |
| `npm run check-cards` | `check-cards — no problem in 7 cards`, code 0 |
| `npm run build` | code 0 — `ƒ /api/simulation` et `ƒ /simulation` dans la liste des routes, **aucune `/table`** |

**Les deux exécutions concordent**, et **les six chiffres du compte rendu sont exacts** : 2 188 · 3 616 · 2 473 · 583 · 3 083 · 56 fichiers.

**2 187 → 2 188 est bien d'un seul test.** `scripts/match-command.test.ts` porte maintenant **22** cas (`2 passés | 20 ignorés` quand je filtre sur l'en-tête) ; la sixième passe en comptait 21 pour un total de 2 187. +1 dans ce fichier, +1 au total, même nombre de fichiers : aucun test n'a été retiré ailleurs pour compenser.

## Les trois points de la sixième passe

| # | Le point | Verdict | La preuve |
|---|---|---|---|
| **1** 🔴 | l'arbre à moitié renommé, `typecheck` à 2 | ✅ **traité** | `git diff --cached` est **vide** — rien n'est stagé. Les neuf commandes ci-dessus sortent **0**, y compris `typecheck` **relancé après le `build`**. `apps/web/lib/simulation.ts` compile : l'alias `MatchOnTable` a disparu, le fichier **réexporte** `MatchListed` *(`:173`)* |
| **2** 🟡 | le test de l'en-tête attrapait l'oubli, pas la péremption | ✅ **traité, et les deux mutations rejouées** | voir ci-dessous — **1 rouge nommé chacune**, et **l'ancien test reste vert dans les deux cas** |
| **3** — | le renommage `table` → `simulation` | ⚠️ **complet dans le code, incomplet dans trois documents vivants** | voir le constat 2 |

### Point 2 — les deux tests font deux travaux différents, mesuré

```
$ sha256sum scripts/match.ts packages/simulation/src/verbs.ts
0c53b6e627af46055d30ee0e3974573485c5452c083f189ab8dded22cd357e8f  scripts/match.ts
113956cb1186d3a4eaae0c34c5990e8ca6f421e03c206a87fdecf28e43ce8b14  packages/simulation/src/verbs.ts
```

**L'état sain d'abord**, parce qu'un test rouge des deux côtés ne tient rien :

> `Tests 2 passed | 20 skipped (22)` — les deux tests de l'en-tête passent.

**Puis les deux mutations annoncées**, chacune suivie d'une restauration vérifiée :

| # | Ce que j'ai cassé | *names no verb a match does not have* | *names every verb of a match* |
|---|---|---|---|
| A | une ligne `npm run match -- <match> archive` **ajoutée** à l'en-tête *(`match.ts:17`)* | **rouge, nommé** — *« the header of scripts/match.ts shows archive, which no verb takes »* | **vert** |
| B | l'entrée `delete-position` **retirée de `MATCH_VERBS`** *(`verbs.ts:255-268`)*, en-tête intouché | **rouge, nommé** — *« …shows delete-position, which no verb takes »* | **vert** |

`Tests 1 failed | 1 passed | 20 skipped` dans les deux cas. **L'affirmation qui fait tout l'intérêt du second test est donc vraie** : l'ancien ne voit rien de ces deux-là, le neuf les voit tous les deux. Ce ne sont pas deux écritures du même test.

*(`scripts/match.ts` → `sha256sum -c` **Réussi** ; `packages/simulation/src/verbs.ts` → **Réussi**.)*

## Constats de cette passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `packages/simulation/src/verbs.test.ts:150` · `verbs.ts:395` | **Un test qui annonce plus qu'il ne prouve.** Son titre dit *« takes the actions of a camp from the engine, **never a copy** »*, et sa première ligne est `expect(CAMP_ACTIONS).toEqual([...ACTIONS])` — or `CAMP_ACTIONS` **est** `ACTIONS` : l'assertion compare une constante à ce dont elle est l'alias, donc elle ne peut pas échouer. J'ai remplacé la ligne 395 par une **copie en dur des dix chaînes** (`['endTurn','resign','consecrate',…]`) : `npm test` entier → **2 188 passés, 0 échec**. Aucun test du dépôt ne voit la copie | La moitié « never a copy » du titre n'est tenue par **rien**. Une copie passerait la relecture et la suite, et rouillerait en silence au premier mot d'action ajouté — c'est exactement la rouille que `verbs.ts` existe pour empêcher. C'est aussi, mot pour mot, la règle « ne jamais tester le code contre lui-même » |
| 2 | 🟡 mineur | `HANDOVER-STORY-4.1.3.md:1` · `HANDOVER-STORY-4.1.1.md:1` · `planning-artifacts/etude-journal-de-partie-duelyst.md:187,240` | **Le renommage s'arrête aux portes de trois documents vivants.** Le compte rendu **de cette story** s'intitule encore *« La table de jeu qu'on peut utiliser sans la connaître »* — le document qui annonce le renommage porte le mot interdit dans son titre. Celui de la 4.1.1 de même. Et `etude-journal-de-partie-duelyst.md`, **écrit le même jour** pour la story 4.2.0, emploie deux fois *« la table de jeu »* comme nom **actuel** de l'outil : *« c'est la table de jeu, ou le serveur, qui l'écrit »*, *« Écrite par la table de jeu, jamais par le moteur »* | Aucune de ces trois lignes n'entre dans l'exception déclarée : ce ne sont ni des archives de l'Epic 3, ni des `REVIEW-STORY-*.md`. L'utilisateur a écrit *« Tu t'es planté partout, tu corriges »* ; le document de la 4.2.0 **sera lu comme vrai** et répandra le vieux mot dans la story suivante |
| 3 | 🟡 mineur | `.claude/rules/language.md:82` vs `HANDOVER-STORY-4.1.3.md:523` et `:520` | **L'écart n'est déclaré qu'à moitié là où le compte rendu dit qu'il l'est.** L'encadré de `language.md` ne nomme que *« les stories, comptes rendus et relectures **closes de l'Epic 3** »* et la ligne d'`EPIC-03-cartes.md`. Les `REVIEW-STORY-*.md` de l'**Epic 4** n'y sont pas — et la dernière phrase de l'encadré dit même l'inverse : *« Tout ce qui est encore lu comme vrai — … l'epic 4, les stories ouvertes — porte le mot neuf »*. Le compte rendu écrit deux fois *« L'écart est déclaré dans l'encadré de `language.md` »* ; en réalité il n'est déclaré que dans l'**annexe 4 de la story** | Un lecteur de la règle conclura que `REVIEW-STORY-4.1.3.md` aurait dû être récrit. Une ligne dans l'encadré suffirait |

### ⚠️ Et un quatrième, qui n'appartient pas à cette story — je le signale pour qu'il ne parte pas en commit sans être vu

`Docs/architecture.md` a été **déplacé** dans `Docs/architecture/architecture.md` dans cet arbre de travail *(`git status` : `D Docs/architecture.md`, `?? Docs/architecture/`)*. **Aucune story, aucun compte rendu, aucune règle ne le déclare** — ni la 4.1.3, ni la 4.1.1, ni les stories à valider. Conséquences mesurées :

- **48 références** à `Docs/architecture.md` dans le dépôt pointent désormais dans le vide, dont **trois fichiers de `.claude/rules/`** — `language.md`, `state-management.md`, `project-structure-module-organization.md` — et `Docs/PRD.md`, `Docs/moteur/reference.md`.
- **8 liens sortants du fichier déplacé lui-même** sont cassés, puisqu'il a descendu d'un dossier : `PRD.md`, `cartes-communes.md`, `classes/README.md`, `../planning-artifacts/etude-lichess.md`…

Rien ne le mesure : aucun test, aucune commande ne lit un lien markdown. Ce n'est pas un constat de la story 4.1.3 et je ne le compte pas dans son verdict.

## Le renommage, vérifié point par point

| Ce que je cherchais | Résultat |
|---|---|
| `/table`, `table-of-play`, `TableOfPlay`, `tableNow`, `isTheTable`, `TABLE_ROUTE` dans tout `.ts`/`.tsx`/`.json`/`.mjs` | **zéro** |
| le mot `table` restant dans le code | **aucun qui désigne l'outil** — uniquement « lookup table », `create table` du tutoriel Supabase, et la citation de l'utilisateur sur un *tableau* dans `matches.tsx:7` |
| les 17 renommages de l'annexe 4 | les 7 fichiers de `components/simulation/` et `app/simulation/` et `app/api/simulation/` existent ; `screen.test.tsx:702-707` relit **ses six nouveaux chemins** dans sa propre source, donc la garantie des dix mots interdits suit le déménagement |
| les liens markdown des documents touchés | aucun cassé **par le renommage** — les seuls cassés viennent du déplacement de `Docs/architecture.md` et d'un lien de la story vers `STORY-3.8.4-chaque-ligne-nomme-sa-partie.md`, qui s'appelle en réalité `STORY-3.8.4-chaque-commande-match-nomme-sa-partie.md` *(antérieur à cette passe, jamais relevé)* |
| `MatchOnTable` supprimé | `apps/web/lib/simulation.ts:173` réexporte `MatchListed`, et le commentaire au-dessus **date la disparition** au lieu de l'effacer. `typecheck` ×3 à 0 : rien ne le cherche plus |
| la route, pour de vrai | serveur de développement sur le port **3141** *(jamais 3000)*, `CARD_SIMULATION` sur un dossier temporaire : `GET /simulation` → **200** et la page porte `the simulation` · `GET /table` → **307** vers `/auth/login` · `GET /api/table` → **307** · `POST /api/simulation` avec `start "…"` → **200**, la partie est créée et le plateau revient. Serveur tué, dossier sorti du système, port libre |

## L'annexe 4 et les citations

| Ce que la règle exige | Tenu ? | Preuve |
|---|---|---|
| la décision est **dans la story**, sous un titre qui la nomme | ✅ | `STORY-4.1.3…:900` — *« Annexe 4 — l'adresse, et le mot : `/table` devient `/simulation` — le 2026-10-27 »* |
| les mots de l'utilisateur, **entiers** | ✅ | trois citations, `:904`, `:906`, `:910`. La troisième est **entière**, premier mot compris : *« c'est une erreur de ta part... On ne dit pas table d'abord. … Tu t'es planté partout, tu corriges »* |
| la **date** | ✅ | dans le titre de l'annexe et dans l'encadré de `language.md` |
| **la règle qui en découle**, pas seulement la décision | ✅ | `:916` — *« On simule une partie ; le plateau, lui, se dessine. L'outil s'appelle **la simulation**, en français comme en anglais »*, et `language.md:54-82` la porte avec ses mots interdits, ses deux tables et la raison dans les deux langues |
| ce qui **n'a pas** été récrit est déclaré | ⚠️ | déclaré dans l'annexe 4 *(`:950-952`)*, **pas entièrement** dans `language.md` — constat 3 |

⚠️ **Une coupure, dans le compte rendu seulement** : `HANDOVER-STORY-4.1.3.md:459` et `:531` citent la troisième phrase **sans son premier membre** (*« c'est une erreur de ta part... »*). La story, elle, la donne entière. Je ne le compte pas comme un constat : la règle demande la citation entière **dans la story**, et elle y est.

## Aucune régression — ce que les six passes avaient validé

| Ce qui avait été validé | Toujours vrai ? | Preuve |
|---|---|---|
| **M3** — `delete-position` lancé en sous-processus | ✅ | `scripts/match-command.test.ts` : **22 passés**, dont `:511` *(il efface pour de vrai)* et `:531` *(`../../etc` refusé)* |
| **M10** — la phrase de la liste vide, **dans les deux sens** | ✅ | `screen.test.tsx:337-338` : `getByText(/tapez start dans le champ du bas/)` **et** `queryByText(/ci-dessus/)` à `null`. Les deux assertions sont là |
| **« Sauvesauvegarder »** | ✅ | `grep -rni "sauvesauve"` hors `node_modules` et `.git` : **20 lignes, toutes dans ce rapport et dans le compte rendu**, qui décrivent la faute. **0** ailleurs |
| chaque exemple du mémo est **joué** et non refusé | ✅ | `verbs.test.ts` : 45 passés |
| la garantie des dix mots du jeu absents des composants | ✅ | `screen.test.tsx:702-711`, relue sur les six **nouveaux** chemins |
| `packages/simulation/positions/` intact | ✅ | `22dc932f…` et `f96dd479…`, mêmes empreintes au début et à la fin |
| la partie de l'utilisateur intacte | ✅ | `2026-10-27T07-49-11-053Z`, `match.json` à `a4a33f3c…`, et c'est **la seule** |
| les trois statuts | ✅ | les trois disent `🔨 **EN COURS** — rouverte le 2026-10-27` ; le développeur n'a rien clos |
| la couverture et ses quatre chiffres | ✅ | 3 616 · 2 473 · 583 · 3 083, code 0 |

## Ce qui est bien fait

- **La correction du mineur est la bonne, et elle est démontrée.** Deux tests, deux travaux, et le développeur a lui-même posé la question qui compte — *« l'ancien reste-t-il vert ? »* — avant que je la pose. Les deux mutations donnent ce qu'il annonce, au mot près du message d'erreur.
- **Le renommage est propre dans le code.** Dix-sept noms, sept fichiers déplacés, un test qui relit ses propres chemins, et **zéro** reste dans `.ts`/`.tsx`. La route a été essayée pour de vrai, pas seulement compilée — et je l'ai réessayée : les quatre réponses sont celles qu'il annonce.
- **Un nom a disparu au lieu d'être renommé.** `MatchOnTable` était un doublon de `MatchListed` ; le renommage l'a mis en collision, le compilateur l'a dit, et la réponse a été de **supprimer**, pas de contourner. C'est le bon réflexe, et le commentaire qui reste date la disparition au lieu de l'effacer.
- **L'annexe 4 est le meilleur exemple du dépôt de ce qu'une décision d'utilisateur doit être** : trois citations entières, datées, la règle tirée en une phrase, la table des dix-sept changements, et la liste de ce qui n'a **pas** été récrit avec sa raison.

## Ce que je recommande

1. **Tuer le constat 1 en un mot.** `expect(CAMP_ACTIONS).toBe(ACTIONS)` — l'**identité**, pas l'égalité de valeurs — échoue sur une copie et passe sur l'alias. C'est exactement ce que le titre promet. *(La seconde assertion du même test, elle, a des dents : j'ai renommé `CONSECRATE` en `consecrated` dans le moteur et elle rougit, nommément — « `consecrate` is not an action of the engine ».)*
2. **Finir le renommage dans les trois documents vivants** du constat 2, dont le **titre du compte rendu de cette story**.
3. **Ajouter une ligne à l'encadré de `language.md`** pour les `REVIEW-STORY-*.md`, ou retirer la phrase du compte rendu qui l'y annonce *(constat 3)*.
4. *(hors story)* **Décider du sort de `Docs/architecture.md`** avant qu'il parte en commit : 48 références cassées, dont trois règles du projet.

## Propreté

- **Les trois fichiers mutés sont restaurés octet pour octet**, vérifié par `sha256sum -c` après chaque essai : `scripts/match.ts` → **Réussi**, `packages/simulation/src/verbs.ts` → **Réussi**, `packages/engine/src/match/action.ts` → **Réussi**.
- **Aucune partie laissée.** Le serveur de développement tournait sous `CARD_SIMULATION` sur un dossier temporaire, qui a été sorti du dépôt après l'essai ; `packages/simulation/matches/` ne porte que `2026-10-27T07-49-11-053Z`, même empreinte qu'au début.
- **Le serveur est tué** : plus rien n'écoute sur 3141, et rien n'a jamais écouté sur 3000 de ma main.
- **Rien n'est stagé.** `git diff --cached` était vide au début et l'est à la fin.
- `git status` est **identique** à celui du début de ma passe, aux 78 lignes près — ce rapport est le seul fichier que j'aie écrit.
