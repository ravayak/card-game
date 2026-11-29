# Review — STORY 4.1.2 : Le plateau que l'écran dessine

*Relu le 2026-11-28, relu une seconde fois et close le 2026-11-29.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-11-29

Les **cinq** constats de la première passe sont traités, et chacun est **vérifié contre
le code**, pas contre le résumé du développeur. Le majeur était une affirmation fausse
livrée dans un commentaire de code — *« le type `Terrain` ne déclare pas `owner` »* — ;
le test lit maintenant **les deux** valeurs, l'union resserrée par un `if`, et j'ai
prouvé par mutation que l'assertion resserrée **s'exécute vraiment** et qu'elle bite.
Le constat qui portait la vraie valeur est fermé lui aussi : `drawMatch`, le seul
plateau qu'un humain lit aujourd'hui, a désormais son test — **1 rouge nommé** quand on
casse sa ligne, contre **0 sur 2492** avant. Mesures avant / après : 2489 tests et
**0 rouge** aux deux mutations · 2493 tests, **3 rouges** à l'une et **1 rouge** à
l'autre, 100 % de couverture inchangée.

**Il reste un 🟡 résiduel, non bloquant** : la **liste** des stories de l'epic porte
toujours 4.1.2 *(⏳ à valider)* — ligne 101. Elle est déjà en retard de la même façon
pour 4.1.5 et 4.1.6, toutes deux ✅ DONE : c'est le retard de cette liste, pas un défaut
de ce lot. Ce qui appartenait à la story — la **section des deux dettes** — est, lui,
exact.

> ⚠️ **Et une alerte qui ne vient pas de la story** : `npm run build` a **modifié le
> dépôt tout seul** pendant cette relecture — il a monté Next de `^16.4.2` à `^16.4.6`,
> réécrit `package-lock.json` et installé la version. J'ai tout remis en état. Le détail
> est en bas de ce rapport ; c'est une décision qui appartient à l'utilisateur et elle
> est posée.

---

## Verdict : ✅ CONFORME

Les quatre critères de fin sont tenus et mesurés, les cinq constats sont traités sans
qu'aucun soit écarté, et la correction qui comptait le plus — tenir le plateau **là où
il se lit** — a été ajoutée hors story, mesurée, et consignée dans l'epic.

## Les mesures

