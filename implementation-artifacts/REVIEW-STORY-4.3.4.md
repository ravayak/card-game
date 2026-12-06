# Review — STORY 4.3.4 : La liste des parties, qu'on peut lire et où on peut faire le ménage

*Relu le 2026-12-05 — passe 1.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-05 *(voir la passe 3, à la fin)*

## Verdict : ❌ NON CONFORME

**Tout ce que la story promet marche, et je l'ai mesuré moi-même** : la liste dit enfin de quelle partie elle parle, le refus de donner à une partie le nom d'une autre part avec la phrase annoncée, et trois parties cochées s'en vont sur une seule confirmation qui les nomme. Ce qui ne tient pas, c'est **la preuve et la trace** : une phrase attribuée à l'utilisateur ne se retrouve nulle part dans la story, la fenêtre entière n'est tenue par aucun test, la date de naissance est écartée de la seule comparaison qui la vérifierait alors qu'une horloge injectable la rend comparable — mesuré —, et le refus peut être neutralisé aux **deux** points d'entrée sans qu'un seul test rougisse.

## Les mesures

Toutes relancées ici, base locale démarrée, `.env.local` en place.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **83 fichiers · 2708 tests · 0 échec** *(comptés par `assertionResults`, pas par `grep`)* |
| `npm run coverage` | **100 %** — Stmts 4417/4417 · Branches 3060/3060 · Funcs 793/793 · Lines 3739/3739 |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur, 0 avertissement |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | `Files=1, Tests=89, Result: PASS` |

**Les chiffres du compte rendu sont exacts**, à la virgule. C'est à noter : rien n'est embelli dans ce tableau-là.

### Les parties de l'utilisateur

