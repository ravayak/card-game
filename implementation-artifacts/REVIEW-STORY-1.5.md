# Review — STORY 1.5 : Écrire une position en une ligne

*Relu le 2026-09-10.*

## Statut : ✅ **DONE** — les onze constats traités le 2026-09-10

Aucun n'est écarté. Les quatre majeurs sont corrigés à la racine : le séparateur multi-espaces est **décidé, testé et documenté** ; `SAMPLE_POSITION` est **exportée et épinglée**, le test ne la recopie plus ; les doublons sont tranchés — **un placement dit chaque chose une fois**, quelle que soit celle qui se répète ; et `notation`, `placement`, `position`, `canonical` entrent au glossaire. **Les quatre mutations survivantes sont rejouées et meurent**, avec sept mutations nouvelles sur les invariants ajoutés.

| | Avant | Après |
|---|---|---|
| `npm test` | 220 | **226** *(notation 37 → 42, board-views 30 → 31)* |
| `npm run coverage` | 385/385 · 152/152 · 105/105 · 339/339 | **394/394 · 154/154 · 106/106 · 348/348** |
| Mutations survivantes | 4 | **0** |

Le détail constat par constat est dans [HANDOVER-STORY-1.5.md](HANDOVER-STORY-1.5.md).

## Verdict : ⚠️ **CONFORME AVEC RÉSERVES**

Le cœur de la story tient et se prouve : le piège annoncé est réellement désarmé — **inverser les rangées dans `parsePosition` et `renderPosition` en même temps fait tomber 23 tests**, parce que les positions sont épinglées sur du texte littéral et confrontées à un oracle indépendant (la position de mat du PRD §4.5, les numéros de case que `show-board numbers` dessine), et **35 des 39 mutations que j'ai appliquées sur une copie isolée sont tuées**. Les réserves portent sur quatre choses : **un mutant survivant dont le compte rendu affirme le contraire** (le séparateur `/\s+/` n'est testé par rien), **la position-exemple du script qui n'est plus épinglée par aucune assertion** alors que la 1.4 l'était, **une asymétrie non déclarée** entre les doublons refusés et ceux silencieusement acceptés, et **trois nouveaux termes du domaine absents du glossaire**.

## Les mesures

Toutes lancées par moi, dans le dépôt, à l'instant.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **8 fichiers, 220 tests, tous verts** (1,54 s) |
| `npm run coverage` | **100 %** — instructions 385/385 · branches 152/152 · fonctions 105/105 · lignes 339/339. Seuils atteints |
| `npm run typecheck` | **0 erreur** (sortie 0) |
| `npm run typecheck:engine` | **0 erreur** (sortie 0) |
| Couverture **par fichier** *(reporter `json-summary`, relancé exprès)* | `notation.ts` **100 / 100 / 100 / 100**, et idem pour `board.ts`, `geometry.ts`, `square.ts`, `square-set.ts`, `text.ts`, `board-views.ts`, les deux `index.ts`. Le tableau vide de la sortie `text` ne cachait rien |
| Décompte par fichier | board 56 · geometry 43 · **notation 37** · square-set 25 · square 14 · text 13 · dependencies 2 · **board-views 30** = **220**. Confirmé deux fois : `grep -c "^\s*it("` et le rapport JSON de vitest |
| `npm run show-board` *(sans argument)* · `numbers` · `names` | trois grilles, **sortie 0** |
| `… occupied/sight/movement lower/movement upper "<la position d'exemple>"` | quatre grilles, `position:` en tête, **sortie 0** — et les quatre **correspondent case pour case** à ce que `Docs/commandes.md` dessine |
| `… sight "e4:blocks-all+blocks-sight c5:blocks-sight+cost-2"` | **sortie identique au caractère** à celle documentée, sortie 0 |
| `… movement lower` · `movement red "h5:hero@upper"` · `occupied "z9:hero@upper"` · `sight "e4:blocks-everything"` · `occupied "h5:hero@red"` | **les cinq messages sont exactement ceux de `Docs/commandes.md`**, **sortie 1** pour les cinq |
| `… neighbors` · `between h1` · `set` · `set ,,` · `names extra` · `zzz` · `occupied` | message exact, **sortie 1** |
| `… sight ""` | grille vide, **sortie 0** — une position vide est bien une réponse |
| Mutations appliquées sur copie isolée | **39 appliquées, 35 tuées, 4 survivantes** (M22, M27, M28, M37 — constats 1, 2, 5, 6) |
| Contrôle mécanique de l'epic (aucun nom de carte dans le moteur) | **aucun** hors commentaires et hors fixtures de test — ce que l'amendement du 2026-09-10 de l'epic autorise explicitement |
| Le moteur n'importe rien | `dependencies.test.ts` parcourt récursivement `src/`, donc `notation.ts` ; il passe. `notation.ts` n'importe que `./board` et `./square` |