Toutes relancées moi-même, à la passe de clôture du 2026-11-29.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **68 fichiers · 2493 tests · 0 échec** |
| `npm run coverage` | **100 %** — statements 4189/4189 · branches 2914/2914 · functions 722/722 · lines 3554/3554 |
| `npm run typecheck` *(inclut `:web`)* | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run lint` | **0** |
| `npm run build` | ✓ **au second essai** ; le premier s'arrête sur le `SecurityFatalError` de Next.js, **et le second monte Next tout seul** — voir l'encadré final |
| `npm run check-cards` | `no problem in 38 cards` |

**`2493 − 2489 = 4` tests neufs**, ce que le compte rendu annonce. `game.ts` est bien
dans la mesure *(24/24 lignes, 11/11 fonctions au `coverage-summary.json`)*, et aucune
décision n'a migré vers un composant : `boardInForce`, `match.board` et `shownBoard`
n'apparaissent dans aucun `.tsx`.

### Les mutations de la passe de clôture

Chaque fichier muté remis à l'identique, **vérifié par `sha256sum -c`** — quatre
fichiers, « Réussi » à chaque fois ; `git status` final identique au lot.

| # | Ce que j'ai cassé | Rouges | Lesquels, nommément |
|---|---|---|---|
| A | `game.ts:208` — `boardInForce(match)` → `match.board` dans `shownBoard` | **3** sur 2493 | *« folds a Priest's blessing onto the piece beside him… »* · *« closes an occupied fortress on the screen's board… »* · *« never reaches for the printed board anywhere in game.ts »* |
| B | `saved-match.ts:552` — **la seule ligne qui dessine**, `boardInForce(match)` → `match.board` | **1** sur 2493 | *« the grid itself draws a taken fortress as closed, which the printed board does not say »* |
| C | la même ligne, avec `saved-match.test.ts` **remis à `HEAD`** | **0** sur 2492 | — |
| D | `game.test.ts` — `expect(taken.owner).toBe('lower')` → `'upper'` | **1** | *« closes an occupied fortress… »* |

**A** : les trois rouges tiennent toujours après que le test de la forteresse a changé
de forme, et **aucun n'est devenu redondant** — trois tests distincts, trois règles
distinctes *(la bénédiction, la forteresse, le contournement du fichier)*.

**B** est plus sévère que la mutation du développeur : il a cassé les **deux** appels du
fichier, dont celui de `squaresFor` *(ligne 709)*, qui ne dessine rien. **Je n'ai cassé
que la ligne du dessin**, et le rouge est toujours là, nommé. Le test tient donc bien
**le dessin**, pas un effet de bord d'ailleurs.

**C** confirme au chiffre près son *« 0 rouge sur 2492 »* : avant ce test, la ligne que
`/simulation` et `npm run match` impriment n'était tenue par rien.

**D** répond à la question que la clôture pose sur le `if` : l'assertion resserrée
**s'exécute** et **bite**. Le `if` ne cache donc rien, et la phrase du commentaire —
*« l'assertion du discriminant est juste au-dessus et ferait échouer le test avant
lui »* — est vraie : si le plateau rendu était l'imprimé, `expect(taken?.blocksMovement)
.toBe(BLOCKS_ENEMIES)` casse avant qu'on entre dans le `if` *(c'est le rouge de la
mutation A)*.

## Les cinq constats, un par un, vérifiés contre le code

| # | Constat de la première passe | Traité ? | Ce que j'ai vérifié |
|---|---|---|---|
| 1 | 🟠 **La raison de l'écart était fausse** : le commentaire du test et le compte rendu disaient que `Terrain` ne déclare pas `owner` | ✅ | `game.test.ts:168-181` lit maintenant **les deux** : `expect(taken?.blocksMovement).toBe(BLOCKS_ENEMIES)` puis, l'union resserrée, `expect(taken.owner).toBe('lower')`. Le commentaire dit la vérité **et nomme sa propre faute** : *« le `TS2339` de ma première version venait de l'union non resserrée, pas d'un champ absent — j'avais écrit le contraire ici, sans l'avoir vérifié »*. Le compte rendu retire l'affirmation et cite le type en entier. La forme employée est bien celle du dépôt *(`board/notation.ts:694`)*. Et `packages/engine` n'a **toujours aucune ligne de diff** : le type du moteur n'a pas été élargi. **Prouvé par la mutation D** |
| 2 | 🟡 L'epic disait ✅ *« fermée »* et, quatre lignes plus bas au présent, *« aucun test ne pourrait le voir aujourd'hui »* | ✅ | La contradiction est **levée, pas déplacée** : `git diff` montre la phrase récrite au passé — *« Le défaut, tel qu'il était »* — suivie d'un tableau *« Ce qui le tient maintenant »*, deux lignes, avec les rouges avant et après. J'ai relu les lignes 116-132 en entier : aucune phrase n'y affirme plus le contraire d'une autre |
| 3 | 🟡 Le même choix, **non tenu**, dans `drawMatch` — le seul plateau qu'un humain lit *(0 rouge mesuré)* | ✅ | `saved-match.test.ts:599-622`, *« draws a taken fortress as closed… »*. **Le test porte son cas témoin** : la forteresse **vide** imprime *« a fortress, nobody is struck here »* et **pas** *« stops enemies »* ; la forteresse **prise** imprime *« a fortress, stops enemies »*. J'ai remonté la chaîne : ce mot sort de `groundWords(ground)` *(`saved-match.ts:598`)*, qui lit `ground.blocksMovement` du plateau que `drawMatch` a construit à la ligne 552 — donc l'assertion nomme bien **la grandeur que la règle change**, et ne regarde pas à côté. Mutations **B** et **C** à l'appui. L'epic porte la limite noir sur blanc |
| 4 | 🟡 Trois assertions ajoutées au garde-fou, deux déclarées | ✅ | Le compte rendu dit maintenant *« j'ai ajouté **trois** assertions à côté — et mon compte rendu n'en déclarait que deux »*, et les liste avec ce que chacune tient |
| 5 | 🟡 Plus personne n'importe `lib/game.ts`, et le lot avait supprimé la phrase qui justifiait d'y tenir quelque chose | ⚠️ **à 90 %** | La phrase est **de retour, enrichie** : `game.ts:195-205` porte une section *« No file imports this one, and that is worth saying »* qui dit la date (2026-10-28), nomme `drawMatch` comme le plateau lu aujourd'hui, et garde *« the boundary stories 4.3 to 4.5 will build the real board on (review 4.1, minor 6) »*. **Vérifié** : `app/page.tsx` ne porte bien qu'un commentaire, aucun import. **Ce qui reste** : la **liste** de l'epic, ligne 101, dit toujours 4.1.2 *(⏳ à valider)* |

### Le 🟡 résiduel, et pourquoi je ne le retiens pas contre cette story

| Gravité | Où | Ce que j'ai trouvé | Pourquoi ça ne bloque pas |
|---|---|---|---|
| 🟡 mineur | `planning-artifacts/EPIC-04-application-et-plateau.md:101` | La liste des stories porte encore 4.1.2 *(⏳ à valider)*, alors que la story passe ✅ DONE aujourd'hui | **La liste est déjà en retard de deux autres lignes** : 4.1.5 y est *(🔨 en cours)* et 4.1.6 *(⏳ à valider)*, et les deux stories sont ✅ **DONE** depuis le 2026-10-28 et le 2026-11-03. C'est le retard de cette liste, pas un défaut du lot ; et la section que cette story possède — les deux dettes — est exacte. À reprendre en une passe par qui touchera l'epic ensuite, avec les trois lignes d'un coup |

**Rien d'autre n'a été cassé ailleurs.** Le lot touche maintenant `packages/simulation`,
ce qui n'était pas le cas à ma première passe : la couverture y reste à 100 %,
`npm run typecheck` et `lint` rendent 0, le fichier modifié est un **fichier de test**
*(`saved-match.test.ts`)* — `saved-match.ts` lui-même n'a pas une ligne de diff, donc
aucun comportement de la simulation ne change. Les 2493 tests passent.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| 1. `shownBoard` existe, exportée, et `asText` comme `piecesOf` passent par elle | ✅ | `game.ts:208` ; les deux seuls appels, `game.ts:217` et `game.ts:228` |
| 2. Casser sa ligne fait rougir **au moins deux** tests nommés, le chiffre mesuré | ✅ | mutation **A** : **3** rouges nommés sur la suite entière ; **0** à l'état de la veille *(mesuré à ma première passe, 2489 tests)* |
| 3. Les deux commentaires faux corrigés, dans `game.ts` et dans l'epic | ✅ | `game.ts:170-205` vérifié ligne à ligne contre `in-force.ts` — les six choses pliées, et le bonus de portée d'un terrain qui ne l'est pas *(remesuré : archer sur colline, `range: 4` des deux côtés)*. L'avertissement de l'epic datait du 2026-10-25, ce que `git show HEAD` confirme |
| 4. `test` · `coverage` 100 % · `typecheck` · `:engine` · `lint` · `build` au vert | ✅ | tableau des mesures |

**Les quatre pièges de la story sont évités**, et ils le restent après correction :
aucun test ne passe par `asText` ; `freshMatch` n'a reçu aucun paramètre ; `shownBoard`
porte un nom que trois tests appellent ; le garde-fou vient après les tests de règle et
le compte rendu ne le fait pas passer pour une preuve.

La seconde dette de la 4.1 — **la graine fixe**, `FIRST_SEED = 2026` — est bien restée
ouverte et renvoyée à la story 4.6, dans l'epic comme dans la story.

## Ce qui est bien fait

- **La faute du majeur est reconnue en toutes lettres, dans le code et dans le compte
  rendu.** Pas une retouche silencieuse : le commentaire du test dit ce qui avait été
  écrit de faux et pourquoi. C'est ce qui empêchera le suivant de refaire le détour.
- **La correction du constat 3 dépasse la story.** Elle va tenir le plateau là où il se
  lit vraiment, avec son cas témoin, et le *« 0 rouge avant »* est **mesuré**, pas
  supposé — je l'ai reproduit en remontant le fichier de test à `HEAD`.
- **Les deux mutations du compte rendu se reproduisent**, et la mienne, plus étroite,
  donne le même rouge.
- **L'epic raconte maintenant l'histoire entière** : le défaut tel qu'il était, ce qui
  le tient aux deux endroits, les rouges avant et après, et le fait que la story seule
  avait fermé la dette là où elle ne se lit pas.
- **L'alerte Next.js est passée à l'utilisateur sans que personne décide à sa place** —
  ni le développeur, ni moi.

## Ce que je recommande

**Rien à faire pour cette story.** Deux suites, hors de son périmètre :

1. **Trancher la montée de Next.js** *(encadré ci-dessous)* — et, d'ici là, savoir que
   `npm run build` **écrit dans `apps/web/package.json` et dans `package-lock.json`**.
2. **Reprendre la liste des stories de l'epic 4** en une passe : lignes 101 *(4.1.2)*,
   celle de 4.1.5 et celle de 4.1.6, toutes trois en retard sur le statut réel.

---

### ⚠️ Hors story — `npm run build` a monté Next.js tout seul, et j'ai remis en état

**Ce qui s'est passé, dans cet ordre.** Le premier `npm run build` compile les 16 pages,
puis s'arrête sur `Error [SecurityFatalError]: Your version of Next.js is affected by a
known security vulnerability`, en proposant `next upgrade --agent=security` et en disant
que **relancer la même commande continue**. Je l'ai relancée : le build passe, `/cards`
est bien `○ (Static)` — **et le dépôt avait changé** :

```
 M apps/web/package.json      "next": "^16.4.2"  →  "^16.4.6"
 M package-lock.json          40 insertions, 40 deletions
   node_modules               next 16.4.3  →  16.4.6 installé