| | Nombre |
|---|---|
| parties `local` non livrées **avant** la relecture | **1** *(`test`, celle de l'utilisateur)* |
| parties que j'ai créées pour mesurer | 2 |
| parties `local` non livrées **après** | **1** — la même, intacte |

Les deux miennes sont effacées par `delete-game`. Aucun `--scope prod` n'a été tapé.

### Ce que j'ai cassé, et remis

J'ai muté huit lignes et ajouté un fichier de test jetable. Tout est restauré : `git diff --shortstat` redonne **15 files changed, 320 insertions(+), 26 deletions(-)**, `git status` est identique à l'état de départ, et `npx vitest run` redonne 83/2708/0.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| 1 · une partie renommée montre nom **et** identifiant court ; une partie sans nom montre identifiant et date | ✅ | `rowOf`/`rowSays`, 12 cas dans `apps/web/lib/__tests__/matches.test.ts`. Lu sur la vraie base : `{"id":"01a24585-d150-…","name":"test","born":"2026-12-05T09:25:27.50985+00:00"}` |
| 2 · renommer avec un nom déjà porté est refusé, avec la phrase du jeu — **et un test le tient** | ⚠️ **à moitié** | le refus part : au terminal, `there is already a match called review-dup: pick another name`. Un test tient la **fonction** (3 mutations → 3 rouges nommément). **Rien ne tient son appel** dans les deux points d'entrée — constat 4 |
| 3 · on coche trois parties, un clic, une seule confirmation les nomme, les trois s'en vont | ⚠️ **à moitié** | mesuré par un test que **j'ai dû écrire** : 3 `delete-game` envoyés dans l'ordre, la confirmation porte 3 lignes. Le dépôt n'en contient aucun — constat 3. Et la liste affichée reste fausse après coup |
| 4 · `npm test`, couverture 100 %, les deux `typecheck`, `lint` | ✅ | le tableau ci-dessus |
| 5 · reconnaître sa partie dans la liste sans ouvrir un terminal | ✅ | la ligne vaut `test · 01a2457b-a4e2 · 05/12 10:14 · 3 coups` |

## Les quatre décisions de l'utilisateur, A à D

| | Dans la story, avec ses mots et sa date ? | Livré conforme ? |
|---|---|---|
| **A** · l'identifiant en complément | ✅ story ligne 27, *« d'afficher l'uuid en complément de manière optionnel sur une partie renommée »*, 2026-12-05 | ✅ toujours là, 13 caractères ; `SHORT = 36` → 5 rouges |
| **B** · supprimer plusieurs parties | ✅ ligne 42, citation entière, datée | ✅ une case par partie, un bouton, une confirmation qui les nomme |
| **C** · une fenêtre, qui s'ajoute | ✅ ligne 50, citation entière, datée | ✅ la liste déroulante est toujours là |
| **D** · un nom ne se prend pas deux fois | ✅ ligne 69, *« on va se retrouver avec 36 parties du meme nom donc »*, et la story dit que le développeur avait recommandé le contraire | ✅ ni moins ni plus : le refus, le renommage de son propre nom qui passe, le coup joué qui passe |

**Les quatre sont honnêtes.** La citation de D est reprise à trois endroits — story, `saved-match.ts`, `Docs/commandes/match.md` — et les trois disent la même chose.

**Mais une cinquième phrase est attribuée à l'utilisateur et ne se retrouve nulle part.** C'est le constat 1.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `apps/web/lib/matches.ts:7-8` | Une phrase attribuée à l'utilisateur et datée — *« le renommage ne marche pas il créé des entrées supplémentaires »*, le 2026-12-05 — **dans un commentaire de code, et nulle part ailleurs**. `grep` sur tout le dépôt : **une seule occurrence**, celle-là. La story la paraphrase (*« L'utilisateur a cru qu'un renommage créait une entrée en double »*) sans jamais la citer. `story-workflow.md` est explicite : *« Un commentaire de code ne compte pas »*, et *« une attribution invérifiable vaut une attribution fausse »*. C'est la quatrième fois dans cet Epic | rien pour le joueur. Pour le relecteur suivant, une phrase impossible à vérifier, qu'il devra traiter comme inventée. Réparable en une ligne : la citer dans la story, ou retirer la citation du code |
| 2 | 🟠 majeur | `packages/simulation/src/match-store-db.test.ts:512-513` · `apps/web/lib/__tests__/simulation.test.ts:101` | La date est **retirée de la comparaison** des deux supports, au motif que *« deux horloges ne tombent pas à la même milliseconde »*. **J'ai essayé avant de conclure, et le motif ne tient pas** : un paramètre par défaut sur `matchesHeld(comesWithTheGame, now = () => new Date().toISOString())`, une date fixe dans le faux Postgres (qui est du code du test), et **les 35 tests passent avec la date entièrement dans la comparaison** — mesuré. Ce qui reste est deux assertions `every((one) => one.born !== undefined)`, qui prouvent qu'une clé existe, pas qu'elle porte la bonne valeur | la forme exacte d'un test qui écarte ce qu'il devrait vérifier. Les deux supports peuvent diverger sur la valeur de la date sans que rien ne le dise. Remède mesuré : 1 paramètre + 4 lignes de test |
| 3 | 🟠 majeur | `apps/web/components/simulation/matches.tsx:268-400` | **La fenêtre entière — cases à cocher, suppression groupée, confirmation qui nomme — n'est tenue par aucun test.** Seule `aboutToErase` l'est, dans `lib/`. Et ce n'est pas une impossibilité : le harnais existe (`__tests__/screen.test.tsx`, faux `fetch`, `userEvent`), j'ai écrit le test en vingt lignes et **il passe**. Deuxième moitié, mesurée avec des réponses qui arrivent dans le désordre : `eraseThem` envoie les trois lignes **sans attendre** (`for (const one of chosen) onLine(…)`, et `onLine` rend `void`), donc la dernière réponse arrivée écrase les autres — **après les trois suppressions, la page affiche encore deux parties effacées**, et tire en plus un `show board` sur une partie qui n'existe plus. Remède essayé : `await onLine(…)` dans la boucle et `onLine` qui rend `Promise<void>` → la page affiche *« Vous n'en avez aucune »*, correctement | c'est le cœur de la story. Pour le joueur : il supprime trois parties, la liste continue d'en montrer deux jusqu'à son geste suivant — la story promet *« les trois s'en vont »*. Pour le dépôt : la seule preuve de B et C est une recette à la main, et *« une mesure faite une fois n'est pas un test »* |
| 4 | 🟠 majeur | `apps/web/lib/simulation.ts:377` · `scripts/match.ts:137` | Le compte rendu affirme que `checkedToRename` est *« appelée par les deux points d'entrée »*. **Elle l'est, et aucun des deux appels n'est tenu.** Remplacé par `checkedToRename(words, done, words[1] === RENAME_GAME ? [] : [])` — la porte devient aveugle sans toucher aux imports : `apps/web/lib` **135/135 verts**, `scripts/match-command.test.ts` **23/23 verts**, `lint` et `typecheck` muets. Supprimer la ligne entière ne rougit aucun test non plus ; seul le compilateur bronche, sur un import devenu inutile — et *« ce n'est pas la même preuve »*. *(Le même trou existe pour `checkedToWrite` depuis la 4.1.7 : c'est un précédent, pas une excuse.)* | la règle que le joueur rencontre — *taper `rename-game` sur un nom pris est refusé* — n'est tenue par rien à l'endroit où elle s'applique. Un remaniement de `onMatch()` qui perd cette ligne passerait au vert |
| 5 | 🟠 majeur | `apps/web/components/simulation/matches.tsx:400` | `howMany2` — le pluriel de « partie » — **décide dans le composant**, donc hors mesure : la couverture ne lit que `apps/web/lib/**/*.ts` et `apps/web/app/api/**` *(`vitest.config.ts:42`)*. C'est exactement le piège que la story écrit elle-même : *« ce qui décide vit dans `apps/web/lib/`, à 100 %, jamais dans le composant »* — et son jumeau `howMany`, pour les coups, est bien dans `lib/`. Le nom, en plus, ne dit rien : `howMany` et `howMany2` sont deux mots pour deux concepts voisins, contre *« un concept, un mot »* | le piège est traité pour tout ce qui porte de l'information, et raté sur un suffixe de pluriel. Deux lignes à déplacer, et un nom à trouver |
| 6 | 🟠 majeur | `.claude/rules/language.md` | **Le glossaire ne gagne rien**, alors que la story ajoute sept mots du domaine : `MatchListed.born`, `MatchRow`, `shortId`, `bornOn`, `rowOf`/`rowSays`, `aboutToErase`, `checkedToRename`, et la copie `DELETE_GAME` côté navigateur. La règle est explicite — *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit »* —, et le précédent est écrit noir sur blanc : `MatchListed` y est entré avec la 4.2.2, `checkedToWrite` avec la 4.3.1 | rien pour le joueur. Le glossaire est la seule liste qui empêche un concept de prendre quatre noms, et il rouille d'un cran |
| 7 | 🟡 mineur | `STORY-4.3.4…md:85` | La story écrit encore *« À trancher en écrivant la story : la colonne `created_at` existe déjà en base, et la lire est plus honnête que de décoder un identifiant »*. **C'est tranché et livré** — la base est lue, `timeOfMatchId` n'est pas ressuscité — mais l'arbitrage n'est écrit que dans un docblock de `saved-match.ts:1728`. La story est en retard sur son propre code | un lecteur de la story croira la question ouverte |
| 8 | 🟡 mineur | `packages/simulation/src/match-store.ts:171` | `matchesHeld.shipped()` ne pose **pas** de `born`, là où `matchesInDatabase.shipped()` en pose un — vérifié sur la vraie base : `{"id":"ca6cdf78-…","name":"le mat du §11 du PRD","born":"2026-12-03T16:36:17.180454+00:00"}`. La comparaison des deux supports **ne porte pas sur `shipped()`**, donc rien ne le dit. La carte « partie de démonstration » montre donc une date en production et aucune avec la mémoire | une divergence entre les deux supports, dans la porte dont tout l'intérêt est qu'ils répondent pareil |
| 9 | 🟡 mineur | `HANDOVER-STORY-4.3.4.md:58` | *« trois tests ont dû écarter la date de leur comparaison »*. **Ce sont dix endroits**, dans deux fichiers : huit assertions dans `apps/web/lib/__tests__/simulation.test.ts` (par `withoutBirth`) et deux dans `match-store-db.test.ts` | un chiffre faux dans la section la plus utile du compte rendu, celle des doutes |
| 10 | 🟡 mineur | `apps/web/components/simulation/matches.tsx:186` | Le bouton **« toutes mes parties »** est à l'intérieur du bloc `{chosen === undefined ? null : …}` : **il n'existe pas tant qu'aucune partie n'est ouverte**. La story demande *« une fenêtre qui s'ouvre sur un bouton »*, pas un bouton qui attend qu'on ait choisi. En pratique la page ouvre la première partie au chargement, donc le cas est rare | une fenêtre qui sert à faire le ménage dépend d'une sélection dont elle n'a pas besoin |
| 11 | 🟡 mineur | `apps/web/components/simulation/matches.tsx:62-68` | **Deux façons de nommer une partie à l'écran coexistent désormais** : `rowOf`/`shortId` dans `lib/`, mesurée, et `titleOf`/`asClock` dans le composant, hors mesure. `asClock` ne reconnaît que l'ancien format d'identifiant `2026-10-25T10-00-00-000Z` ; devant un `uuid` de version 7 — le seul que la base produise depuis la 4.2 — sa condition échoue et il rend les **36 caractères bruts**. Donc la fenêtre de suppression groupée montre `01a2457b-a4e2 · 05/12 10:14`, et la confirmation d'une suppression simple, juste à côté, montre l'empreinte entière : c'est le défaut n° 2 de la story, au même écran | un concept, deux mots, et la moitié non mesurée ; la story corrige la liste et laisse son voisin immédiat |
| 12 | 🟡 mineur | `apps/web/components/simulation/__tests__/screen.test.tsx:629` | L'assertion porte le commentaire *« la partie reste ouverte : la liste la montre toujours, par son nom »*. Depuis cette story, la liste n'imprime plus l'heure mais `rowSays` ; le texte cherché vient de l'invite de `screen.tsx:344`. Le test passe, son commentaire est faux | un commentaire qui désigne le mauvais élément : la prochaine personne qui le casse cherchera au mauvais endroit |
| 13 | 🟡 mineur | `apps/web/lib/__tests__/matches.test.ts:38` | `expect(bornOn(x)).toBe(bornOn(new Date(x).toISOString()))` — les deux membres sont le **même appel sur la même valeur** : l'assertion est vraie quoi que fasse `bornOn`. La règle du titre (*« sans l'année »*) est bien tenue, mais par **la ligne suivante** seule, la regex ancrée — vérifié : `bornOn` qui ajoute l'année donne 4 rouges, dont ce test | une assertion qui ne prouve rien dans un fichier par ailleurs solide |

## Ce que chaque règle neuve tient — mesuré, pas lu

Chaque ligne a été cassée pour de vrai, et le nombre de rouges est celui que j'ai relevé.

| La règle | La ligne cassée | Rouges, nommément |
|---|---|---|
| deux parties ne portent pas le même nom | `if (words[1] !== RENAME_GAME) return;` retiré | **1** — *« says nothing of a move played on a match that shares a name »* *(le cas témoin)* |
| se renommer de son propre nom passe | `&& one.id !== done.match?.id` retiré | **1** — *« lets a match keep the name it already has »* |
| le refus part | le `throw` retiré | **1** — *« refuses a name another match already carries »* |
| l'identifiant est court | `SHORT = 13` → `36` | **5**, dont *« keeps the milliseconds of its birth »* |
| la date n'a pas d'année | `bornOn` + `getFullYear()` | **4**, dont *« is the day and the hour, without the year »* |
| l'identifiant est toujours là | `id` omis quand un nom existe | **4**, dont *« carries the identifier even when the match has a name »* |
| la confirmation les nomme une par ligne | `join('\n')` → `join(' ')` | **1** — *« names every match, one per line »* |
| la base donne la date | `born: row.created_at` retiré des deux lectures | **2**, dont *« gives the same match, …, the same list AND the same listing »* |
| les mots du navigateur sont ceux du paquet | `DELETE_GAME` → `'delete-match'` | **1** — *« say exactly what the package says »* |
| la phrase du refus est documentée | la ligne retirée de `Docs/commandes/match.md` | **1** — *« covers what the views can throw: "there is already a match called" »* |
| **l'appel de la porte, côté page** | `… ? [] : []` | **0** — constat 4 |
| **l'appel de la porte, côté terminal** | `… ? [] : []` | **0** — constat 4 |

## Le garde-fou des chemins — rien n'a été élargi

C'était le point à surveiller, et il est propre. `git diff --numstat scripts/documented-paths.test.ts` donne **1 insertion, 1 suppression**, et c'est le compte mesuré des fichiers lus :

```
-    expect(SOURCES).toHaveLength(224);
+    expect(SOURCES).toHaveLength(226);
```

**Aucune liste d'exemption n'a bougé** — ni une, ni d'un mot. Les deux fichiers neufs sont simplement entrés dans ce que le garde-fou lit. C'est exactement l'inverse du mécanisme que la 4.3.2 a mis cinq passes à fermer.

`scripts/documented-errors.test.ts` est juste aussi : `SENTENCES_WATCHED` passe de 75 à 76 pour la phrase neuve, et `ROWS_WRITTEN_DOWN` **reste à 94 à bon droit** — `documentedErrors()` ne retient que les lignes dont la première case est une commande entre accents graves *(ligne 91)*, et la ligne neuve n'en porte pas, comme celle d'une partie livrée. Le commentaire récrit dit la vérité, et la phrase est bien confrontée aux sources : la retirer du document rougit un test nommément.

## Ce qui est bien fait

- **Les mesures du compte rendu sont exactes.** Les quatre chiffres de couverture, les 2708 tests, les 89 tests pgTAP : tout se reproduit.
- **Le garde-faux des chemins n'a pas été assoupli** pour faire passer la story. C'est la tentation que la 4.3.2 a documentée, et elle a été évitée.
- **Le choix de la date est le bon, et pour la bonne raison.** La colonne `created_at` existe, elle porte `not null default now()` *(`20261129120000_match.sql:153`)*, et `timeOfMatchId` n'a pas été ressuscité. Le docblock le dit dans ces termes : *« pas l'heure décodée de l'identifiant, qui dirait la même chose d'une façon que personne ne peut vérifier »*.
- **Le cas témoin de la décision D existe vraiment**, et il porte le seul poids qui compte : cassé, il rougit seul. Le développeur signale sa propre fragilité (`words[1]`) ; je ne la partage pas — la ligne est `<partie> <verbe> …` partout, `checkedToWrite` lit déjà `words[0]` de la même façon, et les trois comportements sont vérifiés au terminal.
- **Le développeur déclare de lui-même un docblock qui promettait un test inexistant, et il a écrit le test** plutôt que retirer la phrase. Mesuré : il tient.
- **Aucune case à cocher sur les parties de démonstration** — vérifié par un test que j'ai écrit : `queryByLabelText('choose mate-in-nine')` rend `null`.
- **Une partie cochée qui disparaît entre la coche et le clic ne casse rien** : `chosen` est recalculé sur `matches` à chaque rendu, donc une partie partie entre-temps sort de la liste toute seule.

## Ce que je recommande

Dans cet ordre.

1. **Constat 1 — la citation.** Écrire la phrase du 2026-12-05 dans la story, avec sa date, ou la retirer de `apps/web/lib/matches.ts`. C'est une ligne, et c'est la quatrième fois que cette faute revient dans cet Epic.
2. **Constat 3 — la fenêtre.** Écrire le test : trois cases, un clic, une confirmation qui porte trois lignes, trois `delete-game` dans l'ordre, et aucune case sur les parties de démonstration. Vingt lignes dans `__tests__/screen.test.tsx` suffisent, je l'ai vérifié. Puis **attendre chaque suppression** (`await onLine(…)`, `onLine` rendant `void | Promise<void>`) pour que la liste ne montre plus de parties effacées — vérifié aussi.
3. **Constat 2 — la date.** Rendre l'horloge de `matchesHeld` injectable et remettre la date **dans** la comparaison des deux supports. Les 35 tests passent avec, je l'ai mesuré.
4. **Constat 4 — les deux appels.** Un test par point d'entrée qui tape `rename-game <nom pris>` et lit la phrase : un dans `apps/web/lib/__tests__/simulation.test.ts`, un dans `scripts/match-command.test.ts`.
5. **Constat 5 — `howMany2`.** Le déplacer dans `apps/web/lib/matches.ts`, sous un nom qui dit ce qu'il compte.
6. **Constat 6 — le glossaire.** Les sept mots, avant le commit.
7. **Constats 7 à 13** — la story à mettre à jour sur la date tranchée, le `born` manquant sur `shipped()` en mémoire, le chiffre du compte rendu, le bouton hors du bloc, et les trois phrases ou assertions qui regardent à côté.

## Ce que l'utilisateur doit trancher

**Un seul point, et il ne coûte rien au joueur** : le constat 11. `asClock` et `titleOf` datent de la 4.1.3, quand l'identifiant d'une partie était une horloge ; depuis la 4.2 c'est un `uuid`, et ces deux fonctions ne savent plus rien en faire. Les remplacer par `rowOf` partout — l'invite et la confirmation d'une suppression simple — est un petit nettoyage que cette story n'avait pas demandé, et qui touche `screen.tsx` et ses tests. **À faire ici, ou à inscrire comme dette.** Je n'ai pas tranché à la place de l'utilisateur.

**Tout le reste est à faire, pas à décider.** Et pour être net sur ce que ça coûte : des treize constats, **un seul se voit en jouant** — la liste qui continue d'afficher des parties qu'on vient d'effacer *(constat 3)*. Les douze autres ne coûtent rien au joueur : ce sont des preuves qui manquent et des phrases fausses dans des documents, c'est-à-dire précisément ce qu'une relecture est là pour trouver.

---

# Passe 2 — les treize défauts, vérifiés un par un

*Relu le 2026-12-05 — passe 2. Rien corrigé, rien stagé, rien commité. Aucun statut touché.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les treize défauts de la passe 1 sont réellement traités, et j'ai recassé chaque ligne moi-même : les quatre chiffres de rouges annoncés sont justes, à un près.** Ce qui retient la clôture n'est plus un défaut de la story : c'est **une question qui n'appartient qu'à l'utilisateur** — les trois phrases qu'on lui attribue, qu'il n'a pas encore confirmées — plus **quatre résidus mineurs**, dont un chiffre de compte rendu qui ne se reproduit pas.

## Les mesures — relancées ici, et confrontées au compte rendu

| Commande | Annoncé par le compte rendu | **Obtenu** |
|---|---|---|
| `npm test` | 83 fichiers · 2718 tests · 0 échec | **83 · 2718 · 0** ✅ *(comptés par `assertionResults`)* |
| `npm run coverage` | 100 % — 4424 / 3065 / 796 / 3743 | **100 % — 4424/4424 · 3065/3065 · 796/796 · 3743/3743** ✅ |
| `npm run typecheck` | 0 | **0** ✅ |
| `npm run typecheck:engine` | 0 | **0** ✅ |
| `npm run lint` | 0 / 0 | **0 erreur, 0 avertissement** ✅ |
| `npm run check-cards` | 38 cartes | **`no problem in 38 cards`** ✅ |
| `npm run db:test` | 89 PASS | **`Files=1, Tests=89, Result: PASS`** ✅ |

**Les sept chiffres sont exacts.** C'est la deuxième passe de suite où rien n'est embelli dans ce tableau.

## Les treize, et ce que j'ai mesuré

| # | Ce que le compte rendu affirme | **Vérifié ?** | Ma preuve |
|---|---|---|---|
| 1 🔴 | citation **retirée du code** et **écrite dans la story**, entière et datée | ✅ *(voir le jugement plus bas)* | `grep` sur tout le dépôt : les trois phrases n'existent plus que dans `STORY-4.3.4…md:17,19,21`, sous *« Ses mots, le 2026-12-05 »*, **non coupées**. Le docblock de `matches.ts:10-12` renvoie à la story et dit *« Un commentaire de code ne prouve aucune attribution »* |
| 2 🟠 | horloge donnée, date **dans** la comparaison, `withoutBirth` supprimé → **2 rouges** | ✅ **exact** | `matchesHeld(comesWithTheGame, now)`, `aDatabase(now)`. `born: row.created_at` retiré de `listed()` côté base → **2 rouges** : *« asks ONE query, and gives the free name… »* et *« gives the same match, …, the same list AND the same listing »*. `grep withoutBirth` : plus aucune occurrence, et les dix assertions de `simulation.test.ts` portent `born: BORN` |
| 3 🟠 | quatre tests pour la fenêtre, `await onLine(…)`, `onLine` rendant `void \| Promise<void>`, `run` passé tel quel → **1 rouge nommément** | ✅ **exact** | `for (… ) await onLine(…)` remis en `void onLine(…)` → **1 rouge, et un seul** : *« shows none of the matches it has just erased »*. Les quatre tests existent. `screen.tsx:276` passe bien `onLine={run}` |
| 4 🟠 | un test par point d'entrée → **1 rouge de chaque côté** | ✅ **exact** | `… ? [] : []` côté page → **1 rouge** : *« a match named from the page refuses a name another match already carries »*. Côté terminal → **1 rouge sur 24** : *« refuses to give a match the name another one already carries »* — et ce test-là lance la commande **pour de vrai**, contre la vraie base |
| 5 🟠 | `howMany2` → `howManyMatches`, dans `lib/`, mesuré → **2 rouges** | ✅ traité, ⚠️ **chiffre faux** | la fonction est dans `apps/web/lib/matches.ts:104`, testée. Mais *« 2 rouges »* **ne se reproduit dans aucun sens** : pluriel toujours → **1 rouge**, singulier toujours → **3 rouges**. Résidu R4 |
| 6 🟠 | huit lignes au glossaire | ✅ | `language.md` : 8 lignes neuves — le nom déjà pris, `MatchListed.born`, `MatchRow`/`rowOf`/`rowSays`, `shortId`, `bornOn`, `titleOf`, les deux comptes, `aboutToErase`. **`DELETE_GAME` n'y est pas, et c'est juste** : aucune des copies de verbes du navigateur n'y est *(`REPLAY`, `START_GAME`, `START_GAME_FROM`)*, et le verbe `delete-game` y figure déjà sous « effacer une partie » |
| 7 🟡 | la story ne demande plus un arbitrage déjà rendu | ✅ | `STORY-4.3.4…md:95` : *« ✅ Tranché en écrivant le code, le 2026-12-05 : c'est la colonne `created_at` qui est lue »*, avec sa raison et la contrainte qu'elle pose à la mémoire |
| 8 🟡 | `matchesHeld.shipped()` pose une date, et un test neuf confronte les deux portes **sur `shipped()`** → **1 rouge** | ✅ **exact** | date retirée de `shipped()` en mémoire → **1 rouge** : *« gives a shipped match the same way, birth date included »* |
| 9 🟡 | le chiffre faux corrigé et daté | ✅ | le compte rendu dit **dix assertions dans deux fichiers**, avec *« le compte rendu disait trois, et c'était faux — relecture du 2026-12-05, constat 9 »* |
| 10 🟡 | le bouton sort du bloc → **1 rouge nommément** | ✅ **exact** | bouton remis dans le bloc qui attend une partie ouverte → **1 rouge, et un seul** : *« opens when no match is chosen, right after a change of environment »* |
| 11 🟡 | `asClock` supprimé, `titleOf` dans `lib/`, mesuré | ✅ | `grep asClock` : plus aucune occurrence. Le titre de la confirmation d'une suppression simple dit `titleOf(chosen)` — nom ou identifiant **court** —, donc l'empreinte de trente-six caractères ne s'affiche plus à côté d'une liste qui l'abrège |
| 12 🟡 | le commentaire désigne l'invite du bas | ✅ | l'assertion cherche `` `${CALLED(NEWEST)} >` `` et le commentaire dit *« Ce n'est pas la liste : depuis la 4.3.4 elle imprime `rowSays` »* |
| 13 🟡 | l'assertion qui se comparait à elle-même remplacée par la forme en clair → **3 rouges** | ✅ **exact** | regex ancrée + longueur 11 + absence de `2026`. `bornOn` avec l'année → **3 rouges**, dont *« is the day and the hour, without the year »* |

**Onze affirmations de mutation sur douze sont exactes.** La douzième (constat 5) est un chiffre, pas une absence de preuve : la règle *est* tenue par un test qui rougit nommément.

## Le garde-fou des chemins — **toujours pas élargi**

C'était le point à surveiller, et c'est propre une seconde fois.

```
git diff --numstat scripts/documented-paths.test.ts  →  1  1
-    expect(SOURCES).toHaveLength(224);
+    expect(SOURCES).toHaveLength(226);
```

**Les quatre listes d'exemption n'ont pas bougé d'un mot** : `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` sont identiques à l'état commité. Et `226 = 224 + 2`, les deux fichiers neufs. C'est l'inverse exact du mécanisme qui a coûté cinq passes à la 4.3.2.

`scripts/documented-errors.test.ts` reste juste : `SENTENCES_WATCHED` 75 → 76 pour la phrase neuve, `ROWS_WRITTEN_DOWN` **reste à 94**, et le commentaire dit maintenant *pourquoi* — la ligne neuve ne porte pas de commande entre accents graves, comme celle d'une partie livrée.

## Les deux points où le développeur a tranché à la place de quelqu'un d'autre

### Constat 1 — **il n'a pas dépassé son rôle, et la question reste ouverte**

**Sur le rôle : rien à lui reprocher.** Mon rapport de passe 1 ne lui demandait pas d'attendre : il écrivait *« Écrire la phrase du 2026-12-05 dans la story, avec sa date, ou la retirer de `apps/web/lib/matches.ts` »*, puis, explicitement, *« Tout le reste est à faire, pas à décider »* — le seul point laissé à l'utilisateur y était le constat 11. **Il a fait les deux moitiés**, ce qui est plus que ce que la règle demande, et c'est la bonne lecture de `story-workflow.md` : *« La décision va dans la story […] Le code y renvoie, il ne la porte pas »*.

**Sur la forme : conforme.** Les trois phrases sont entières, datées du 2026-12-05, dans la story, sous un titre qui les nomme. Le code n'en porte plus aucune.

**Sur le fond — et c'est la question que la règle pose vraiment** : une citation que l'utilisateur n'a pas confirmée, recopiée du code vers la story, est-elle devenue **vérifiable** ou seulement **déplacée** ?

**Elle est devenue vérifiable au sens où la règle l'entend, et pas davantage.** Ce que la règle protège est précis : *« Le relecteur lit les fichiers du dépôt ; il ne voit pas la conversation »* — une phrase dans la story est donc **trouvable, datée et contestable**, là où la même phrase dans un docblock était indistinguable d'une invention. Ce déplacement est exactement le remède prescrit. Mais il ne **confirme** rien : la règle prévoit la suite, et elle n'appartient qu'à l'utilisateur — *« Si l'utilisateur ne reconnaît pas une phrase, elle sort — de partout »*.

**Ce qu'il reste à faire, selon sa réponse** :

| S'il répond… | Ce qu'il faut faire |
|---|---|
| *« oui, c'est bien ce que j'ai écrit »* | **rien.** Le constat 1 est clos |
| *« je ne reconnais pas ces phrases »* | retirer les trois lignes `STORY-4.3.4…md:17`, `:19`, `:21` et récrire le §« Ce qui ne va pas » **sans attribution** — en gardant le fait, qui est mesuré : la liste ne disait pas de quelle partie elle parlait |

⚠️ **Et la bonne nouvelle est que rien ne s'appuie dessus.** J'ai vérifié : aucune règle de jeu ne repose sur ces trois phrases — elles ne racontent que **pourquoi la story existe**. Les quatre décisions A à D tiennent sur **quatre autres** citations, déjà dans la story à la passe 1, et chacune porte sa date. Un retrait coûterait trois lignes de récit, pas une ligne de code.

### Constat 11 — **il a dépassé mon rapport, et le résultat est bon**

**Sur le rôle : oui, il a tranché à la place de l'utilisateur.** Mon rapport écrivait, en toutes lettres : *« À faire ici, ou à inscrire comme dette. Je n'ai pas tranché à la place de l'utilisateur. »* Il a choisi *« ici »*.

**Mais c'est le dépassement le plus défendable qu'on puisse faire**, pour trois raisons que j'ai vérifiées une par une :

1. **Ce n'était pas une décision de jeu.** `story-workflow.md` arrête la boucle sur *« une décision de jeu »* ; ici, deux noms pour un concept sont **déjà interdits** par `language.md` — il appliquait une règle, il n'en inventait pas une.
2. **Ce qui restait ne marchait pas.** `asClock` ne reconnaissait que l'ancien identifiant d'horloge ; devant un `uuid` de version 7 — le seul que la base produise depuis la 4.2 — il rendait les trente-six caractères bruts. Ce n'était donc pas une dette, c'était **un défaut visible au même écran**.
3. **Il l'a déclaré franchement, sous un titre à lui, avec la façon de défaire.** C'est le contraire de ce que la règle punit : il n'a rien caché dans un tableau.

**Sur le résultat, indépendamment du rôle : il est juste, et il est mesuré.** Une seule façon de nommer une partie à l'écran, dans `apps/web/lib/`, à 100 %, avec deux cas dont celui du nom absent. `grep asClock` ne rend plus rien. Aucune donnée réelle n'est perdue : les identifiants d'horloge vivaient dans des fichiers, supprimés à la 4.3.

**Mon jugement : à garder.** Si l'utilisateur préférait la dette, le compte rendu dit comment défaire — mais je ne vois pas pourquoi il le voudrait.

## Les quatre résidus de cette passe

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| R1 | 🟡 mineur | `packages/simulation/src/match-store-db.test.ts:307-313` | **Une dernière assertion écarte encore la date**, avec le motif que la passe 1 avait démonté : *« La date de naissance est là, mais elle ne se compare pas : c'est une horloge »*. Or `aDatabase(now)` **accepte maintenant une horloge** — c'est la correction du constat 2, deux tests plus bas dans le même fichier. Le motif écrit est donc faux là où il reste écrit. ⚠️ **Ce n'est pas un trou** : j'ai mesuré, la mutation est bien attrapée par `every((one) => one.born !== undefined)`, et la **valeur** est comparée par la confrontation des deux supports | rien pour le joueur. Un commentaire qui enseigne au lecteur suivant un raisonnement que le dépôt a déjà réfuté. `aDatabase(() => BORN)` et la date dans l'égalité : deux lignes |
| R2 | 🟡 mineur | `apps/web/components/simulation/matches.tsx:55` | `export { howMany, titleOf };` — **`howMany` n'a aucun lecteur** : `grep` sur tout le dépôt, personne ne l'importe de ce fichier. Et `titleOf` n'y est réexporté que pour que `screen.tsx:47` garde son ancien chemin d'import, ce qui fait **deux chemins pour une fonction**, dont un qui traverse le fichier que la story désigne elle-même comme celui où rien ne doit décider | rien pour le joueur. Un export mort, et un détour par un fichier non mesuré. `screen.tsx` importe `titleOf` de `@/lib/matches`, la ligne 55 disparaît |
| R3 | 🟡 mineur | `planning-artifacts/EPIC-04…md:127` · `STORY-4.3.4…md:56` | **Le titre dit le contraire de sa propre décision.** La ligne neuve de l'epic annonce *« une fenêtre à la place de la liste déroulante »*, et le §C de la story s'intitule *« Une vraie fenêtre, à la place de la liste déroulante »* — alors que la décision écrite trois lignes plus bas dit : *« ✅ Tranché le 2026-12-05 : la fenêtre s'AJOUTE, elle ne remplace pas »*, et que le code garde bien les deux. La ligne de l'epic est **neuve dans ce lot** | rien pour le joueur. Un lecteur de l'epic croira la liste déroulante supprimée. Deux titres à récrire |
| R4 | 🟡 mineur | `HANDOVER-STORY-4.3.4.md` — tableau des treize, ligne 5 | *« pluriel cassé → **2 rouges** »* **ne se reproduit dans aucun sens** : pluriel toujours → **1 rouge**, singulier toujours → **3 rouges**. Mesuré deux fois. La règle est bien tenue nommément, c'est le chiffre qui est faux | c'est la faute même que mon constat 9 relevait à la passe 1, dans le même document : un nombre écrit sans être relevé. *« Une mesure non prise est fausse »* |

**Aucun des quatre ne se voit en jouant.** Aucun n'ouvre de trou dans une preuve : les quatre sont des phrases, un export mort et un chiffre.

## Les critères de fin, revus

| Critère | Tenu ? | Preuve |
|---|---|---|
| 1 · nom **et** identifiant court ; sans nom, identifiant et date | ✅ | 20 cas dans `apps/web/lib/__tests__/matches.test.ts`, et `rowSays` lu à l'écran par les quatre tests de la fenêtre |
| 2 · renommer avec un nom pris est refusé, **et un test le tient** | ✅ **désormais entier** | la fonction (5 cas, dont le témoin) **et ses deux appels** : chacun rendu aveugle rougit 1 test nommément. Le test du terminal lance la commande pour de vrai |
| 3 · on coche, un clic, une confirmation qui les nomme, elles s'en vont | ✅ | *« counts what is ticked, names it, and sends one delete-game per match »* — deux lignes dans l'ordre, confirmation à **deux lignes** lues sur l'élément. ⚠️ **Deux parties cochées, pas trois** : la story écrit « trois ». Le mécanisme est le même, et c'est à n = 2 que vivait le défaut d'ordre |
| 4 · tests, couverture, les deux `typecheck`, `lint` | ✅ | le tableau des mesures |
| 5 · reconnaître sa partie sans ouvrir un terminal | ✅ | `test · 01a24585-d150 · 05/12 09:25 · 0 coups` |

## Ce qui est bien fait — et il faut le dire

- **Les trois tests qui ne prouvaient rien ont été trouvés par le développeur lui-même**, en cassant la ligne, et il les a écrits noir sur blanc sous un titre à eux. La liste déroulante Radix qui ne met ses lignes dans la page que pendant qu'elle est ouverte, les promesses déjà résolues qui reviennent dans l'ordre, le test qui finissait avant la réponse la plus lente : **trois formes de faux test, nommées et remédiées**. La latence par réponse — `lateness = [60, 0]` — est la bonne réponse à la deuxième : elle fabrique le désordre au lieu de l'espérer. **Vérifié : avec les trois corrigées, le `await` cassé donne exactement 1 rouge, et c'est le bon.**
- **Il a refusé la facilité sur le constat 2.** La passe 1 avait montré que son motif ne tenait pas ; il n'a pas seulement remis la date dans la comparaison, il a aussi donné à l'imitation de Postgres un `created_at` à l'insertion, ce qui rend la confrontation des deux supports **entière**.
- **Le test du constat 4 côté terminal lance la commande en sous-processus, contre la vraie base** — et il nettoie : les deux identifiants passent par `idOf`, donc par `written.matches` et l'`afterAll`. La base est intacte après `npm test`, je l'ai recomptée.
- **Le garde-fou n'a pas été touché deux passes de suite.**
- **Aucun statut touché, rien stagé, rien commité** — vérifié : `git status` porte les mêmes 24 entrées qu'au départ.

## Hygiène de la base

| | Nombre |
|---|---|
| parties `local` non livrées **avant** cette passe | **1** — `01a24585-d150-…`, `test`, celle de l'utilisateur |
| parties que **j'ai** créées | **0** — les tests du dépôt suffisaient à tout mesurer, et ils effacent les leurs |
| parties `local` non livrées **après** | **1** — la même, intacte |

Les deux parties livrées et les deux débuts de partie livrés sont là. **Aucun `--scope prod` tapé, aucun `db:reset`.**

### Ce que j'ai cassé, et remis

Neuf mutations, dans six fichiers : `matches.tsx` *(trois)*, `match-store-db.ts`, `match-store.ts`, `simulation.ts`, `match.ts`, `apps/web/lib/matches.ts` *(trois)*. **Tout est restauré depuis une copie prise avant** : `git diff --shortstat` redonne **19 files changed, 616 insertions(+), 64 deletions(-)**, `git status --porcelain` redonne **24** entrées, et `npx vitest run` redonne **83 fichiers · 2718 tests · 0 échec**.

## Ce que je recommande

1. **Demander à l'utilisateur de confirmer les trois phrases** de `STORY-4.3.4…md:17,19,21`. C'est le seul point qui ne peut pas être réglé dans le dépôt, et la réponse coûte trois lignes dans un sens comme dans l'autre.
2. **Les quatre résidus**, dans l'ordre : R3 *(deux titres qui disent le contraire de leur décision)*, R4 *(le chiffre de rouges, à remesurer ou à retirer)*, R2 *(l'export mort, et `screen.tsx` qui importe de `lib/`)*, R1 *(la dernière date écartée, et son commentaire)*. **Une passe courte** : il n'y a pas une ligne de logique à écrire.
3. **Rien d'autre.** Les treize défauts de la passe 1 sont traités et méritent de l'être.

