# Compte rendu — STORY 4.1.3 · La simulation qu'on peut utiliser sans la connaître

## Statut : ✅ **DONE** — le 2026-10-28, **par décision de l'utilisateur**

> **Ses mots, entiers :** *« Clos passe en done »* — en réponse à la huitième passe de relecture, qui lui recommandait de clore lui-même plutôt que d'en lancer une neuvième.
>
> **C'est lui qui a tranché, pas le développeur**, et c'est la seule voie que [`story-workflow.md`](../../.claude/rules/story-workflow.md) laisse ouverte en dehors de la relecture : *« Sans review, c'est l'utilisateur qui décide, et lui seul. »* Ici il y a eu **sept passes de relecture** ; la huitième a vérifié les trois dernières corrections à la main — les deux titres, les trois liens, et la mutation sur `CAMP_ACTIONS` — et a jugé qu'une neuvième relirait du markdown pour un coût sans rapport.
>
> ⚠️ **Le ✅ DONE du 2026-10-26 ne couvrait pas ce qui a suivi**, et celui-ci le remplace. Ce jour-là la relecture a clos une story ; **trois annexes**, un renommage complet et environ 1 600 lignes de code s'y sont ajoutées les 2026-10-27 et 28. Les cinq passes suivantes les ont relues.
>
> **L'état à la clôture :** `npm test` **2188** · 56 fichiers · 0 échec · couverture **100 %** *(3 616 · 2 473 · 583 · 3 083)* · `typecheck` ×3, `lint`, `build`, `check-cards` à **0** · build **ƒ `/simulation`** et **ƒ `/api/simulation`** · **0** lien cassé appartenant à ce dépôt, sur 471.
>
> ⚠️ **Rien n'est commité.** Le travail des stories 4.1.1 et 4.1.3 est entier dans l'arbre de travail, non stagé — l'utilisateur n'a pas demandé de commit, et un ✅ DONE n'en est pas un.

*Code écrit le 2026-10-26, relu en deux passes. Les huit constats de la relecture sont traités et **vérifiés par elle** — treize mutations rejouées, zéro survivante. Clos par l'agent de relecture, jamais par l'auteur du code.*

## En une phrase

**La page `/table` refaite sur les reproches de la recette à la main**, et **trois verbes qui manquaient aux deux bouts** — supprimer une partie, la nommer, garder sa position comme situation de départ — plus un mémo des commandes et un index des mots du moteur, tous deux lus des **mêmes listes** que les messages d'erreur.

---

## Les fichiers livrés

### Nouveaux

| Fichier | Son rôle |
|---|---|
| `packages/simulation/src/verbs.ts` | **la liste des verbes et `ENGINE_WORDS`** — n'importe que le moteur, donc un composant serveur peut la lire sans entraîner `node:fs` |
| `packages/simulation/src/verbs.test.ts` | ce qui empêche le mémo de rouiller — 43 cas |
| `apps/web/components/table/begin.tsx` | commencer une partie, et ce que contient une situation au survol — ⚠️ **supprimé le 2026-10-27**, remplacé par `positions.tsx` *(annexe 3)* |
| `apps/web/components/table/matches.tsx` | la liste déroulante, et les trois boutons |
| `apps/web/components/table/replay-bar.tsx` | le rejeu, ses flèches et son compte de coups |
| `apps/web/components/table/memo.tsx` | les dépliants, et l'index des mots du moteur |
| `apps/web/components/ui/{accordion,alert-dialog,hover-card,select}.tsx` | posés par shadcn — ⚠️ **`hover-card.tsx` supprimé le 2026-10-27**, plus personne ne le lit |

### Modifiés, et ce qui y change

| Fichier | Ce qui change |
|---|---|
| `packages/simulation/src/saved-match.ts` | les 3 verbes · `Answer.removed` et `.wrote` · `SavedMatch.name?` · `Context.positions` · `Standing` · `MatchListed` · `PositionSeen` · `checkedToForget` · `textOf` séparé de `logOf` · les 4 phrases composées sur `verbs.ts` |
| `packages/simulation/src/on-disk.ts` | `forgetMatch` · `keepPosition` · `standingOnDisk` · `matchesListedOnDisk` · `positionsSeenOnDisk` |
| `packages/simulation/src/home.ts` | `positionsToWriteAt` · `positionToWriteAt` |
| `scripts/match.ts` | câble `removed` et `wrote` |
| `scripts/engine-reference.test.ts` | lit `ENGINE_WORDS` au lieu de redéclarer sa table de 17 listes |
| `scripts/documented-errors.test.ts` | les deux comptes, **mesurés** |
| `scripts/match-command.test.ts` | les 3 verbes lancés **en sous-processus** |
| `apps/web/lib/table.ts` | `Table` grandit · perd `playedIn` et `readLog` · écrit et efface au bon moment |
| `apps/web/components/table-of-play.tsx` | réécrit : il assemble |
| `apps/web/app/table/page.tsx` | passe le mémo et l'index en props |
| `apps/web/app/globals.css` | la palette, en bleu ardoise |
| `Docs/commandes/{match,table,README}.md` · `.claude/rules/{language,build-test-dev-commands}.md` | les 3 verbes, les lignes de messages, l'exception du mémo en français |

---

## Les mesures

| Commande | Résultat |
|---|---|
| `npm test` | **2163** tests · 56 fichiers · 0 échec *(2120 avant la story)* |
| `npm run coverage` | **100 %** — 3588 instructions · 2459 branches · 575 fonctions · 3060 lignes |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` | 0 erreur |
| `npm run lint` | propre |
| `npm run build` | compile — `/table` et `/api/table` en **ƒ** |

**Les deux comptes que `scripts/documented-errors.test.ts` épingle ont été MESURÉS**, pas devinés : `SENTENCES_WATCHED` **60 → 69**, `ROWS_WRITTEN_DOWN` **84 → 92**. Mon estimation disait « ~69 » et « ~92 » ; la seconde était juste par chance, et le test a corrigé 93 en 92 au premier essai.

---

## Ce qui tient les règles neuves — **les mutations, par leur nom**

Chaque règle que cette story pose a été cassée, et les tests rouges relevés **nommément**.

| La ligne cassée | Rouges |
|---|---|
| `forgetMatch` n'efface rien | **6** — `goes from the list and from the disk, in one line` · `leaves its neighbours exactly where they were` · `leaves the others alone` · `says nothing at all once the replayed match is gone` · `takes its whole folder …` · `takes the replay that was open on it with it` |
| `checkedToForget` laisse tout passer | **11**, dont `refuses « .. » and erases nothing` et `refuses « a/b », whatever it looks like` |
| `keepPosition` perd son `flag: 'wx'` | **1** — `refuses to write over one that is already there` |
| `save-as` accepte un nom déjà pris | **2** — `refuses a name a committed situation already holds` · `refuses a name already taken, and writes nothing` |
| `standingIn` ne serre plus le curseur | **1** — `never runs past the last move played` |
| `rename` recoupe son nom sur les blancs | **1** — `joins a name typed without quotes` |
| le bouton de rejeu n'est plus grisé à 0 coup | **1** — `greys the replay button when nothing was ever played` |
| une liste disparaît de `ENGINE_WORDS` | **4**, dont `names every list the engine closes, and no other` *(le test de référence)* |
| les flèches pilotent le rejeu depuis un champ | **1** — `leaves the arrows alone while a line is being typed` |
| **un exemple du mémo est faussé** | **1** — `is a line \`match\` takes: "save-as <nom>"` *(voir ci-dessous)* |

### ⚠️ Une mutation a d'abord SURVÉCU, et c'est le constat le plus utile de la story

