# Story 4.3.2 — Des verbes qui disent sur quoi ils portent

## Statut : ✅ **DONE** — le 2026-12-04

*Close par la relecture, passe 5. Les quatre critères de fin sont tenus, les sept mesures se reproduisent au chiffre près, et le garde-fou qui tient le critère n° 1 voit maintenant la régression que la passe 4 lui avait démontrée aveugle.*

> Ouverte le 2026-12-04, pendant la recette de la 4.3.1 que l'utilisateur menait lui-même sur la page.

## En une phrase

Chaque verbe de la simulation dit **sur quoi il porte** — une partie, ou un début de partie —, et les trois boutons de la page disent **le mot de ce qu'ils font**.

## Ce qui ne va pas

L'utilisateur a voulu supprimer un début de partie depuis la page, n'a pas trouvé le bouton, et m'a demandé de l'ajouter. **Il existait.** Il s'appelle « retirer de la liste ». Celui qui crée un début de partie existe aussi : « en faire une partie modèle ». Aucun des deux ne porte le mot de la chose, donc aucun des deux n'est reconnaissable.

Ses mots, en lisant la liste des verbes :

> *« je ne comprends pas cette commande: `save-as mon-essai` elle sauvegarde la partie ou elle sauvegarde une position de départ à partir d'une partie ? les nuances sont importantes et ça t'échappe complètement »*