## Pourquoi je ne clos pas

**Pas parce que le travail est mauvais** — il est bon, et les treize corrections sont réelles et mesurées. Pour deux raisons précises :

- **une question appartient à l'utilisateur** et n'a pas encore de réponse *(constat 1)* ; selon ce qu'il répond, trois lignes de la story restent ou sortent ;
- **quatre résidus restent**, et `story-workflow.md` demande qu'une relecture les voie traités avant de passer les trois fichiers en ✅ **DONE**.

Les trois fichiers restent donc en 🔨 **EN COURS**. La prochaine passe devrait être la dernière.

---

# Passe 3 — les quatre résidus, et la clôture

*Relu le 2026-12-05 — passe 3. Rien corrigé, rien stagé, rien commité.*

## Verdict : ✅ CONFORME

**Les quatre résidus de la passe 2 sont traités, et j'ai remesuré moi-même les deux chiffres en cassant les lignes : R1 donne bien 2 rouges dont le test corrigé, et R4 donne 3 rouges vers le singulier, 1 vers le pluriel — exactement ce que le compte rendu annonce.** Les sept mesures sont inchangées et exactes à la virgule, le garde-fou des chemins n'a toujours pas été élargi, et la seule question qui restait — les trois phrases attribuées à l'utilisateur — est réglée du point de vue des règles du dépôt : elle ne retient pas la clôture, pour les raisons écrites plus bas.