Ma première version du test *« chaque exemple est joué »* cherchait une **liste de phrases de grammaire** — `no such verb`, `not a side`, `needs`… — et vérifiait qu'aucune ne sortait.

**Faussé en `save-as Mon_Essai`, l'exemple répondait *« a position name holds lowercase letters… »*, qui n'était dans aucune de ces phrases. Zéro rouge.** Le test annonçait « l'exemple marche » et vérifiait « l'exemple est compris » — deux choses différentes, et c'est exactement la forme *« une assertion qui regarde à côté »* de [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md).

Corrigé en exigeant la seule chose que la page promet : **rien n'est jeté**. La mutation rejouée donne maintenant **1 rouge, nommément**.

**Et le resserrage a immédiatement trouvé autre chose** : l'exemple de `<camp> deck` échouait, parce que ma partie d'essai avait un coup joué et qu'un deck ne se donne qu'**avant le premier**. L'exemple était juste, c'est le gabarit qui était faux.

---

## Deux défauts que mes propres tests ont attrapés dans le code neuf

1. **`keepPosition` créait le dossier du paquet et écrivait dans le détour.** `mkdirSync(positionsAt())` retombait sur `packages/simulation/positions/`, qui existe, pendant que `writeFileSync(positionToWriteAt(…))` visait le dossier détourné, qui n'existait pas → `ENOENT` au premier essai. C'est **exactement** le piège que la story annonçait, et il m'a eu quand même. D'où `positionsToWriteAt()`.

2. **Un commentaire écrit DANS un `new Error(…)` casse `documented-errors.test.ts`.** Sa recherche garde *le plus long morceau littéral* de chaque jet, et mon commentaire en était un. Onze tests rouges, avec le commentaire français imprimé comme s'il était un message d'erreur. Le commentaire est passé **au-dessus** du `throw`, et il le dit.

---

## Les écarts par rapport à la story

| Ce que la story disait | Ce qui a été fait, et pourquoi |
|---|---|
| trois composants shadcn | **quatre** : `select` en plus, parce que l'utilisateur a demandé une liste déroulante après l'écriture de la story |
| `@radix-ui/react-{accordion,alert-dialog,hover-card}` | le générateur pose désormais le paquet unifié **`radix-ui`**. Gardé tel quel plutôt que de réécrire trois fichiers vendus |
| — | ⚠️ **Le générateur a fait deux fautes.** Il a écrit `import { cn } from "cn"` — c'est-à-dire **un paquet npm étranger du même nom**, qu'il a installé — au lieu de `@/lib/utils`, et il a **réécrit `button.tsx`** sans qu'on le lui demande. Le paquet `cn` est désinstallé, les quatre imports sont corrigés, et `button.tsx` est rendu. À revérifier au prochain `shadcn add` |
| `Table.replay` nommé `replay` | fait, mais le type s'appelle `Standing` et vit dans le paquet : la commande s'en sert aussi, donc il n'est pas à l'application |
| le compte `ROWS_WRITTEN_DOWN` estimé à ~92 | **92**, mesuré. `SENTENCES_WATCHED` : **69**, mesuré aussi |
| confronter les tables `## Toutes les commandes` des documents à la liste de verbes | **pas fait** — c'était le morceau déclaré « à laisser tomber si la story déborde ». Les lignes de messages, elles, sont bien tenues dans les deux sens |

---

## Ce que j'ai vérifié moi-même, et comment

- **Radix `Select` sous happy-dom** : la story demandait de **mesurer** avant de choisir entre lui et un `<select>` natif. Test jetable de dix lignes qui ouvre la liste et choisit une option avec `user-event` → **passe**. Radix est gardé, et la question ne se repose plus.
- **Les sentences composées sont identiques à la ponctuation près** : la première a été imprimée en lançant le code, et comparée à l'ancienne. Seuls les trois verbes neufs s'y ajoutent.
- **`checkedLog` ne refuse aucune clé inconnue** : lu dans la source avant d'écrire, c'est ce qui dispense `SavedMatch.name?` de toute migration.
- **Les trois verbes en sous-processus** : `npm run match -- <id> delete` efface bien le dossier, `rename` écrit bien dans le `match.json`, et `save-as` écrit un fichier que `start-from` rejoue.

---

## Ce sur quoi je demande au relecteur d'insister

1. **Le test *« chaque exemple est joué »*.** Il a déjà menti une fois. Qu'il soit cassé encore : fausser un exemple de chaque famille, et vérifier qu'un rouge **nommé** sort à chaque fois.
2. **Le découpage de `logOf` en `textOf` + `logIn`.** Il change l'ordre dans lequel une ligne est validée. Rien ne devrait bouger pour les autres verbes — mais c'est le genre de refactor qui déplace un message d'erreur sans qu'on le voie.
3. **`Answer` reste-t-elle pure ?** `answer()` ne doit toucher à aucun fichier : si elle le faisait, chaque test d'un refus deviendrait un test qui peut effacer un dossier. À relire sur la source.
4. **Le test qui interdit les mots du jeu dans la page.** Je l'ai coupé en deux : sept mots interdits partout, et trois — `lower`, `upper`, `hero` — tolérés **uniquement dans un `placeholder`**, parce que l'exemple de position qu'un champ propose en contient. C'est un assouplissement, et il mérite d'être discuté.
5. **La palette.** Elle recolore `/` et les pages du modèle Supabase, donc elle est **visible par le joueur** et bumpe la version — à committer à part, et c'est ce qui est prévu.

---

## La recette à la main — faite le 2026-10-26, dans un dossier détourné

```bash
W=$(mktemp -d); cd apps/web && CARD_SIMULATION=$W npx next dev --port 3100
```

> ⚠️ **Port 3100 et non 3000** : le 3000 est pris par ENRProCalc sur cette machine.

| Ce que j'ai fait | Ce que j'ai vu |
|---|---|
| ouvert `/table` | les deux cartes séparées et titrées ; le mémo à droite avec ses **15** verbes ; l'index avec **17 listes · 178 mots** |
| survolé `sample-game` | *« 5 lower · 3 upper · upper commence »*, *« 2 terrain · 0 objets · 30 cartes lower · 30 cartes upper · graine 2026 »*, et la ligne de position |
| cliqué `sample-game` | la partie est créée, le plateau dessiné, le journal porte la ligne et la réponse |
| regardé la partie neuve | `26/10/2026 08:32 · 0 coups`, l'identifiant en petit dessous, et **« rejouer » grisé** avec au survol *« aucun coup joué : il n'y a rien à rejouer »* |
| joué `upper consecrate:black` puis `upper endTurn` | le plateau se redessine, la liste passe à **2 coups**, et **« rejouer » s'allume** |
| cliqué « renommer », tapé `le mat du PRD` | la liste dit `le mat du PRD · 2 coups` ; l'identifiant n'a pas bougé |
| cliqué « rejouer » | la barre du rejeu apparaît : `coup 0 sur 2`, **`← back` grisé** |
| cliqué `next →` deux fois | `coup 2 sur 2`, `back` allumé, **`next →` grisé** |
| tapé `save-as mon-essai` | *« saved …/mon-essai.json — 8 pieces, lower opens, seed 2026 »*, et la situation **apparaît dans la liste sans recharger** |
| tapé `save-as mon-essai` une seconde fois | **refusé** : *« there is already a position called mon-essai: pick another name, or move …/mon-essai.json away »* |
| cliqué « supprimer » | la confirmation dit **« Supprimer « le mat du PRD » ? »**, *« 2 coups · 2026-10-26T08-32-01-840Z »*, *« Son dossier entier s'en va, et rien ne le rattrape »* — et **rien n'est parti** |
| confirmé | *« deleted … — 2 moves, and its whole folder »* ; le plateau redevient *« choisissez une partie »*, **la barre du rejeu disparaît**, et le dossier n'est plus sur le disque |
| **les mêmes verbes au terminal**, sur le même dossier | `start-from mon-essai`, `rename "jouée au terminal"`, `save-as encore-un` — et `GET /api/table` répond aussitôt `parties : [('jouée au terminal', 0)]`, `situations : ['encore-un', 'mon-essai']`. **Une seule source, prouvée.** |