> *« `delete-position` indique bien ce que ça fait (contrairement à `save-as`, ce qui prouve que tu as mal travaillé, que c'est incohérent) »*

Il a raison, et la faute est ancienne : **la moitié des verbes nomment leur objet, l'autre moitié non.**

| Le verbe | Ce qu'il touche | Le dit-il ? |
|---|---|---|
| `delete-position` | un début de partie | **oui** |
| `delete` | une partie | non |
| `save-as` | il **produit** un début de partie, depuis une partie | non — et c'est le pire des trois, parce qu'il change de nature en chemin |
| `start` · `start-from` | une partie | non |
| `rename` | une partie | non |

« Save as » se lit « enregistrer sous », c'est-à-dire **exactement ce que le verbe ne fait pas** : il ne sauvegarde aucune partie.

## Les décisions de l'utilisateur — le 2026-12-04

### A · Une partie se garde toute seule, donc aucun verbe ne la sauvegarde

> *« Les parties sont sauvegardées automatiquement à ce que je vois ? (là j'ai démarré une partie et je la vois apparaître dans "jouer vos parties") confirme ça, réponse exigée »*

**Confirmé, et vérifié dans le code** : `start` écrit la partie en base, et chaque ligne jouée y est ajoutée dans la foulée (`apps/web/lib/simulation.ts`, `scripts/match.ts`). Il n'y a jamais eu de verbe pour sauvegarder une partie.

L'utilisateur avait d'abord proposé un `save-game` ; en apprenant ça, il a tranché :

> *« la partie se sauvegarde elle-même à chaque coup joué ? si oui alors on ne fait rien de plus mais `save-as` doit être appelé `save-position` c'est clair ??? »*

**Donc : pas de `save-game`.** Une commande qui « sauvegarde la partie » laisserait croire qu'il faut y penser — donc qu'on peut perdre une partie en l'oubliant.

### B · On renomme sans garder l'ancien nom

Rien n'est en production, aucun joueur n'a d'habitude à protéger, et garder deux mots pour une chose est précisément ce que [`language.md`](../../.claude/rules/language.md) interdit.

### C · Dans `npm run match`, un verbe qui s'écrit en tête de ligne nomme son objet

Choisi explicitement pour `start`, contre l'option qui le laissait tranquille.

⚠️ **Récrit le 2026-12-04, après la passe 1 de la relecture.** La première version de cette décision disait *« tout verbe dit sur quoi il porte, **sans exception** »* — et le lot n'en renomme que six sur quinze. La relecture a eu raison de le relever : **la story promettait plus que ce qu'elle livre**.

L'utilisateur a tranché le même jour, la question lui ayant été reposée — les neuf verbes qui restent sans objet dans leur nom (`show`, `<camp> deck`, `<camp> where`, `<camp> <action>`, `--from`, `next`, `back`, `end`, et le `show` du rejeu) gardent-ils leur nom ? Ses mots :

> *« laisse comme ça »*

**Donc la frontière est celle-ci.** ⚠️ **Récrite une seconde fois le 2026-12-04**, à la passe 2 : la première version disait *« un verbe qui s'écrit en premier doit nommer son objet, les dix autres se tapent après l'identifiant »*, et c'était **faux pour cinq verbes** — ceux du rejeu se tapent seuls. La relecture l'a mesuré, et elle a raison. *(La parole de l'utilisateur n'est pas en cause : c'est la règle écrite autour d'elle qui décrivait mal le dépôt.)*

**Il y a quinze verbes, mesurés** — dix pour `npm run match`, cinq pour `npm run replay` :

| Les verbes | Comment ils se tapent | Nomment-ils leur objet ? |
|---|---|---|
| `start-game` · `start-game-from` · `delete-position` | **seuls**, en tête d'une ligne de `match` | **oui** — c'est la décision C |
| `show` · `delete-game` · `rename-game` · `save-position` · `<camp> deck` · `<camp> where` · `<camp> <action>` | après l'identifiant d'une partie | l'identifiant l'a déjà nommé |
| `--from <match>` · `next` · `back` · `end` · `show` | **seuls**, mais sous `npm run replay` | **non, et c'est la commande qui le dit** — on tape `npm run replay -- next`, et un rejeu ne porte que sur une partie |

**La règle tient donc en une phrase** : *dans `npm run match`, un verbe qui s'écrit en tête de ligne nomme son objet* — parce que là, et là seulement, deux choses différentes peuvent être visées : une partie, ou un début de partie.

⚠️ **Et `save-position` est le seul qui nomme ce qu'il PRODUIT**, pas ce sur quoi il porte : il se tape après un identifiant de partie, et pourtant il dit « position ». C'est voulu, et c'est tout le sujet de la story — ce verbe **change de nature en chemin**, il part d'une partie et fabrique un début de partie. Aucun autre ne fabrique quoi que ce soit.

### D · La dette de la 4.3.1 se solde ici — le 2026-12-04

Trois constats de la passe 8 de la 4.3.1 — les **56**, **60** et **63** — vivaient dans des fichiers que ce lot touche, et la relecture précédente les avait renvoyés *« dans le prochain lot qui touche ces fichiers »*. Demandé à l'utilisateur s'il fallait une story à part :

> *« fais ca maintenant, pourquoi une autre story !!! »*

Ils sont donc traités ici. Le détail est dans le compte rendu.

## Les verbes, après

| Avant | Après | Pourquoi |
|---|---|---|
| `start <position>` | **`start-game <position>`** | décision C — il s'écrit en premier |
| `start-from <nom>` | **`start-game-from <nom>`** | décision C — il s'écrit en premier |
| `<partie> save-as <nom>` | **`<partie> save-position <nom>`** | il produit un début de partie, pas une partie sauvegardée |
| `<partie> delete` | **`<partie> delete-game`** | il fait paire avec `delete-position`, qui dit son objet |
| `<partie> rename "<nom>"` | **`<partie> rename-game "<nom>"`** | déduit de la décision C, *« sans exception »* |
| `delete-position <nom>` | **inchangé** | il était déjà juste |

**Ce qui ne bouge pas** : `show`, `<camp> deck`, `<camp> where`, `<camp> <action>`, `at`, et les cinq verbes du rejeu. Ils se tapent tous **après l'identifiant d'une partie**, qui nomme déjà leur objet — et aucun n'a de jumeau du côté des débuts de partie.

## Les trois boutons de la page

Aucun à ajouter : les trois existent. Ils changent d'étiquette, pour dire le mot de ce qu'ils font.

| Section | Aujourd'hui | Demain |
|---|---|---|
| 1 · les débuts de partie | « retirer de la liste » | **« supprimer ce début de partie »** |
| 2 · vos parties | « en faire une partie modèle » | **« en faire un début de partie »** |
| 2 · vos parties | « supprimer » | **« supprimer cette partie »** |

⚠️ **« partie modèle » est un quatrième nom pour un début de partie**, et il disparaît — comme « table de jeu » avant lui.

## Les pièges

- **Le mémo de la page lit la même liste que les refus** (`VERBS`), donc les deux ne peuvent pas se contredire. C'est ce qui rend ce renommage sûr : une valeur, un endroit.
- **Les parties déjà en base ne sont pas touchées.** Ce sont des verbes, pas des données : rien n'est écrit dans la table avec ces mots-là.
- **`Docs/commandes/match.md` porte 94 lignes de refus**, chacune **rejouée** par un test. Un verbe renommé les traverse toutes.
- **Les noms des constantes suivent leurs valeurs** — `SAVE_AS` devient `SAVE_POSITION`. Un identifiant qui ment est la même faute, un étage plus bas.

## Critère de fin

1. Le `grep` ci-dessous ne rend plus, hors archives, que **trois sortes de lignes** : la déclaration d'un garde-fou, une phrase datée qui raconte l'histoire, et un mot qui n'est pas un verbe *(`'delete'` de Legend State, `'delete'` du constructeur de requêtes SQL)*.

   ```bash
   grep -rn "save-as\|start-from\|'start'\|'delete'" --include=*.ts --include=*.tsx --include=*.md . | grep -v node_modules
   ```

   ⚠️ **Récrit le 2026-12-04** : la première version exigeait *« plus que des archives datées »*, et un `grep` ne sait pas distinguer la liste d'un garde-fou d'une faute. **C'est le garde-fou qui tient ce critère maintenant**, pas le `grep` — `scripts/documented-paths.test.ts` lit les 224 fichiers de code du dépôt, les onze pages de documentation **et** le SQL de la base, et refuse les cinq verbes retirés.

   ⛔ **Et ce `grep` est aveugle là où les fautes vivent**, il faut le dire : il cherche `'start'` et `'delete'` **entre apostrophes**, donc il ne voit ni un `` `start` `` écrit en prose, ni un `npm run db:start-game`. Les deux bloquants de la passe 2 étaient exactement de ces deux formes. Il reste au critère parce qu'il attrape **ce que les garde-fous exemptent** — une ligne au présent qu'une date voisine protège —, et c'est par lui que cinq d'entre elles ont été trouvées. Les deux se complètent ; aucun ne suffit.
2. Les trois boutons portent leurs nouvelles étiquettes, et un test les épingle.
3. `npm test`, `npm run coverage` à 100 %, les deux `typecheck`, `lint`, `check-cards`, `db:test` au vert.
4. La recette rejouée dans le navigateur : commencer une partie, en faire un début de partie, l'effacer, effacer la partie — **sans jamais taper une ligne**.
