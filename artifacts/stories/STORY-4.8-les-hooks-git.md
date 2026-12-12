# STORY 4.8 — Les hooks git : la suite avant un envoi, et une branche avant d'écrire

## Statut : ✅ **DONE** — close par la relecture le 2026-12-11, à la passe 5

Ce qui a changé depuis la dernière remise : **les quatre vérifications de la décision E sont désormais tenues par deux tests** — `verify` réduit à `npm test` donnait **0 rouge sur 2880**, il en donne **1 nommé**, et le hook qui l'appelle **2** ; la citation d'Ecalis est attribuée à `.github/workflows/tests.yml`, et les **quatorze** chiffres du compte rendu ont été remesurés.
Mesures de clôture, vérifiées par la relecture : **2882 tests / 88 fichiers / 0 rouge** *(2873 à la passe 1)*, couverture **100 %** *(4645 · 3250 · 854 · 3923)*, `typecheck` **0**, `typecheck:engine` **0**, `lint` **0**, `npm run verify` vert en **57 s**, `scripts/hooks.test.ts` **18 tests** *(9 à la passe 1)*, `core.hooksPath` = `.githooks`.

> Elle naît d'une question de l'utilisateur, le 2026-12-10 : comment s'assurer qu'une carte ajoutée au dépôt soit toujours recopiée en base ? La réponse a montré que le garde-fou existait déjà, et que ce qui manquait était ailleurs : **rien ne garantit que les tests ont tourné.**
>
> **Aucune ligne de code n'est écrite.** La story se discute d'abord, et l'utilisateur tranche les cinq questions de la fin.

---

## Ce que l'utilisateur a demandé

> *« Ce qu'il faut faire, pour ne ne suurtout pas oublier de rajouter une carte à la base c'est d'exécuter ce npm run wirte-card-seed à chaque fois qu'une carte est rajouté au dépot sur la branche main. Comment on pourrait faire ? faire tourner un script qui fait ça ou une CI comme sur ecalis ? »*

Puis, après avoir lu ce qu'Ecalis fait :

> *« On va mettre en place le hook au pre push et le hoojk qui protège main pour travailler en branche par la suite »*

Et, en écartant le troisième garde-fou d'Ecalis :

> *« ignore pour l'instant le push prod, on n'a pas de prod »*

**Donc deux hooks, et rien de plus** : la suite avant un envoi, et une branche avant d'écrire.

---

## Ce que le dépôt a déjà, et ce qui manque — mesuré

| Ce qui existe | Où |
|---|---|
| **un test qui refuse une carte non recopiée en base** | `scripts/card-seed.test.ts:88` — *« is the one file the repository ships, and matches it line for line »* : il lit toutes les versions de `packages/cards/`, refabrique le seed en mémoire, et le confronte au fichier commité. Il refuse même qu'il y en ait deux |
| **un dépôt distant** | `git@github.com:ravayak/card-game.git`, une seule branche : `main` |
| ⛔ **aucun hook** | `.git/hooks/` ne porte que les exemples, et `core.hooksPath` n'est pas défini |
| ⛔ **aucune intégration continue** | pas de `.github/workflows/` |
| ⛔ **aucune règle écrite sur les branches** | les treize règles de `.claude/rules/` n'en parlent pas |

**Donc le défaut que l'utilisateur voulait attraper est déjà attrapé.** Ce qui manque est plus large : **la règle du dépôt dit que les tests doivent passer avant tout commit, et rien ne l'impose.** [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) l'écrit noir sur blanc : *« ils doivent passer en local avant tout commit »* — et c'est une consigne qu'on peut oublier.

### La mesure qui décide de tout : **54 secondes**

```
npm test → 2863 tests, 87 fichiers, 0 rouge — 54 secondes, mesuré le 2026-12-10
```

**C'est assez rapide pour un hook d'envoi.** À deux minutes la question se poserait ; à cinquante secondes, non.

⚠️ **Mais la suite a besoin de la base locale.** Docker démarré, `npm run db:start`, et un `.env.local` à la racine. Sans elle, **38 tests rouges** qui ne sont pas des défauts. C'est la question **C** de la fin.

---

## Ce qu'Ecalis fait — le modèle, et ce qu'on en prend

*Vérifié le 2026-12-10 dans `/home/ravayak/projects/Ecalis/app`.*

| Ce qu'Ecalis a | Ce qu'il fait | On le prend ? |
|---|---|---|
| `.githooks/pre-commit` | **refuse un commit sur `main`** — et rien d'autre | ✅ **oui** |
| `.githooks/pre-push` | **refuse une poussée vers `main`** — le second filet | ✅ **oui**, voir la question **B** |
| `.github/workflows/tests.yml` | lance la suite sur chaque demande de fusion, et GitHub refuse la fusion tant qu'elle est rouge | ⏳ **pas dans cette story** — c'est de l'infrastructure, et il n'y a pas de production |
| `make push-prod` qui dépend de `run-test` | refuse d'envoyer une migration en production si la suite est rouge | ⛔ **non** — *« on n'a pas de prod »* |
| `make install-hooks` | pose `git config core.hooksPath .githooks` | ✅ **oui**, en script npm |