**Rangé** : serveur arrêté *(`curl` répond `000`)*, dossier d'essai supprimé, et les **quatre parties de l'utilisateur** dans `packages/simulation/matches/` sont intactes — aucune n'a été touchée.

### ⚠️ Ce que la recette a montré, et qui n'est pas un défaut de cette story

**Après le premier `save-as` dans un dossier détourné, `sample-game` et `checkmate-in-the-corner` disparaissent des boutons.** C'est le comportement **existant et documenté** de `dataAt()`, tout-ou-rien par dossier : dès que le détour a son propre `positions/`, celui du paquet n'est plus lu.

**Ça ne touche pas l'usage normal** — sans `CARD_SIMULATION`, `save-as` écrit dans le vrai `packages/simulation/positions/`, et rien ne disparaît. Mais c'est surprenant pour un agent qui travaille dans un bac à sable, et ça mérite d'être su. Le corriger serait un changement de `home.ts`, hors du périmètre de cette story.

---

## Ce qui n'a pas été fait

- **Confronter les tables `## Toutes les commandes` des documents à `VERBS`** — déclaré dès la story comme le morceau à laisser tomber en cas de débordement. Les **lignes de messages d'erreur**, elles, sont bien tenues dans les deux sens.
- **Aucun statut touché**, ni ici ni dans la story : la relecture peut passer.

---

# Les huit constats de la relecture — traités le 2026-10-26

| # | Le constat | Ce que j'ai fait |
|---|---|---|
| **1** 🔴 | le paquet npm étranger `cn` n'était **pas** désinstallé | **Désinstallé, et vérifié après** : absent de `apps/web/package.json`, zéro occurrence dans `package-lock.json`, `node_modules/cn` parti |
| **2** 🟠 | `Docs/commandes/match.md` disait encore « six cas » | **« sept cas »**, et le septième est nommé : *« son nom n'est pas du texte »* |
| **3** 🟠 | le test du mémo laissait passer un exemple **refusé** | une assertion de plus — `not.toMatch(/^refused /m)` |
| **4** 🟠 | la phrase de `save-as` nommait le dossier de **lecture** | `positionsToWriteNamed()`, jumeau de `positionsNamed()` bâti sur le chemin d'écriture |
| **5** 🟡 | l'invite du champ recopiait la position du paquet | `AN_EXAMPLE_BOARD` exporté et passé en prop — **et l'assouplissement du test est retiré** |
| **6** 🟡 | la date de l'exception du mémo était fausse | **2026-10-25**, avec le renvoi à la table des décisions de la story |
| **7** 🟡 | deux commentaires français dans un fichier anglais | traduits — **et j'ai trouvé pire au passage**, voir ci-dessous |
| **8** 🟡 | la citation de l'utilisateur avait disparu de `page.tsx` | remise, avec la phrase *« elle ne marche qu'en local, et c'est voulu »* |

## ⚠️ Pourquoi le bloquant m'avait échappé — et ce n'est pas « j'ai oublié »

**J'avais bien désinstallé `cn`, et je l'avais bien vérifié.** La commande et son `grep` sont dans mon historique, et le `grep` ne rendait rien.

**Puis j'ai lancé `npx shadcn@latest add select` — qui l'a réinstallé.** Ma vérification était juste **au moment où je l'ai faite**, et fausse dix minutes plus tard.

C'est exactement ce que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) écrit déjà : *« Les mesures d'un compte rendu se prennent **en dernier**, après la dernière modification. »* Je l'ai appliqué aux chiffres des tests et pas à celui-là. **Toute affirmation d'un compte rendu est une mesure**, y compris « j'ai retiré ce paquet ».

## Ce que le constat 3 valait vraiment — les dix exemples, refaits

Le relecteur a trouvé **une** famille d'exemple où une mutation survivait. J'ai refait les **dix**, une par forme, après correction :

| L'exemple faussé | Rouges |
|---|---|
| `start "zz:nope"` | 1 |
| `start-from pas-de-fichier` | 1 |
| `show plateau` | 1 |
| `delete maintenant` | 1 |
| `rename` sans nom | 1 |
| `save-as Mon_Essai` | 1 |
| `deck wyvern` | 1 |
| `where wyvern` | 1 |
| **`consecrate:purple`** *(le survivant du relecteur)* | **1** |
| `replay --from` sans partie | 1 |

**C'est la troisième version de ce test**, et les deux premières ont menti de la même façon : l'assertion regardait à côté. *« l'exemple est compris »*, puis *« l'exemple ne casse rien »*, enfin *« l'exemple est joué sans être refusé »*. Un refus du moteur n'est pas un jet — il est **rendu en texte**, et c'est précisément ce que la page affiche à l'utilisateur qui vient de cliquer.

## Le constat 7 cachait un vrai défaut, plus ancien

En traduisant les deux commentaires, j'ai trouvé qu'un **troisième** bloc — celui de la story 4.1.1 sur `POSITIONS` et `MATCHES` — était français **et jamais refermé** : il n'avait pas de `*/`, donc il avalait le commentaire de documentation de `SavedPosition` juste en dessous. Traduit et refermé.

## Les mutations des corrections, par leur nom

| La ligne cassée | Rouges |
|---|---|
| la phrase de `save-as` repasse par `positionsNamed()` | **1** — `keeps a position, which start-from then plays back` |
| l'invite du champ redevient une chaîne à elle | **1** — `shows the package's own example board as its prompt` |
| un exemple du mémo est refusé par le moteur | **1**, pour chacune des dix familles |

## Les mesures, après correction

| Commande | Résultat |
|---|---|
| `npm test` | **2158** tests — ⚠️ **c'était le chiffre du 2026-10-26**. Les trois annexes l'ont porté à **2186** ; les mesures du jour sont dans la section du 2026-10-27, tout en bas | |
| `npm run coverage` | **100 %** — 3590 instructions · 2459 branches · 576 fonctions · 3061 lignes |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` | 0 erreur |
| `npm run lint` | propre |
| `npm run build` | compile — `/table` et `/api/table` en **ƒ** |

⚠️ **Et ces chiffres-là ont été pris APRÈS la dernière modification**, y compris celle du paquet `cn` — c'est la leçon du bloquant.

**Rien n'est stagé, aucun serveur ne tourne**, les quatre parties de l'utilisateur et les deux situations commitées sont intactes.

**Aucun statut touché.** La relecture peut repasser.


---

# Le travail du 2026-10-27 — les trois annexes

> **Ce compte rendu manquait**, et la troisième passe de relecture l'a relevé comme bloquant : *« le travail d'hier n'a aucun compte rendu »*. Tout ce qui suit est écrit **après** la dernière modification, et chaque chiffre a été obtenu en lançant la commande.
>
> ⚠️ **Et tout ce qui précède cette ligne date du 2026-10-26.** Deux lignes y mentaient — `begin.tsx` et `hover-card.tsx` annoncés livrés alors qu'ils ont été supprimés depuis — elles portent désormais leur avertissement.

## En une phrase