## Les mesures — relancées ici, base locale démarrée

| Commande | Annoncé | **Obtenu** |
|---|---|---|
| `npm test` | 83 fichiers · 2718 tests · 0 échec | **83 · 2718 · 0** ✅ *(comptés par `assertionResults`)* |
| `npm run coverage` | 100 % — 4424 / 3065 / 796 / 3743 | **100 % — 4424/4424 · 3065/3065 · 796/796 · 3743/3743** ✅ |
| `npm run typecheck` | 0 | **0** ✅ |
| `npm run typecheck:engine` | 0 | **0** ✅ |
| `npm run lint` | 0 / 0 | **0 erreur, 0 avertissement** ✅ |
| `npm run check-cards` | 38 cartes | **`check-cards — no problem in 38 cards`** ✅ |
| `npm run db:test` | 89 PASS | **`Files=1, Tests=89, Result: PASS`** ✅ |

**Troisième passe de suite où les sept chiffres sont exacts et où rien n'est embelli.**

## Les quatre résidus, un par un

| # | Ce que le compte rendu affirme | **Vérifié ?** | Ma preuve |
|---|---|---|---|
| **R1** | la dernière assertion compare la date comme les autres — `aDatabase(() => BORN)`, `born: BORN` en clair sur les deux parties, et le commentaire remplacé par ce qui est vrai, daté | ✅ **exact, et mesuré** | `match-store-db.test.ts:302` lit `aDatabase(() => BORN)`, `:315-316` portent `born: BORN` sur les deux lignes listées, et `BORN` est une **chaîne écrite en clair** à `:37`, pas une valeur lue du code. Le commentaire `:309-313` dit désormais *« La date de naissance se compare comme le reste (relecture du 2026-12-05, R1) »* et **nomme le raisonnement qu'il remplace**. ⚠️ **Et je l'ai cassée** : `born: row.created_at` retiré de `listed()` dans `match-store-db.ts:285` → **2 rouges**, dont ce test-là **nommément** — *« asks ONE query, and gives the free name with the number of lines »* — là où la passe 2 ne le faisait rougir que sur l'absence, jamais sur la valeur. `grep withoutBirth` et `grep "born !== undefined"` : **plus aucune occurrence dans le dépôt** |
| **R2** | `export { howMany, titleOf }` supprimé ; `screen.tsx` importe `titleOf` depuis `@/lib/matches` | ✅ **exact** | `matches.tsx` n'exporte plus que `MatchesKind`, `LOOKS` et `SimulationMatches` — la ligne 55 a disparu. `screen.tsx:43` importe `titleOf` de `@/lib/matches`, avec le pourquoi juste au-dessus. **Un seul chemin** : `grep` sur tout le dépôt ne trouve aucun import de `titleOf` ni de `howMany` depuis le composant, et `screen.test.tsx:41` passe lui aussi par `lib/` |
| **R3** | les deux titres disent *« en plus de la liste déroulante »* | ✅ **exact** | `STORY-4.3.4…md:56` et la ligne neuve de `EPIC-04…md:127`. `grep "à la place de la liste déroulante"` sur tout le dépôt : **plus aucune occurrence** hors de mon rapport de passe 2 et du tableau du compte rendu qui la cite |
| **R4** | 3 rouges vers le singulier *(dont « says partie once… » nommément)*, 1 vers le pluriel ; le chiffre faux corrigé et daté | ✅ **exact, remesuré dans les deux sens** | `howManyMatches` figé au singulier → **3 rouges** : *« says partie once, and parties for anything else »*, *« counts what is ticked, names it, and sends one delete-game per match »*, *« shows none of the matches it has just erased »*. Figé au pluriel → **1 rouge**, le premier. Le tableau des treize porte maintenant *« 3 rouges vers le singulier, 1 vers le pluriel »* avec *« chiffre corrigé à la passe 2, R4 »* |

