# Compte rendu — story 4.3.4, la liste des parties

## Statut : ✅ **DONE** — le 2026-12-05, la relecture a vérifié les 13 défauts de la passe 1 et les 4 résidus de la passe 2

## En une phrase

La liste des parties dit enfin de quelle partie elle parle, une fenêtre permet d'en supprimer plusieurs d'un coup, et deux parties ne peuvent plus porter le même nom.

## Ce qui est livré

| Ce que c'est | Où |
|---|---|
| **l'identifiant court, la date et les coups** sur chaque ligne | `apps/web/lib/matches.ts` — mesuré, 100 % |
| **la date de naissance** remonte de la base jusqu'à la page | `MatchListed.born` · les deux portes la donnent |
| **la fenêtre « toutes mes parties »**, ses cases à cocher et sa suppression groupée | `apps/web/components/simulation/matches.tsx` |
| **le refus de donner à une partie le nom d'une autre** | `checkedToRename` — appelée par les **deux** points d'entrée |

## Ce que chaque règle neuve tient, et ce qui la tient

| La règle | Le test | Cassée exprès |
|---|---|---|
| deux parties ne portent pas le même nom | *« the gate that keeps two matches from sharing a name »* — cinq cas, **dont le témoin** : jouer un coup sur une partie dont une autre porte le nom **passe** | condition retirée → **1 rouge nommément** |
| les mots que le navigateur recopie sont ceux du paquet | *« the verbs the browser copies say exactly what the package says »* | `DELETE_GAME` dérivé → **1 rouge nommément** |
| l'identifiant est toujours là, la date se lit | douze cas dans `apps/web/lib/__tests__/matches.test.ts` | *(fichier neuf, couvert à 100 %)* |
| les deux supports répondent pareil | `match-store-db.test.ts` — la date est **écartée de la comparaison** *(deux horloges)*, mais **chacun doit en porter une** | — |

⚠️ **Et j'ai écrit un docblock qui promettait un test inexistant** — celui de `DELETE_GAME`, disant qu'un test confrontait les mots du navigateur à ceux du paquet. Il n'existait pas. **Je l'ai écrit** au lieu de retirer la phrase, parce que la phrase avait raison.

## Les décisions de l'utilisateur — le 2026-12-05

| | Ses mots |
|---|---|
| **A** · l'identifiant en complément du nom | *« d'afficher l'uuid en complément de manière optionnel sur une partie renommée »* — puis, interrogé : **toujours là**, pas de réglage |
| **B** · supprimer plusieurs parties | *« on doit sélectionner plusieurs parties pour les supprimer et pas une à la fois »* |
| **C** · une fenêtre | *« peut etre faut il créer une modale plus adéquate pour les parties, cette liste déroulante est pauvre en option »* — elle **s'ajoute** à la liste |
| **D** · un nom ne se prend pas deux fois | *« on va se retrouver avec 36 parties du meme nom donc »* — **il a renversé ma recommandation, et il avait raison** |

## Ce que j'ai vérifié moi-même, et comment

**Au terminal** : deux parties, la première renommée `essai`, la seconde refusée — *« there is already a match called essai: pick another name »*.

**Dans le navigateur**, sans taper une ligne : la liste montre `01a2459c-fab3 · 05/12 10:50 · 0 coups` ; la fenêtre montre les trois parties avec leur case ; deux cochées donnent **« supprimer 2 parties »** ; la confirmation **les nomme toutes les deux** ; les deux disparaissent en un geste — vérifié en base.

⚠️ **Les deux parties d'essai étaient les miennes**, et je les ai effacées. Celle de l'utilisateur n'a pas été touchée.

## Les mesures

| Commande | Résultat |
|---|---|
| `npm test` | **83 fichiers · 2708 tests · 0 échec** |
| `npm run coverage` | **100 %** — 4417 / 3060 / 793 / 3739 |
| `npm run typecheck` · `lint` · `db:test` | 0 erreur · 0 avertissement · **89 PASS** |

## Ce sur quoi je demande au relecteur d'insister