**Les chiffres du compte rendu sont exacts, sauf un.** 220, 385/152/105/339, 37, 30, 56 · 43 · 37 · 25 · 14 · 13 · 2 · 30 : je retrouve tout, au détail près. Les trois sorties de terminal citées dans le compte rendu sont reproductibles mot pour mot, codes de sortie compris. La seule mesure fausse est le « *(22 avant)* » de `board-views.test.ts` — constat 7.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` passe | ✅ | 220/220 |
| `npm run coverage` reste à **100 %** sur `packages/` **et** `scripts/` | ✅ | 385/385 · 152/152 · 105/105 · 339/339, vérifié **fichier par fichier** |
| Les deux `typecheck` sont verts | ✅ | sortie 0 pour les deux |
| **Inverser les rangées dans `parsePosition` et `renderPosition` en même temps fait tomber la suite** | ✅ | M38 (`rank → 7 − rank` des **deux** côtés, l'aller-retour reste parfait) → **23 tests rouges**. M39 (les colonnes miroitées des deux côtés) → **24 rouges**. M01 (`63 − square` des deux côtés) → **23 rouges**. Le critère décisif de la story est réellement atteint |
| La position en dur a disparu de `scripts/board-views.ts` | ✅ *(avec une nuance)* | Le `Board` construit à la main a bien disparu. Il reste `SAMPLE_POSITION` (ligne 31), une chaîne de notation qui ne sert que d'exemple dans le message d'erreur — mais plus rien ne l'épingle : constat 2 |
| `Docs/commandes.md` documente le nouvel argument des vues | ✅ | Les trois lignes du tableau, la section « Les trois masques d'une position », le vocabulaire du terrain, et **cinq messages d'erreur que j'ai tous relancés et retrouvés au caractère** |
| Toutes les commandes du `package.json` documentées, et rien de documenté qui n'existe pas | ✅ | `test`, `test:watch`, `typecheck`, `typecheck:engine`, `show-board`, `coverage` : les six y sont. `dev` / `build` / `lint` sont annoncées « Epic 4 », pas présentées comme existantes |

**Les tests annoncés par la story sont tous écrits.** J'ai repris la table ligne à ligne : unité épinglée (`notation.test.ts:19`), les deux camps (`:27`), les cinq mots du terrain un par un (`:48-93`), la combinaison (`:97`), la herse des deux côtés (`:57` et `:67`), unité sur terrain (`:119`), l'ordre indifférent (`:126`, `:132`), le rendu épinglé sur une chaîne littérale (`:143`, `:149`), la forme canonique (`:143`), l'aller-retour dans les deux sens (`:185`, `:191`), la position vide (`:164`), les sept refus (`:221-277`), le mat du PRD §4.5 (`:285`). Aucun trou.

## Les trois majeurs de la review 1.4, puisqu'elle a été close

| Constat 1.4 | Traité ? | Preuve |
|---|---|---|
| Le coût d'une case nue ancré sur une valeur littérale | ✅ | `board.test.ts:176-180` : `expect(BARE_MOVE_COST).toBe(1)` **et** `expect(board.moveCost(d4)).toBe(1)` |
| Le remplacement d'un terrain testé | ✅ | `board.test.ts:297` *(le sapeur sur le marais)* et `:306` *(herse contre herse, les masques changent de camp)* |
| La contradiction `occupied()` / colonne « Occupe la case » de l'ADR-15 | ✅ | `Docs/architecture.md:287-290` porte l'amendement daté ; la colonne a disparu, et le plateau applique l'invariant |

## Ce que j'ai vérifié au-delà de la story

- **Un oracle indépendant du code.** `renderPosition` est épinglé sur `'e4:blocks-all c5:cost-2 h1:archer@lower f5:melee@lower h5:hero@upper'` (`notation.test.ts:146`). L'ordre e4(28) → c5(34) et h1(7) → f5(37) → h5(39) est vérifiable à la main sur la grille que `npm run show-board numbers` dessine — je l'ai fait. La position de `notation.test.ts:285` est mot pour mot celle du PRD §4.5 (`Docs/PRD.md:142`) : héros haut en h5, mêlée basse en f5, archer bas en h1.
- **Une erreur symétrique des deux côtés ne passe pas.** M29 échange les deux entrées de `BARRED_WORD`, ce qui affecte **la lecture et l'écriture à la fois** — l'aller-retour reste parfait, et **7 tests tombent**. C'est la classe d'erreur exacte que la story redoutait.
- **Les entrées malformées.** 22 entrées biscornues essayées à la main : majuscule (`H5:hero@upper` → refusée), `+` en trop, `+` final, `cost-+2`, `cost-1e3`, `cost-007`, `cost-99999999999999999999`, id vide, 64 placements, deux unités de même id, terrain écrit deux fois. Les refus attendus tombent bien, avec des messages qui nomment le placement fautif.
- **Le seuil de 100 % mord sur `notation.ts`** : 385 instructions mesurées, réparties fichier par fichier — la mesure globale ne masque pas un fichier oublié.
- **Le diff de `scripts/board-views.test.ts`, que je devais surveiller.** 28 → **30** `it()`, 51 → **54** `expect()`. **Un seul test supprimé** : `it('is the position the legend describes')`, qui épinglait le contenu de `DEMO` — et `DEMO` n'existe plus. Trois tests sont renommés, pas affaiblis ; leurs assertions (`marked(...)` sur d4/e6, sur d4/e4/e6/f4, sur c5/d4/e4/e6) sont identiques au caractère. **Trois tests nouveaux** prennent le relais. Tout ce que la 1.4 prouvait sur les trois masques reste prouvé — à une exception près, et c'est le constat 2. Les modifications sont bien justifiées par la 1.5 (brancher la notation) : je n'y vois pas de remaniement opportuniste.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `notation.ts:84` · `HANDOVER-STORY-1.5.md:93` | **Un mutant survivant, et le compte rendu affirme l'inverse.** Il écrit : « `parsePosition` accepte n'importe quelle espace comme séparateur, retours à la ligne compris (`split(/\s+/)`) […] **testé implicitement par le test d'espacement** ». C'est faux : le seul test d'espacement (`notation.test.ts:170`) n'emploie que des espaces simples. J'ai remplacé `text.split(/\s+/)` par `text.split(PLACEMENT_SEPARATOR)` → **220/220 verts et 100 % de couverture**. J'ai vérifié à la main que le comportement existe bel et bien (`'h5:hero@upper\nf5:melee@lower'` et la version avec tabulation se lisent toutes deux) — il n'est simplement prouvé par rien, ni décidé par la story, ni documenté dans `Docs/commandes.md` | C'est le défaut que les reviews 1.2, 1.3 et 1.4 ont trouvé à chaque fois : **une affirmation plus forte que la preuve**. Le compte rendu pose lui-même la bonne question (« fonctionnalité ou accident ? ») puis répond à tort qu'elle est couverte. Un test d'une ligne avec un `\n` referme le trou — ou on restreint à l'espace simple et on le dit |
| 2 | 🟠 majeur | `board-views.ts:31` · `board-views.test.ts:10` · `Docs/commandes.md:264,310` | **La position que le script annonce n'est plus épinglée par aucune assertion.** `board-views.test.ts` redéclare sa **propre copie** du littéral (`const POSITION = 'd4:pikeman@lower …'`) au lieu d'importer `SAMPLE_POSITION`. J'ai changé `d4` en `d5` dans `SAMPLE_POSITION` → **220/220 verts**. Pourtant `Docs/commandes.md:310` reproduit ce message d'exemple **caractère par caractère**, et `:264` reproduit la position. Le seul test qui touche `SAMPLE_POSITION` (`board-views.test.ts:49`) vérifie qu'elle ne lève pas et qu'elle a le bon nombre d'arguments — jamais **ce qu'elle contient**. Non déclaré dans le compte rendu | En 1.4, `DEMO` était **à la fois** la position dessinée et celle dont le contenu était asserté (`it('is the position the legend describes')`, supprimé ici). Ce lien est coupé : la constante du script et la doc peuvent divulguer sans que rien ne rougisse. Importer `SAMPLE_POSITION` dans le test au lieu d'en recopier le texte suffit, et supprime du même coup la duplication |
| 3 | 🟠 majeur | `notation.ts:157-179` | **Les doublons dans un même placement sont traités de trois façons, et rien ne dit laquelle.** Vérifié à la main : `c3:cost-2+cost-3` **passe et garde 3** (silencieusement, le dernier gagne) · `c3:blocks-sight+blocks-sight` **passe** · alors que `e4:blocks-all+blocks-all` **lève** (« says twice who is stopped ») et `e4:blocks-all e4:cost-2` **lève** (« carries terrain twice »). La fonction va donc chercher un refus pour un cas et laisse passer ses deux frères. Aucun test, aucune ligne de la story, aucun écart du compte rendu — qui déclare pourtant le refus voisin du terrain écrit deux fois sur une case | Une position est censée décrire un état, pas une suite de mises à jour : c'est l'argument que le compte rendu invoque pour refuser `e4:blocks-all e4:cost-2`. Le même argument condamne `cost-2+cost-3`. À trancher et à tester dans les deux sens, sinon la règle de la notation dépend de l'endroit où l'on écrit le doublon |
| 4 | 🟠 majeur | `.claude/rules/language.md` § glossaire | **Trois nouveaux termes du domaine n'entrent pas au glossaire** : `notation`, `placement`, `position` *(et « forme canonique »)*. Ils sont pourtant dans l'**API publique du moteur** (`parsePosition`, `renderPosition`), dans le commentaire d'en-tête de `notation.ts`, dans l'en-tête de `show-board.ts` et dans `Docs/commandes.md`. La règle `language.md` finit par : « Un nouveau terme du domaine ? L'ajouter au glossaire **dans le même commit**. » Rien n'est commité, donc la règle n'est pas encore enfreinte — mais elle le sera au commit, et ni la story ni le compte rendu ne signalent l'omission | Le glossaire est précisément ce qui empêche `position` / `placement` / `layout` / `setup` de devenir quatre mots pour une chose à l'Epic 2. Trois lignes de tableau, dans le même commit |
| 5 | 🟡 mineur | `notation.ts:192` | **Un garde que la couverture à 100 % ne prouve pas.** `if (!/^\d+$/.test(written) \|\| !Number.isSafeInteger(cost))` : les quatre coûts refusés par les tests (`cost-x`, `cost-`, `cost-2.5`, `cost--1`) échouent **tous sur l'expression régulière**. Aucun test n'atteint jamais le second terme en position vraie. Mutation : supprimer `\|\| !Number.isSafeInteger(cost)` → **220/220 verts, 100 % de branches**. La seule entrée qui en a besoin est `cost-99999999999999999999`, que j'ai essayée à la main (refusée) | Béquille de couverture classique : le terme est exécuté, jamais éprouvé. Un `cost-99999999999999999999` ajouté à la liste du test `:263` le prouve |
| 6 | 🟡 mineur | `notation.ts:59` | **La forme exacte de `UNIT_ID` n'est épinglée qu'à moitié.** Supprimer le contrôle entier est bien tué (`:247`), mais le **resserrer** survit : `/^[A-Za-z0-9][A-Za-z0-9_.-]*$/` laisse **220/220 verts**. Conséquence vérifiée à la main : `h5:-@upper` et `h5:...@upper` sont des unités valides | Le compte rendu soulève le voisin (un id qui est un mot du terrain, `h5:blocks-all@upper` — je l'ai reproduit, ça marche) mais pas celui-là. Un test qui accepte `pike_2.a` et refuse `-` fixerait la frontière |
| 7 | 🟡 mineur | `HANDOVER-STORY-1.5.md:20` | **Une mesure annoncée inexacte** : « `scripts/board-views.test.ts` — **30 tests** *(22 avant)* ». `git show HEAD:scripts/board-views.test.ts` en compte **28**, et la clôture de la review 1.4 l'écrit noir sur blanc (« board-views 22 → 28 »). 22 était le chiffre **d'avant** les corrections de la 1.4. L'arithmétique le confirme : 181 + 37 + 2 = 220 | Le delta annoncé (+8) est en réalité de +2. Rien de grave en soi, mais c'est la seule mesure du compte rendu que je n'ai pas retrouvée, et la règle dit qu'une mesure annoncée doit être celle obtenue |
| 8 | 🟡 mineur | `notation.test.ts:185-189` | **Le titre promet plus que l'assertion.** `it('text → board → the same text')` n'assure pas `render(parse(t)) === t` : il compare `render(parse(t))` à `render(parse(render(parse(t))))`, c'est-à-dire **l'idempotence** de `render∘parse`. Un `renderPosition` qui renverrait toujours `''` y passerait. C'est inoffensif — les chaînes littérales sont épinglées ailleurs (`:146`, `:154`, `:159`, `:171`) — mais le titre se lit comme le contrôle épinglé qu'il n'est pas | L'idempotence est le bon contrôle pour une entrée non canonique ; il suffit de l'écrire dans le titre. Sinon un relecteur pressé croira l'aller-retour épinglé au texte d'entrée |
| 9 | 🟡 mineur | `notation.ts:170` | **Deux messages d'erreur déroutants, non testés.** `c3:blocks-sight+` et `c3:blocks-sight++cost-2` donnent `unknown terrain word ""` — un mot vide énuméré contre tout le vocabulaire. Et `h5:hero` (camp oublié) donne `unknown terrain word "hero"`, ce que le compte rendu déclare honnêtement (point 4) mais qu'aucune amélioration ne corrige | La notation sert à écrire des tests : chaque message qu'elle rend est lu par quelqu'un qui s'est trompé d'un caractère. Un `+` en trop est l'erreur la plus probable de toutes |
| 10 | 🟡 mineur | `Docs/commandes.md:80-83` | **Exemple de sortie périmé** : la section `npm run coverage` affiche encore `48/48 · 20/20 · 16/16 · 41/41`, les chiffres de la story 1.1. La vraie sortie est `385/385 · 152/152 · 105/105 · 339/339`. Le défaut préexiste à la 1.5, mais le fichier a été fortement remanié ici, et son en-tête promet « chaque option listée ici a été essayée : si elle est écrite, elle marche » | Un lecteur qui compare ses chiffres aux chiffres du document croira avoir cassé quelque chose. Un chiffre figé dans une doc vieillit à chaque story : écrire `( N/N )` coûterait moins cher |
| 11 | 🟡 mineur | `show-board.ts:10-12` | Les trois lignes nouvelles de l'en-tête alignent leur description sur une **autre colonne** que les six lignes du dessus, qui étaient alignées entre elles | Purement visuel, dans le fichier que tout nouvel arrivant lit en premier |

## Ce qui est bien fait

- **Le piège de la story est réellement désarmé, pas seulement déclaré.** Les trois mutations symétriques que j'ai essayées (rangées, colonnes, miroir complet — appliquées **dans les deux fonctions à la fois**, l'aller-retour restant parfait) tuent 23, 24 et 23 tests. C'est la première fois sur ce chantier qu'un piège annoncé résiste à la mutation exacte que la story avait écrite d'avance.
- **Les chaînes littérales sont partout où elles doivent être.** `renderPosition` est épinglé sur du texte écrit en clair, y compris depuis un plateau construit à la main avec l'API de la 1.4 (`:149-155`), ce qui donne un oracle qui ne passe par aucune des deux fonctions de la notation.
- **Les refus s'appuient sur le plateau au lieu de le doubler.** `:272-277` prouve que les quatre invariants de la 1.4 remontent tels quels, message compris. La notation n'a pas réinventé un seul contrôle.
- **35 mutations sur 39 tuées**, y compris celles qui comptent le plus : l'ordre terrain-puis-unités dans les deux sens, le camp barré contre le propriétaire dans les deux sens, l'échange des deux mots de herse, le coût omis, le coût toujours écrit, le terrain sans effet qui disparaîtrait.
- **Tout ce que la 1.4 prouvait sur les trois masques reste prouvé** malgré la réécriture du fichier de test : les assertions `marked(...)` sont identiques, et le fichier a gagné deux tests et trois assertions au lieu d'en perdre.
- **La documentation est juste.** J'ai relancé les onze commandes et les neuf messages d'erreur de `Docs/commandes.md` : sorties, grilles et codes de sortie correspondent au caractère. C'est rare.

## Ce que je recommande

1. **Constat 1** — trancher le séparateur : soit un test avec un `\n` et une ligne dans `Docs/commandes.md` qui autorise les positions sur plusieurs lignes, soit restreindre à l'espace simple. Dans les deux cas, **corriger la phrase du compte rendu** qui affirme que c'est testé.
2. **Constat 2** — importer `SAMPLE_POSITION` depuis `board-views.ts` dans `board-views.test.ts` au lieu d'en recopier le texte, et **rejouer la mutation `d4 → d5`** pour prouver qu'elle meurt.
3. **Constat 3** — décider du sort de `cost-2+cost-3` et de `blocks-sight+blocks-sight`, l'écrire dans la story, et le tester dans les deux sens (accepté *ou* refusé, mais dit).
4. **Constat 4** — trois lignes au glossaire de `.claude/rules/language.md` : `notation`, `placement`, `position`.
5. **Constats 5 et 6** — deux assertions : `cost-99999999999999999999` dans la liste des coûts refusés, et un id refusé qui ne commence pas par une lettre ou un chiffre (si c'est bien ce qu'on veut). **Rejouer les deux mutants** après.
6. **Constat 7** — corriger « *(22 avant)* » en « *(28 avant)* » dans le compte rendu.
7. **Constats 8 à 11** — renommer le test d'idempotence, soigner le message du mot vide, rafraîchir l'exemple de couverture de `Docs/commandes.md`, réaligner l'en-tête de `show-board.ts`.