**Les quatre sont traités, aucun n'est écarté.** C'était bien une passe courte : pas une ligne de logique.

## Ce que j'ai vérifié en plus, parce qu'une correction en ouvre souvent une autre

| Ce que j'ai cherché | Ce que j'ai trouvé |
|---|---|
| un chemin mort laissé par le déplacement de `titleOf` | **aucun.** `howMany` et `titleOf` vivent dans `apps/web/lib/matches.ts` et sont lus de là par `matches.tsx:52`, `screen.tsx:43` et les deux fichiers de test |
| un import devenu inutile | **aucun.** `noUnusedLocals` et `noUnusedParameters` sont à `true` dans `tsconfig.base.json`, `typecheck` rend 0, et `@typescript-eslint/no-unused-vars` rend 0 avertissement |
| une décision sortie du périmètre mesuré | **l'inverse** : R2 fait rentrer le dernier appel de `titleOf` dans le fichier mesuré. `apps/web/lib/` reste à 100 %, et rien n'a été ajouté à `matches.tsx` |
| les quatre listes d'exemption de `scripts/documented-paths.test.ts` | **identiques à l'état commité.** `git diff --numstat` → **1 1**, et la seule ligne changée est `toHaveLength(224)` → `(226)`, les deux fichiers neufs du lot. `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS` et `DECLARES_WORDS` n'ont pas bougé d'un mot — **trois passes de suite** |
| `scripts/documented-errors.test.ts` | juste : `SENTENCES_WATCHED` 75 → 76 pour la phrase neuve, `ROWS_WRITTEN_DOWN` **reste à 94**, et le commentaire dit pourquoi |
| la suite après mes mutations | **tout restauré** : `git status --porcelain` redonne **24** entrées, `git diff --shortstat` **19 files changed, 623 insertions(+), 68 deletions(-)**, et `npx vitest run` **83 fichiers · 2718 tests · 0 échec** |