```

**Je n'ai lancé aucune commande de mise à jour.** C'est la CLI de Next.js qui a appliqué
la montée pendant le second `build`.

**Ce que j'en ai fait.** Remis les deux fichiers à `HEAD`
*(`git checkout -- apps/web/package.json package-lock.json`)*, puis `npm install` pour
que `node_modules` suive le fichier de verrouillage restauré : **next 16.4.3**, la
version que `^16.4.2` résout avec le verrou commité, et celle d'avant ma relecture.
`git status` est redevenu exactement le lot, et `npm test` *(2493 · 0 échec)*,
`npm run typecheck` et `npm run lint` *(0)* sont repassés après la réinstallation.

**Ce qui reste à décider, et ce n'est pas à moi.** La faille est réelle et la montée
traverse git → Vercel → production. L'utilisateur tranche ; d'ici là, **toute personne
qui lance `npm run build` verra son `package.json` et son verrou réécrits**, et c'est
le vrai danger de cette histoire : le changement est silencieux et se retrouverait dans
le prochain commit sans que personne l'ait voulu.

### L'état du dépôt que je rends

`git status` : `apps/web/lib/game.ts`, `apps/web/lib/__tests__/game.test.ts`,
`packages/simulation/src/saved-match.test.ts`, la story et l'epic modifiés ; le compte
rendu et ce rapport non suivis. **Rien de stagé, rien de commité, aucun code corrigé** —
les seuls fichiers que j'ai écrits sont ce rapport et les trois lignes de statut.
Les quatre fichiers mutés sont revérifiés par `sha256sum -c`. Aucune partie laissée dans
`packages/simulation/matches/` — je n'y ai rien écrit, ses deux dossiers sont ceux de
l'utilisateur, datés du 2026-11-03. Aucun serveur lancé.