**Trois recettes à la main de l'utilisateur, trois jours de suite, et ce qu'elles ont trouvé** : un écran coupé en deux qui affichait deux fois la même chose, un champ qui apprenait une syntaxe inventée, et un bouton en français approximatif.

## Ce qui a été livré, annexe par annexe

| | Ce que l'utilisateur a vu | Ce qui a été fait |
|---|---|---|
| **annexe 1** | *« En haut ou en bas ?? très gros défaut… je suis perdu d'emblée »* | une partie ne se commençait qu'à un seul endroit · un bouton « vider » · le verbe `save-as` branché sur un bouton · le `<match>` de tête retiré des exemples du mémo |
| **annexe 2** | *« tout se répète, c'est complètement stupide ???? pourquoi tu n'affiches pas tout dans la même fenêtre ??? »* | **une seule fenêtre** : le second affichage du plateau est supprimé, et avec lui **un aller-retour au serveur par ligne jouée** |
| **annexe 3** | *« vire cet input … on garde qu'un seul input »* · *« une liste déroulante qu'on doit également pouvoir supprimer »* | la carte « Commencer une partie » supprimée · un seul champ, qui prend `start` · une carte « Les situations sauvegardées » · **le verbe `delete-position`**, côté paquet |

## Les fichiers livrés le 2026-10-27 — **l'état réel**

### Neufs

| Fichier | Son rôle |
|---|---|
| `apps/web/components/table/positions.tsx` | les situations sauvegardées : la liste déroulante, ce qu'elles contiennent, le bouton qui **écrit** `start-from <nom>`, et celui qui efface |

### Supprimés

| Fichier | Pourquoi |
|---|---|
| `apps/web/components/table/begin.tsx` | son champ prenait une position **sans son verbe** — une syntaxe qui n'existe ni au terminal ni dans le mémo |
| `apps/web/components/ui/hover-card.tsx` | plus personne ne le lit : ce que contient une situation s'affiche sous la liste, et non au survol |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `packages/simulation/src/verbs.ts` | `DELETE_POSITION` et son `Verb` · `WITHOUT_A_MATCH` · deux phrases françaises corrigées |
| `packages/simulation/src/saved-match.ts` | `Answer.erased` · `erasedPosition()` · `checkedToErase` · `checkedToBeHere` |
| `packages/simulation/src/on-disk.ts` | `forgetPosition(name)` |
| `scripts/match.ts` · `apps/web/lib/table.ts` | câblent `erased` |
| `apps/web/components/table-of-play.tsx` | une seule fenêtre · plus de redessin · `clear()` ne vide qu'une chose |
| `apps/web/components/table/matches.tsx` | **sauvegarder** au lieu de garder · la phrase de la liste vide ne renvoie plus à une carte supprimée |
| `apps/web/components/table/memo.tsx` · `apps/web/lib/table-line.ts` | le refus `BEGIN_ABOVE` et le « ↑ en haut » retirés |
| `apps/web/app/table/page.tsx` | passe `START_FROM` et `DELETE_POSITION` |
| `Docs/commandes/match.md` · `table.md` | la section du verbe, quatre messages, le croquis refait |
| `.claude/rules/language.md` · `build-test-dev-commands.md` | `delete-position` au glossaire et au tableau |
| `scripts/documented-errors.test.ts` | `SENTENCES_WATCHED` 69 → **73**, `ROWS_WRITTEN_DOWN` 92 → **95** |

## Les mesures — prises après la dernière modification