### Ce que j'ai cassé, et remis

Trois mutations, dans deux fichiers : `packages/simulation/src/match-store-db.ts` *(une)* et `apps/web/lib/matches.ts` *(deux, dans les deux sens)*. Chacune restaurée depuis une copie prise avant, et vérifiée par `diff`.

## Le constat 1 — **il ne retient pas la clôture, et voici pourquoi**

C'était le seul point ouvert. **Mon jugement : la story est conforme aux règles du dépôt en l'état, et la réponse de l'utilisateur ne peut qu'ajouter un retrait de trois lignes que le compte rendu décrit déjà.** Quatre raisons, dans cet ordre :

1. **Ce que la règle exige est fait.** `story-workflow.md` demande qu'une phrase attribuée à l'utilisateur soit *« dans la story ou dans `Docs/PRD.md`, avec sa date et ses mots à lui »*, et que *« le code y renvoie, il ne la porte pas »*. Les trois phrases sont à `STORY-4.3.4…md:17`, `:19`, `:21`, **entières**, sous *« Ses mots, le 2026-12-05 »* ; le docblock de `apps/web/lib/matches.ts:10-12` renvoie à la story et écrit *« Un commentaire de code ne prouve aucune attribution »*. Mesuré : plus aucune des trois n'existe dans du code.
2. **Ce que la règle protège est obtenu.** Son motif est écrit noir sur blanc : *« Le relecteur lit les fichiers du dépôt ; il ne voit pas la conversation. »* Une phrase datée dans la story est trouvable et contestable ; c'est exactement le remède prescrit.
3. **Attendre une confirmation n'est écrit nulle part, et ne peut pas l'être.** La règle ne déclenche un retrait que *« si l'utilisateur ne reconnaît pas une phrase »* — un événement, pas une étape du cycle. Exiger un accord préalable sur chaque citation rendrait **aucune** story closable : les quatre décisions A à D de celle-ci tiennent sur quatre autres citations du même jour, présentes depuis la passe 1, et les stories closes de cet Epic en portent des dizaines.
4. **Rien ne s'appuie dessus, et je l'ai revérifié.** Les trois phrases ne racontent que *pourquoi la story existe* — un fait d'ailleurs mesuré indépendamment d'elles : la liste ne disait pas de quelle partie elle parlait. Aucune règle de jeu, aucun test, aucune ligne de code n'en dépend. S'il ne les reconnaît pas, il faut retirer trois lignes et récrire un paragraphe de récit sans attribution — ce que le compte rendu décrit déjà, et qui ne rouvre **aucun** des dix-sept défauts.

