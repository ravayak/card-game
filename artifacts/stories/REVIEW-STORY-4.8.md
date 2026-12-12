# Review — STORY 4.8 : Les hooks git : la suite avant un envoi, et une branche avant d'écrire

## Statut : ✅ **DONE** — relue en cinq passes, close le 2026-12-11. Les 2 majeurs et 8 mineurs des passes 1 à 4 sont traités *(un mineur de la passe 3 retiré, il était faux)*, et la passe 5 n'a trouvé **aucun défaut neuf** : les onze règles de la story sont chacune tenues par un test nommé, cassées une par une. Mesures de clôture : **2882 tests / 88 fichiers / 0 rouge**, couverture **100 %**, `typecheck` et `typecheck:engine` **0**, `lint` **0**, `npm run verify` vert en **57 s**, `core.hooksPath` = `.githooks`.

*Relu le 2026-12-10, puis le 2026-12-11.*

---

## La passe 1

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Les deux hooks existent, sont exécutables, parlent français, refusent ce qu'ils doivent refuser, et les neuf tests les lancent **pour de vrai** — toutes les mesures du compte rendu sont exactes, y compris les quatre chiffres de couverture. Deux choses ne tiennent pas : **`curl` absent fait dire au hook une phrase fausse** *(mesuré, et c'est exactement ce que la décision C voulait éviter)*, et **`.claude/rules/language.md` est modifié sans être déclaré, vers un fichier de règle qui appartient à la story 4.11**.

---

## Les mesures

