# Compte rendu — STORY 4.1.1 · La simulation sur une page

## Statut : ✅ **DONE** — le 2026-10-25, par l'agent de relecture, qui a vérifié les onze corrections une par une *(voir `REVIEW-STORY-4.1.1.md`, troisième passe)*

> ⛔ **Je ne clos pas ma propre story** *(règle posée le 2026-10-25)*. Les trois statuts restent en l'état ; c'est la relecture qui les passe en ✅ DONE si elle constate que c'est mérité.
>
> **L'état final, mesuré après le second passage :** `npm test` **1982 tests · 54 fichiers · 0 échec** · `npm run coverage` **100 %** — 3463 · 2383 · 540 · 2965 · les trois `typecheck` à **0** · `lint` propre · `check-cards` propre · `build` compile, `/table` et `/api/table` en **ƒ**.

## En une phrase

**La simulation n'a plus qu'un dossier — `packages/simulation/` — et une page `/table` y joue avec les mêmes verbes que le terminal, sur les mêmes fichiers.**

---

## Les mesures

| La commande | Ce qu'elle a répondu |
|---|---|
| `npm test` | **1982 tests · 54 fichiers · 0 échec** *(1913 · 46 avant la story ; 1971 avant la relecture ; 1979 après son premier passage)* |
| `npm run coverage` | **100 %** — 3463 instructions · 2383 branches · 540 fonctions · 2965 lignes |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` | **0 erreur** chacune |
| `npm run lint` | propre |
| `npm run check-cards` | aucun problème, 7 cartes |
| `npm run build` | compile ; `/table` et `/api/table` sont **dynamiques** (ƒ), comme voulu |

---

## Les fichiers livrés

### Le paquet neuf

| Fichier | Ce qu'il fait |
|---|---|
| `packages/simulation/package.json` | `@card/simulation` |
| `src/home.ts` | **OÙ sont les fichiers, et le nom qu'on en imprime** — le cœur de la story |
| `src/on-disk.ts` | **le disque lu et écrit, une seule fois** pour les trois appelants |
| `src/index.ts` | ce que le paquet expose |
| `src/saved-match.ts` · `board-views.ts` · `actions.ts` | **déplacés** de `scripts/`, par `git mv` |
| `cards.json` · `positions/` · `matches/` | **déplacés** de la racine |

### La page

| Fichier | Ce qu'il fait |
|---|---|
| `apps/web/lib/table.ts` | ce qu'elle calcule : répondre à une ligne, garder — **mesuré** |
| `apps/web/lib/table-path.ts` | ce qui passe le proxy sans compte — **mesuré** |
| `apps/web/app/api/table/route.ts` | la frontière : lit le corps, appelle, rend |
| `apps/web/app/table/page.tsx` | la page, non pré-fabriquée |
| `apps/web/components/table-of-play.tsx` | les cinq morceaux |
| `apps/web/proxy.ts` | la table passe sans session |
| `apps/web/next.config.ts` | `@card/simulation` transpilé · `CARD_SIMULATION_PACKAGE` |

### Les tests

| Fichier | Combien | Ce qu'il tient |
|---|---|---|
| `packages/simulation/src/home.test.ts` | **10** *(neuf)* | les chemins sont ancrés · le détour · la retombée sur le paquet · le nom imprimé · **et la ligne qu'un bundle lit** |
| `packages/simulation/src/on-disk.test.ts` | **13** *(neuf)* | lire et écrire les parties, les curseurs, les positions |
| `scripts/match-command.test.ts` | **14** *(9 déplacés + 5 neufs)* | la commande pour de vrai, et les règles neuves |
| `scripts/show-board-command.test.ts` | **4** *(déplacés)* | le point d'entrée de `show-board` |
| `scripts/measured.test.ts` | **4** *(neuf)* | le déménagement n'a rien sorti de la mesure |
| `apps/web/lib/__tests__/table.test.ts` | **16** *(neuf)* | chaque verbe · **la comparaison mot pour mot avec `answer()`** · **une partie du terminal reprise par la page** |
| `apps/web/lib/__tests__/table-path.test.ts` | **3** *(neuf)* | ce qui passe sans compte, **et ce qui commence seulement par les mêmes mots** |
| `apps/web/components/__tests__/table-of-play.test.tsx` | **15** *(neuf)* | les trois choses que la page ajoute, **et qu'elle ne nomme aucun mot du jeu** |

---

## Les règles neuves, et ce qui les tient

**Le test d'abord, la vérification à la main ensuite** — et chaque règle a été éprouvée **en cassant sa ligne**.

| La ligne cassée | Tests rouges | Lesquels |
|---|---|---|
| `simulationHome()` n'est plus ancré sur le paquet (`?? '.'`) | **7** | `home.test.ts` ×2, `saved-match.test.ts`, `replay.test.ts`, `documented-errors.test.ts` ×3 |
| le dossier détourné ne passe plus devant le paquet | **5** | `home.test.ts`, `match-command.test.ts`, `on-disk.test.ts` ×2, `table.test.ts` |
| le nom imprimé devient le chemin brut | **10** | `home.test.ts`, `saved-match.test.ts` ×3, `match-command.test.ts`, `replay.test.ts`, `documented-errors.test.ts` ×4 |

| **`process.env.CARD_SIMULATION_PACKAGE` → `process.env[UNE_CONSTANTE]`** | **1** | `home.test.ts` *« reads the variable written out in full, so Next can replace it »* |
| `isTheTable` repasse à `startsWith('/api/table')` | **1** | `table-path.test.ts` *« do not include a path that merely begins with the same words »* |
| un mot du jeu revient dans une invite de la page | **1** | `table-of-play.test.tsx` *« names no camp, no phase and no action of the engine »* |

**Ce sont des tests qui s'en aperçoivent, pas le compilateur** — les six mutations compilent, `tsc` reste vert sur chacune.

⚠️ **Le chiffre de la deuxième ligne était faux dans la première version de ce compte rendu** : j'avais écrit **2**, et la relecture en a mesuré **5**. La mesure avait été prise **avant** que j'écrive `on-disk.test.ts` et `table.test.ts`, et je ne l'ai pas rejouée à la fin. C'est la règle du dépôt, et je ne l'ai pas suivie : *« Les mesures d'un compte rendu se prennent en dernier, après la dernière modification. »*

---

## Ce que j'ai vérifié moi-même, et comment

### Une partie entière jouée dans le navigateur, jusqu'au mat

`npm run dev` sur un dossier de simulation temporaire, page `/table`, cinq lignes tapées dans le champ :

```
lower consecrate:white · lower endTurn · upper consecrate:white · upper face:h1:w · upper endTurn
→ lower is checkmated — in check, nowhere to go
→ over — upper wins by checkmate
```

Le compteur de la liste est monté 0 → 1 → … → 5, le plateau s'est redessiné **en place** à chaque ligne, et **aucun message dans la console** (ni erreur ni avertissement).

### Et le terminal rejoue la partie du navigateur

```bash
npm run replay -- --from <la partie du navigateur>   → replaying … — 5 moves
npm run replay -- full <la partie>                   → full-replay.log — 5 moves, 163 lines
```

### La règle du dossier, à la main

Partie créée depuis un dossier A, coup joué depuis un dossier B, **même `CARD_SIMULATION`** : le journal porte le coup, et **A comme B sont restés vides**.

### Les trois commandes, depuis la racine

`npm run match -- <partie> show board`, `npm run show-board -- numbers`, `npm run replay -- show board` : identiques à avant.

---

## Les écarts par rapport à la story

### 1. 🟠 Le disque est lu **dans le paquet**, pas dans chaque appelant

La story disait : *« Le `Context` injecté ne disparaît pas. Le paquet dit **où** sont les fichiers ; ce sont le point d'entrée et la route web qui les **lisent**. »*

Écrit comme ça, **les mêmes vingt lignes existaient deux fois** — dans `scripts/match.ts` et dans la route web. C'est exactement la divergence que la décision de la story interdit : *« Pas de sources discordantes et pas de risques de deltas entre 2 dossiers qui font la même chose. »*

Donc `src/on-disk.ts` fabrique le contexte, et les trois appelants s'en servent. **Le contexte reste injecté** : `answer(args, context)` n'a pas changé d'un caractère, et chaque test lui donne le sien. Les points d'entrée sont passés de **51 et 58 lignes à 36 et 29**.

### 2. 🟠 Une seconde variable : `CARD_SIMULATION_PACKAGE`

**`import.meta.dirname` vaut `undefined` dans un paquet compilé par Next.** Trouvé en ouvrant la page, pas autrement : `/table` rendait une **500**, *« The "path" argument must be of type string. Received undefined »*. Le code est empaqueté, et le chemin de son fichier source n'existe plus à l'exécution.

C'est donc l'application qui le dit, dans son `next.config.ts` — le même `import.meta.dirname` qui y lit déjà la version. La lecture est écrite **en entier** (`process.env.CARD_SIMULATION_PACKAGE`), parce que Next remplace le texte au build et qu'une clé calculée ne serait pas remplacée.

⚠️ **Ce n'est pas `CARD_SIMULATION`**, qui est le détour et se lit à l'exécution. Deux variables, deux métiers, et c'est écrit dans `home.ts`.

### 3. 🟡 La table passe le proxy sans compte

Non prévu par la story. Le modèle Supabase renvoie vers `/auth/login` **tout** ce qui n'est ni `/`, ni `/login`, ni `/auth` : `/table` rendait un **307**. La décision est dans `lib/table-path.ts`, qui est mesuré ; `proxy.ts` ne fait que l'appeler. **Le fichier du modèle n'est pas touché**, donc il reste hors mesure comme la configuration l'exige.

### 4. 🟡 Deux fichiers de tests neufs dans `scripts/`

La story disait que les tests en sous-processus restent dans `scripts/`. Les blocs `describe('the command itself')` ont donc été **extraits** de `saved-match.test.ts` et `board-views.test.ts` vers `scripts/match-command.test.ts` et `scripts/show-board-command.test.ts`.

### 5. 🟡 Deux branches mortes retirées plutôt que couvertes

- `table.ts` : `error instanceof Error ? … : …` — tout ce qui est jeté est une `Error`, donc la seconde branche était inatteignable. Et `String(error)` ne convenait pas : il rendrait *« Error: there is no match called… »* là où la commande imprime le message nu.
- `on-disk.ts` : `if (!existsSync(positionsAt())) return []` — `positions/` est commité dans le paquet et la retombée y mène toujours.

### 6 bis. 🟡 Le test de `coverage-summary.json` a été remplacé — **écart non déclaré à l'origine**

La story demandait un test où *« `coverage-summary.json` nomme les trois fichiers à leur nouveau chemin »*. `scripts/measured.test.ts` lit **`vitest.config.ts` en texte** à la place, parce que `coverage-summary.json` n'existe qu'après `npm run coverage` : un test qui en dépend passerait trivialement le reste du temps.

**Le choix est défendable, mais je ne l'avais pas déclaré** — c'est le constat 8 de la relecture, et il avait raison : l'en-tête du test l'expliquait, la liste des écarts de ce compte rendu l'ignorait. La vérification par le résumé a été faite à la main, par la relecture **et** par moi : les trois fichiers y sont, à leur nouveau chemin, à 100 %.

### 7. 🟡 Le repère du test « la liste de cartes est un choix libre » a été resserré

Il cherchait `cardsInPlayAt(` dans les sources des tests. `home.test.ts` emploie ce chemin **sans lire la liste**, donc le repère est devenu `readFileSync(cardsInPlayAt(` — lire le contenu, pas nommer le chemin.

### 8. 🟡 La partie de l'utilisateur a été déménagée, pas perdue

`matches/2026-10-21T15-58-46-707Z` est maintenant dans `packages/simulation/matches/`. Vérifié : `npm run match -- 2026-10-21T15-58-46-707Z show board` l'affiche intacte.

---

## Ce sur quoi je demande au relecteur d'insister

1. ~~**`CARD_SIMULATION_PACKAGE` est le point faible, et je le sais.**~~ **Réglé, et j'avais tort de dire que c'était intenable.**

   Je disais *« je n'ai pas trouvé comment tenir ça par un test sans lancer un vrai build »*. Le dépôt avait déjà le patron sous mon nez : `game.test.ts` lit `next.config.ts` **en texte** pour la version. `home.test.ts` fait pareil, en trois tests — la lecture écrite en entier, le nom que l'application pose, et le fait que l'autre variable reste une lecture à l'exécution. Et `PACKAGE_VARIABLE`, exportée et lue par personne, est **supprimée** : c'était l'appât.

   **Mesuré** : la faute refaite donne **1 test rouge nommément**, et `tsc` reste vert.

2. ~~**Le nom imprimé devient absolu sur le web.**~~ **Corrigé, et j'avais tort une seconde fois.**

   J'avais écarté ce constat en écrivant que la troisième branche *« ne serait atteignable par aucun test : il faudrait changer le dossier courant, ce que vitest ne permet pas dans ses workers »*. **C'est faux, et mesuré faux** : `process.chdir()` marche dans ce dépôt — vitest 4 fourche ses workers. Le relecteur l'a posé à vitest ; moi, je ne l'avais pas essayé.

   Donc la branche est écrite. `named()` a maintenant **deux recours** : le dossier courant s'il contient le chemin, sinon le dépôt. La page imprime `packages/simulation/matches`, **mot pour mot ce que le terminal imprime** — les deux comparés le 2026-10-25 sur la même ligne (`no-such-match show board`).

3. **Le journal répète le plateau à chaque ligne.** *(Non traité : rien ne dit que c'est un défaut.)* C'est fidèle au terminal — `answer()` rend toujours le plateau — mais sur une page qui garde tout, ça fait beaucoup. Je n'ai rien coupé : couper serait réécrire ce que la commande rend, et la story l'interdit. À trancher par l'utilisateur, pas par moi.

4. **`matchesOnDisk()` trie par nom.** Les noms sont des dates ISO, donc l'ordre est chronologique — mais c'est un tri de chaînes, pas de dates. Un nom dérivé (`…-2`) se range après son origine, ce qui est voulu. Je n'ai pas de test qui dise *pourquoi* c'est correct.

5. **Je n'ai pas vérifié la page dans un vrai `npm run build && npm run start`**, seulement en développement et au build. Le remplacement de la variable au build est justement ce qui diffère entre les deux.

---

## Ce qui n'a pas été fait

- **Cliquer sur une case** — c'est la story 4.3, et la story le dit.
- **Le vrai plateau** — stories 4.3 à 4.5.
- **Le déploiement de la page** : elle ne marche qu'en local, et c'est le choix de l'utilisateur du 2026-10-25.
- **`Docs/commandes/show-board.md`** emploie encore `king`, `queen` et `pike` 106 fois. C'est un chantier déclaré à part dans `doc-du-moteur.md`, pas un oubli de cette story.

## Pas de changement de version

La story le pose : *« C'est un outil de développement : rien de ce que voit un joueur en partie ne change. »* Même raisonnement que `match` et `replay`, qui n'ont jamais bumpé. **La page `/table` est dans `apps/web`, mais elle n'est pas le jeu** — la page de jeu, `/`, n'a pas bougé d'une ligne.


---

# Ce que la relecture a trouvé, et ce que j'en ai fait

> `REVIEW-STORY-4.1.1.md`, le 2026-10-25 : ⚠️ **CONFORME AVEC RÉSERVES** — 1 bloquant, 5 majeurs, 5 mineurs. **Aucun écarté.**

| # | Le constat | Ce que j'ai fait |
|---|---|---|
| 1 🔴 | trois chemins morts dans `Docs/` — le critère de fin disait *« chaque chemin cité dans `Docs/` est le bon »* | les trois corrigés : `PRD.md:968`, `commandes/match.md:427`, `commandes/show-board.md:1378`. Un `grep` sur tout `Docs/` ne trouve plus un seul `scripts/saved-match`, `scripts/board-views.ts`, `scripts/actions.ts` ni `simulation/positions` hors du paquet |
| 2 🟠 | `apps/web` importait `@card/simulation` **sans le déclarer** | déclaré dans `apps/web/package.json`, à côté des trois autres. `npm install` rejoué |
| 3 🟠 | le point faible **était tenable**, et `PACKAGE_VARIABLE` était l'appât | **trois tests** dans `home.test.ts`, qui lisent `home.ts` et `next.config.ts` **en texte** — le patron que `game.test.ts` employait déjà. `PACKAGE_VARIABLE` **supprimée**. La faute refaite : **1 rouge nommé**, `tsc` vert |
| 4 🟠 | `startsWith('/api/table')` laissait passer `/api/tablecloth` et `/api/table-admin` **sans session** | `isTheTable` est passée à **deux égalités**. Un test de plus, cinq chemins — la mutation `startsWith` donne **1 rouge nommé** |
| 5 🟠 | un test dont le titre disait *« are nothing at all »* et dont l'assertion disait l'inverse | **renommé** *« fall back to the package even when the diverted folder does not exist »* — il dit ce qu'il fait, et le commentaire dit pourquoi la liste vide **ne peut pas** être éprouvée |
| 6 🟠 | deux tests de la story absents, et l'en-tête de `table.test.ts` annonçait une comparaison qu'il ne faisait pas | **les deux écrits.** (a) la **même suite de six lignes** jouée par `play()` et par `answer()`, textes comparés à l'égalité, identifiants effacés ; (b) une partie commencée par `scripts/match.ts` **en sous-processus**, listée par la page, puis menée au mat par elle. **L'en-tête est corrigé** : il n'annonce plus la comparaison que là où elle est |
| 7 🟡 | le chiffre de la deuxième mutation : **2** annoncé, **5** mesuré | corrigé, et **rejoué** : 5, avec les mêmes fichiers que la relecture. La cause est dite plus haut — mesure prise trop tôt, pas rejouée à la fin |
| 8 🟡 | le remplacement du test de `coverage-summary.json` n'était pas déclaré | déclaré, écart **6 bis** ci-dessus |
| 9 🟡 | trois chemins périmés dans les règles | `build-test-dev-commands.md` : les deux fichiers de preuve renommés, `packages/simulation/src/` à la place de `scripts/board-views.ts`, et le seuil dit maintenant `apps/web/lib/`. `version-bump.md` : `packages/simulation/` au lieu de `simulation/`, **plus une ligne neuve** qui dit que la table de jeu ne bumpe pas malgré `apps/web/` |
| 10 🟡 | les deux invites de saisie nommaient des camps et des actions | réécrites sans un mot du jeu, et **le critère est devenu un test** : la source du composant est lue, commentaires retirés, et dix mots du moteur y sont interdits. La mutation donne **1 rouge nommé** |
| 11 🟡 | le chemin affiché est absolu sur le web | **traité au second passage**, après que le relecteur a mesuré que **ma raison de l'écarter était fausse** — `process.chdir()` marche sous vitest ici. `named()` prend **deux recours** : le dossier courant, sinon le dépôt. Trois tests neufs, et la page imprime désormais le même mot que le terminal. Détail ci-dessous |

## Le second passage de relecture — le constat 11, et ce qu'il a entraîné

> Le relecteur n'a **pas** demandé la branche : il refusait que le constat soit écarté sur un motif inexact. *« C'est la deuxième fois dans la même story qu'un "aucun test ne pourrait tenir ça" est affirmé sans avoir été essayé. »* Il offrait de réécrire le motif. **J'ai écrit la branche** : une raison fausse se remplace mal par une raison vraie quand la chose était faisable depuis le début.

**Ce que `named()` fait maintenant** — `packages/simulation/src/home.ts` :

| D'où ça parle | Ce qui est imprimé |
|---|---|
| la commande, lancée du dépôt | `packages/simulation/matches` |
| la commande, lancée du paquet | `matches` |
| **la page web**, servie depuis `apps/web` | `packages/simulation/matches` ← **ce qui était absolu** |
| un dossier détourné hors du dépôt | `matches` |
| un dossier quelconque hors du dépôt | le chemin entier |

**Et en cherchant la mutation, j'ai trouvé un trou que personne n'avait relevé** : l'**ordre** des deux recours n'était tenu par rien. Mon premier test se plaçait dans un dossier temporaire **hors** du dépôt, où un seul des deux peut répondre — les intervertir n'y change rien. Le test est réécrit pour se placer **dans le paquet**, où les deux répondent et où leurs réponses diffèrent (`matches` contre `packages/simulation/matches`).

**Le constat qu'il signalait sans en faire une réserve est le même défaut, et il est corrigé.** Dans `home.test.ts`, `expect(SOURCE).toContain('process.env.CARD_SIMULATION_PACKAGE')` se satisfaisait de la **phrase** de `home.ts` qui explique cette fragilité — ligne 52, un commentaire. Les trois assertions de texte retirent maintenant les commentaires avant de chercher. C'est la forme *« une assertion qui regarde à côté »* de `.claude/rules/build-test-dev-commands.md`, dans un test écrit **pour** cette relecture.

**Les quatre mutations du second passage**, chacune rejouée après la dernière modification :

| La faute refaite | Rouges | Qui s'en aperçoit |
|---|---|---|
| le recours au dépôt retiré | **1**, nommé | `home.test.ts` > *« is written from the repository when the command speaks from somewhere else inside it »* |
| les deux recours intervertis | **1**, nommé | `home.test.ts` > *« prefers the folder the command was launched from, when both can answer »* |
| la lecture de `CARD_SIMULATION_PACKAGE` supprimée, **avec** le retrait des commentaires | **1**, nommé | `home.test.ts` > *« reads the variable written out in full, so Next can replace it »* |
| **la même suppression, sans** le retrait des commentaires | **0** | personne — et c'est la preuve que l'assertion mentait |

Les deux dernières lignes sont la même mutation. C'est leur écart qui montre ce que le retrait des commentaires rapporte.

**Vérifié à la main, après les tests** : serveur de développement sur le port 3100, `/table` en **200**, `grep -c '/home/ravayak'` sur la page → **0**, et la même ligne jouée des deux côtés rend la même phrase :

```
there is no match called no-such-match: look in packages/simulation/matches/
```

Le serveur est arrêté, et `packages/simulation/matches/` ne contient que la partie du 21 octobre.

## Ce que cette relecture a appris au projet

**Un doute honnête n'est pas une dispense.** J'ai écrit *« je n'ai pas trouvé comment tenir ça par un test »* sur la ligne la plus fragile de la story — et la parade était **dans le dépôt, dans le fichier d'à côté**, employée depuis la veille pour le numéro de version. Déclarer un point faible ne le tient pas ; le relecteur a eu raison de retourner mon propre doute contre moi.

**Et une mesure prise trop tôt est une mesure fausse.** Le chiffre 2 au lieu de 5 ne vient pas d'une erreur de comptage : il vient d'avoir mesuré avant d'avoir fini d'écrire. La règle le disait déjà, en toutes lettres.

**Enfin : un motif d'écartement se mesure comme une mesure.** Deux fois dans cette story j'ai écrit qu'une chose ne pouvait pas être tenue par un test, et **les deux fois c'était faux** — la première parce que le patron existait déjà dans le dépôt, la seconde parce que `process.chdir()` marche et que je ne l'avais pas essayé. Ce qui fait la faute n'est pas de se tromper : c'est d'écrire *« impossible »* à l'endroit où une commande de dix secondes aurait répondu. Un défaut écarté ne coûte rien à l'écrire ; **la raison de l'écarter, elle, est une affirmation comme une autre, et elle se vérifie.**

---

## La recette manuelle du 2026-10-25 — **après la clôture**

> Demandée par l'utilisateur avant de committer : *« maintenant avant de refermer et stage et commit : recette manuelle »*.
> **Les trois statuts ne bougent pas** : ils appartiennent à la relecture. Cette section est le compte rendu de ce que la recette a trouvé.

**Jouée dans un dossier détourné** (`CARD_SIMULATION=$(mktemp -d)`), des deux côtés à la fois — ce qui vérifie du même coup que la variable marche pour la commande **et** pour le serveur.

### Ce qui a marché, et comment je l'ai vu

| Ce qui a été essayé | Ce qui s'est passé |
|---|---|
| `start-from sample-game` au terminal | la position est lue **dans le paquet** (`packages/simulation/positions/…`), la partie écrite **dans le détour** |
| la page ouverte sur le même dossier | elle liste la partie du terminal, et les deux situations commitées |
| une ligne tapée sur la page | la forme **courte** suffit : la page met l'identifiant devant |
| une ligne de syntaxe fausse | la page imprime le message et **ne l'enregistre pas** — le journal du disque ne porte que les lignes acceptées |
| flèche haut | reprend la ligne précédente |
| `endTurn` au terminal, sur la partie que la page a avancée | accepté — **les deux côtés sur les mêmes fichiers**, dans les deux sens |
| `/table` sans cookie | **200**, aucune redirection |
| `/api/tablecloth` sans cookie | **307** vers la connexion — le constat 4 tient contre un vrai serveur |

### ⛔ Ce qu'elle a trouvé, et que rien d'autre ne pouvait trouver

**Les verbes du rejeu étaient inatteignables depuis la page.** Tapé dans le navigateur avec une partie ouverte, `replay --from <partie>` partait comme `<partie> replay --from <partie>` et répondait *« not a side: replay (expected lower or upper) »*. La story promet *« les mêmes verbes que `match` et `replay` »* : la moitié ne marchait pas.

**Pourquoi aucun test ne le voyait.** `typeIt` passait `true` en dur — *« mets l'identifiant devant »*. Les deux verbes qui créent une partie y échappaient **parce qu'ils passent par les boutons**, qui disaient déjà `false` à la main. Les tests du serveur appellent `play()` avec les mots **déjà construits** ; le seul endroit où une ligne **tapée** devient des mots est le composant, et aucun test n'y faisait passer une ligne sans identifiant.

**Corrigé** par un module de plus, `apps/web/lib/table-line.ts` : il porte les trois verbes et répond à une seule question — *cette ligne prend-elle l'identifiant de la partie ouverte ?* Il **n'importe rien**, donc le composant peut le lire ; et `lib/table.ts` lit **ces** constantes au lieu des siennes, pour que les deux moitiés ne puissent pas se contredire. Même coupe que `lib/table-path.ts` pour le proxy.

**La faute refaite — `send(typed, true)` — donne 6 rouges nommés**, tous dans `table-of-play.test.tsx` : la ligne de rejeu, les quatre autres verbes du rejeu, et `start-from` tapé plutôt que cliqué. `tsc` reste vert.

### Deux petites choses relevées au passage, corrigées aussi

| Ce qui n'allait pas | Ce qui est fait |
|---|---|
| la liste affichait **« 1 lines »** | le singulier, et **un test** le tient (`OPENING` porte une partie d'une ligne) |
| la console signalait *« A form field element should have an id or name attribute »* ×2 | les deux champs portent un `name`. Console relue : il ne reste que les deux messages du mode développement |

### Une chose signalée, qui ne vient pas de cette story

`npm run replay -- full <partie>` imprime **deux nombres différents côte à côte** : *« 3 moves »* pour le `.log`, *« 4 moves »* pour le `.json`. Les deux fichiers portent la même partie — le `.json` compte **l'installation** comme coup 0. Ça vient de la story 3.8.3, pas de la 4.1.1, et je n'y ai pas touché.

### Mesuré après la dernière modification

| Commande | Résultat |
|---|---|
| `npm test` | **1994 tests · 55 fichiers · 0 échec** *(1982 · 54 avant la recette)* |
| `npm run coverage` | **100 %** — 3470 instructions · 2385 branches · 543 fonctions · 2971 lignes |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` | **0** chacun |
| `npm run lint` · `npm run check-cards` | propres |
| `npm run build` | compile, `/table` et `/api/table` en **ƒ** |

⚠️ **Et une erreur de plus, attrapée par le compilateur et non par un test** : `asked[0][0]` dans un test neuf ne passait pas en mode strict. Corrigé en `asked[0]?.[0]`. C'est la distinction que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) demande de dire : **qui s'en aperçoit**.

---

## Le second défaut de la recette — **une position ne pouvait pas être tapée**

> Trouvé par l'utilisateur le 2026-10-25, dans son navigateur, après la première recette. Par les **deux** chemins : la ligne du bas, et le champ `+ empty`.

### Ce qu'il voyait

```
> start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"
not a side: e8:mage@upper/hero:mage" (expected lower or upper)
```

### La cause

**Une position porte plusieurs pièces séparées par des espaces.** Au terminal, c'est le **shell** qui tient les guillemets ensemble : la commande reçoit deux arguments, `start` et la position entière. La page, elle, coupait la ligne sur les blancs et ne connaissait pas les guillemets — la seconde pièce arrivait donc en troisième position, là où `started()` lit le **camp qui ouvre** (`packages/simulation/src/saved-match.ts`, `start "<position>" [opening camp]`).

**Et `+ empty` faisait la même chose** : il collait `start ` devant le champ et renvoyait le tout dans la même découpe.

**Conséquence : `start` était inatteignable depuis la page**, par les deux chemins. Seul `start-from` marchait, parce qu'un nom de position ne porte pas d'espace.

### Pourquoi aucun test ne le voyait

| Le test | Pourquoi il passait |
|---|---|
| `begins an empty one from a position typed by hand` | sa position tient en **une** pièce — `d1:king@lower/move-1/hero` — donc elle n'a **pas d'espace**, donc la découpe ne pouvait pas la casser. Une partie à une seule pièce n'existe pas |
| tous ceux du serveur | ils appellent `play()` avec les mots **déjà construits**, jamais la ligne telle qu'un joueur la tape |

C'est exactement la forme décrite dans [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) — *« une assertion qui regarde à côté »* : l'exemple choisi ne pouvait pas faire échouer le test.

### Ce qui a été corrigé

| Fichier | Ce qui change |
|---|---|
| `apps/web/lib/table-line.ts` | `wordsOf` coupe **comme un shell** : les guillemets, simples ou doubles, tiennent leurs espaces ensemble. Nouveau `unquoted()`, qui retire une paire de guillemets et laisse tout le reste |
| `apps/web/components/table-of-play.tsx` | `beginHere()` envoie le champ `+ empty` **en un seul mot**, sans le recouper ; `send()` prend des mots déjà faits en troisième argument. Le champ vide part seul, pour que la commande dise elle-même ce qu'elle attend |
| `Docs/commandes/table.md` | la ligne `start` dans la table des équivalences, et les deux paragraphes sur les guillemets |

### Ce qui tient la correction — **les mutations, par leur nom**

| La ligne cassée | Tests rouges |
|---|---|
| `wordsOf` recoupe sur les blancs, comme avant | **4** — `stays one word, spaces and all` · `is one word between simple quotes too…` · `leaves what follows it outside the quotes` · `keeps a quoted position in one piece` |
| le champ `+ empty` est recoupé avant d'être envoyé | **2** — `sends a position of several pieces as one single word` · `takes a position pasted with the quotes of the example` |
| `unquoted` ne retire rien | **6**, dont `are taken off, both kinds` |
| le champ vide envoie un mot vide | **1** — `sends the verb alone when the field is empty` |

### Les mesures, après

| Commande | Résultat |
|---|---|
| `npm test` | **2004** tests · 55 fichiers · 0 échec *(1994 avant)* |
| `npm run coverage` | **100 %** — 3474 instructions · 2393 branches · 543 fonctions · 2974 lignes |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` | 0 erreur |
| `npm run lint` | propre |

**Aucun statut n'a été touché.**