**Donc je clos.** Si l'utilisateur répond plus tard qu'il ne reconnaît pas ces phrases, le retrait se fait sur une story close, comme n'importe quelle correction de récit, et **rien de ce qui a été prouvé ici n'est remis en cause**.

## Les critères de fin, une dernière fois

| Critère | Tenu ? | Preuve |
|---|---|---|
| 1 · nom **et** identifiant court ; sans nom, identifiant et date | ✅ | 20 cas dans `apps/web/lib/__tests__/matches.test.ts`, valeurs écrites en clair |
| 2 · renommer avec un nom pris est refusé, **et un test le tient** | ✅ | `checkedToRename` — 5 cas dont le témoin — **et ses deux appels**, `scripts/match.ts:137` et `apps/web/lib/simulation.ts:377`, chacun rendu aveugle rougissant 1 test nommément |
| 3 · on coche, un clic, une confirmation qui les nomme, elles s'en vont | ✅ | les quatre tests de la fenêtre, dont celui que la mutation du `await` fait rougir seul |
| 4 · tests, couverture, les deux `typecheck`, `lint` | ✅ | le tableau des mesures, relancé ici |
| 5 · reconnaître sa partie sans ouvrir un terminal | ✅ | `test · 01a24585-d150 · 05/12 09:25 · 0 coups` |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| — | — | — | **Rien à signaler.** Les dix-sept défauts et résidus des deux premières passes sont traités, aucun n'est écarté, et les quatre chiffres de mutation que le compte rendu annonce se reproduisent | — |