**Et ce qu'Ecalis NE fait pas, qu'on va faire** : ses hooks **ne lancent aucun test**. Chez lui c'est l'intégration continue qui les lance. Ici, sans intégration continue, **c'est le hook d'envoi qui porte la suite** — et c'est exactement ce que l'utilisateur a demandé.

⚠️ **Le commentaire en tête du fichier d'Ecalis dit pourquoi le sien existe**, et ça vaut d'être lu avant de coder :

> *« Jusqu'au 18/10/2026, les 2528 assertions de base et les 2391 tests unitaires ne tournaient que quand quelqu'un tapait `make run-test`. … La production a cassé trois fois entre le 27/09 et le 05/10 sur des erreurs de types qui passaient en local. »*

---

## Ce qu'il ne faut PAS refaire : attendre pour réparer un test qui plante

> *Écrit le 2026-12-10, après une erreur de la session de relecture.*

Un test du dépôt — `scripts/match-command.test.ts` — échouait dès qu'une partie nommée `le mat du PRD` traînait dans la base locale : il créait ce nom **en dur**, alors que son propre fichier emploie neuf fois `aNameOfItsOwn()`.

**J'avais décidé d'en faire le premier geste de cette story**, au motif que le hook en dépend. **L'utilisateur l'a refusé, et il a raison** — ses mots : *« bah non tu corrige immédiatement un test qui plante »*. Le correctif est parti dans le lot de la story 4.7, le jour même.

**Ce qu'il faut en retenir pour cette story** : un test qui échoue ne se planifie pas, **et surtout pas pour plus tard dans une story qui n'est pas encore validée.** Il se répare le jour où on le trouve.

⚠️ **Mais la raison qui m'avait fait l'écrire ici reste vraie, et elle est le vrai sujet de cette story** :

> **Un hook qui lance la suite ne vaut rien si un reste en base peut la rendre rouge pour toujours.**

Dans les mots de la session de code : *« ce n'est pas un garde-fou capricieux qui refuse un envoi sur cinq, c'est un garde-fou qui refuse **tous** les envois jusqu'à un nettoyage manuel. Un garde-fou capricieux se contourne une fois ; **celui-là se désactive**. »*

**Donc le hook doit distinguer deux rouges, et c'est une exigence de cette story** *(voir la question **C**, tranchée)* :

| Ce qui est rouge | Ce que le hook dit |
|---|---|
| **le code** | la suite a échoué, voici quoi — l'envoi est refusé, et c'est le but |
| **la base** : éteinte, ou portant un reste qu'un test n'attendait pas | **il nomme la cause et la commande**, au lieu de laisser lire des échecs qui ne parlent pas du code |

---

## Ce qu'on construit

### 1. `.githooks/pre-push` — la suite avant un envoi

```bash
#!/usr/bin/env bash
set -euo pipefail
# La suite entière, 54 secondes. Rouge : l'envoi est refusé.
npm test
```

**Ce qu'il doit faire, et bien faire :**

| | |
|---|---|
| **lancer `npm test`**, et refuser l'envoi s'il rougit | c'est tout l'objet |
| ⚠️ **dire ce qui manque quand ce n'est pas un défaut du code** | la base éteinte donne 38 rouges. Le hook doit **nommer la cause** et dire quoi taper — `npm run db:start` — au lieu de laisser lire 38 échecs |
| **dire comment on passe outre**, dans son message | `git push --no-verify`. **La porte de git, pas une seconde** : la cacher ferait chercher un contournement pire |
| **tourner une seule fois** par envoi, quel que soit le nombre de références poussées | git donne une ligne par référence sur l'entrée standard |

### 2. `.githooks/pre-commit` — une branche avant d'écrire

Il **refuse un commit sur `main`**, avec le message qui dit comment récupérer ce qu'on vient de faire :

```
git switch -c ma-modif
```

⚠️ **Et il attrape la faute au COMMIT, pas à l'envoi**, pour la raison qu'Ecalis écrit : à l'envoi, les commits sont déjà sur `main` et il faut les déplacer, ce qui est pénible. Pris au commit, la réparation est une commande.

### 3. L'installation — et c'est le point faible de tout hook

**Un hook ne s'installe pas en clonant le dépôt.** `core.hooksPath` est un réglage local, qu'il faut poser une fois par machine :

```bash
git config core.hooksPath .githooks
```

**Donc il faut trois choses :**