Toutes prises le 2026-12-10, base locale debout *(Docker, `supabase_*_card-game`, `.env.local` présent, l'URL répond)*.

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(compté avec vitest, `--reporter=json`)* | **2873 tests, 88 fichiers, 0 rouge** — 53 s |
| `npm run coverage` | **100 %** — 4645/4645 instructions · 3250/3250 branches · 854/854 fonctions · 3923/3923 lignes |
| `npm run typecheck` | **0** |
| `npm run typecheck:engine` | **0** |
| `npm run lint` | **0** |
| `npm run verify` *(les quatre d'affilée)* | **vert — `real 1m3,474s`** |
| `npm run db:test` | **120 tests, 2 fichiers, PASS** |
| `git config core.hooksPath` | **`.githooks`** |
| `scripts/hooks.test.ts` | **9 assertions, 9 vertes** |

**Le compte rendu annonce 2873 / 88, 62 s pour `verify`, 0 / 0 / 0 et 100 % : tout est confirmé** *(63 s chez moi contre 62, la même mesure)*.

`npm run db:reset` **n'a pas été lancé** : il efface les parties locales de l'utilisateur, et cette story ne touche ni migration ni schéma. `db:test` seul, vert.

**`vitest.config.ts` n'est pas modifié** *(`git diff` vide, dernier commit le touchant : `e2eb7fd`)* : **aucune exclusion neuve**. Le 88e fichier est `scripts/hooks.test.ts`, un fichier de test — il n'entre pas dans la mesure, et les 238 de `documented-paths.test.ts` comptent bien un fichier de plus sous `scripts/`.

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` vert, couverture 100 %, `typecheck`/`typecheck:engine`/`lint` à zéro | ✅ | tableau ci-dessus |
| `.githooks/pre-commit` et `.githooks/pre-push` existent et sont **exécutables** | ✅ | `-rwxr-xr-x` tous les deux |
| leurs **messages sont en français** | ✅ | `pre-commit:22-31` et `pre-push:27-29,40-63` — lancés à la main, sortie recopiée plus bas |
| `npm run install-hooks` existe | ✅ | `package.json` — `git config core.hooksPath .githooks` |
| **sa section est dans `Docs/commandes/README.md`**, avec sa ligne dans la table des matières | ✅ | sections `## npm run verify` et `## npm run install-hooks`, et **5** lignes ajoutées à la table des matières *(le compte rendu en annonce 4)* |
| `.claude/rules/branche-avant-de-coder.md` est écrite | ✅ | 79 lignes, les deux règles, ce que les hooks ne protègent pas, les trois citations datées |
| `build-test-dev-commands.md` dit que le hook d'envoi lance la suite | ✅ | deux lignes au résumé, et deux paragraphes sous la consigne du moteur |
| **les hooks sont installés sur cette machine** | ✅ | `git config core.hooksPath` → `.githooks` |
| le hook de commit **refuse `main`** et laisse passer une autre branche | ✅ | les deux premiers tests, et lancé à la main dans ce dépôt : **exit 1** |
| le hook d'envoi **tourne une seule fois** quel que soit le nombre de références | ✅ | **vérifié en cassant la règle**, voir plus bas |
| le hook d'envoi **lance les quatre** *(décision E)* et refuse si l'une rougit | ✅ | `verify` = `test && typecheck && typecheck:engine && lint`, et le test `exits: 1` |
| **chaque message dit quoi taper** | ✅ | `git switch -c`, `git commit --no-verify`, `git push --no-verify`, `npm run db:start`, `supabase status -o env`, `npm run install-hooks` |

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `.githooks/pre-push:52-55` | **`curl` introuvable fait imprimer « La base locale ne répond pas » alors qu'elle répond.** Mesuré : hook lancé dans un dépôt jetable, base debout, `PATH` réduit à un dossier sans `curl` → *« ⛔ La base locale ne répond pas sur http://127.0.0.1:45917 »*, exit 1, et `npm` jamais appelé. Le `2>/dev/null` de la ligne 52 **avale même le `command not found` de bash**, donc rien ne trahit la vraie cause. Aucun test ne couvre ce cas | la décision C exige que le message **nomme la cause et la commande** ; ici il nomme une cause fausse et une commande qui ne répare rien, et le pas suivant est `--no-verify`. Correctif : trois lignes — `command -v curl` avec son propre refus, ou la sonde sans dépendance de bash *(`exec 3<>/dev/tcp/host/port`)*, que le compte rendu déclare honnêtement n'avoir **pas** essayée |
| 2 | 🟠 majeur | `.claude/rules/language.md:13` | **Fichier modifié que le compte rendu ne déclare pas** — il n'est ni dans le tableau des fichiers livrés ni dans les trois écarts. Et ce qu'il écrit **renvoie à `./commentaires-en-anglais.md`**, un fichier **non suivi par git qui appartient à la story 4.11**. Aucun test ne vérifie les liens des règles | ou bien le lot de la 4.8 emporte un livrable de la 4.11 *(périmètre élargi en silence)*, ou bien il commite une règle avec **un lien mort**. À trancher, pas à deviner |
| 3 | 🟡 mineur | `.githooks/pre-push:52` | la sonde accepte **n'importe quelle réponse HTTP** : chez moi l'URL rend **404** et le hook conclut que la base est debout. Kong debout avec Postgres mort passerait donc | la phrase du refus parle de « la base », la mesure ne parle que de la passerelle. C'est une sonde de vie, pas de santé — assumable, mais à savoir |
| 4 | 🟡 mineur | `.githooks/pre-push:9-11` | **ne jamais lire l'entrée standard a un prix non écrit** : le hook ne peut pas distinguer une suppression de branche *(`git push origin :vieille-branche`)* d'un envoi de code, et lui fait payer les 63 secondes | une gêne, pas un défaut ; mais le commentaire ne nomme que le bénéfice |
| 5 | 🟡 mineur | `.claude/rules/branche-avant-de-coder.md:5` | le texte du lien dit `Ecalis/app/.githooks/` et le lien pointe sur `.claude/rules/supabase-legend-state-ecalis.md` | un lecteur qui clique n'arrive pas où le texte annonce |
| 6 | 🟡 mineur | `HANDOVER-STORY-4.8.md:22` | *« leurs quatre lignes dans la table des matières »* — il y en a **cinq** *(deux commandes, trois sous-sections)* | un chiffre faux dans un compte rendu, à corriger comme les autres |

**Aucun constat bloquant.**

---

## Les quatre doutes du compte rendu — mes réponses

### 1. `curl` : le doute est fondé, et le message est bien faux

**Les dépendances du hook d'envoi, lues et éprouvées** : `bash`, `git`, `sed`, `tail`, `tr`, **`curl`**, `npm` *(et `cat` pour `pre-commit`)*. Rien d'autre — ni `psql`, ni `docker`, ni `nc`.

Mesuré, dans un dépôt jetable de mon dossier temporaire, avec un serveur HTTP qui répond à la place de la base :

| L'essai | Ce que le hook a dit |
|---|---|
| `curl` présent | *« ✅ Tout est vert. On envoie. »*, exit 0, `npm run verify` appelé **une** fois |
| `curl` retiré du `PATH`, **base toujours debout** | *« ⛔ La base locale ne répond pas sur … / Démarre Docker, puis : npm run db:start »*, **exit 1** |

**C'est un message faux**, et c'est le constat 1. C'est la plus sérieuse des quatre inquiétudes, et elle est jugée comme telle.

### 2. « works once » : le test tient bien la règle

J'ai cassé la ligne — enveloppé l'appel à `npm run verify` dans un `while read -r _ref; do … done`, la forme exacte du défaut visé — et relancé le fichier :

```
failed | works once, however many references the push carries
passed | les huit autres
```

**Un seul rouge, et c'est celui-là, nommément.** Le doute du compte rendu *(« le test passerait même si le hook était écrit avec une boucle qui ne lit rien »)* est vrai mais sans portée : une boucle qui ne lit rien tourne **une** fois, donc elle ne casse pas la règle. Le titre promet un peu plus large que ce qu'il attrape ; ce qu'il attrape est le défaut réel. **Rien à corriger.**

*(Fichier rendu octet pour octet : `md5sum` avant **et** après = `440823e6809cb8d65bfda3be4a378fdf`, mode `755` inchangé. La suite est verte.)*

### 3. Le test de `core.hooksPath` : c'est le bon outil, et son message dit la commande

Éprouvé : j'ai retiré le réglage, lancé ce seul test, puis l'ai remis.

```
AssertionError: les hooks ne sont pas installés sur cette machine : npm run install-hooks:
  expected '' to be '.githooks'
```

**Il est rouge sans l'installation, et sa phrase dit quoi taper** — l'exigence de la décision D est tenue à la lettre.

**Mon jugement** : oui, c'est le bon outil, parce que ce qu'on veut savoir **est** l'état d'une machine. Un hook non installé ne laisse aucune trace dans le code ; il n'y a donc **rien dans le dépôt** qu'un test puisse lire pour le découvrir. Les deux solutions de rechange sont pires : une installation automatique au `postinstall` écrit un réglage git sans le dire *(et se contourne en silence)*, et une intégration continue ne voit rien de la machine du développeur. Le prix est connu — ce test rougit sur toute machine neuve et sur toute copie du dépôt — et la décision D l'a payé sciemment. **Je garde ce test tel quel.**

Une réserve de vocabulaire, et une seule : son message est **en français** alors que c'est une sortie de test *(cf. `language.md`)*. Il est le seul du dépôt dans ce cas ? Non — il parle au développeur comme les hooks, et je ne compte pas ça comme un constat.

### 4. Un vrai `git push` vers GitHub : rien ne peut différer, et on peut le savoir sans pousser

**Je n'ai pas poussé vers `origin`, et c'était interdit.** Mais la question se tranche en lisant : un `pre-push` tourne **côté client, avant tout transport**, et git lui passe le nom et l'URL du distant en `$1`/`$2`, les références sur l'entrée standard. **Ce hook ne lit ni `$1`, ni `$2`, ni l'entrée standard** — il ne peut donc pas se comporter autrement selon que le distant est un dépôt nu du disque ou `git@github.com:…` en SSH. Le seul écart possible serait un hook qui inspecte l'URL, et celui-ci n'en a pas la moindre ligne.

**Donc ce n'est pas une limite de la preuve** : le dépôt nu local éprouve le chemin complet.

---

## Les trois écarts déclarés — vérifiés

### Écart 1 — les hooks installés **avant** le commit, contre la décision A

**Son raisonnement est exact, vérifié point par point.**

- *le test de D est-il rouge tant que les hooks ne sont pas installés ?* **Oui** — mesuré ci-dessus, réglage retiré, test rouge.
- *le commit de cette story serait-il refusé ?* **Oui.** Lancé à la main dans ce dépôt, sur `main`, sans rien commiter :

  ```
    ⛔ On ne commite pas sur main.
         git switch -c ma-modif
         git commit --no-verify
  ```
  exit **1**. La branche courante est `main`, les hooks sont installés : le commit de la 4.8 **sera** refusé.
- *la story a-t-elle été récrite pour couvrir l'écart ?* **Non**, et c'est honnête : le seul changement du fichier de la story est sa ligne de statut *(⏳ → 🔨)*. La décision A est intacte.

**Y avait-il une autre sortie ? Oui, une, et elle ne coûte rien** — et c'est celle que la règle neuve prescrit elle-même :

> **commiter ce lot sur une branche, puis amener `main` dessus par une fusion.**

Elle ne demande aucun `--no-verify`, elle n'enfreint aucune règle, elle laisse la suite verte, et la décision **B** la rend possible : *« `main` se met à jour en local »*. Le fond de la décision A est préservé — ce lot reste le dernier écrit avant que la règle s'applique — seule la mécanique change.

Les deux sorties que le compte rendu propose restent valables, l'une est juste moins propre : `git commit --no-verify` **une fois**, la porte que le hook nomme lui-même. Les autres ordres que j'ai envisagés ne marchent pas : commiter d'abord et installer ensuite laisse la suite rouge pendant tout le lot *(ce que le dépôt interdit)*, et scinder en deux commits ne fait que déplacer le refus sur le second.

**C'est la décision A de l'utilisateur, donc c'est à lui de trancher** ; ma recommandation est la branche plus fusion.

### Écart 2 — `npm run verify`, que la story ne nommait pas

**Déclaré, déclaré honnêtement, et je le valide.** Il est **bien déclaré dans `package.json`** :

```
"verify": "npm test && npm run typecheck && npm run typecheck:engine && npm run lint"
```

Ce sont **les quatre** de la décision E, dans l'ordre, et la chaîne s'arrête à la première rouge. **Il a sa section dans `Docs/commandes/README.md`** *(`## npm run verify`, avec le tableau des quatre et l'avertissement sur la base locale)* **et sa ligne dans la table des matières** — la règle sur toute commande neuve est tenue. Il est aussi au résumé de `build-test-dev-commands.md`. Mesuré : **vert en 1 m 3 s**.

Et sa raison d'être est juste : parce que le hook n'appelle **qu'une** commande, le test peut mettre un `npm` postiche en tête du `PATH` et prouver *qu'il l'appelle, et une seule fois*. Quatre appels en dur dans le shell rendraient le constat 2 bien plus flou.

### Écart 3 — les commentaires des fichiers neufs en anglais

**Conforme, et ça n'avait même pas besoin d'être un écart** : `language.md` rangeait déjà *« Commentaires dans le code »* dans la colonne anglaise **avant** ce lot. Les messages des hooks restent en français, comme le critère de fin l'exige. ✅

Ce qui est en revanche à régler est la modification **non déclarée** de ce même fichier — constat 2.

---

## Le périmètre

`git status` ne porte **aucun fichier que je ne puisse rattacher**. Les trois stories 4.9 / 4.10 / 4.11 et `.claude/rules/commentaires-en-anglais.md` sont des autres sessions, écartés comme demandé — sauf que **`language.md` pointe sur le dernier**, et c'est le constat 2.

Rien laissé derrière moi : **0** partie `local` non livrée en base *(compté avec `psql`)*, aucun serveur en marche, aucun fichier jetable dans le dépôt *(tout dans mon dossier temporaire)*, `--scope prod` jamais tapé.

## ⛔ Et `core.hooksPath` vaut bien `.githooks`

**J'y ai touché une fois**, pour éprouver le doute 3 : retiré, un test lancé, remis dans la même commande. **Vérifié en dernier geste : `git config core.hooksPath` → `.githooks`.** `.githooks/pre-push` a lui aussi été cassé puis rendu, `md5sum` identique avant et après.

---

## Ce qui est bien fait

- **Les neuf tests lancent les vrais fichiers**, dans un dépôt git jetable avec un dépôt nu en face, un `npm` postiche en tête du `PATH` et un serveur HTTP qui tient lieu de base. C'est la seule preuve possible pour du shell, et elle est prise.
- **Trois des neuf prouvent que le hook s'arrête AVANT les quatre vérifications** quand la base manque — `expect(asked(home)).toEqual([])`. C'est le cœur de la décision C, et il est tenu par une assertion, pas par une phrase.
- **Le commentaire sur le serveur dans un autre processus** *(`spawnSync` bloque la boucle d'événements, donc `curl` attendait son propre appelant)* est écrit au-dessus du code, avec la mesure : 15,5 s → 0,6 s.
- **Le compte rendu ne cache rien** : les quatre doutes qu'il déclare sont les quatre bons endroits, et le plus grave des quatre est bien le plus grave.

---

## Ce que je recommande

1. **Corriger le constat 1** — le hook doit refuser avec sa propre phrase quand `curl` est introuvable, et un test doit le dire *(un `PATH` réduit dans le dépôt jetable suffit : je l'ai fait en quinze lignes)*. Retirer le `2>/dev/null` de la ligne 52, qui cache la seule trace de la vraie cause.
2. **Trancher le constat 2** : soit `.claude/rules/language.md` revient en arrière et attend la 4.11, soit son lien est assumé et le fichier lié entre dans le même commit — et dans les deux cas la ligne est **déclarée** dans le compte rendu.
3. **Soumettre l'écart 1 à l'utilisateur** avec la sortie propre : commiter ce lot **sur une branche** et amener `main` dessus par une fusion, sans `--no-verify`.
4. Les quatre mineurs, dans l'ordre : nommer dans le commentaire du hook ce que « ne jamais lire l'entrée standard » coûte *(une suppression de branche paie la suite)*, dire que la sonde ne prouve que la passerelle, réparer le lien de `branche-avant-de-coder.md:5`, et corriger « quatre lignes » en « cinq » dans le compte rendu.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 1, le 2026-12-10

**2 constats majeurs, 4 mineurs, 0 bloquant.** Toutes les mesures du compte rendu sont confirmées, les critères de fin sont tenus, et les deux majeurs se corrigent en quelques lignes. **La story n'est pas close** : la relecture repassera quand les constats 1 et 2 seront traités et que l'utilisateur aura tranché l'écart à sa décision A.

---

# La passe 2 — relue le 2026-12-11

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les deux majeurs de la passe 1 sont traités, et ils le sont bien** : chaque outil du hook d'envoi se nomme lui-même quand il manque *(cinq sur six, mesuré outil par outil)*, la sonde vise `/rest/v1/` avec `--fail` — ce qui est la seule forme qui marche, la vraie base locale répondant **404 à sa racine** —, et le fichier de règle sur les commentaires appartient bien à ce lot, avec la citation de l'utilisateur écrite en entier et datée. **Trois mineurs restent**, tous d'une ligne : le `git` de la liste des outils est inatteignable et le commentaire qui l'annonce est faux, quatre des six entrées de cette liste ne sont tenues par aucun test, et la story ne porte nulle part le cinquième livrable qu'elle a gagné en chemin.

---

## Les mesures — reprises toutes seules, après la dernière modification du lot

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(compté avec vitest, `--reporter=json`, `assertionResults`)* | **2875 tests, 88 fichiers, 0 rouge** |
| `npm run coverage` | **100 %** — 4645/4645 instructions · 3250/3250 branches · 854/854 fonctions · 3923/3923 lignes |
| `npm run typecheck` | **0** |
| `npm run typecheck:engine` | **0** |
| `npm run lint` | **0** |
| `npm run verify` *(les quatre d'affilée, chronométré)* | **vert — 60 s** |
| `scripts/hooks.test.ts` | **11 tests, 11 verts** |
| `git config core.hooksPath` | **`.githooks`** |
| `.githooks/pre-commit` lancé à la main sur `main` | refus, **exit 1**, message recopié plus bas |

**Le compte rendu annonce 2875 / 88, 11 tests, 100 % avec les quatre mêmes chiffres, 0/0/0 et 1 m 2 s pour `verify` : tout est confirmé** *(60 s chez moi contre 62, la même mesure)*.

`npm run db:test` n'a pas été relancé : le lot ne touche ni migration ni schéma, et la passe 1 l'avait mesuré vert *(120 tests)*.

---

## Les six constats de la passe 1 — un par un, vérifiés

| # de la passe 1 | Ce que le compte rendu dit en avoir fait | Ce que j'ai mesuré | Traité ? |
|---|---|---|---|
| 🟠 **1** — `curl` absent accusait la base | les sept outils sont vérifiés d'abord, chacun avec son propre refus | **cinq sur six se nomment eux-mêmes**, mesuré outil par outil *(tableau ci-dessous)*. `curl` retiré de la liste → **1 test rouge, nommément** *« names the missing tool, instead of blaming the database »* | ✅ **oui** *(une réserve : `git`, mineur 1)* |
| 🟠 **2** — `language.md` non déclaré, lien vers un fichier non suivi | écart **4** du compte rendu : les deux fichiers sont de ce lot | la citation de l'utilisateur est écrite **en entier et datée** dans `.claude/rules/commentaires-en-anglais.md:3` ; **tous les liens des quatre fichiers de règle du lot résolvent** *(13 liens vérifiés un par un, 0 mort)* ; l'écart est déclaré, et la décision est prise au lieu d'être laissée au relecteur | ✅ **oui** *(une réserve : mineur 3)* |
| 🟡 **1** — la sonde prenait n'importe quel code HTTP | elle vise `/rest/v1/` **avec `--fail`** | la vraie base : **404 à la racine, 200 sur `/rest/v1/`** ; `--fail` sur la racine échoue *(exit 22)*. Le serveur postiche du test reproduit **les deux** réponses. `--fail` retiré → **1 rouge, nommément** ; sonde ramenée sur la racine → **3 rouges** | ✅ **oui** |
| 🟡 **2** — le commentaire ne nommait que le bénéfice | il nomme le coût | `pre-push:13-17` : *« a push that only DELETES a branch pays the full 63 seconds for nothing »*, avec le renvoi à la passe 1 | ✅ **oui** |
| 🟡 **3** — le lien d'`Ecalis/app/.githooks/` | le dossier n'est plus un lien | `branche-avant-de-coder.md:5` : le chemin d'Ecalis est en code, nommé *« un dossier d'un autre dépôt, qui ne se lie pas d'ici »*, et le lien voisin pointe sur `supabase-legend-state-ecalis.md`, qui existe | ✅ **oui** |
| 🟡 **4** — *« quatre lignes »* de table des matières | **cinq** | `HANDOVER:22` dit cinq, et le diff de `Docs/commandes/README.md` en ajoute bien **5** | ✅ **oui** |

---

## Le point 1 — chaque outil se nomme-t-il ? **Cinq sur six, mesuré**

Dépôt jetable de mon dossier temporaire, hook lancé avec un `PATH` amputé d'un seul outil à la fois *(`env -i PATH=<un bin où tout est sauf celui-là>`)*, base locale debout :

| L'outil retiré | Ce que le hook a imprimé | Exit |
|---|---|---|
| `sed` | *« ⛔ Ce hook a besoin de « sed », et il est introuvable. »* | 1 |
| `tail` | *« … besoin de « tail » … »* | 1 |
| `tr` | *« … besoin de « tr » … »* | 1 |
| `curl` | *« … besoin de « curl » … »* — et **plus un mot sur la base** | 1 |
| `npm` | *« … besoin de « npm » … »* | 1 |
| ⚠️ `git` | `pre-push: line 29: git: command not found` puis `line 29: cd: null directory` — **pas la phrase du hook** | 1 |

**Les cinq premiers nomment l'outil et rien d'autre : la phrase fausse de la passe 1 a disparu.** Le sixième est le mineur 1 ci-dessous.

---

## Le point 2 — la sonde, et pourquoi la correction « évidente » était fausse

```
$ curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:54421        → 404
$ curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:54421/rest/v1/ → 200
$ curl --fail --silent --output /dev/null --max-time 5 http://127.0.0.1:54421  → échoue, exit 22
```

**Le développeur a raison, et il a eu raison de mesurer avant de corriger** : exiger un 2xx à la racine aurait refusé **tout** envoi sur cette machine. La sonde vise le chemin auquel la suite parle elle-même.

Et le serveur postiche du test a été refait pour ça — `hooks.test.ts:56-67` répond **404 partout sauf sur `/rest/v1/`**. C'est ce qui rend les trois mutations visibles :

| La ligne cassée | Tests rouges | Lesquels |
|---|---|---|
| sonde ramenée sur la racine | **3** | les trois qui poussent pour de vrai |
| `--fail` retiré | **1** | *« names the database when something answers that is not one »* |
| `curl` retiré de la liste des outils | **1** | *« names the missing tool, instead of blaming the database »* |

*(`.githooks/pre-push` rendu octet pour octet : `md5sum` = `46e15d82ca642920e5cb03e3c342fd53` avant **et** après les quatre brisures.)*

---

## Le point 3 — le fichier de règle sur les commentaires appartient-il à ce lot ? **Oui**

| La question | La réponse, vérifiée |
|---|---|
| la citation de l'utilisateur est-elle écrite dans le dépôt, datée ? | **oui** — `.claude/rules/commentaires-en-anglais.md:3` : *« Posée le 2026-12-10, quand l'utilisateur a ouvert `apps/web/lib/language.ts` : « c'est la cata je vois que tous les commentaires sont en français dans le code… Écris une rule qui prescrit que tous les commentaires doivent être en anglais mais que tu t'adresses à moi en français. Les docs et les stories doivent être rédigées en français également. » »*. **Entière, pas coupée**, et plus longue que celle du compte rendu |
| le fichier qu'elle cite existe-t-il ? | **oui** — `apps/web/lib/language.ts` |
| la ligne de `language.md` et le fichier tiennent-ils debout ensemble ? | **oui**. `language.md:13` rangeait déjà *« Commentaires dans le code »* du côté anglais ; la ligne neuve ajoute le renvoi et sa date, et le fichier lié **dit qu'il ne fait que développer cette ligne** — *« Cette règle n'est pas neuve … rien ne la vérifiait »*. Les deux ne se contredisent nulle part, et aucun ne promet un test qui n'existe pas : le fichier écrit noir sur blanc *« tant qu'il n'existe pas, la règle est une intention »* |
| le lien est-il mort ? | **non**, et aucun des 13 liens des quatre fichiers de règle du lot ne l'est — vérifiés un par un |
| la frontière avec la story 4.11 est-elle propre ? | **oui**. Ce lot porte **la règle**, la 4.11 portera **la traduction des 4578 lignes** ; `STORY-4.11:21` le dit de son côté. Les deux fichiers partant dans le même commit, le renvoi ne peut pas naître mort |

**Je valide la décision du développeur.** Le seul reste est que la **story**, elle, ne dit rien de ce cinquième livrable — mineur 3.

---

## Le point 4 — l'envoi qui ne supprime qu'une branche : **un prix acceptable, et je ne demande pas de réparation**

**Mesuré**, dépôt jetable avec un dépôt nu en face et un `npm` postiche :

```
$ git push origin --delete jetable
  ✅ Tout est vert. On envoie.
 - [deleted]         jetable
$ cat calls.txt
run verify
run verify        ← la suppression a bien payé un « run verify » de plus
```

**Donc le doute du développeur est exact** : une suppression de branche paie les quatre vérifications. Et git donne de quoi la reconnaître — j'ai lu son entrée standard :

```
(delete) 0000000000000000000000000000000000000000 refs/heads/jetable2 d71f9af…
```

**Ce que la réparation coûterait** : lire l'entrée standard **en entier avant de décider** *(pour ne pas perdre la règle « il tourne une seule fois »)*, et sauter la suite si toutes les références poussées sont des suppressions — cinq lignes de shell et un test de plus.

**Mon jugement : ne pas le faire.** Trois raisons, dans l'ordre de poids :

1. **Un hook qui saute parfois est un hook qu'on cesse de croire.** C'est l'argument du développeur, et c'est le bon : le jour où l'on doute de savoir s'il a tourné, on relance la suite à la main, et le hook n'a plus d'utilité.
2. **Le prix est rare et borné** : supprimer une branche distante arrive une fois par lot, et coûte une minute.
3. **Le coût est écrit dans le fichier**, à l'endroit où on le lira — `pre-push:13-17`. Un prix connu et assumé n'est pas un défaut.

⚠️ **Une arête, à savoir plutôt qu'à réparer** : avec la suite rouge, **on ne peut pas supprimer une branche distante sans `git push --no-verify`**. Le hook le dit lui-même dans son refus.

---

## Constats de la passe 2

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟡 mineur | `.githooks/pre-push:22-26` et `:29` | **le commentaire dit faux pour un outil sur six.** Il annonce : *« What it needs on the PATH … Each one is checked before it is used »* — or **`git` est employé à la ligne 29**, `cd "$(git rev-parse --show-toplevel)"`, **vingt-deux lignes avant** la boucle de vérification. Mesuré : `git` retiré du `PATH` donne `line 29: git: command not found` puis `cd: null directory`, pas la phrase du hook. Et l'entrée `git` de la boucle est **inatteignable** : je l'ai retirée de la liste, **0 test rouge** | **presque rien en pratique** — git ne peut pas manquer au moment où git lance le hook, et bash nomme quand même l'outil. Mais c'est **un commentaire trompeur dans le fichier dont toute la correction consistait à supprimer une phrase fausse.** La réparation est au choix : mettre la boucle avant le `cd`, ou dire dans le commentaire que `git` est la seule exception et pourquoi |
| 2 | 🟡 mineur | `.githooks/pre-push:51` · `scripts/hooks.test.ts:309` | **un seul des six outils est tenu par un test.** Mesuré : liste réduite à `curl npm` — donc `git`, `sed`, `tail`, `tr` retirés — et **0 test rouge**. Le comportement, lui, est juste *(je l'ai vérifié outil par outil à la main)* : c'est la **liste** que rien ne tient, pas le mécanisme | quelqu'un qui raccourcit la liste en croyant simplifier ne s'en aperçoit pas, et le hook retombe sur une phrase fausse pour l'outil qu'il a sorti. Un test de plus par outil serait du bruit ; **une boucle de test sur les six** — le même corps, l'outil en paramètre — coûte six lignes |
| 3 | 🟡 mineur | `artifacts/stories/STORY-4.8-les-hooks-git.md` | **la story ne porte nulle part son cinquième livrable.** Son « Ce qu'on construit » en nomme quatre ; le lot en porte cinq, le cinquième étant `.claude/rules/commentaires-en-anglais.md`, demandé par l'utilisateur **au milieu** de la story. Le seul changement du fichier est sa ligne de statut. Le compte rendu le déclare *(écart 4)* et la citation vit, datée et entière, dans le fichier de règle | `story-workflow.md` demande qu'une phrase attribuée à l'utilisateur s'écrive **« dans la story ou dans `Docs/PRD.md` »** ; elle est dans un troisième endroit du dépôt, donc **vérifiable** — le fond de la règle est tenu, la lettre non. Qui lira la story seule ne saura pas pourquoi une règle sur les commentaires est dans ce commit. Réparation : deux phrases dans la story, avec la citation et sa date |

**Aucun constat bloquant, aucun majeur.**

---

## Les critères de fin — tous tenus, revérifiés

| Critère | Tenu ? | Preuve |
|---|---|---|
| `npm test` vert, couverture 100 %, `typecheck`/`typecheck:engine`/`lint` à zéro | ✅ | le tableau des mesures |
| les deux hooks existent et sont **exécutables** | ✅ | `-rwxr-xr-x` tous les deux |
| leurs **messages sont en français** | ✅ | les deux lancés à la main, sorties recopiées |
| `npm run install-hooks` existe, **sa section est dans `Docs/commandes/README.md`** avec sa ligne dans la table des matières | ✅ | `package.json` · section `## npm run install-hooks` · **5** lignes de table des matières |
| `.claude/rules/branche-avant-de-coder.md` est écrite, et `build-test-dev-commands.md` dit que le hook lance la suite | ✅ | 79 lignes · deux lignes au résumé et deux paragraphes sous la consigne du moteur |
| **les hooks sont installés sur cette machine** | ✅ | `git config core.hooksPath` → `.githooks` |
| le hook d'envoi **lance les quatre** et refuse si l'une rougit, **une seule fois** par envoi | ✅ | `verify` = les quatre dans l'ordre · `asked(home)` = `['run verify']` · la mutation de la passe 1 *(un `while read`)* tuait le test nommément |
| **chaque message dit quoi taper** | ✅ | `git switch -c`, `git commit --no-verify`, `git push --no-verify`, `npm run db:start`, `supabase status -o env`, `npm run install-hooks`, et maintenant *« Installe-le, ou passe outre le temps de le faire »* |

---

## Ce qui est bien fait, à cette passe

- **Le développeur a mesuré avant de corriger, et la correction « évidente » de la passe 1 était fausse.** Exiger un 2xx à la racine aurait refusé tous les envois. C'est exactement ce que `story-workflow.md` demande d'une raison : l'essai avant le motif.
- **Le serveur postiche a été rendu plus difficile, pas plus facile** : 404 partout sauf sur `/rest/v1/`, comme la vraie base. Un postiche qui disait 200 partout laissait passer les deux brisures sans rien dire — le développeur l'écrit lui-même au-dessus du code.
- **Les deux brisures qu'il annonce sont vraies, aux tests près** : j'ai refait les trois mutations et obtenu 3, 1 et 1, les mêmes et nommément les mêmes.
- **L'écart 4 est déclaré sans fard** : *« j'ai oublié de la déclarer ici »*, et la décision est prise au lieu d'être renvoyée au relecteur.

---

## Ce que je recommande

1. **Mineur 1** — rendre vrai le commentaire de `pre-push:22-26` : soit déplacer la boucle des outils avant le `cd` de la ligne 29, soit écrire que `git` est la seule exception, et pourquoi elle est sans conséquence.
2. **Mineur 2** — faire du test des outils une boucle sur les six, pour que la liste soit tenue par autre chose qu'une relecture.
3. **Mineur 3** — deux phrases dans la story, qui nomment le cinquième livrable et portent la citation du 2026-12-10.
4. **Rien d'autre.** Le prix de l'envoi qui supprime une branche est assumé, écrit, et je ne demande pas qu'il soit réparé.

---

## Ce que j'ai touché, et rendu

- **`core.hooksPath` vaut `.githooks`** — vérifié en dernier geste ; je n'y ai pas touché de toute la passe.
- **`.githooks/pre-push` cassé quatre fois, rendu octet pour octet** : `md5sum` = `46e15d82ca642920e5cb03e3c342fd53` avant et après.
- **Rien de commité, rien de stagé** : `git status` porte exactement les quinze entrées du départ, et ce fichier-ci est la seule chose que j'aie écrite.
- **Jamais poussé vers `origin`** : tous les envois sont partis vers des dépôts nus jetables de mon dossier temporaire, supprimés avec le reste.
- **0 partie `local` non livrée en base** avant et après `npm test` *(compté avec `psql`)*. `--scope prod` jamais tapé.
- Les trois stories 4.9 / 4.10 / 4.11 non suivies : **ignorées**, comme demandé.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 2, le 2026-12-11

**Les 2 majeurs et les 4 mineurs de la passe 1 sont traités, et ils méritent de l'être** — chaque correction a été refaite ici, les trois mutations redonnent les mêmes tests rouges nommément, et les cinq outils nommés le sont vraiment. **3 constats mineurs neufs, 0 majeur, 0 bloquant.** Les trois se corrigent en une dizaine de lignes et aucun ne touche au comportement des hooks. **La story n'est pas close** : la relecture repassera, et clôra quand les trois seront traités ou écartés avec leur raison.

---

# La passe 3

*Relue le 2026-12-11, après la passe 2.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les mineurs 1 et 3 de la passe 2 sont traités et méritent de l'être.** Le mineur 2, non : les cinq tests de la boucle **ne tiennent pas les cinq outils** — j'ai retiré **tout** le bloc qui vérifie les outils et **deux tests seulement** ont rougi, pas six ; quatre des cinq passent pour une **cause voisine** (c'est bash qui nomme l'outil manquant, pas le hook), et le tableau de brisures du compte rendu est donc faux.

## Les mesures

Toutes prises après ma dernière manipulation, base locale debout, `.env.local` présent.

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(compté avec `--reporter=json`, `assertionResults`)* | **2880 tests · 88 fichiers · 0 rouge** — `real 0m50,371s` |
| `npm run coverage` | **100 %** — 4645/4645 instructions · 3250/3250 branches · 854/854 fonctions · 3923/3923 lignes |
| `npm run typecheck` | **0** |
| `npm run typecheck:engine` | **0** |
| `npm run lint` | **0** |
| `npm run verify` *(les quatre d'affilée, chronométré)* | **vert — `real 0m58,840s`** |
| `scripts/hooks.test.ts` | **16 tests**, 16 verts |
| `git config core.hooksPath` | **`.githooks`** |

**Les sept mesures du compte rendu sont exactes** : 2880 / 88, 1 m 0 s pour `verify` *(58,8 s chez moi — la même mesure)*, les trois zéros, les quatre chiffres de couverture, et les 16 tests du fichier.

---

## Les trois corrections annoncées, une par une

### 🟡 Mineur 1 — ✅ **traité, et le raisonnement tient**

Le commentaire de `pre-push:29-34` sort **`git` et `bash`** de la liste et dit pourquoi. **J'ai éprouvé les deux cas** dans un dépôt jetable, en coupant le `PATH` :

| Ce qui manque | Ce que le hook fait |
|---|---|
| `git` | il meurt **à la ligne 37**, sa première commande : `./hook: ligne 37: git: commande introuvable`, puis `cd: répertoire nul`, **sortie 1** — l'envoi est refusé, et **aucune phrase fausse** n'est imprimée |
| `bash` | rien ne démarre : `env: « bash »: Aucun fichier ou dossier de ce nom`, **sortie 127** |

**Donc une vérification de `git` placée après la ligne 37 serait bien du code mort**, et une vérification placée avant ne changerait que le libellé d'un cas qui ne peut pas arriver sous git. Le commentaire ne promet plus rien de faux : il n'écrit plus *« each one is checked before it is used »*, il nomme les cinq vérifiés et les deux exclus.

### 🟠 Mineur 2 — ❌ **pas traité : quatre des cinq tests passent pour une cause voisine**

Le compte rendu annonce : *« les cinq sont tenus, un par un, par une boucle de tests »*, avec ce tableau — `sed` → **1, nommément** · `tail` → 1 · `tr` → 1 · `npm` → 1 · `curl` → 2.

**J'ai refait les cinq brisures** (chaque outil retiré de `for TOOL in …`), et compté avec `--reporter=json` :

| L'outil retiré de la liste | Tests rouges | Lesquels, nommément |
|---|---|---|
| `sed` | **1** | *« does not pretend to check the two tools that started it »* — **pas** *« names sed when it is missing »* |
| `tail` | **1** | la même |
| `tr` | **1** | la même |
| `npm` | **1** | la même |
| `curl` | **2** | *« names curl … »* **et** la même |

**Le compte est le bon, les tests ne le sont pas** : pour `sed`, `tail`, `tr` et `npm`, le test qui porte leur nom **reste vert** alors que le hook ne les vérifie plus. Le seul qui s'en aperçoit est celui qui **lit le texte du fichier**.

**La brisure décisive, celle que le compte rendu ne fait pas** — j'ai retiré **le bloc entier** des lignes 59-64 :

```
total 16
  RED  - names curl when it is missing, instead of blaming the database
  RED  - does not pretend to check the two tools that started it
```

**Deux rouges sur seize**, alors que six devraient l'être. **Le défaut de la passe 2 est donc intact** : un seul outil est tenu par un test de comportement.

**Pourquoi les quatre autres passent** — mesuré dans un dépôt jetable, hook privé de son bloc d'outils et `sed` absent :

```
./hook: ligne 54: sed: commande introuvable
exit=127
```

**C'est bash qui nomme l'outil, pas le hook.** Le test demande trois choses — sortie non nulle, `stderr` qui **contient le nom de l'outil**, `stderr` qui ne dit pas *« La base locale ne répond pas »* — et les trois sont vraies par accident : bash imprime `sed: commande introuvable`, qui contient `sed`. C'est la forme exacte que `build-test-dev-commands.md` appelle *« une cause voisine qui suffit »*, et la réponse à la seule question qui compte — *cette assertion serait-elle encore vraie si la règle du titre était cassée ?* — est **oui** pour quatre tests sur cinq.

⚠️ **Et le tableau du compte rendu est faux** : *« 1, nommément »* désigne un test qui n'a pas rougi. Une mesure annoncée qu'on n'a pas obtenue coûte plus cher que le défaut.

**Ce qui le réparerait, en une ligne par test** : attendre **la phrase du hook** et non le nom de l'outil —

```ts
expect(refused.stderr).toContain('Ce hook a besoin de');
```

Cette assertion rougit dès que le bloc des outils ne nomme plus l'outil retiré, parce que bash n'écrit jamais cette phrase-là.

### 🟡 Mineur 3 — ✅ **traité**

`STORY-4.8` porte une **section 5** *(lignes 146-156)* qui nomme `.claude/rules/commentaires-en-anglais.md` comme **cinquième livrable**, déclare l'ajout *« en cours de route »* et renvoie à la passe 2.

**La citation est exacte, mot pour mot** : je l'ai confrontée à celle de `.claude/rules/commentaires-en-anglais.md:3`, elles sont **identiques caractère pour caractère**, entières, et datées du **2026-12-10** *(« Ajouté le 2026-12-10, pendant l'implémentation »)*. Elle est plus complète que celle du compte rendu, qui s'arrête à *« doivent être en anglais »*.

**Et la frontière est lisible sans avoir suivi la conversation** : *« cette règle s'applique dès maintenant à tout commentaire neuf […] traduire les 4578 lignes existantes est la story 4.11, qui n'est pas commencée »*. Le lien vers `STORY-4.11-les-commentaires-en-anglais.md` est vivant, et le renvoi ajouté à `language.md` pointe sur un fichier qui existe.

---

## Le point laissé en attente — **honnête, et il doit devenir une story**

Le compte rendu écrit, sous « Ce qui reste » : *« ⏳ Rien ne vérifie les liens entre les fichiers de `.claude/rules/`. […] Pas écrit : ce n'est dans aucune story, et je n'élargis pas ce lot une seconde fois. À ouvrir quand quelqu'un le décidera. »*

**C'est honnête ainsi, et ce n'est pas un défaut de cette story.** Trois raisons :

- il ne l'écarte pas sur une raison fausse : il dit **ce qu'il ne fait pas et pourquoi**, ce que `story-workflow.md` demande ;
- le motif est celui que cette story a déjà payé une fois — l'écart 4 est né d'un élargissement non déclaré ;
- et **les liens de ce lot-ci sont vivants** : j'ai résolu les quatre renvois relatifs des deux règles neuves, `./build-test-dev-commands.md`, `../../.githooks`, `./supabase-legend-state-ecalis.md`, `./language.md` — **aucun mort**.

**Ma recommandation** : en faire une story courte, pas un constat. Un test de dix lignes qui lit les renvois relatifs de `.claude/rules/**` et de `Docs/**` et échoue sur un fichier absent. C'est la relecture qui a attrapé deux renvois morts à la main sur cette seule story ; la troisième fois, personne ne regardera.

---

## Constats de la passe 3

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `scripts/hooks.test.ts:323-336` · `HANDOVER-STORY-4.8.md:162-171` | **Quatre des cinq tests de la boucle passent sans que le hook vérifie rien** : bloc des outils retiré en entier → **2 rouges sur 16**, pas 6. `expect(stderr).toContain(tool)` est satisfait par le `sed: commande introuvable` de bash. Et le tableau du compte rendu annonce *« 1, nommément »* pour des tests restés verts | le mineur 2 de la passe 2 **n'est pas corrigé** : seul `curl` est tenu par un test de comportement, les quatre autres par un test qui lit le texte du fichier. Et une mesure fausse circule dans le compte rendu |
| 2 | ⛔ **RETIRÉ le 2026-12-11, à la passe 4 — ce constat était FAUX** | `HANDOVER-STORY-4.8.md:22` | ~~*« leurs **cinq** lignes dans la table des matières »* — la table des matières de `Docs/commandes/README.md` en a gagné **trois**~~. **Le compte rendu a raison : elle en a gagné cinq**, remesuré à la passe 4 — `git diff Docs/commandes/README.md` passé à `grep -cE "^\+(- \|  - )\["` → **5**, et les cinq sont bien aux lignes 206-210 de la table des matières, chacune avec son titre dans le fichier. ⚠️ **Et la parenthèse qui accusait ma passe 1 était fausse aussi** : les passes 1 *(constat 6)* et 2 *(ligne 246)* écrivaient toutes deux **cinq**, correctement ; le « trois » n'apparaît qu'à la passe 3 | rien — **c'était la relecture qui se trompait**, pas le développeur. Il avait refusé de changer le chiffre *« parce que je viens de le mesurer »*, et il a eu raison de refuser |

---

## Ce qui est bien fait

- **Le mineur 1 est traité par la suppression, pas par une phrase** : l'entrée morte est partie, et le commentaire dit **pourquoi** `git` et `bash` ne peuvent pas y être. J'ai éprouvé les deux cas, et le hook échoue **sans mentir** dans les deux.
- **La citation de la section 5 est entière et datée**, et plus complète que celle du compte rendu — c'est le bon sens de la règle : la story porte la décision, le compte rendu la raconte.
- **Les huit mesures annoncées sont exactes**, à la seconde près pour `verify`.
- **Le test qui lit le texte du fichier** — *« does not pretend to check the two tools that started it »* — n'est pas un ornement : c'est, aujourd'hui, **le seul garde-fou** de la liste des outils, et il attrape les cinq brisures.

## Ce que je recommande

1. **Constat 1** — remplacer, dans la boucle de `scripts/hooks.test.ts`, `expect(refused.stderr).toContain(tool)` par une assertion qui attend **la phrase du hook** : `expect(refused.stderr).toContain('Ce hook a besoin de')`, en gardant le nom de l'outil à côté. Puis **refaire la brisure du bloc entier** et prouver que **six** tests rougissent, pas deux. Et corriger le tableau de brisures du compte rendu, qui annonce des tests restés verts.
2. **Constat 2** — écrire **trois** au lieu de cinq, ou dire de quoi les cinq lignes sont faites.
3. **La vérification des renvois entre règles** : une story courte, pas un constat de celle-ci.

---

## Ce que j'ai touché, et rendu

- **`core.hooksPath` vaut `.githooks`** — vérifié en dernier geste, jamais modifié de toute la passe.
- **`.githooks/pre-push` cassé six fois, rendu octet pour octet** : `md5sum` = `67a551beeb5bef482bac972e9c9778a0` avant et après chaque brisure, et à la fin.
- **Rien de commité, rien de stagé** : `git status` porte exactement les quinze entrées du départ, et ce fichier-ci est la seule chose que j'aie écrite.
- **Jamais poussé vers `origin`** : tout est parti vers des dépôts nus jetables de mon dossier temporaire.
- **0 partie `local` non livrée en base**, compté avec `psql` après la suite. `--scope prod` jamais tapé.
- Les stories 4.9 / 4.10 / 4.11 non suivies : **ignorées**.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 3, le 2026-12-11

**Les mineurs 1 et 3 sont traités et méritent de l'être ; le mineur 2 ne l'est pas.** Retirer le bloc entier des outils ne fait rougir que **2 tests sur 16** au lieu de 6 : quatre tests de la boucle passent parce que **bash** nomme l'outil manquant, et le tableau de brisures du compte rendu désigne des tests restés verts. **1 majeur, 1 mineur, 0 bloquant. La story n'est pas close.**

---

# La passe 4

*Relue le 2026-12-11, après la passe 3.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Le majeur de la passe 3 est traité, et il mérite de l'être** : la brisure décisive — le bloc des outils retiré en entier — donne maintenant **6 rouges sur 16**, exactement ce que le compte rendu annonce, et chacun des cinq outils retiré seul fait rougir **son** test nommément. **Deux choses nouvelles, qu'aucune des trois passes précédentes n'avait regardées** : le contenu de `npm run verify` — **les quatre vérifications, qui sont tout l'objet de la décision E** — n'est tenu par **aucun test** *(mesuré : `verify` réduit à `npm test` seul → **0 rouge sur 2880**)*, et deux chiffres du compte rendu sont restés au premier jour.

---

## ⛔ D'abord : **je retire le mineur 2 de ma passe 3. Il était faux, et le développeur avait raison de refuser de le corriger.**

Il écrit : *« je ne change pas un chiffre que je viens de mesurer »*. **Sa mesure est juste, la mienne était fausse.**

```
$ git diff Docs/commandes/README.md | grep -cE "^\+(- |  - )\["
5
```

**Cinq lignes**, et je suis allé vérifier qu'elles sont bien dans la table des matières et qu'elles mènent quelque part :

| La ligne ajoutée *(`Docs/commandes/README.md`, lignes 206-210)* | Le titre qu'elle vise |
|---|---|
| `- [`npm run verify`](#npm-run-verify)` | `## npm run verify`, ligne 3554 |
| `- [`npm run install-hooks`](#npm-run-install-hooks)` | `## npm run install-hooks`, ligne 3575 |
| `  - [Ce que les deux hooks font]` | `### Ce que les deux hooks font`, ligne 3588 |
| `  - [Quand la base n'est pas démarrée]` | `### Quand la base n'est pas démarrée`, ligne 3597 |
| `  - [Passer outre]` | `### Passer outre`, ligne 3615 |

**Les cinq sont dans la table des matières du même fichier, et les cinq titres existent.** Ma passe 3 avait écrit *« trois, les deux autres venant du résumé de `build-test-dev-commands.md` »* : c'est faux, les cinq sortent du `git diff` de `Docs/commandes/README.md` et de lui seul.

⚠️ **Et sa parenthèse était fausse aussi.** Elle accusait ma passe 1 d'avoir porté le chiffre : **la passe 1 écrit cinq** *(constat 6 : « il y en a **cinq** (deux commandes, trois sous-sections) »)*, **la passe 2 écrit cinq** *(ligne 246)*. Le « trois » n'apparaît qu'à la passe 3, et il n'a aucun ancêtre. Le constat est marqué **RETIRÉ** à sa place, ligne 510, sans être effacé.

**Rien à reprocher au développeur sur ce point.** C'est la relecture qui a recopié un nombre sans le remesurer — la faute même qu'elle reproche au compte rendu deux lignes plus haut.

---

## Les mesures — toutes reprises après ma dernière manipulation

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(compté avec `--reporter=json`, `assertionResults`)* | **2880 tests · 88 fichiers · 0 rouge** |
| `npm run verify` *(les quatre d'affilée, chronométré)* | **vert — `real 1m2,991s`** |
| `npm run typecheck` | **0** |
| `npm run typecheck:engine` | **0** |
| `npm run lint` | **0** |
| `npm run coverage` | **100 %** — 4645/4645 instructions · 3250/3250 branches · 854/854 fonctions · 3923/3923 lignes |
| `scripts/hooks.test.ts` | **16 tests**, 16 verts |
| `git config core.hooksPath` | **`.githooks`** |
| parties `local` non livrées restant en base | **0**, comptées au `psql` après la suite |

**Les sept mesures du compte rendu sont exactes** : 2880 / 88, les trois zéros, les quatre chiffres de couverture au chiffre près, les 16 tests du fichier. Pour `verify` il annonce **1 m 0 s**, j'obtiens **1 m 3 s** — la même mesure sur une machine chargée autrement, comme mes 58,8 s de la passe 3 l'étaient déjà.

---

## Le majeur de la passe 3 — ✅ **traité, et j'ai refait les six brisures**

Le correctif est aux lignes 331-337 de `scripts/hooks.test.ts` : l'assertion attend **la phrase du hook** avant le nom de l'outil.

```ts
expect(refused.stderr).toContain('Ce hook a besoin de');
expect(refused.stderr).toContain(tool);
```

### La brisure décisive — bloc des outils retiré en entier *(`.githooks/pre-push`, lignes 57-64)*

```
total 16 failed 6
 RED - names sed when it is missing, instead of blaming the database
 RED - names tail when it is missing, instead of blaming the database
 RED - names tr when it is missing, instead of blaming the database
 RED - names curl when it is missing, instead of blaming the database
 RED - names npm when it is missing, instead of blaming the database
 RED - does not pretend to check the two tools that started it
```

**Six rouges sur seize, nommément les six que le compte rendu annonce.** À la passe 3, la même brisure en donnait **deux**. Le chiffre du compte rendu est exact.

### Et les cinq brisures outil par outil

| L'outil retiré de `for TOOL in …` | Tests rouges | Lesquels |
|---|---|---|
| `sed` | **2** | *« names sed when it is missing »* **et** *« does not pretend to check the two tools that started it »* |
| `tail` | **2** | *« names tail … »* et la même |
| `tr` | **2** | *« names tr … »* et la même |
| `curl` | **2** | *« names curl … »* et la même |
| `npm` | **2** | *« names npm … »* et la même |

**Chaque outil est maintenant tenu par son propre test de comportement**, et plus seulement par celui qui lit le texte du fichier. C'est le double de ce que le compte rendu de la passe 2 annonçait *(« 1, nommément »)*, et cette fois le test nommé est bien dans les rouges.

### ✅ Et son explication de pourquoi ses brisures ne l'avaient pas vu est **exacte** — je l'ai reproduite

Il écrit : *« je retirais un outil à la fois ; dans ce cas précis, le test du literal rougissait et masquait le reste »*.

**J'ai remis l'ancienne assertion** *(la ligne `'Ce hook a besoin de'` retirée, c'est-à-dire l'état de la passe 2)* **et refait ses deux brisures** :

| L'état de la passe 2 | Rouges | Lesquels |
|---|---|---|
| `sed` retiré de la liste | **1** | *« does not pretend to check the two tools that started it »* — **et pas** *« names sed … »* |
| bloc entier retiré | **2** | *« names curl … »* et la même |

**Son récit tient exactement** : un rouge apparaissait, il comptait « 1 », et ce rouge n'était pas celui qu'il croyait. La leçon qu'il en tire — *« une brisure d'un seul mot peut être masquée par un autre garde-fou, et il faut casser le bloc entier »* — est la bonne, et elle est dans le compte rendu à l'endroit où quelqu'un la relira.

*(Les deux fichiers touchés pour ces brisures ont été rendus octet pour octet : `md5sum` de `.githooks/pre-push` = `67a551beeb5bef482bac972e9c9778a0`, de `scripts/hooks.test.ts` = `8732b46444ab69b227cc9da4fe09c37f`, avant comme après.)*

---

## La relecture à froid — ce qu'aucune des trois passes n'avait regardé

### 🟠 **Les quatre vérifications ne sont tenues par rien** — la décision E, mesurée

La décision **E** de la story est le cœur du lot : *« les quatre — `npm test`, `npm run typecheck`, `npm run typecheck:engine`, `npm run lint` […] ce qui a cassé la production d'Ecalis trois fois en septembre était une erreur de types, pas un test rouge »*.

Ce qui tient cette décision est **une ligne de `package.json`**, et **aucun test ne la lit**. Mesuré :

```
"verify": "npm test"            ← au lieu des quatre
→ npx vitest run : total 2880 failed 0
```

**Zéro rouge sur 2880.** On peut retirer `typecheck`, `typecheck:engine` et `lint` de `verify` : la suite reste verte, le hook reste vert, et **la raison même de la décision E disparaît en silence** — c'est l'erreur de types qui passe désormais.

**Trois documents deviendraient faux du même geste**, et aucun ne s'en apercevrait : `Docs/commandes/README.md` *(le tableau des quatre, lignes 3562-3566)*, `.claude/rules/branche-avant-de-coder.md` *(« Les quatre vérifications »)*, et le résumé de `.claude/rules/build-test-dev-commands.md`.

⚠️ **Ce n'est pas une exigence hors du dépôt** : ce lot-ci épingle déjà le texte d'un fichier de la même façon — *« does not pretend to check the two tools that started it »* lit `.githooks/pre-push` et vérifie le littéral `for TOOL in sed tail tr curl npm; do`. Et `apps/web/lib/__tests__/game.test.ts` lit `next.config.ts` pour la même raison. **Le garde-fou qui manque est de la même forme, et il tient en trois lignes** : lire `package.json`, et épingler que `verify` enchaîne les quatre.

C'est exactement ce que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) appelle une règle neuve non tenue : *« Casser la ligne qui la tient, et relever combien de tests échouent. Zéro veut dire que la règle n'est tenue par rien, même à 100 % de couverture. »*

### 🟡 Deux chiffres du compte rendu sont restés au premier jour

| `HANDOVER-STORY-4.8.md` | Ce qu'il écrit | Ce que j'ai compté |
|---|---|---|
| ligne 17 | `.githooks/pre-commit` — **31 lignes** | **34** |
| ligne 18 | `.githooks/pre-push` — **68 lignes** | **98** |
| ligne 42 | *« **62 secondes** pour les quatre, contre **53** pour la suite seule : les trois autres coûtent 9 secondes »* | le tableau du même document dit **1 m 0 s**, et 53 s est le chiffre d'avant la passe 1, que la ligne 44 déclare périmé |
| ligne 142 | *« les **9** tests, qui poussent pour de vrai »* | **16** — le chiffre du premier jour, que la ligne 19 corrige à 16 vingt lignes plus haut |

Les trois passes ont fait grandir les deux hooks et le fichier de tests ; **les chiffres de la première remise n'ont pas suivi**. `story-workflow.md` le demande explicitement en clôturant : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent […] Les corriger ou les dater. »*

### 🟡 Une citation attribuée au mauvais fichier d'Ecalis

[`.claude/rules/branche-avant-de-coder.md`](../../.claude/rules/branche-avant-de-coder.md), à la fin, écrit :

> *« Le commentaire en tête **du hook** d'Ecalis dit ce que ça coûte : "Jusqu'au 18/10/2026, les 2528 assertions de base et les 2391 tests unitaires ne tournaient que quand quelqu'un tapait `make run-test`…" »*

**La citation est fidèle, mais elle n'est pas dans un hook** : elle est dans `/home/ravayak/projects/Ecalis/app/.github/workflows/tests.yml`, lignes 5-14 — **le fichier d'intégration continue**, celui-là même que cette story écarte. Vérifié :

```
$ grep -rn "2528" Ecalis/app/.githooks/ Ecalis/app/.github/workflows/
Ecalis/app/.github/workflows/tests.yml:5:# Until 18/10/2026 the 2528 database assertions and the 2391 unit tests only ran
```

Le commentaire en tête d'`Ecalis/app/.githooks/pre-push` dit autre chose *(« Merging is what deploys… the only moment the suite is known to have run »)*. **Un lecteur qui va chercher cette phrase dans `.githooks/` ne la trouvera pas** — et la story, elle, l'attribue correctement à `tests.yml` à sa ligne 164. C'est la règle *« jamais un nom de fichier sous-entendu »* prise à l'envers : le fichier est nommé, et ce n'est pas le bon.

### Ce que j'ai vérifié d'autre, et qui tient

| Ce que j'ai éprouvé | Résultat |
|---|---|
| **les « 38 tests rouges »** écrits dans le hook, dans la règle neuve et dans `Docs/commandes/README.md` | **exact** — `NEXT_PUBLIC_SUPABASE_URL` pointé sur un port fermé : `total 2880 failed 38` |
| **les « 130 fichiers sur 230 » et « 4578 lignes »** de `commentaires-en-anglais.md` | **exact** — 230 fichiers `.ts`/`.tsx` suivis, **130** portent un commentaire accentué, et je compte **4582** lignes avec une classe d'accents plus large que la sienne ; la règle dit *« au moins »*, c'est un plancher honnête |
| **tous les renvois relatifs** des deux règles neuves et des trois fichiers modifiés | **sept liens, aucun mort** |
| **les cinq titres** visés par les cinq lignes de table des matières | **les cinq existent** |
| **la liste des tests attendus par la story** | les cinq sont écrits : refus sur `main` · passage sur une autre branche · refus quand la suite rougit · passage quand elle est verte · une seule fois pour plusieurs références · `core.hooksPath` · et chaque message qui dit quoi taper, asserté ligne par ligne |
| **les commentaires des fichiers neufs**, contre la règle écrite le même jour | **en anglais**, les deux hooks et `scripts/hooks.test.ts` ; la seule phrase française d'un commentaire est **une citation du message du hook** *(ligne 317)*, ce que la règle autorise nommément |
| **les messages des deux hooks** | **en français**, comme le critère de fin l'exige, et chacun dit quoi taper |
| **les deux hooks exécutables** | `-rwxr-xr-x` tous les deux |
| **`scripts/documented-paths.test.ts`** : 237 → 238 | juste — `SOURCES` compte les fichiers `.ts`/`.tsx` de `packages`, `apps` et `scripts`, **tests compris**, et le lot en ajoute un |
| **le compte rendu déclare-t-il tous les fichiers du lot ?** | oui — les onze entrées de `git status` qui lui appartiennent y sont, écart **4** compris. Les trois stories 4.9 / 4.10 / 4.11 sont d'autres sessions |

---

## Les critères de fin — revérifiés, un par un

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` vert | ✅ | 2880 / 88 / 0 rouge |
| `npm run coverage` à 100 % | ✅ | 4645 · 3250 · 854 · 3923, tous à 100 % |
| `typecheck` et `typecheck:engine` à zéro, `lint` à zéro | ✅ | les trois lancés seuls, code de sortie 0 |
| les deux hooks existent, sont **exécutables**, messages **en français** | ✅ | `-rwxr-xr-x`, et les messages recopiés plus haut |
| `npm run install-hooks` existe, **sa section est dans `Docs/commandes/README.md`** avec sa ligne dans la table des matières | ✅ | `package.json:31`, section ligne 3575, **5** lignes de table des matières, titres vérifiés |
| `branche-avant-de-coder.md` écrite, et `build-test-dev-commands.md` dit que le hook lance la suite | ✅ | le fichier, et le paragraphe ajouté — ⚠️ **une citation y est attribuée au mauvais fichier d'Ecalis** *(constat 3)* |
| **les hooks installés sur cette machine** | ✅ | `git config core.hooksPath` → `.githooks`, vérifié en dernier geste |
| le hook d'envoi **lance les quatre** *(décision E)* | ⚠️ | il lance `npm run verify`, **et c'est tenu par un test** ; mais **ce que `verify` enchaîne n'est tenu par rien** — constat 1 |

---

## Constats de la passe 4

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `package.json:17` · `scripts/hooks.test.ts` | **Le contenu de `npm run verify` — les quatre vérifications de la décision E — n'est tenu par aucun test.** Mesuré : `"verify": "npm test"` → **0 rouge sur 2880**. Les trois autres vérifications peuvent disparaître sans qu'un test, un document ou le hook ne s'en aperçoive — et c'est l'erreur de types, la raison même de la décision E, qui repasse | la règle neuve de cette story est portée par une ligne de configuration que rien ne relit. Trois documents deviendraient faux en silence. Correctif : trois lignes, de la même forme que le test qui épingle déjà le littéral de `.githooks/pre-push` |
| 2 | 🟡 mineur | `HANDOVER-STORY-4.8.md:17,18,42,142` | **Quatre chiffres restés au premier jour** : `pre-commit` « 31 lignes » *(34)*, `pre-push` « 68 lignes » *(98)*, « 62 secondes contre 53 » *(le tableau du même document dit 1 m 0 s, et 53 s est déclaré périmé deux lignes plus bas)*, « les 9 tests » *(16)* | un compte rendu qui se contredit lui-même sur deux pages. `story-workflow.md` demande en clôturant de **relire ses sections d'origine** et de les corriger ou de les dater |
| 3 | 🟡 mineur | `.claude/rules/branche-avant-de-coder.md` *(section « Pourquoi »)* | **La citation d'Ecalis est attribuée au « commentaire en tête du hook »** ; elle est dans `Ecalis/app/.github/workflows/tests.yml:5-14`, le fichier d'intégration continue — vérifié au `grep`. La story, elle, l'attribue correctement | un lecteur envoyé dans `.githooks/` n'y trouvera pas la phrase, et c'est le fichier que cette story a justement écarté |

**Aucun constat bloquant.** Le majeur de la passe 3 est traité.

---

## Ce qui est bien fait, à cette passe

- **Le correctif du majeur est le bon, et il est prouvé comme le dépôt l'exige** : la phrase du hook, jamais le nom seul — et la brisure décisive, celle qui retire le bloc entier, donne les **6** rouges annoncés. J'ai refait les six brisures, les six comptes tombent juste.
- **L'explication de l'angle mort est exacte, et je l'ai reproduite.** Elle est écrite dans le compte rendu, avec le mécanisme : un autre garde-fou rougissait et masquait le test faux. C'est la chose la plus utile du lot, et elle survivra à la story.
- **Il a refusé de corriger un chiffre qu'il venait de mesurer, et il avait raison.** Il a réécrit la mesure au lieu d'obéir à la relecture — c'est exactement ce qu'il faut faire d'un constat faux, et c'est la relecture qui aurait dû remesurer.
- **Les « 38 tests rouges » ne sont pas un nombre recopié** : je l'ai mesuré en pointant les tests sur un port fermé, c'est **38** au test près.

## Ce que je recommande

1. **Constat 1** — épingler les quatre : un test qui lit `package.json` et vérifie que `verify` enchaîne `npm test`, `npm run typecheck`, `npm run typecheck:engine` et `npm run lint`. Puis **casser la ligne** *(retirer `lint`)* et prouver qu'un test rougit.
2. **Constat 2** — reprendre les quatre chiffres du compte rendu, ou les dater *(« 31 lignes à la première remise »)*.
3. **Constat 3** — écrire `Ecalis/app/.github/workflows/tests.yml` à la place de « le hook », dans la règle neuve.
4. **Rappel, sans gravité** : la vérification des renvois entre fichiers de `.claude/rules/` reste à ouvrir comme story courte. Ce n'est pas un défaut de celle-ci.

---

## Ce que j'ai touché, et rendu

- **`core.hooksPath` vaut `.githooks`** — vérifié en dernier geste, jamais modifié.
- **Trois fichiers cassés pour mesurer, rendus octet pour octet** : `.githooks/pre-push` *(`67a551beeb5bef482bac972e9c9778a0`)*, `scripts/hooks.test.ts` *(`8732b46444ab69b227cc9da4fe09c37f`)*, `package.json` *(`51b8e02baf202fe754eda25e0d4c538a`)* — empreintes identiques avant et après.
- **Rien de commité, rien de stagé** : `git status` porte les quinze mêmes entrées, et ce fichier-ci est la seule chose que j'aie écrite.
- **Jamais poussé vers `origin`** : tout est parti vers les dépôts nus jetables que les tests créent dans le dossier temporaire.
- **0 partie `local` non livrée en base**, comptée au `psql` après la suite. `--scope prod` jamais tapé.
- Les stories 4.9 / 4.10 / 4.11 non suivies : **ignorées**.

---

## Statut : ⚠️ **CONFORME AVEC RÉSERVES** — passe 4, le 2026-12-11

**Le majeur de la passe 3 est traité et mérite de l'être** : 6 rouges sur 16 à la brisure décisive, 2 par outil retiré, et l'explication de l'angle mort est exacte — reproduite. **Mon mineur de la passe 3 est retiré : il était faux.** Mais la relecture à froid trouve que **les quatre vérifications de la décision E ne sont tenues par aucun test** *(`verify` réduit à `npm test` → 0 rouge sur 2880)*, plus deux mineurs de prose. **1 majeur, 2 mineurs, 0 bloquant. La story n'est pas close.**

---

# La passe 5 — la dernière

## Verdict : ✅ **CONFORME**

**Les trois défauts de la passe 4 sont traités, et les trois corrections méritent de l'être** : j'ai refait moi-même les quatre brisures que le développeur annonce, les quatre comptes tombent juste, et le resserrage du second test tient — remis en forme large, il rate ce qu'il prétend attraper. **La lecture à froid de tout le lot n'a trouvé aucun défaut neuf** : les onze règles que cette story pose sont chacune tenues par un test nommé, et chaque chiffre du compte rendu a été remesuré.

## Les mesures — prises en dernier, le 2026-12-11

| Commande | Résultat obtenu |
|---|---|
| `npm test` *(compté avec `--reporter=json`, `assertionResults`)* | **2882 tests, 88 fichiers, 0 rouge** |
| `npm run coverage` | **100 %** — 4645/4645 instructions · 3250/3250 branches · 854/854 fonctions · 3923/3923 lignes |
| `npm run typecheck` | **0** |
| `npm run typecheck:engine` | **0** |
| `npm run lint` | **0** |
| `npm run verify` *(les quatre d'affilée)* | **vert — `real 0m57,360s`** |
| `scripts/hooks.test.ts` seul | **18 tests, 0 rouge** |
| `git config core.hooksPath` | **`.githooks`** |

**Tout ce que le compte rendu annonce est confirmé au chiffre près** : 2882 / 88, 18 tests, 4645 / 3250 / 854 / 3923, 0 / 0 / 0, `.githooks`.

⚠️ **Une seule différence, et ce n'en est pas une** : il annonce **1 m 5 s** pour les quatre, et **`real 1m2,305s`** dans sa section de vérification ; j'obtiens **57 s**. Trois mesures de la même commande sur la même machine, à huit secondes près. **Ce n'est pas un chiffre périmé, c'est une durée qui varie** — je ne le porte pas en constat.

## Le majeur de la passe 4 — **traité, et les deux brisures refaites**

| La brisure que j'ai faite | Tests rouges | Lesquels |
|---|---|---|
| `"verify": "npm test"` dans `package.json` | **1** | *« runs the suite, both typechecks and the linter — in that line, not in prose »* |
| `&& npm run lint` retiré de cette même ligne *(la brisure que la passe 4 recommandait, mot pour mot)* | **1** | le même |
| le hook appelle `npm test` au lieu de `npm run verify` | **2** | *« runs the four checks and lets the push through when they are green »* **et** *« is what the pre-push hook asks for »* |

**Les trois comptes sont exactement ceux qu'il annonce.**

### Et le resserrage tient — mesuré dans les deux sens

C'est le point que la passe 5 devait trancher : son second test cherchait `npm run verify` **n'importe où** dans le fichier, et le message de refus nomme la commande lui aussi.

| Ce que j'ai mis dans le test, le hook cassé *(il appelle `npm test`)* | Ce qui rougit |
|---|---|
| la forme **large** : `toContain('npm run verify')` | **1 rouge** — et **ce n'est pas lui** : c'est le test vert qui lit ce que le faux `npm` a reçu. **Le test qui prétend tenir la règle reste VERT.** |
| la forme **resserrée** : `toContain('if ! npm run verify; then')` | **2 rouges**, le sien compris |

**Il avait raison sur les deux chiffres, et sur la raison.** La forme large était un faux test de la deuxième espèce nommée par [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) — *« une assertion qui regarde à côté »* —, et il se l'est attrapée tout seul une passe après que je la lui ai trouvée.

## Les deux mineurs de la passe 4

| | Ce que j'ai vérifié | Verdict |
|---|---|---|
| 🟡 **1** — les chiffres du compte rendu | les **quatorze** chiffres qu'il porte, repris un par un *(voir ci-dessous)* | ✅ **traité**, et au-delà des quatre signalés |
| 🟡 **2** — l'attribution de la citation d'Ecalis | `.claude/rules/branche-avant-de-coder.md:77` écrit *« Le commentaire en tête de l'intégration continue d'Ecalis — `.github/workflows/tests.yml`, et non ses hooks, qui ne lancent rien »*. **Le fichier existe**, et son commentaire en tête porte bien les deux phrases citées *(« Until 18/10/2026 the 2528 database assertions and the 2391 unit tests only ran when somebody typed `make run-test` »*, *« Production broke three times between 27/09 and 05/10 on type errors that passed locally »)*. Et `Ecalis/app/.githooks/` ne contient **aucun** appel de test — vérifié ligne à ligne | ✅ **traité**, et la règle ne se contredit plus |

### Les chiffres du compte rendu, remesurés un par un

| Ce qu'il écrit | Ce que j'obtiens |
|---|---|
| `pre-commit` **34** lignes · `pre-push` **98** | 34 · 98 ✅ |
| `scripts/hooks.test.ts` : **18** tests | 18 ✅ |
| **2882** tests, **88** fichiers | 2882 / 88 ✅ |
| couverture **4645 / 3250 / 854 / 3923**, 100 % | identique ✅ |
| `documented-paths.test.ts` : 237 → **238** | le test passe, et il recompte lui-même ✅ |
| **5** lignes de table des matières dans `Docs/commandes/README.md` | 5 — deux commandes et trois sous-entrées ✅ *(son refus de corriger, à la passe 3, était justifié)* |
| **6** rouges quand le bloc des outils est retiré en entier | **6**, nommément les cinq `names … when it is missing` et `does not pretend to check the two tools that started it` ✅ |
| **130** fichiers sur **230**, **4578** lignes de commentaires français | 230 fichiers `.ts`/`.tsx` suivis, **130** en portent, **4567** lignes avec mon jeu d'accents — il écrit « au moins », c'est un plancher honnête ✅ |
| les quatre vérifications ≈ 1 minute, les trois autres ≈ 5 s | `verify` 57 s dont 51,4 s de suite : **5,9 s pour les trois autres** ✅ |

## La lecture à froid de tout le lot — **aucun défaut neuf**

**Chaque règle que cette story pose, cassée une par une.** Onze brisures, onze fois un test nommé qui rougit :

| La ligne cassée | Rouges | Le test qui s'en aperçoit |
|---|---|---|
| `PROTECTED='main'` → `'nope'` | 1 | *« refuses a commit on main… »* |
| le `if [ "$BRANCH" != … ]; then exit 0; fi` retiré *(il refuse partout)* | 1 | *« lets the same commit through on any other branch »* |
| `exit 1` → `exit 0` à la fin de `pre-commit` | 1 | *« refuses a commit on main… »* |
| la ligne `git switch -c ma-modif` retirée du message | 1 | *« refuses a commit on main… »* |
| l'appel à `verify` enveloppé dans un `while read` | 1 | *« works once, however many references the push carries »* |
| le `printf` de la porte `git push --no-verify` retiré de `refuse()` | 1 | *« refuses the push when one of the four is red… »* |
| `--fail` retiré de la sonde `curl` | 1 | *« names the database when something answers that is not one »* |
| le bloc des cinq outils retiré en entier | 6 | les cinq `names … when it is missing`, et celui qui épingle la liste |
| `verify` réduit à `npm test` *(deux formes)* | 1 | *« runs the suite, both typechecks and the linter… »* |
| le hook appelle `npm test` | 2 | *« runs the four checks… »* et *« is what the pre-push hook asks for »* |

**Aucune brisure n'est passée inaperçue, et aucun rouge n'est un rouge de rebond** : chaque fois, le test qui rougit est celui dont le titre annonce la règle.

**Les autres questions du dépôt, posées une fois sur tout le lot :**

| | |
|---|---|
| **la story promet-elle plus que le code ne tient ?** | non — les cinq critères de fin sont tenus, et les cinq tests attendus existent, chacun sous son titre |
| **les deux règles neuves affirment-elles plus que ce qui est mesurable ?** | non. `branche-avant-de-coder.md` nomme le test qui tient `core.hooksPath`, et **écrit ce que les hooks ne protègent pas** — `--no-verify`, une seconde machine, l'absence d'intégration continue. `commentaires-en-anglais.md` écrit noir sur blanc que **rien ne vérifie la règle tant que le test n'existe pas**, et que c'est la story 4.11 |
| **des renvois morts entre règles ?** | aucun — les quatre liens des deux fichiers neufs résolvent |
| **un chiffre recopié à la main quelque part ?** | les « 38 tests rouges » et les « 63 secondes » du commentaire de `pre-push`. **Les 38 ont été mesurés à la passe 4** *(`total 2880 failed 38`)* ; les 63 secondes sont un ordre de grandeur dans un commentaire, et la mesure du jour donne 57 — **je ne le porte pas en constat**, le commentaire dit ce qu'il coûte, pas combien exactement |
| **les écarts sont-ils déclarés ?** | les quatre le sont, le quatrième — la règle neuve — ayant rejoint la story en section 5 |

## Constats

**Aucun.** La relecture la plus utile, ici, est de le dire et de montrer les mesures qui le prouvent — elles sont au-dessus.

## Ce qui est bien fait

- **Il s'est attrapé lui-même la faute que je lui avais trouvée une passe plus tôt**, l'a écrite dans son compte rendu avec le mécanisme, et l'a prouvée dans les deux sens. C'est ce que le dépôt demande d'un faux test, et c'est rare de le voir fait sur soi.
- **Il a refusé de corriger un chiffre qu'il venait de mesurer** *(les cinq lignes de table des matières)*, et il avait raison contre moi.
- **Les hooks disent ce qu'ils ne font pas** : les sept outils, dont deux déclarés non vérifiables avec leur raison, le coût d'une poussée qui supprime une branche, et la porte de git nommée dans chaque refus.

## Ce que je recommande

**Rien à faire sur cette story.** Deux choses restent, et aucune ne lui appartient :

1. **La vérification des renvois entre fichiers de `.claude/rules/`** — à ouvrir comme story courte. Trouvée deux fois à la main par cette relecture ; rien ne la tient.
2. **L'intégration continue**, à l'Epic 5, pour la raison que la story écrit elle-même : un hook ne protège qu'une machine.

## Ce que j'ai touché, et rendu

- **Cinq fichiers cassés pour mesurer, rendus octet pour octet**, `md5sum -c` vert sur les cinq : `package.json`, `.githooks/pre-push`, `.githooks/pre-commit`, `scripts/hooks.test.ts`, `.claude/rules/branche-avant-de-coder.md`.
- **`core.hooksPath` vaut toujours `.githooks`** — jamais désinstallé.
- **Rien de commité, rien de stagé** : `git status` porte les quinze mêmes entrées, et ce fichier-ci est la seule chose que j'aie écrite.
- **Jamais poussé vers `origin`** : les tests poussent vers les dépôts nus jetables qu'ils créent dans le dossier temporaire.
- **0 partie `local` non livrée en base**, comptée au `psql` après la suite. `--scope prod` jamais tapé.
- Les stories 4.9 / 4.10 / 4.11 non suivies : **ignorées**.

---

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-11

**Les quatre passes précédentes ont trouvé 2 majeurs et 8 mineurs ; les dix sont traités, et un mineur de la passe 3 a été retiré comme faux.** Avant la passe 4, les quatre vérifications de la décision **E** n'étaient tenues par rien — `verify` réduit à `npm test` donnait **0 rouge sur 2880** ; après, la même brisure donne **1 rouge nommé**, et le hook qui l'appelle **2**.

Les mesures de clôture, prises en dernier : **2882 tests / 88 fichiers / 0 rouge**, couverture **100 %** *(4645 · 3250 · 854 · 3923)*, `typecheck` **0**, `typecheck:engine` **0**, `lint` **0**, `npm run verify` vert en **57 s**, `core.hooksPath` = **`.githooks`**.