| Commande | Ce qu'elle donne |
|---|---|
| `npm test` | **2186** tests · 56 fichiers · 0 échec |
| `npm run coverage` | **100 %** — 3 616 instructions · 2 473 branches · 583 fonctions · 3 083 lignes |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` | 0 erreur |
| `npm run lint` | 0 |
| `npm run build` | compilé · `/table` et `/api/table` en **ƒ** |
| `npm run check-cards` | `no problem in 7 cards` |

## Les mutations — rouges comptés **par leur nom**

| La ligne cassée | Rouges |
|---|---|
| la page redemande le plateau après un `start` | **1** — `begins from a committed situation` |
| la réponse n'est plus mise dans la fenêtre | **8** |
| `vider` ne vide plus | **1** — `clears the one window` |
| choisir une partie ne vide plus la fenêtre | **1** |
| `checkedToErase` s'en va de `forgetPosition` | **4** — les quatre noms hostiles |
| `checkedToBeHere` s'en va | **1** |
| le bouton **joue** la ligne au lieu de l'écrire | **1** |
| l'effacement oublie le nom de la situation | **1** |
| la ligne du bas met un identifiant devant `start` | **7** |
| **`forgetPosition(done.erased)` retiré de `scripts/match.ts`** | **1** — `erases a kept position, file and all` *(0 avant la relecture du 2026-10-27 : voir ci-dessous)* |

## Ce qui a été vérifié soi-même, et comment

- **`delete-position` lancé pour de vrai**, en sous-processus, sous `CARD_SIMULATION` : il efface le fichier, il refuse un nom absent, et il refuse une situation du **paquet** quand l'exécution écrit ailleurs. Les trois sorties ont été lues au terminal.
- **Le plateau est dans chaque réponse** : `npm run match -- <partie> lower endTurn` a été lancé et sa sortie recopiée dans l'annexe 2 — c'est la preuve de la duplication, et elle ne venait pas d'une relecture de code.
- **`a1:ironfist@lower/hero:thief`** a été joué pour répondre à la question de l'utilisateur sur le double `thief` : le moteur l'accepte, donc le nom de la pièce et la classe du héros sont bien deux choses.
- **Le dossier de l'utilisateur** : `packages/simulation/positions/` porte toujours ses deux fichiers, et aucune partie n'a été écrite dans `packages/simulation/matches/` par un agent.

## Les défauts de la troisième passe, et ce qui les ferme

| | Le défaut | Ce qui le ferme |
|---|---|---|
| **b1** | ce compte rendu n'existait pas, et deux lignes de celui du 2026-10-26 mentaient | cette section, et les deux avertissements posés sur les lignes fautives |
| **b2** | trois ✅ DONE couvraient du travail non relu | les trois fichiers sont remis à 🔨 **EN COURS**. ⚠️ **Le développeur ne clôt rien** : c'est la relecture qui décidera |
| **M3** | `forgetPosition(done.erased)` n'était tenu par **rien** — ligne retirée, **0 rouge sur 2 186** | deux tests en sous-processus dans `scripts/match-command.test.ts` : `erases a kept position, file and all` et `refuses a name the folder does not list`. **Ligne recassée après coup : 1 rouge, nommé** |
| **M4** | le bouton disait « sauvesauvegarder la position » | corrigé dans le composant, dans les trois assertions qui l'épinglaient, et dans les trois lignes de `Docs/commandes/table.md` |
| **M5** | *« commencez-en une ci-dessus »* renvoyait à une carte supprimée la veille | remplacé par *« tapez `start` dans le champ du bas pour en commencer une »* |
| **m6** | deux lignes de commentaire en français dans un fichier anglais | récrites en anglais |
| **m7** | la table des fichiers du corps de la story avait vieilli | les deux lignes portent leur avertissement et renvoient à l'annexe 3 |
| **m8** | *« sept arbitrages »* contre *« huit décisions »* | corrigé |
| **m9** | `start again with: npm run match -- start-from …` | corrigé sur ce que le code imprime vraiment : `start again with: start-from poison-trial` |

## Ce sur quoi j'aimerais que la relecture insiste

1. **M3 est le défaut qui m'inquiète le plus**, et pas pour la ligne elle-même : **je ne l'ai pas vue**, alors que ses trois frères étaient testés en sous-processus et que la couverture était à 100 %. Le point d'entrée est hors mesure par construction — y a-t-il d'autres lignes dans ce fichier et dans la route `/table` qui sont dans le même cas ?
2. **Le second affichage retiré** : je suis convaincu que toute réponse porte le plateau, parce que je l'ai mesuré sur `start`, `consecrate` et `endTurn`. **Mais je ne les ai pas toutes essayées.** Une réponse qui n'en porterait pas laisserait la fenêtre sans plateau.
3. **`checkedToBeHere`** n'est atteignable que lorsque le détour n'a **pas** de dossier `positions/`. C'est une condition subtile, et son test en dépend : est-il écrit de façon à ne pas devenir vert par accident ?

## Ce qui n'a pas été fait

- **Le plateau n'est pas dessiné à l'ouverture de la page.** Une partie est pré-choisie dans la liste, mais la fenêtre reste vide tant qu'on n'a rien tapé ni choisi. C'était déjà vrai avant. Le bon correctif est que le serveur rende ce plateau dans `openingTable()` — **une story à part**, non ouverte.
- **Rien n'est stagé ni commité.**

---

## La quatrième passe — ce qu'elle a trouvé, et ce qui le ferme

> *« Huit des neuf défauts sont traités pour de vrai. Le neuvième l'est à moitié, et le compte rendu l'annonce clos. »*

| | Le défaut | Ce qui le ferme |
|---|---|---|
| **M10** | la phrase corrigée *« tapez start dans le champ du bas »* était **vraie mais tenue par rien** : la relecture a remis l'ancienne mot pour mot, 2 186 tests verts. Le seul test de cet endroit lisait `/aucune pour l’instant/`, **le préfixe commun aux deux phrases** | le test lit maintenant **où l'on tape** — `/tapez start dans le champ du bas/` — et vérifie en plus que `/ci-dessus/` a disparu |
| **m11** | « Sauvesauvegarder » survivait dans un commentaire (`table-of-play.test.tsx:534`) | ⚠️ **cette ligne était fausse quand je l'ai écrite** — voir la cinquième passe ci-dessous : la faute survivait encore à **deux** autres endroits, et c'est la deuxième fois que j'en annonçais le compte sans l'avoir mesuré |
| **m12** | deux commentaires français neufs dans `scripts/match.ts:41-42`, fichier anglais | récrits en anglais |

### ⚠️ Et en le corrigeant, j'ai failli refaire la même faute

Ma première correction écrivait la phrase avec un mot en police fixe :

```tsx
aucune pour l’instant — tapez <span className="font-mono">start</span> dans le champ du bas…
```

**Le `<span>` coupe le texte en trois nœuds**, et `getByText` ne retrouve plus la phrase. Le test échouait **dans les deux états** — avec la phrase neuve comme avec l'ancienne. Mon premier essai de mutation a donc affiché *« 1 rouge »*, et c'était **un faux signal** : un test rouge quoi qu'on fasse ne tient rien du tout.

Vu en lançant `npm test` juste après, pas en relisant. Le `<span>` est retiré — **une phrase intenable ne vaut pas un mot en police fixe** —, et l'essai a été refait en entier :

| | |
|---|---|
| l'ancienne phrase remise | **1 rouge**, `says there is none when the disk is empty` |
| la phrase neuve | **59 verts** |

C'est la preuve que le premier essai n'apportait pas, et elle a coûté une mutation refaite pour la bonne raison.

### Les mesures — **deux exécutions concordantes**

La quatrième passe le demandait : *« un compte de tests ne vaut qu'à la seconde exécution concordante »*.

| Commande | Ce qu'elle donne |
|---|---|
| `npm test`, première | **2186** · 56 fichiers · 0 échec |
| `npm test`, seconde | **2186** · 56 fichiers · 0 échec |
| `npm run coverage` | **100 %** — 3 616 · 2 473 · 583 · 3 083 |
| `typecheck` · `typecheck:engine` · `typecheck:web` · `lint` · `build` · `check-cards` | 0 |

### Et le fichier apparu pendant la relecture

`artifacts/stories/STORY-4.4-les-cartes-en-base.md` est de moi, écrit à la demande de l'utilisateur pendant que la passe tournait. **Elle est étrangère à ce lot** : c'est la moitié Supabase de la [story 4.1.4](./STORY-4.1.4-les-cartes-versionnees.md), découpée comme la 4.2.1 l'est pour le journal de partie. Rien de la 4.1.3 ne la touche.

### Les statuts

**Toujours 🔨 EN COURS, les trois.** Le développeur ne clôt rien : c'est la relecture qui décide si ces trois corrections sont méritées.

---

## La cinquième passe de relecture — 2026-10-27

Verdict : ⚠️ **CONFORME AVEC RÉSERVES**. M10 tient des deux côtés, et c'était le point qui comptait. Ce qui a bloqué est **m11**, et la relecture a eu raison d'écrire que *« ce qui me retient de clore n'est pas la faute de frappe, c'est la méthode »*.

### m11 — la faute de frappe, et le compte annoncé deux fois sans être mesuré

| | Où elle survivait | Ce que c'était |
|---|---|---|
| 1 | `Docs/commandes/match.md:190` | le **titre de section** du verbe `save-as` |
| 2 | `packages/simulation/src/verbs.ts:62` | le commentaire de la constante `SAVE_AS` |

Les deux sont corrigés en « Sauvegarder ». Et `grep -rn "auvesauve"` ne trouve plus rien hors des deux rapports qui la citent comme preuve.

**Ce que je retiens, et c'est le vrai défaut.** J'ai annoncé *« trois endroits »*, puis *« quatre, trois annoncés »*, puis *« corrigé »* — trois fois sans lancer le `grep` d'une seconde qui donnait les six du premier coup. Le défaut n'était pas la faute de frappe : c'était de **compter de mémoire ce qu'une commande mesure**. C'est exactement ce que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) interdit pour les tests — *« les comptes se mesurent, ils ne se recomptent pas à la main »* —, et je ne l'avais pas appliqué à un mot.

La commande, pour que personne n'ait à la redeviner :

```bash
grep -rn "auvesauve" --include="*.ts" --include="*.tsx" --include="*.md" . | grep -v node_modules
```

### Le défaut neuf — l'en-tête de `scripts/match.ts` oubliait `delete-position`

L'en-tête du fichier liste les formes de la commande. Il en portait **onze**, et il manquait **le verbe même que cette story ajoute**.

**Corrigé, et désormais tenu par un test** — `scripts/match-command.test.ts`, *« the header of scripts/match.ts › names every verb of a match »*. Il lit l'en-tête, en tire le premier mot utile de chaque ligne — l'identifiant de partie et le camp retirés — et exige que chaque verbe de `MATCH_VERBS` y soit **par égalité de mot**.

Les deux mutations, pour prouver qu'il tient :

| La ligne retirée de l'en-tête | Ce qui rougit |
|---|---|
| `npm run match -- delete-position an-old-start` | **1 rouge nommé** — *« delete-position is missing from the header of scripts/match.ts »* |
| `npm run match -- <match> delete` | **1 rouge nommé** — *« delete is missing … »* |

La seconde mutation est celle qui compte : elle prouve que l'égalité est bien **de mot** et non de sous-chaîne. Un `\bdelete\b` aurait trouvé `delete` **à l'intérieur** de `delete-position` — le tiret est une frontière de mot — et le test aurait menti.

### Les mesures — prises après la dernière modification, en deux exécutions

| La commande | Ce qu'elle donne |
|---|---|
| `npm test`, première | **2187** · 56 fichiers · 0 échec |
| `npm test`, seconde | **2187** · 56 fichiers · 0 échec |
| `npm run coverage` | **100 %** — 3 616 · 2 473 · 583 · 3 083 |
| `typecheck` · `typecheck:engine` · `typecheck:web` · `lint` · `build` · `check-cards` | 0 |

**2 186 → 2 187** : le test de l'en-tête, et lui seul. La couverture ne bouge pas — `scripts/match.ts` est un point d'entrée, hors mesure par construction, et c'est précisément pour ça que son en-tête avait besoin d'un test plutôt que d'une relecture.

### Les statuts

**Toujours 🔨 EN COURS, les trois.** Le développeur ne clôt rien.

---

## Le renommage de l'adresse — `/table` devient `/simulation`, le 2026-10-27

**Demandé par l'utilisateur pendant la relecture**, en deux messages puis un troisième qui a élargi la demande : d'abord l'adresse, ensuite *« tout ce qui fait référence à "/table" »*, enfin — quand je lui ai demandé si le mot français tombait avec — *« On ne dit pas table d'abord. ce n'est pas français c'est un plateau de jeu. ensuite en anglais table ne correspond pas à ce qu'on désire mettre dans la simulation !! On ne simule pas un plateau ; on simule un match ou une partie représentées sur un plateau. Tu t'es planté partout, tu corriges »*.

**Ses mots entiers, la règle qui en découle et la table complète des 17 renommages sont dans l'annexe 4 de la story** — `STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md`. La règle de langue est écrite dans [`language.md`](../../.claude/rules/language.md), dans son propre encadré, avec les mots interdits.

### Ce que j'ai vérifié, et comment

**Pas sur la foi du compilateur seul.** Un serveur de développement lancé sur le port **3137** — pas 3000, l'utilisateur y fait tourner un autre projet — dans un dossier détourné par `CARD_SIMULATION` :

| La requête | Ce qu'elle a donné |
|---|---|
| `GET /simulation` | **200**, et la page porte `the simulation` |
| `GET /table` | **307** vers `/auth/login` — la route n'existe plus, et le proxy ne l'exempte plus |
| `POST /api/simulation` avec `start "d1:king@lower/move-1/hero d8:queen@upper/move-1/hero"` | la partie est créée, le plateau revient dans la réponse |
| `GET /api/table` | **307** vers `/auth/login` |
| `npm run build` | `├ ƒ /api/simulation` et `├ ƒ /simulation` dans la liste des routes |

Le serveur est arrêté et le dossier détourné effacé ; `packages/simulation/matches/` ne porte que la partie de l'utilisateur.

⚠️ **Un `next-server (v16.3.6)` tourne encore sur cette machine, et il n'est pas de moi** : il a démarré à 13 h 37, il appartient à `root`, et ce dépôt est en `next@16.4.2`. Je n'y touche pas.

### Un nom a disparu au lieu d'être renommé

`MatchOnTable` était un **alias** de `MatchListed`, le type du paquet. Le renommage les a fait entrer en collision et **le compilateur l'a dit tout de suite** — `TS2440: Import declaration conflicts with local declaration`. L'alias est supprimé : `lib/simulation.ts` réexporte `MatchListed`, et le commentaire qui expliquait les trois appelants est passé sur ce réexport.

C'est le seul endroit où le renommage a trouvé un vrai défaut : deux noms pour une même chose.

### Les chaînes du proxy, récrites pour rester un piège

`simulation-path.test.ts` prouve qu'une égalité vaut mieux qu'un `startsWith`. Ses chemins adverses nommaient `/api/tablecloth` et `/api/table-admin`, qui ne voulaient plus rien dire : ils deviennent **`/api/simulations`** et **`/api/simulation-admin`** — des chemins qui **commencent** par la route sans être la route, donc exactement ce que le test attrape.

### Ce que je n'ai pas récrit, et pourquoi

Les **archives closes** de l'Epic 3 — `STORY-3.8.1-la-table-de-jeu.md` en tête, ses comptes rendus et ses relectures, et la ligne de `EPIC-03-cartes.md` qui nomme cette story — ainsi que **tous les `REVIEW-STORY-*.md`**, et **le corps** des comptes rendus de l'Epic 4. Les premières disent ce qui a été écrit ce jour-là ; les seconds sont les mots du relecteur, pas les miens ; le troisième est le récit d'une journée, où `apps/web/lib/table.ts` *était* le nom du fichier.

⚠️ **Mais le titre d'un compte rendu, lui, porte le mot neuf**, et je les avais oubliés tous les deux — voir la septième passe, plus bas.

**Si l'utilisateur veut que les archives de l'Epic 3 le soient aussi, c'est un lot à part et je le fais.**

### Les mesures, après le renommage

| La commande | Ce qu'elle donne |
|---|---|
| `npm test` | **2187** · 56 fichiers · 0 échec |
| `npm run coverage` | **100 %** — 3 616 · 2 473 · 583 · 3 083 |
| `typecheck` · `typecheck:engine` · `typecheck:web` · `lint` · `build` · `check-cards` | 0 |

**Aucun test n'a changé de forme pour passer.** Les 113 tests de `apps/web` passent sur les fichiers déplacés, et les chemins que `screen.test.tsx` lit dans sa propre source — la garantie qui interdit dix mots du jeu dans les composants — pointent sur les six nouveaux fichiers.

### Les statuts

**Toujours 🔨 EN COURS, les trois.**

---

## La sixième passe de relecture — 2026-10-27

Verdict : ⚠️ **CONFORME AVEC RÉSERVES**, et le bloquant n'était pas la story : **l'arbre de travail a changé sous la relecture**. Les trois points, dans l'ordre où elle les pose.

### 1. « Ce renommage est-il de toi ? » — oui, et il est demandé

**Oui.** Il est de moi, et **l'utilisateur l'a demandé pendant que la passe tournait**, en trois messages successifs le 2026-10-27. Ses mots sont dans l'**annexe 4** de la story, en entier, avec la table des 17 renommages.

**Et c'est bien un mot du glossaire qui change** — la relecture a raison de le relever. Mais ce n'est pas une initiative : c'est lui qui a tranché que le mot était faux **dans les deux langues**.

> *« On ne dit pas table d'abord. ce n'est pas français c'est un plateau de jeu. ensuite en anglais table ne correspond pas à ce qu'on désire mettre dans la simulation !! On ne simule pas un plateau ; on simule un match ou une partie représentées sur un plateau. Tu t'es planté partout, tu corriges »*

La règle est écrite dans [`language.md`](../../.claude/rules/language.md), dans son propre encadré, avec les mots interdits — `table de jeu`, `la table`, `TableOfPlay`, `MatchOnTable`, `/table`.

⚠️ **Le mot était faux depuis la 3.8.1, pas depuis la 4.1.1.** Cette story-là s'appelait déjà *« la table de jeu »* et ne parlait que du terminal.

### 2. « Tant qu'il est en cours, aucune relecture ne peut clore » — il n'est plus en cours

**Elle a raison, et c'est réglé : le renommage est fini.** Ce qu'elle a vu à 17:35:47 était un arbre à mi-chemin — `git mv` venait de passer, les fichiers étaient déplacés, et `lib/simulation.ts` ne compilait pas encore. C'est exactement ce qu'elle décrit, et c'est exactement pourquoi elle ne pouvait pas mesurer.

| Ce qu'elle a vu | Ce qu'il en est maintenant |
|---|---|
| 13 renommages **stagés** | **l'index est vide** — `git mv` l'avait rempli, `git restore --staged .` l'a vidé. Rien n'est stagé |
| `lib/simulation.ts` ne compilait pas | `npm run typecheck` · `typecheck:engine` · `typecheck:web` · `lint` · `build` : **0** |
| un arbre à mi-chemin | `npm test` **2188** · couverture **100 %** · le build liste `ƒ /simulation` et `ƒ /api/simulation` |

**Et la page a été essayée pour de vrai**, pas seulement compilée : serveur sur le port 3137, dossier détourné par `CARD_SIMULATION`. `/simulation` répond 200 et porte `the simulation` ; `POST /api/simulation` crée une partie ; `/table` et `/api/table` renvoient 307 vers `/auth/login`. Serveur arrêté, dossier effacé.

**Les fichiers de la story ont bien été renommés**, elle l'a vu juste : `STORY-4.1.3-la-table-...` est devenue `STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md`, et la 4.1.1 de même. `/review-story 4.1.3` les retrouve — il cherche sur le numéro, pas sur le titre.

### 3. Le mineur — « le test attrape l'oubli d'un verbe, pas la péremption »

**Vrai, et corrigé.** Le test ne tenait **qu'un sens** : il exigeait que chaque verbe soit dans l'en-tête, donc un en-tête qui en montre **trop** le satisfaisait toujours. Une ligne d'exemple pour un verbe retiré passait au vert.

Un second test tient l'autre sens — *« names no verb a match does not have »*. Il prend le premier mot utile de chaque ligne et exige qu'il soit **un verbe de `MATCH_VERBS`**, ou `at`, ou **une action du moteur** (`CAMP_ACTIONS`, qui *est* `ACTIONS`, pas une copie). `consecrate:white` est lu devant ses deux-points.

Les deux mutations, et **elles rougissent chacune un seul test, nommément** :

| La mutation | Ce qui rougit |
|---|---|
| une ligne `npm run match -- <match> archive` ajoutée à l'en-tête | **1 rouge** — *« the header of scripts/match.ts shows archive, which no verb takes »* |
| le verbe `delete-position` **retiré de `MATCH_VERBS`**, en-tête intouché | **1 rouge** — *« …shows delete-position, which no verb takes »* |

⚠️ **Et dans les deux cas l'ancien test reste vert.** C'est ce qui prouve que les deux ne font pas le même travail : le premier attrape l'oubli, le second la péremption. Dans l'état sain, les deux passent.

### Les mesures — après la dernière modification, en deux exécutions

| La commande | Ce qu'elle donne |
|---|---|
| `npm test`, première | **2188** · 56 fichiers · 0 échec |
| `npm test`, seconde | **2188** · 56 fichiers · 0 échec |
| `npm run coverage` | **100 %** — 3 616 · 2 473 · 583 · 3 083 |
| `typecheck` · `typecheck:engine` · `typecheck:web` · `lint` · `build` · `check-cards` | 0 |

**2 187 → 2 188** : le test de la péremption, et lui seul.

### Les statuts

**Toujours 🔨 EN COURS, les trois.** L'arbre ne bouge plus : la relecture peut mesurer.


---

## La septième passe de relecture — le 2026-10-27

Trois constats, tous traités, plus un quatrième hors story.

### 1. 🟠 Le test de `CAMP_ACTIONS` ne voyait pas la copie — **et c'était un faux test**

Il s'intitule *« takes the actions of a camp from the engine, never a copy »* et il écrivait `expect(CAMP_ACTIONS).toEqual([...ACTIONS])`. `toEqual` compare **les valeurs** : une copie en dur des dix chaînes le satisfait. Donc le test passait en disant exactement le contraire de ce que son titre promet.

C'est la forme que `build-test-dev-commands.md` appelle *« une assertion qui regarde à côté »* : elle regardait l'égalité des valeurs là où la règle porte sur **l'identité de la référence**.

**Corrigé en un mot** : `expect(CAMP_ACTIONS).toBe(ACTIONS)`.

| La mutation | Ce qui rougit |
|---|---|
| l'alias remplacé par une **copie en dur des dix chaînes** *(la mutation même du relecteur)* | **1 rouge** — *« takes the actions of a camp from the engine, never a copy »* |
| l'alias remplacé par `[...ACTIONS].map((a) => \`${a}\`)` *(une copie calculée)* | **1 rouge** — le même test |

Avant le correctif, les deux mutations donnaient **0 rouge sur 2 188 tests**. C'est le relecteur qui l'a mesuré ; je l'ai rejoué et je confirme les deux.

### 2. 🟡 Le renommage avait oublié trois documents vivants

| Le document | Ce qui y restait |
|---|---|
| `artifacts/stories/HANDOVER-STORY-4.1.1.md` | son **titre** : « · La table de jeu sur une page » |
| `artifacts/stories/HANDOVER-STORY-4.1.3.md` | son **titre** : « · La table de jeu qu'on peut utiliser… » |
| `artifacts/etudes/etude-journal-de-partie-duelyst.md` | **deux lignes** : *« c'est la table de jeu, ou le serveur, qui l'écrit »* et *« Écrite par la table de jeu »* |

Les trois sont corrigés, et les trois lignes sont entrées dans la table de l'annexe 4 de la story.

**La carte complète, mesurée et non recomptée** — `grep -rn "table de jeu"`, groupé par fichier :

```
5 HANDOVER-STORY-3.12.md · 4 REVIEW-STORY-3.8.1.md · 4 REVIEW-STORY-3.12.md
3 STORY-3.14… · 3 language.md · 3 STORY-4.1.3… · 3 HANDOVER-STORY-4.1.3.md
2 etude-journal-de-partie-duelyst.md · 2 STORY-3.12… · 2 REVIEW-STORY-4.1.3.md
2 REVIEW-STORY-3.14.md · 2 HANDOVER-STORY-4.1.1.md · 2 HANDOVER-STORY-3.8.1.md
2 HANDOVER-STORY-3.14.md · 1 EPIC-03-cartes.md · 1 STORY-3.8.2… · 1 STORY-3.8.1…
1 REVIEW-STORY-4.1.1.md · 1 REVIEW-STORY-3.8.2.md · 1 REVIEW-STORY-3.11.md
1 HANDOVER-STORY-3.8.4.md · 1 HANDOVER-STORY-3.8.2.md · 1 HANDOVER-STORY-3.15.md
```

Après correction, ce qui reste tombe tout entier dans les trois catégories exemptées, **plus** les occurrences où le mot est cité *pour dire qu'il est interdit* — les trois de `language.md`, les trois de la story, les trois de ce compte rendu.

### 3. 🟡 L'exception n'était déclarée qu'à moitié, et elle disait le contraire du compte rendu

L'encadré de `language.md` ne nommait **qu'une** catégorie — les archives de l'Epic 3 — et concluait : *« Tout ce qui est encore lu comme vrai — le code, `Docs/`, les règles, l'epic 4, les stories ouvertes — porte le mot neuf. »* Or les comptes rendus de l'Epic 4 gardaient le vieux mot, et ce compte rendu-ci exemptait en plus **toutes les relectures**. Deux documents, deux règles contraires.

**La liste est maintenant entière, à un seul endroit** — l'encadré de `language.md` —, avec ses trois catégories et la raison de chacune. La story et ce compte rendu y renvoient au lieu de la redire.

⚠️ **Et la citation de l'utilisateur était retouchée.** L'encadré écrivait *« il faut absolument changer ce endpoint… on préfèrera "/simulation" »* : il manquait *« Entre temps il faut sinon »* au début et *« par exemple »* à la fin — et « par exemple » n'est pas du remplissage, il dit que le mot n'était pas imposé. Remise mot pour mot, comme l'annexe 4 l'avait déjà.

### 4. Hors story — `Docs/architecture.md` déplacé sans que rien ne le déclare

Voir la section suivante. Ce n'est pas mon fait et ce n'est pas de cette story ; je l'ai réglé parce que la relecture le pose comme bloquant avant tout commit.

---

## Hors story — `Docs/architecture.md` était déplacé, et 51 liens étaient cassés

**Ce n'est pas mon fait et ce n'est pas de cette story.** Quelqu'un a créé `Docs/architecture/` dans cet arbre le 2026-10-27 vers 12:00, y a déplacé `architecture.md` et y a écrit `move-flow.md`. Rien ne le déclarait, et le dépôt commité nomme `Docs/architecture.md` partout — jusque dans [`project-structure-module-organization.md`](../../.claude/rules/project-structure-module-organization.md), qui dit *« Une décision technique → `Docs/architecture.md` »*.

### Ce que ça cassait — **mesuré, en résolvant chaque lien**

| | Combien |
|---|---|
| liens **vers** `architecture.md` qui ne résolvaient plus | **43**, dans **28** fichiers — dont `Docs/PRD.md`, `Docs/moteur/reference.md`, et **deux de ces règles** : `language.md` et `state-management.md` (l'ADR-16) |
| liens **sortants** du fichier déplacé, qui montaient d'un dossier de trop | **8** — `PRD.md`, `classes/README.md`, `cartes-communes.md`, les deux d'`arithmetique-binaire/`, et trois de `artifacts/epics/` |
| **total** | **51** |

Le relecteur annonçait 48 ; il comptait probablement les mentions en prose en plus des liens. Les miens sont des liens **résolus contre le disque**, pas des `grep` : chaque chemin a été joint à son fichier d'origine et testé.

⚠️ **Et rien ne le mesurait.** Aucun test du dépôt ne suit un lien d'un document. C'est pour ça que 51 liens ont pu casser en silence.

### Ce que j'ai fait, et pourquoi c'est le geste le moins coûteux

`mv Docs/architecture/architecture.md Docs/architecture.md`, plus **une ligne** dans `move-flow.md`, dont le seul lien vers lui passe de `./architecture.md` à `../architecture.md`.

| L'autre sortie | Ce qu'elle coûtait |
|---|---|
| garder le nouveau chemin et corriger les 51 liens | récrire **28 fichiers**, dont une vingtaine de **stories closes de l'Epic 1 à 3** — exactement ce que les archives datées interdisent — pour zéro bénéfice déclaré |

Après le `mv`, **`git status` ne montre plus rien pour `architecture.md`** : le fichier est revenu à l'état commité, donc ce déplacement non déclaré n'existe plus dans le diff. Seul `Docs/architecture/move-flow.md` reste, non suivi, là où son auteur l'a mis.

**Re-mesuré après correction : 0 lien cassé sur les 51.**

⚠️ **Une chose reste à trancher, et elle n'est pas à moi** : `Docs/architecture.md` et le dossier `Docs/architecture/` coexistent maintenant, ce qui se lit mal. Si l'intention était de regrouper l'architecture dans un dossier, il faut le déclarer et corriger les 51 liens dans le même commit — ou renommer `move-flow.md` et supprimer le dossier. Je n'ai rien décidé de plus que le retour à l'état commité.

---

## Les mesures — après la septième passe, et après la dernière modification

| La commande | Ce qu'elle donne |
|---|---|
| `npm test` | **2188** · 56 fichiers · 0 échec |
| `npm run coverage` | **100 %** — 3 616 statements · 2 473 branches · 583 functions · 3 083 lines |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` | **0** |
| `npm run lint` · `npm run check-cards` | **0** |
| `npm run build` | compile en 393 ms — **ƒ `/simulation`** et **ƒ `/api/simulation`** |
| liens cassés vers `Docs/architecture.md` | **0** *(51 avant)* |

**Le compte de tests ne bouge pas** : le correctif du constat 1 change un `toEqual` en `toBe` dans un test qui existait déjà. Aucun test n'a été ajouté, et c'est normal — le défaut n'était pas un test manquant, c'était **un test qui mentait**.

### Les statuts

**Toujours 🔨 EN COURS, les trois.** Le développeur ne clôt rien : la relecture repasse.

---

## La huitième passe — un lien cassé dans la story, et deux autres trouvés en le cherchant

La relecture a vérifié les quatre points de la septième passe et en a trouvé un cinquième, **dans la story en cours** : `STORY-4.1.3:202` renvoyait à `STORY-3.8.4-chaque-ligne-nomme-sa-partie.md`, qui s'appelle en réalité `STORY-3.8.4-chaque-commande-match-nomme-sa-partie.md`. Corrigé.

⚠️ **Et j'ai failli abîmer le rapport du relecteur en le corrigeant.** Mon `sed` a remplacé le nom dans **tous** les fichiers qui le portaient — dont `REVIEW-STORY-4.1.3.md`, où le relecteur **citait le chemin cassé pour le signaler**. Sa phrase devenait absurde : *« un lien vers `…-chaque-commande-match-…`, qui s'appelle en réalité `…-chaque-commande-match-…` »*. **Restitué mot pour mot.** C'est la règle de l'encadré de `language.md` qui s'applique : on ne récrit pas ce qu'un autre a signé — et un remplacement global ne sait pas lire.

### Les liens, mesurés en entier et non par échantillon

Le relecteur annonçait **445 liens, 2 cassés**. En les résolvant **tous** contre le disque — ses liens `.md` → `.md` **plus** ceux qui pointent vers du code — j'en compte **471** et **8 cassés**, soit six de plus que lui. L'écart est entier dans les liens vers des `.ts` / `.tsx`, qu'il ne comptait pas.

| Où | Combien | Ce que c'est |
|---|---|---|
| `Docs/arithmetique-binaire/utilisation-du-big-int.md` | **2** | `](../../packages/engine/src/board/square-set.ts)` depuis `Docs/arithmetique-binaire/` résout en `Docs/packages/…` : **un `../` de trop**. **Corrigé** |
| `Docs/Synchronisation/legend-state-on-change-remote.md` | **6** | des chemins d'**ENRProCalc** — `lib/supalegend/…`, `app/protected/…`, `CHANGELOG_CATALOGUE_PRIVACY.md`. **Laissés**, et ce n'est pas un défaut : [`rpc-onchangeremote.md`](../../.claude/rules/rpc-onchangeremote.md) le déclare déjà — *« Les chemins de fichiers qu'ils mentionnent n'existent pas dans ce dépôt. »* C'est un document importé, gardé comme preuve |

**Après correction : 471 liens, 6 cassés, tous les six déclarés étrangers.** Zéro cassé dans ce dépôt.

⚠️ **Ce que ça dit du dépôt, et qui n'est pas de cette story** : rien ne mesure les liens. Trois passes de relecture ont trouvé 51 liens cassés puis 1 puis 2, chacun à la main. **Un test de dix lignes les tiendrait tous les 471** — il résout chaque lien relatif contre le disque et échoue sur le premier manquant, en excluant le document importé. Je ne l'écris pas : ce serait du travail non demandé, hors du périmètre de la 4.1.3. **Je le propose, et c'est une story à part.**

### Les mesures — après la dernière modification

| La commande | Ce qu'elle donne |
|---|---|
| `npm test` | **2188** · 56 fichiers · 0 échec |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` · `lint` · `check-cards` | **0** |
| liens relatifs cassés dans ce dépôt | **0** sur 471 *(6 restants, tous dans le document importé d'ENRProCalc)* |

### Les statuts

**Toujours 🔨 EN COURS, les trois.** Le développeur ne clôt rien — ni après avoir corrigé un défaut, ni après en avoir corrigé cinq.