- un **script npm** qui le pose — `npm run install-hooks`, le pendant du `make install-hooks` d'Ecalis ;
- une **ligne dans [`Docs/commandes/README.md`](../../Docs/commandes/README.md)**, comme toute commande neuve du `package.json` *(la règle l'exige dans le même commit)* ;
- ⚠️ **et un moyen de s'apercevoir qu'ils ne sont pas installés.** C'est la question **D** : un hook non installé ne dit rien, et c'est précisément le cas où on croit être protégé.

### 4. La règle écrite

[`.claude/rules/`](../../.claude/rules/) ne dit rien des branches. Il lui faut un fichier — `branche-avant-de-coder.md`, le nom français du `branch-before-developing.md` d'Ecalis — qui dise : **une branche avant la première ligne**, et que les hooks sont ce qui rend la règle vraie au lieu de la laisser à la mémoire.

⚠️ **Et [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) doit suivre** : il écrit aujourd'hui *« aucune intégration continue ne les exécute — ils doivent passer en local avant tout commit »*. La seconde moitié reste vraie, la première gagne une phrase : **le hook d'envoi les lance maintenant.**

### 5. ⚠️ Une seconde règle, demandée en cours de route — `commentaires-en-anglais.md`

*Ajouté le 2026-12-10, pendant l'implémentation. La story n'en portait pas trace, et le lot le livrait quand même — relevé par la relecture, passe 2, mineur 3.*

L'utilisateur a ouvert `apps/web/lib/language.ts` au milieu de cette story et a écrit :

> *« c'est la cata je vois que tous les commentaires sont en français dans le code… Écris une rule qui prescrit que tous les commentaires doivent être en anglais mais que tu t'adresses à moi en français. Les docs et les stories doivent être rédigées en français également. »*

**Donc ce lot porte un cinquième livrable** : [`.claude/rules/commentaires-en-anglais.md`](../../.claude/rules/commentaires-en-anglais.md), et la ligne de [`language.md`](../../.claude/rules/language.md) qui y renvoie.

⚠️ **La frontière avec la story 4.11 est nette** : cette règle s'applique **dès maintenant à tout commentaire neuf** — et les trois fichiers écrits par cette story-ci s'y conforment. **Traduire les 4578 lignes existantes est la [story 4.11](./STORY-4.11-les-commentaires-en-anglais.md)**, qui n'est pas commencée.

---

## Ce que cette story ne fait pas

- **aucune intégration continue** — ✅ **tranché le 2026-12-10**, l'utilisateur ayant demandé s'il fallait s'aligner sur Ecalis tout de suite. **Réponse : non, et à l'Epic 5.** Trois raisons, dans l'ordre de poids :

  1. **Ce qui justifie la CI d'Ecalis n'existe pas encore ici.** Chez lui **la fusion déploie** : elle arrive sur `main`, Vercel construit, et les utilisateurs voient le résultat. Sa CI est donc le seul moment où l'on sait que la suite a tourné **avant la mise en ligne** — et le commentaire en tête de `tests.yml` dit que la production a cassé **trois fois** avant qu'elle existe. **Ici rien ne se déploie** : un rouge ne bloquerait rien, il serait seulement vu.
  2. **Elle coûte une story à elle seule.** La suite a besoin de Docker, de Supabase en local et des **120** tests de base. La faire tourner chez GitHub veut dire démarrer Supabase dans la CI, jouer les migrations, et tenir ça dans le temps. Ecalis le fait, donc c'est faisable — ce n'est pas une ligne dans celle-ci.
  3. **Et le hook donne presque tout, pour vingt lignes.**

  ⚠️ **Une seule chose peut avancer cette date, et il faut la dire** : **un hook ne protège que cette machine**, et `git push --no-verify` est à un mot. Le jour où l'utilisateur travaille depuis une seconde machine, ou laisse quelqu'un d'autre pousser, le garde-fou n'existe plus. **La CI est le seul qui ne se contourne pas.**

  **À ouvrir à l'Epic 5**, avec le serveur et le déploiement — et alors on s'aligne sur Ecalis, pour sa vraie raison.
- **rien sur `make push-prod`** : il n'y a pas de production. *« ignore pour l'instant le push prod »*.
- **aucun test ajouté au jeu.** Cette story ne touche pas le moteur.

---

## Les cinq questions — ✅ **les cinq sont tranchées, le 2026-12-10**

| | La question | Ce que je recommande |
|---|---|---|
| ~~**A**~~ | ✅ **TRANCHÉE le 2026-12-10 : la règle commence quand les hooks sont INSTALLÉS**, pas avant. Ses mots : *« bah non on n'a pas écrit pas la story, réfléchit un peu »* — et il a raison, j'avais posé la question à l'envers : **le hook n'existe pas encore, donc rien ne peut commencer.** ⚠️ **L'ordre des gestes compte, et il est le dernier critère de fin** : on écrit les deux fichiers, on les commite **sur `main` comme aujourd'hui**, et **puis** on lance `npm run install-hooks`. Commiter un hook ne l'active pas — `core.hooksPath` est un réglage, pas un fichier. Donc le commit de cette story est **le dernier sur `main`**, et tout ce qui vient après passe par une branche | — |
| ~~**B**~~ | ✅ **TRANCHÉE le 2026-12-10 : le hook ne refuse PAS `main`.** Ses mots : *« le hook ne refuse pas main maintenant étant donné qu'on n'a pas mis en place de CI »*. **Donc `main` se met à jour en local** : on fusionne sa branche soi-même et on pousse `main`. ⚠️ **Et la raison est celle qui compte** : chez Ecalis, personne ne pousse `main` parce que **la fusion déploie** et que la demande de fusion est le seul moment où l'on sait que la suite a tourné. **Ici, une demande de fusion sans intégration continue ne vérifie rien** — elle n'ajouterait que des clics, le seul contrôle étant le hook, déjà passé à l'envoi de la branche. **Le refus s'ajoutera avec la CI, à l'Epic 5, dans le même geste** | — |
| ~~**C**~~ | ✅ **TRANCHÉE le 2026-12-10 : il refuse, et on démarre la base à la main.** Ses mots : *« Oui il refuse et on démarre la base »*. ⚠️ **Donc son message doit NOMMER la cause et la commande** — *« la base locale n'est pas démarrée : `npm run db:start` »* —, et non laisser lire 38 échecs. Écartés : démarrer la base tout seul *(une surprise dans un hook est le meilleur moyen de se faire taper `--no-verify`)*, et ne lancer que les tests qui n'en ont pas besoin *(une fausse assurance)* | — |
| ~~**D**~~ | ✅ **TRANCHÉE le 2026-12-10 : un test.** Il lit `core.hooksPath` et échoue s'il ne pointe pas sur `.githooks` — la seule façon de s'en apercevoir sans y penser. ⚠️ **Et son défaut est connu et accepté** : sur une machine neuve, il échoue **avant** l'installation. **Donc son message doit dire quoi taper** — `npm run install-hooks` — au lieu de laisser chercher ; un test qui échoue sans dire comment le réparer enseigne à l'ignorer | — |
| ~~**E**~~ | ✅ **TRANCHÉE le 2026-12-10 : les quatre** — `npm test`, `npm run typecheck`, `npm run typecheck:engine`, `npm run lint`. Ce sont les quatre que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) exige déjà avant un commit, et **ce qui a cassé la production d'Ecalis trois fois en septembre était une erreur de types**, pas un test rouge. ⚠️ **Mesure la durée des quatre ensemble** et écris-la dans le compte rendu : 54 s pour la suite seule, et les trois autres sont plus rapides — mais un chiffre non mesuré est une promesse | — |