- **`checkedToRename` ne regarde que `words[1]`.** C'est ce qui l'empêche de refuser un **coup** joué sur une partie dont une autre porte le nom, et le témoin est dans le test — mais c'est une condition fragile si un jour le verbe change de place dans la ligne.
- **La liste n'est demandée à la base que pour `rename-game`.** Une requête de plus à chaque ligne tapée aurait été le prix de la simplicité ; j'ai choisi la condition.
- **`matchesHeld` pose l'heure de la première écriture.** C'est ce qui fait répondre la mémoire comme la base, mais ça rendait sa liste non déterministe : **dix assertions**, dans deux fichiers, avaient écarté la date de leur comparaison. *(Le compte rendu disait « trois », et c'était faux — relecture du 2026-12-05, constat 9.)* **Corrigé** : l'horloge se donne maintenant, et les dix comparent la date comme le reste.

## Ce qui n'a pas été fait

- **La fenêtre ne renomme pas et n'ouvre pas en rejeu** : elle ouvre une partie et en supprime. Les autres boutons restent à côté de la liste.
- **Aucun statut touché, rien de stagé, rien de commité.**

---

# Les défauts de la passe 1 — les treize, un par un

*Traités le 2026-12-05. Toutes les mesures ci-dessous ont été relevées en cassant la ligne et en relançant, jamais lues.*

| # | Ce qui a été fait | Ce qui le tient maintenant |
|---|---|---|
| **1** 🔴 | La citation attribuée à l'utilisateur est **retirée du code** et **écrite dans la story**, avec sa date et **ses trois phrases entières** — section « Ce qui ne va pas ». Le docblock de `apps/web/lib/matches.ts` renvoie désormais à la story et dit pourquoi : *« Un commentaire de code ne prouve aucune attribution »* | la story, où un relecteur peut la lire |
| **2** 🟠 | **L'horloge de `matchesHeld` se donne** — `matchesHeld(comesWithTheGame, now)`. La date est **remise dans la comparaison des deux supports**, et `withoutBirth` est supprimé : les dix assertions de la page comparent la date comme le reste | `match-store-db.test.ts` — la date retirée d'une seule des deux lectures → **2 rouges** |
| **3** 🟠 | **Quatre tests neufs** pour la fenêtre, et **le défaut qu'ils ont trouvé est corrigé** : `eraseThem` **attend** chaque ligne, et `onLine` rend `void \| Promise<void>` | voir le tableau des mutations ci-dessous |
| **4** 🟠 | **Un test par point d'entrée** qui tape `rename-game <nom pris>` et lit la phrase | l'appel rendu aveugle → **1 rouge nommément de chaque côté** |
| **5** 🟠 | `howMany2` devient **`howManyMatches`**, dans `apps/web/lib/matches.ts`, mesuré, avec ses deux branches testées | pluriel cassé → **3 rouges** vers le singulier, **1** vers le pluriel *(chiffre corrigé à la passe 2, R4 : j'avais écrit « 2 rouges », et il ne se reproduisait dans aucun des deux sens)* |
| **6** 🟠 | **Huit lignes au glossaire** de [`language.md`](../../.claude/rules/language.md) : le nom déjà pris, la date de naissance, `MatchRow`, `shortId`, `bornOn`, `titleOf`, les deux comptes, `aboutToErase` | — |
| **7** 🟡 | La story ne demande plus un arbitrage **déjà rendu** : *« c'est la colonne `created_at` qui est lue »*, avec sa raison et la contrainte qu'elle pose à la mémoire | — |
| **8** 🟡 | `matchesHeld.shipped()` **pose une date**, comme la base. Et un test neuf confronte les deux portes **sur `shipped()`**, ce que la comparaison ne faisait pas | la date retirée de `shipped()` → **1 rouge** |
| **9** 🟡 | Le chiffre faux est corrigé **et daté** : ce n'était pas trois tests mais **dix assertions dans deux fichiers** | — |
| **10** 🟡 | Le bouton **« toutes mes parties » sort du bloc** qui attend une partie ouverte | le bouton remis à l'intérieur → **1 rouge nommément** |
| **11** 🟡 | **`asClock` est supprimé**, et `titleOf` vit dans `apps/web/lib/matches.ts`, mesuré, avec `shortId` dessous. Une seule façon de nommer une partie à l'écran — l'invite, la confirmation d'une suppression simple et la liste disent toutes la même chose. ⚠️ **Voir ci-dessous : j'ai tranché, et ce n'était pas à moi** | `matches.test.ts` — deux cas, dont celui du nom absent |
| **12** 🟡 | Le commentaire désigne **l'invite du champ du bas**, pas la liste, et l'assertion cherche `« <nom> > »` | — |
| **13** 🟡 | L'assertion qui se comparait à elle-même est remplacée par **la forme écrite en clair** : la regex ancrée, la longueur, et l'absence de l'année | `bornOn` + l'année → **3 rouges**, dont ce test |

## Les mutations de la fenêtre — et ce qu'elles m'ont appris

**Trois de mes tests ne prouvaient rien, et c'est en cassant la ligne que je l'ai vu.** Le détail, parce que la forme revient :

| Ce que j'avais écrit d'abord | Pourquoi c'était faux | Ce qui le tient maintenant |
|---|---|---|
| la liste relue par `queryByText` après les suppressions | **une liste déroulante Radix ne met ses lignes dans la page que pendant qu'elle est ouverte** : y chercher une partie effacée répond « absente » quoi que la page garde | la liste est relue **dans la fenêtre**, par la case à cocher de chaque partie |
| le `await` cassé, les réponses arrivant dans l'ordre | des promesses déjà résolues reviennent **dans l'ordre** : le désordre ne se produit jamais tout seul | le faux serveur a une **latence par réponse** — `lateness = [60, 0]`, la première arrive après la seconde |
| l'assertion juste après l'envoi | le test finissait **avant** la réponse la plus lente | on attend **les deux entrées du journal** avant de regarder |
| le bouton de la fenêtre, avec `draw(THREE)` | la page ouvre la **première partie** d'elle-même, donc une sélection existe toujours | le test **change d'environnement** — `setOpen(undefined)` avec trois parties en liste, le seul cas atteignable |

**Mutation finale, `for (const one of chosen) void onLine(…)` : 1 rouge nommément** — *« shows none of the matches it has just erased »*.

## ⚠️ Le constat 11 : j'ai tranché, et la relecture le laissait à l'utilisateur

La relecture écrivait : *« À faire ici, ou à inscrire comme dette. Je n'ai pas tranché à la place de l'utilisateur. »*

**Je l'ai fait**, et il faut le dire franchement plutôt que le cacher dans un tableau. Mes raisons :

- ce n'est pas un choix de jeu, c'est **un concept qui avait deux mots** — ce que [`language.md`](../../.claude/rules/language.md) interdit ;
- ce qui restait **ne marchait pas** : `asClock` rendait les trente-six caractères bruts d'un `uuid`, donc la confirmation d'une suppression montrait une empreinte entière **à côté** d'une liste qui l'abrégeait, au même écran ;
- le code retiré **n'avait plus aucun autre lecteur**.

**Si l'utilisateur préférait la dette, c'est à défaire** — un `git revert` du seul `asClock` suffit, il ne tenait rien d'autre.

## Les mesures, après corrections

| Commande | Avant | Après |
|---|---|---|
| `npm test` | 83 fichiers · 2708 tests | **83 fichiers · 2718 tests · 0 échec** |
| `npm run coverage` | 100 % — 4417/3060/793/3739 | **100 %** — 4424 / 3065 / 796 / 3743 |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 | **0** |
| `npm run check-cards` · `db:test` | 38 cartes · 89 PASS | **38 cartes propres · 89 PASS** |

**Aucun défaut n'est écarté** : les treize sont traités.

⚠️ **Les parties de la base ont été recomptées en finissant** : il reste les **deux lignes livrées** et **la partie `test` de l'utilisateur**, intacte. Celles que mes tests ont créées sont effacées, et aucun `--scope prod` n'a été tapé.

---

# Les résidus de la passe 2 — les quatre

*Traités le 2026-12-05. Aucune ligne de logique : trois phrases fausses et un chemin en double.*

| # | Ce qui a été fait |
|---|---|
| **R1** | `match-store-db.test.ts` — la **dernière** assertion qui écartait la date la compare maintenant comme les autres : `aDatabase(() => BORN)`, et les deux parties listées portent `born: BORN` en clair. Le commentaire qui enseignait le raisonnement démonté à la passe 1 — *« c'est une horloge, on vérifie qu'elle y est puis on l'écarte »* — est remplacé par ce qui est vrai, avec sa date |
| **R2** | `export { howMany, titleOf }` **est supprimé** de `matches.tsx`. `howMany` n'avait aucun lecteur ; `titleOf` en avait deux chemins, dont un à travers un fichier que la couverture ne mesure pas. `screen.tsx` importe maintenant `titleOf` **depuis `@/lib/matches`**, directement |
| **R3** | Les deux titres disaient *« à la place de la liste déroulante »* contre leur propre décision trois lignes plus bas. Ils disent **« en plus de la liste déroulante »** — `EPIC-04…md:127` et `STORY-4.3.4…md:56`. Le `grep` ne rend plus aucune occurrence hors du rapport de relecture |
| **R4** | Le chiffre du constat 5 est **remesuré dans les deux sens**, et corrigé ci-dessus : vers le singulier **3 rouges** *(dont « says partie once, and parties for anything else » nommément)*, vers le pluriel **1**. J'avais écrit « 2 », qui ne se reproduit ni d'un côté ni de l'autre |

**Aucun résidu n'est écarté.**

## La réponse de l'utilisateur, toujours attendue — et ce qu'elle change

Le constat 1 est réparé des deux côtés : les trois phrases sont dans la story, entières et datées, et plus nulle part dans le code. **Il reste à l'utilisateur de dire s'il les reconnaît.**

- **S'il les reconnaît** : rien à faire.
- **S'il ne les reconnaît pas** : retirer `STORY-4.3.4…md:17`, `:19` et `:21`, et récrire le § « Ce qui ne va pas » **sans attribution** — le défaut se raconte très bien sans citation. **Rien d'autre ne s'appuie dessus** : ni le code, ni un test, ni une règle.

## Les mesures, après la passe 2

| Commande | Résultat |
|---|---|
| `npm test` | **83 fichiers · 2718 tests · 0 échec** |
| `npm run coverage` | **100 %** — 4424 / 3065 / 796 / 3743 |
| `npm run typecheck` · `typecheck:engine` · `lint` | **0** |
| `npm run check-cards` · `db:test` | **38 cartes propres · 89 PASS** |

---

## Addendum du 2026-12-06 — la carte redessinée, sur demande de l'utilisateur

**Ses mots, en voyant la livraison :**

> *« Mettre une icone trash et virer "supprimer cette partie". Pourquoi on a un bouton "toutes mes parties"? Pourquoi on a encore cette liste déroulante de merde??? Je t'avais demandé de produire une card propre avec une modale […] Une modale avec les parties avec un bouton trash, un bouton renommer, le bouton en faire un début de partie. Ce card doit être clean, nettoyé, utilise des éléments shadcn au pire pour créer quelque chose de propre »*

**Ce qui change dans `apps/web/components/simulation/matches.tsx`, et nulle part ailleurs :**

| Avant | Après |
|---|---|
| une liste déroulante `Select` + cinq boutons sur la même ligne | **la liste déroulante est supprimée** |
| un bouton « toutes mes parties » à côté d'elle | **un seul bouton**, « mes parties · N », qui ouvre la fenêtre |
| rien sur la partie ouverte | **une ligne encadrée** : son nom, son identifiant, sa date, ses coups, et **rejouer** |
| « supprimer cette partie », « renommer », « en faire un début de partie » dans la carte | **trois boutons-icônes par ligne de la fenêtre** — crayon, signet, corbeille *(lucide-react, déjà une dépendance de shadcn)* |
| une confirmation pour une partie, une autre pour plusieurs | **une seule**, qui nomme la partie quand il y en a une, et les liste quand il y en a plusieurs |

**Ce qui ne change pas** : aucun verbe neuf, aucune écriture côté serveur, et les cases à cocher restent — c'est la demande du 2026-12-05, supprimer plusieurs parties d'un coup.

**Mesures** : `npm test` **2718 verts**, `npm run typecheck` **zéro erreur**. Onze tests de `screen.test.tsx` ont été repris : ils ouvrent la fenêtre avant de cliquer un bouton qui a déménagé dedans, et le compte des `placeholder=` passe de 5 à 4 — celui de la liste déroulante s'en va avec elle.

**Vérifié au clic**, sur `/simulation` en `local` : la carte, la fenêtre, les trois icônes.

### Et la page entière, le même jour

> *« Fais en sorte de pouvoir réduire les cards latéraux "les commandes" et "les mots du moteur". Agrandis la largeur du conteneur principal que je trouve trop réduit. Rends le card environnement de base beaucoup plus discret, d'ailleurs vire-le et conserve la sélection du scope discrète dans un coin, ça bouffe un espace totalement déraisonnable. Les commandes et les mots du moteur devraient être des cards placés au-dessus en tête de page de manière à agrandir la largeur du conteneur principal »*

| Ce qui change | Où |
|---|---|
| le mémo passe **en tête de page**, deux cartes côte à côte, **repliées au départ** | `memo.tsx` — un composant `Folded`, bâti sur `Collapsible` |
| la colonne de droite de 22 rem **disparaît**, et le conteneur passe de `max-w-7xl` à `max-w-[96rem]` | `screen.tsx` |
| la carte de l'environnement **disparaît** : il reste `--scope [ local ▾ ]` dans le coin du titre | `where.tsx` |

**Quatre tests** de `screen.test.tsx` déplient le mémo avant de cliquer dedans — `unfoldMemo`. `npm test` **2718 verts**, `npm run typecheck` zéro erreur. [`Docs/commandes/simulation.md`](../../Docs/commandes/simulation.md) est redessiné dans le même lot.