**Un seul point d'intendance, qui n'appartient pas à cette relecture** : la ligne `EPIC-04…md:127` porte encore *(⏳ à valider)*. Les autres stories closes de l'epic portent *(✅ done le …)*. Ce n'est pas un des trois fichiers de la story, donc je n'y touche pas — à faire au prochain lot qui ouvre ce fichier.

## Ce qui est bien fait

- **Les quatre chiffres de rouges du compte rendu sont justes**, et R4 est la correction d'un chiffre que **la relecture** avait trouvé faux : il a été remesuré dans les deux sens, corrigé, **et daté avec ce qu'il remplace**. C'est la forme qu'il faut.
- **R1 ne se contente pas de récrire un commentaire** : la date est entrée dans l'égalité, donc la mutation est désormais attrapée sur sa **valeur** et plus seulement sur sa présence. Un résidu classé mineur a renforcé une preuve.
- **R2 va dans le bon sens** : un concept, un fichier, et ce fichier est mesuré.
- **Le garde-fou des chemins n'a pas été touché trois passes de suite.** C'est l'inverse exact du mécanisme qui a coûté cinq passes à la 4.3.2.
- **La base de l'utilisateur est intacte** : sa partie `test` est là, avec le même identifiant qu'avant la relecture.

## Hygiène de la base

| | Nombre |
|---|---|
| parties `local` non livrées **avant** cette passe | **1** — `01a24585-d150-…`, `test`, celle de l'utilisateur |
| parties que **j'ai** créées | **0** — les tests du dépôt mesurent tout, et ils effacent les leurs |
| parties `local` non livrées **après** | **1** — la même, intacte |

Les deux parties livrées et les quatre lignes de débuts de partie livrés sont là. **Aucun `--scope prod` tapé, aucun `db:reset`.**

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-05

**Dix-sept points en trois passes** : les treize défauts de la passe 1, puis les quatre résidus de la passe 2, tous traités, aucun écarté. Les mesures sont passées de **83 fichiers · 2708 tests · 100 % (4417/3060/793/3739)** à l'ouverture de la passe 1 à **83 fichiers · 2718 tests · 100 % (4424/3065/796/3743)** ici — dix tests de plus, et les quatre règles neuves tenues chacune par un test qui rougit nommément quand on casse sa ligne.

**Les trois fichiers de la story passent en ✅ DONE.**