---

## Les tests attendus

⚠️ **Un hook est un script shell, et le dépôt n'a jamais testé de shell.** C'est la difficulté de cette story : ce qu'on écrit vit hors de `vitest`.

- **le hook de commit refuse `main`** et laisse passer une autre branche. Jouable dans un dépôt git **jetable**, créé par le test dans son dossier temporaire — jamais dans celui-ci.
- **le hook d'envoi refuse quand la suite rougit**, et laisse passer quand elle est verte. ⚠️ Le vrai `npm test` prend 54 secondes : le test du hook doit pouvoir lui substituer une commande qui rougit à la demande.
- **il tourne une seule fois** quand git lui donne plusieurs références.
- **`core.hooksPath` pointe sur `.githooks`** — la question **D**.
- **et chaque message dit quoi taper** : la commande de récupération, et la porte de sortie de git.

---

## Critère de fin

- `npm test` vert, `npm run coverage` à **100 %** sur ce qui est mesuré, `typecheck` et `typecheck:engine` à zéro, `lint` à zéro.
- `.githooks/pre-commit` et `.githooks/pre-push` existent, sont **exécutables**, et **leurs messages sont en français** — ce sont des phrases lues par un humain, pas une sortie de script *(voir [`language.md`](../../.claude/rules/language.md) : ce qu'un script de développement **affiche** est en anglais, mais ces deux-là parlent au développeur de ce dépôt, en français comme ceux d'Ecalis)*.
- `npm run install-hooks` existe, **et sa section est dans [`Docs/commandes/README.md`](../../Docs/commandes/README.md)**, avec sa ligne dans la table des matières — la règle l'exige dans le même commit.
- `.claude/rules/branche-avant-de-coder.md` est écrite, et `build-test-dev-commands.md` dit que le hook d'envoi lance la suite.
- **Et les hooks sont installés sur cette machine**, vérifié : `git config core.hooksPath` rend `.githooks`.
