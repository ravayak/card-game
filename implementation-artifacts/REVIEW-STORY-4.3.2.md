# Review — STORY 4.3.2 : Des verbes qui disent sur quoi ils portent

*Relu le 2026-12-04. Passe 1.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-04

*La passe 5, en bas de ce fichier, a vérifié les 35 défauts et clos la story. Les quatre sections ci-dessous gardent leur verdict et leurs constats du jour où ils ont été écrits.*

## Verdict : ❌ NON CONFORME

Les cinq verbes sont renommés pour de vrai, les trois boutons portent leurs mots, les sept mesures se reproduisent au chiffre près, et le défaut trouvé à la recette est tenu nommément par un test. Mais le renommage par expressions régulières a **abîmé quatre phrases du glossaire** — celui que tout agent lit en premier —, **le mémo de la page dit encore au joueur de taper `start-from`**, et le propre critère de fin n° 1 de la story rend **49** résultats au lieu des archives datées qu'il exige.

## Les mesures

Toutes lancées par moi, après `npm run db:start` déjà en place et avec `.env.local` présent.

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(compté par `--reporter=json`, `assertionResults`)* | **82 fichiers · 2636 tests · 0 échec** · 611 suites | identique |
| `npm run coverage` | **100 %** — statements 4381/4381 · branches 3036/3036 · functions 782/782 · lines 3713/3713 | identique |
| `npm run typecheck` | 0 erreur | identique |
| `npm run typecheck:engine` | 0 erreur | identique |
| `npm run lint` | 0 erreur, 0 avertissement | identique |
| `npm run check-cards` | `no problem in 38 cards` | identique |
| `npm run db:test` | `Files=1, Tests=89` · **Result: PASS** | identique |

**Aucune mesure embellie.** Les sept chiffres du compte rendu sont exacts.

## Les trois décisions de l'utilisateur

| Décision | Tenue ? | Preuve |
|---|---|---|
| **A** · une partie se garde toute seule, donc aucun verbe ne la sauvegarde | ✅ | Vérifié dans le code, pas sur parole : `apps/web/lib/simulation.ts:407-408` (`keptBy` → `store.keep(done.match)` puis `appendAll(…, done.lines, …)`) et `scripts/match.ts:148-151`, qui font la même paire. Aucun verbe de `MATCH_VERBS` n'écrit la partie : `SAVE_POSITION` passe par `starts.keep`, pas par `store.keep`. Et aucun `save-game` n'a été ajouté |
| **B** · on renomme sans garder l'ancien nom | ⚠️ **en comportement oui, en texte non** | Mesuré : `npm run match -- --scope local start "…"` répond *« there is no match called start: look in the database — local »*. Aucun ancien nom n'est accepté. Mais **le mémo affiché au joueur en nomme encore un** *(constat 2)*, et 86 lignes de `.ts`/`.tsx` les écrivent au présent *(constat 9)* |
| **C** · tout verbe dit sur quoi il porte, **sans exception** | ⚠️ tenue pour les cinq nommés, pas pour les dix autres | Voir la liste complète ci-dessous |

### Tous les verbes, à la source — `packages/simulation/src/verbs.ts`

| Verbe | Dit son objet ? | Jugement |
|---|---|---|
| `start-game` | ✅ | renommé, décision C |
| `start-game-from` | ✅ | renommé |
| `delete-game` | ✅ | renommé |
| `rename-game` | ✅ | renommé *(déduit de C, pas dicté — le compte rendu le dit honnêtement)* |
| `save-position` | ✅ | renommé, et c'est le seul que l'utilisateur ait nommé mot pour mot |
| `delete-position` | ✅ | inchangé, il était déjà juste |
| `show` *(`show board`, `show deck`)* | ❌ | laissé par la story |
| `<camp> deck` | ❌ | laissé |
| `<camp> where` | ❌ | laissé |
| `<camp> <action>` | ❌ | laissé |
| `at <n>` | ❌ | laissé |
| `--from` · `next` · `back` · `end` | ❌ | laissés |

La story déclare la frontière dans son § « Ce qui ne bouge pas » : ces dix se tapent après l'identifiant d'une partie, et aucun n'a de jumeau du côté des débuts de partie. **C'est un raisonnement défendable, et il est écrit** — donc je ne le compte pas comme un manquement caché. Mais il ne se déduit pas de la phrase *« sans exception »*, et il frotte contre le fait que `save-position` se tape lui aussi après un identifiant de partie et a quand même reçu son objet. **C'est le point n° 1 à faire trancher par l'utilisateur** *(constat 14)*.

## Les critères de fin de la story

| Critère annoncé | Tenu ? | Preuve |
|---|---|---|
| 1 · `grep -rn "save-as\|start-from\|'start'\|'delete'" --include=*.ts --include=*.tsx --include=*.md .` ne rend plus que des archives datées | ❌ | **49** résultats hors `implementation-artifacts/` et `planning-artifacts/`. Dont au moins 20 affirmations **au présent** — voir les constats 2, 6, 7, 9 |
| 2 · les trois boutons portent leurs nouvelles étiquettes, et un test les épingle | ✅ | `screen.test.tsx:263` *« supprimer ce début de partie »*, `:387` *« supprimer cette partie »*, `:638` *« en faire un début de partie »*, et `:316` la question du dialogue. Chacun par `getByRole('button', { name: … })`, donc l'étiquette exacte |
| 3 · les sept commandes au vert | ✅ | voir le tableau des mesures |
| 4 · la recette au clic, sans taper une ligne | ⚠️ non reproduite par moi | Je n'ouvre pas de serveur de développement *(il bloque le port de l'utilisateur)*. Le récit du compte rendu est cohérent avec le code que j'ai lu, et la base est propre : **1** partie en `local` non livrée, celle de l'utilisateur `01a24105…`, inchangée, et **0** début de partie |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `.claude/rules/language.md:190` · `:191` · `:195` · `:520` | **Quatre phrases abîmées par le remplacement en masse**, exactement la faute que le compte rendu annonçait chercher — et qu'il n'a pas cherchée là. `:190` écrit *« par `on delete-game cascade` »* : c'est une **clause SQL**, `on delete cascade`. `:195` écrit *« la base refuse la même chose par deux déclencheurs, en `update` et en `delete-game` »* : ce sont les **deux événements Postgres**, `update` et `delete`. `:191` écrit *« `match` pour une partie, `start-game` pour un début de partie »* : c'est le **champ du journal**, et la colonne de droite de la même ligne dit toujours `start?` — la ligne se contredit elle-même. `:520` écrit `newMatch(board, rules, start-game)` : c'est un **paramètre de fonction**, `start`, et `packages/engine` le nomme bien ainsi partout | Le glossaire est, de l'aveu de la règle elle-même, *« le premier fichier qu'un agent lit »*. Il désigne maintenant un verbe là où le code a un mot-clé SQL, un champ et un paramètre. Le compte rendu affirme *« Les deux ont été repris »* : il parle de deux occurrences de `Docs/commandes/match.md` et n'a regardé ni `language.md` ni la seconde de ces deux-là *(constat 5)* |
| 2 | 🔴 bloquant | `packages/simulation/src/verbs.ts:271` et `:275` | **Le mémo affiché sur la page dit au joueur de taper un verbe qui n'existe plus.** `does` : *« sauvegarde la position d'une partie comme situation de départ, réutilisable par **start-from** »*. Le paramètre `<nom>` : *« minuscules, chiffres et tirets — c'est ce qu'on tapera après **start-from** »*. Les deux champs sont rendus à l'écran — `memo.tsx:67` lit `verb.does`, `:77` lit `one.says`. Et `start-from` est refusé : mesuré, il répond *« there is no match called start-from »*. **Rien ne le tient** : `verbs.test.ts:200` rejoue chaque `example`, jamais la prose de `does` ni de `says` | Décision B enfreinte à l'endroit le plus visible : la documentation de la commande, lue par celui qui va taper. Et c'est le mot même dont la story part |
| 3 | 🔴 bloquant | tout le dépôt | **Le critère de fin n° 1 de la story n'est pas tenu** : son propre `grep` rend **49** lignes hors archives. Il exige *« ne rend plus que des archives datées »* | Un critère de fin déclaré et non tenu. Les constats 2, 5, 6, 7, 9 et 10 en sont le détail |
| 4 | 🟠 majeur | `Docs/commandes/simulation.md:114` · `:122` · `:142` · `:121` | **La colonne « Dans la page » du tableau de correspondance donne des lignes qui ne marchent plus.** `:114` → `start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` ; `:122` → `rename "le mat du PRD"` ; `:142` → la même. Les deux sont refusées, mesuré. Et `:121` promet un bouton **« sauvegarder la position »** : aucun bouton ne porte ce nom — c'est **« en faire un début de partie »**, et le bouton d'envoi du formulaire dit **« sauvegarder »** | C'est le seul document qui explique la page, et sa colonne de droite est précisément ce qu'on recopie. Aucun test ne le lit : `documented-paths.test.ts` ne vérifie de ce fichier que ses chemins et ses ancres |
| 5 | 🟠 majeur | `Docs/commandes/match.md:266` · `:214` | `:266` dit *« jusqu'ici le message disait « **delete-game it** » »* — prose anglaise abîmée par le remplacement, et c'est **l'une des deux que le compte rendu déclare avoir reprises**. Le message réel dit bien `delete it` *(`saved-match.ts:1534`)*, donc la phrase fait mentir une citation. `:214` écrit *« sans eux, `rename le mat du PRD` marche aussi »* — ancien nom | Une affirmation du compte rendu qui ne se vérifie pas. Et la table des refus de ce fichier, elle, est juste : c'est la prose entre les tables qui a été laissée |
| 6 | 🟠 majeur | `apps/web/components/simulation/matches.tsx:83` | Le texte affiché quand on n'a aucune partie : *« … ou tapez une ligne **start** dans le champ du bas. »* Ancien nom, en français, sous les yeux du joueur. ⚠️ **Et un test le cimente** : `screen.test.tsx:418` l'épingle mot pour mot | Un joueur qui n'a aucune partie suit cette phrase et se fait refuser. C'est le pire moment pour un verbe faux |
| 7 | 🟠 majeur | `apps/web/components/simulation/positions.tsx:99` | *« Il n'y a aucun début de partie pour l'instant. **Sauvegardez une partie en cours** pour en créer un. »* C'est **exactement le malentendu que la décision A existe pour tuer** : une partie se garde toute seule, et rien ne la sauvegarde. La phrase juste serait *« faites un début de partie depuis une partie en cours »* | La story est née de l'incompréhension entre « sauvegarder la partie » et « sauvegarder une position de départ », et cette phrase la rejoue dans l'autre sens |
| 8 | 🟠 majeur | `packages/simulation/src/saved-match.test.ts:1138` | L'assertion est restée à `'the match called x is not readable: delete it, or begin a new match with **start**'`. `toThrow` avec une chaîne fait une recherche de **sous-chaîne**, donc elle passe sur un message qui dit `start-game`. **Mesuré** : j'ai posé `START_GAME = 'start-banana'` et lancé ce test seul → **1 passed, 0 failed**. Il ne tient plus le verbe | Un littéral que le renommage a oublié et qu'aucune mesure ne signale. Le verbe est heureusement tenu ailleurs *(voir « Ce qui est bien fait »)*, mais ce test-là ne prouve plus ce que son nom annonce |
| 9 | 🟡 mineur | 86 lignes de `.ts`/`.tsx` | **Les docblocks qui expliquent le code nomment encore les anciens verbes, au présent.** Les plus lisibles : `notes.ts:83` *« `start` et `start-from`, et elles seules »* · `notes.ts:87` *« — `rename`, et le »* · `notes.ts:136` et `store-open.ts:51` *« Toute commande sauf `start` et `start-from` »* · `start-store.ts:13` *« C'est ce nom qu'on tape après `start-from` »* · `start-store.ts:93` *« pour que `save-as` refuse celui qui est pris »* · `saved-match.ts:853` *« — `save-as`, and nothing else »* · `:899` *« Every line but `start` and `start-from` »* · `:1051` *« `delete`, `rename` et `save-as` »* · `simulation-line.ts:13-14` *(le tableau des trois verbes sans identifiant)* · `simulation.ts:383` · `screen.tsx:191` · `memo.tsx:14` · `positions.tsx:15` | Le renommage s'est arrêté aux valeurs et aux chaînes affichées. Ces phrases sont ce qu'un développeur lit pour comprendre quelle ligne porte un identifiant — et elles nomment des verbes inexistants |
| 10 | 🟡 mineur | `supabase/migrations/20261129120000_match.sql:206` · `:213` · `:379` · `supabase/tests/match.test.sql:333` · `:367` · `:387` | Six commentaires SQL au présent : *« c'est lui qu'on tape après `start-from` »*, *« un nom qui ne se tape pas après start-from est refusé »*, *« un début gardé par `save-as` »*. ⚠️ **Et le § « Les fichiers touchés » du compte rendu ne nomme aucun `.sql`** | La règle du dépôt autorise à récrire une migration en place ; ces lignes n'ont donc aucune excuse. Écart non déclaré |
| 11 | 🟡 mineur | `scripts/documented-paths.test.ts:123-145` | **Occasion manquée, et c'est la cause des constats 2, 9 et 10.** Ce garde-fou lit déjà **tous** les `.ts`/`.tsx` de `packages/`, `apps/` et `scripts/` *(`:233-240`)* **et** onze pages de `Docs/` et `.claude/rules/` *(`:46-60`)*, et refuse toute ligne qui nomme une chose supprimée sans la dater. Sa liste `PATHS` ne porte **aucun** des cinq verbes renommés. Deux entrées — `save-as` et `start-from` — auraient trouvé seules la quinzaine de constats ci-dessus. Le compte rendu écrit *« ailleurs, rien ne l'attraperait »* : c'est vrai, et c'était la réparation à faire | Un renommage est exactement ce que ce fichier existe pour tenir. Sans entrée, le prochain renommage laissera les mêmes traces |
| 12 | 🟡 mineur | `apps/web/components/simulation/matches.tsx:250` | Le dialogue de suppression d'une partie demande **« Supprimer « x » ? »** — sans dire de quoi. Son jumeau de la section 1 dit **« Supprimer le début de partie « x » ? »**. Les deux dialogues se ressemblent, et seul l'un des deux nomme son objet | C'est l'esprit même de la story : *un verbe, son objet*. Le dialogue de la partie l'a perdu en route |
| 13 | 🟡 mineur | `apps/web/components/simulation/matches.tsx:238` | Le bouton d'envoi du formulaire dit **« sauvegarder »**, tout court — la faute exacte que `save-as` commettait : sauvegarder quoi ? *« Enregistrer ce début de partie »* dirait l'objet | Petit, mais c'est le bouton sur lequel on clique au bout du geste que la story renomme |
| 14 | 🟡 mineur | la story, § « Les verbes, après » | **La décision C, lue à la lettre, n'est tenue que pour six verbes sur seize.** La story écrit la frontière et la justifie — donc rien n'est caché —, mais elle n'est pas déductible de *« sans exception »*, et `save-position` se tape lui aussi après un identifiant de partie. **À faire confirmer par l'utilisateur** | S'il voulait vraiment « sans exception », il reste dix verbes. S'il ne le voulait pas, c'est la phrase de la story qu'il faut adoucir |
| 15 | 🟡 dette déclarée | `Docs/moteur/simulation.md:94` · `:96` · `:100` · `:131` · `.claude/rules/build-test-dev-commands.md:150` · `packages/simulation/src/saved-match.test.ts:37-39` | **Trois des neuf constats laissés ouverts par la passe 8 de la 4.3.1 sont dans des fichiers que ce lot touche**, et aucun n'a été repris. Le plus lourd est le constat 56 : `Docs/moteur/simulation.md:131` affirme toujours *« Un nom qui dit ce qu'il y a dedans : `checkmate-in-the-corner.json`. Pas `payload-1.json` — **un test le refuse** »*, ce que la relecture précédente a mesuré faux *(aucun nom ne porte `.json`, et `payload-1` est accepté)* ; `:100` dit toujours *« On les écrit donc une fois, **dans un fichier** »*. Puis le 60 et le 63 | **Ce n'est pas un défaut neuf de la 4.3.2** : c'est une dette que la 4.3.1 a datée et renvoyée *« dans le prochain lot qui touche ces fichiers »*. Ce lot est celui-là. Je le compte en mineur et je le signale pour qu'il ne se perde pas une troisième fois |

### Gravité, en nombres

| 🔴 bloquant | 🟠 majeur | 🟡 mineur |
|---|---|---|
| 3 | 5 | 7 |

## Ce qui est bien fait

- **Les sept mesures se reproduisent exactement.** Pas un chiffre d'écart sur 82 fichiers, 2636 tests, les quatre nombres de couverture, 38 cartes et 89 tests de base.
- **Les valeurs des verbes sont solidement tenues.** J'ai posé `START_GAME = 'start-banana'` et lancé toute la suite : **220 tests rouges sur 2636**, dont tous les refus de `Docs/commandes/match.md` rejoués un par un. Le renommage ne peut pas se défaire en silence.
- **Le défaut trouvé à la recette est tenu nommément.** Repli retiré de `positions.tsx:92` → **exactement 1 rouge**, *« the situations kept in the repository falls back to the first start of a match when the chosen one is erased »*. C'est la bonne forme de preuve, et le compte rendu l'annonce juste.
- **Une valeur, un endroit.** Les verbes descendent du paquet dans la page — `page.tsx:64-65` passe `START_GAME_FROM` et `DELETE_POSITION` à `screen.tsx`, qui les passe à `positions.tsx`. Aucune copie dans un composant, donc le piège que la story annonçait est bien désamorcé.
- **Les trois étiquettes sont justes en français** et chacune dit son objet : *« supprimer ce début de partie »*, *« en faire un début de partie »*, *« supprimer cette partie »*. Un joueur qui n'a jamais vu ce jeu comprend les trois. Le mot « partie modèle » a bien disparu du dépôt.
- **Les ancres des titres de `Docs/commandes/match.md` tiennent** — le doute du compte rendu était fondé, mais `documented-paths.test.ts:173-200` les vérifie, et il est vert.
- **Le compte rendu désigne lui-même la faute à chercher** *(un mot remplacé là où ce n'était pas un verbe)* et dit que `rename-game` est déduit et non dicté. C'est honnête. Il s'est seulement arrêté à deux occurrences.

## Ce que je recommande

1. **Réparer les quatre phrases de `.claude/rules/language.md`** *(constat 1)* : `on delete cascade`, `en update et en delete`, le champ `start` du journal, et `newMatch(board, rules, start)`. Les relire une par une, pas au remplacement.
2. **Récrire les deux phrases du mémo de `verbs.ts`** *(constat 2)* pour qu'elles disent `start-game-from`, **et poser un test sur la prose du mémo** : aucun `does`, `says` ou `words` de `VERBS` ne doit contenir un mot qui ne soit pas un verbe de la liste. C'est le seul garde-fou qui empêcherait la rechute.
3. **Ajouter `save-as` et `start-from` à `PATHS` dans `scripts/documented-paths.test.ts`** *(constat 11)*, puis obéir à ce qu'il rougit — il ramassera les constats 6, 7, 9 et une partie du 4 tout seul. Ajouter aussi `supabase/` à ses sources, ou traiter le constat 10 à la main.
4. **Reprendre les trois lignes de `Docs/commandes/simulation.md` et les deux de `match.md`** *(constats 4 et 5)*, et corriger le nom du bouton annoncé à `:121`.
5. **Récrire la phrase de `positions.tsx:99`** *(constat 7)* : elle dit au joueur de sauvegarder une partie, ce que la décision A interdit de laisser croire.
6. **Mettre le littéral de `saved-match.test.ts:1138` à jour** *(constat 8)*, et vérifier qu'il rougit alors sur une mutation du verbe.
7. **Demander à l'utilisateur de trancher la portée de la décision C** *(constat 14)* : les dix verbes restants gardent-ils leur nom, ou *« sans exception »* vaut-il aussi pour `show`, `deck`, `where`, `at` et les quatre du rejeu ?
8. **Décider si la dette de la 4.3.1** *(constat 15)* se traite ici ou dans une story à elle. Le constat 56 est une promesse sans preuve dans un document de référence : il ne devrait pas attendre un troisième lot.

---

*Notes de méthode.* Je n'ai **rien corrigé** dans le dépôt et n'ai écrit que ce fichier. **Rien stagé, rien commité.** Je n'ai jamais tapé `--scope prod`, ni lancé `db:reset`, ni démarré de serveur de développement. Deux fichiers cassés pour mesurer — `apps/web/components/simulation/positions.tsx` *(repli retiré)* et `packages/simulation/src/verbs.ts` *(`START_GAME` muté, deux fois)* — ont été remis depuis une copie faite avant, et `diff -q` est muet sur les deux. **Je n'ai créé aucune partie ni aucun début de partie** : la seule ligne tapée contre la base était `start` sous son ancien nom, qui est refusé et n'écrit rien. En sortant, `public.match` en `local` porte **1** partie non livrée — `01a24105-ca05-7a6f-bb2a-cce01c90024b`, celle de l'utilisateur, que je n'ai pas touchée — et `public.match_start` en porte **0**. Les trois citations de l'utilisateur que je juge sont celles de la story, § « Les décisions de l'utilisateur — le 2026-12-04 » ; je n'en ajoute aucune.

---

# Passe 2 — relue le 2026-12-04

## Statut : 🔨 **EN COURS** — relecture rendue, défauts à traiter

## Verdict : ❌ NON CONFORME

Les quinze défauts de la passe 1 sont tous traités pour de vrai sauf un, les deux garde-fous neufs attrapent nommément les fautes qu'ils annoncent, les sept mesures se reproduisent au chiffre près et les 25 tests de plus sont exactement les 25 cas des garde-fous neufs. Mais **le même remplacement en masse a abîmé une commande** — `npm run db:start-game` est écrit **dix fois** dans six fichiers, pour un script qui n'existe pas —, **la règle que tout agent lit avant de travailler dit encore de taper `start "<position>"`**, et **la frontière que la décision C vient de poser est fausse pour cinq verbes sur seize**.

## Les mesures — toutes relancées par moi

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(`--reporter=json`, `assertionResults`)* | **82 fichiers · 2661 tests · 0 échec** | identique |
| `npm run coverage` | **100 %** — 4381/4381 · 3036/3036 · 782/782 · 3713/3713 | identique |
| `npm run typecheck` | 0 erreur | identique |
| `npm run typecheck:engine` | 0 erreur | identique |
| `npm run lint` | 0 erreur, 0 avertissement | identique |
| `npm run check-cards` | `no problem in 38 cards` | identique |
| `npm run db:test` | `Files=1, Tests=89` · **Result: PASS** | identique |

**Les 25 tests de plus tiennent quelque chose, et je l'ai compté nom par nom.** Ce sont exactement 25 cas neufs, aucun remplissage : les **5** verbes retirés cherchés dans les onze pages de documentation, les **5** cherchés dans les 223 fichiers de code, et les **15** du mémo *(un par entrée de `VERBS`, et `VERBS` en porte bien seize — deux s'appellent `show`, d'où un nom en double dans le compte rendu de vitest)*.

## Les trois bloquants de la passe 1

| # | Tenu ? | Ce que j'ai vérifié |
|---|---|---|
| **1** · les quatre phrases du glossaire | ✅ **pour les quatre**, ❌ **la famille n'est pas balayée** | `language.md:190` dit `on delete cascade`, `:195` dit **« en UPDATE et en DELETE — les deux événements de Postgres, pas des verbes »**, `:191` dit `Note.match` / `Note.start` et sa colonne de droite ne se contredit plus, `:520` dit `newMatch(board, rules, start)`. Les deux désambiguïsations par l'écriture sont bonnes et le garde-fou les connaît *(`IN_SQL` porte `en UPDATE\|en DELETE`)*. **Mais il restait neuf lignes de la même faute ailleurs** — constats 16 et 18 |
| **2** · le mémo affiché au joueur | ✅ | `verbs.ts:271` et `:275` interpolent `${START_GAME_FROM}` ; aucune phrase du mémo n'écrit un verbe en clair. **Garde-fou mesuré** : j'ai remis `start-from` en dur dans le `does` de `save-position` → **1 rouge, nommément** *« the prose of the memo names no verb that was retired: "save-position" »*, sur 58 tests du fichier. Fichier remis, `diff -q` muet |
| **3** · le critère de fin n° 1 | ⚠️ **récrit honnêtement, mais il certifie beaucoup moins qu'on ne le croit** | voir ci-dessous |

### Le critère de fin récrit — est-ce un assouplissement ?

**Non, c'est honnête, et le critère exige encore quelque chose** : son `grep` rend **19** lignes hors archives — j'ai relancé la commande telle qu'écrite et obtenu 250 lignes dont 231 dans `implementation-artifacts/`, donc **19**, le chiffre annoncé. **Je les ai vérifiées une par une**, pas sur la ventilation : 7 déclarations de garde-fou *(les six de `documented-paths.test.ts`, la liste `RETIRED` de `verbs.test.ts`)*, 9 phrases d'histoire datées ou au passé *(`db.testing.ts:27`, `verbs.ts:53`, `:77`, `verbs.test.ts:175`, `:271`, `saved-match.ts:1358`, `:1363`, `saved-match.test.ts:1417`, `match-command.test.ts:506`)* et 3 mots qui ne sont pas des verbes *(le `'delete'` de Legend State, et deux lignes du constructeur de requêtes SQL)*. La ventilation annoncée dit 9/8/2 ; le classement exact est 7/9/3. **Aucune des 19 n'est une faute**, et c'est ce que le critère demande. L'ancienne écriture, elle, était intenable : un `grep` ne distingue pas la liste d'un garde-fou d'une faute.

⚠️ **Mais il faut dire ce que ce critère ne voit pas, parce que la story s'en sert comme d'une preuve.** Le `grep` cherche `'start'` et `'delete'` **entre apostrophes simples** : il ne peut donc **jamais** voir un `` `start` `` ou un `` `rename` `` dans une phrase, ni un `db:start-game`. Or **toutes les fautes que je rapporte ci-dessous vivent là**. Un critère de fin tenu, et dix lignes fausses dans la documentation des commandes : les deux à la fois.

## Le garde-fou élargi — reproduit, puis fouillé

| Ce qui était annoncé | Ce que j'ai obtenu |
|---|---|
| avec le motif `` `rename` `` **fermé**, la faute réelle passait — **33 tests verts** | ✅ **exactement ça.** Motif remis fermé + `` `rename le mat du PRD` `` remis dans `match.md:214` → **33 tests, 0 échec** |
| la même faute, motif ouvert `` /`rename(?![\w?-])/ `` | ✅ **1 rouge, nommément** — *« names `rename nowhere in the documentation, for it is no verb any more »* |
| la prose du mémo remise fautive | ✅ **1 rouge, nommément** *(voir le bloquant 2)* |

Les deux fichiers cassés ont été remis, `diff -q` muet sur les deux.

**Et ce qu'il laisse encore passer — mesuré, pas supposé.**

| Le trou | La mesure |
|---|---|
| **les fichiers qu'il ne lit pas** : `supabase/**/*.sql`, `Docs/PRD.md`, `Docs/commandes/show-board.md`, `Docs/architecture.md`, `Docs/moteur/reference.md` | j'ai ajouté *« On tape `save-as mon-essai` »* à `Docs/PRD.md` et *« On repart avec `start-from armies-deployed` »* à `Docs/commandes/show-board.md` → **33 tests, 0 échec**. Fichiers remis, `diff -q` muet |
| **la fenêtre de `dated()`** : une ligne au présent dont une voisine porte une date qui parle d'autre chose | j'ai ajouté à `match-store.ts` *« Toute commande sauf `start` et `start-from` nomme sa partie »* avec un *(Récrit le 2026-12-04)* deux lignes plus haut → **0 échec**. Fichier remis. ⛔ **Et ce trou cache des fautes réelles, aujourd'hui** — constats 17 et 18 |
| **ce qu'aucun motif ne peut voir** : un ancien nom collé à un autre mot, sans dos d'accent devant | `npm run db:start-game` — constat 16 |

### Le réglage `dated()` : le durcissement est-il tenable ?

**Tel qu'il est proposé dans le compte rendu, non, et c'est mesuré.** J'ai réécrit `dated()` pour exiger la date **sur la ligne même**, hors du dépôt *(un script à part, qui rejoue la logique du garde-fou sur les 223 fichiers)* : **14 lignes rougissent, et les 14 sont de l'histoire légitime** dont la date tombe sur la ligne d'à côté. Le motif *« le durcir casserait les explications des garde-fous eux-mêmes »* est donc vrai.

⛔ **Mais ce n'est pas le seul durcissement possible, et l'autre est déjà écrit dans le fichier.** `offendersInPhrases` recolle les lignes d'un commentaire et le découpe **en phrases**, puis exige la date **dans la phrase** ; il sert déjà pour « commité ». Je l'ai appliqué aux cinq verbes retirés : **9 lignes rougissent, dont 3 sont des fautes réelles** *(constats 17 et 18)*, et les 6 autres sont des faux positifs que **trois mots de plus dans `GONE`** — `s'appelait`, `pouvait`, `partageaient` — et l'entrée `4.3.2` font disparaître. **Le trou est donc fermable à bon compte, et le fermer trouve des fautes.** Le point ne se clôt pas.

## Les deux aveux du compte rendu

| L'aveu | Ce que j'ai vérifié |
|---|---|
| `Docs/commandes/simulation.md` **vidé puis remis depuis une copie**, 254 lignes | ✅ **entier et cohérent.** 254 lignes comptées, `git diff` dit 95 insertions / 94 suppressions sur un fichier qui en a 254 — pas la signature d'un fichier tronqué. Relu en entier : les deux maquettes en caractères *(`:34`, `:45`, `:46`, `:54`)* portent les trois étiquettes neuves, la colonne « Dans la page » du tableau de correspondance *(`:114-124`)* est juste pour les onze lignes, et le bouton annoncé à `:123` est bien **« en faire un début de partie »**, celui de l'écran. **Aucune correction perdue, aucune périmée réintroduite** — sauf une phrase qui est antérieure à ce lot : constat 20 |
| `dated()` laisse passer cinq lignes, réglage inchangé | ⚠️ **partiellement vrai** : le réglage est bien celui de la 4.3.1, le motif du durcissement se vérifie, mais un durcissement moins cher existe et il reste des fautes dessous. Voir ci-dessus |

## Les décisions de l'utilisateur du 2026-12-04

| Où | Ses mots | Jugement |
|---|---|---|
| story §C | *« laisse comme ça »* | ✅ **exacts, datés, rien d'autre ne lui est attribué dans la section.** La question qui lui est posée est écrite avant la citation |
| story §D | *« fais ca maintenant, pourquoi une autre story !!! »* | ✅ exacts, datés, et la suite est écrite comme une conséquence, pas comme une parole de lui |

❌ **Mais une troisième phrase lui est attribuée ailleurs, et ce n'est pas une des deux** — constat 19.

## Les critères de fin

| Critère | Tenu ? | Preuve |
|---|---|---|
| 1 · le `grep`, trois sortes de lignes | ✅ **pour ce qu'il dit** | 19 lignes, vérifiées une par une. Mais il ne voit pas où sont les fautes — voir plus haut |
| 2 · les trois étiquettes, et un test les épingle | ✅ | `screen.test.tsx:263`, `:387`, `:638` par `getByRole('button', { name: … })`, plus `:640` pour « enregistrer ce début de partie » et `:418` pour « tapez une ligne start-game ». ⚠️ Le **dialogue** de la partie, lui, n'est épinglé par rien — constat 21 |
| 3 · les sept commandes au vert | ✅ | voir les mesures |
| 4 · la recette au clic | ⚠️ non reproduite par moi | je n'ouvre pas de serveur de développement. Le récit du compte rendu est cohérent avec le code lu, et la base est propre |
| **la dette de la 4.3.1 — 56, 60, 63** | ✅ **les trois, et bien** | **56** : `Docs/moteur/simulation.md:131` dit maintenant *« Pas `payload-1` — rien ne l'interdit, c'est à vous de bien nommer »*, avec sa date et le seul refus qui existe. **Mesuré moi-même** : `save-position payload-1` répond *« saved the start of a match called payload-1 »*, et `A_TYPED_NAME` est `/^[a-z0-9][a-z0-9-]*$/`, qui accepte un chiffre. `:94`, `:96` et `:100` sont repris, et la citation du 2026-10-21 garde le mot « commitée » avec l'explication de sa date. **60** : la règle porte un tableau des trois détours et dit lequel est écrit — confronté à `home.ts`, juste. **63** : récrit en anglais clair, sujet-verbe-complément, la citation de l'utilisateur intacte |

## Constats de la passe 2

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 16 | 🔴 bloquant | `Docs/commandes/base.md:9` · `:10` · `Docs/commandes/README.md:42` · `Docs/commandes/test.md:16` · `Docs/commandes/match.md:420` · `Docs/commandes/simulation.md:213` · `.claude/rules/build-test-dev-commands.md:22` · `:23` · `:34` | **`npm run db:start-game` est écrit dix fois, et ce script n'existe pas.** Le `package.json` porte `db:start`, `db:stop`, `db:reset`, `db:test` — vérifié. C'est **exactement la faute du bloquant 1**, un mot remplacé là où ce n'était pas un verbe, et le compte rendu affirmait l'avoir balayée. Deux endroits la rendent coûteuse : `Docs/commandes/README.md:42` est **l'index des commandes**, que la règle du dépôt oblige à tenir à jour — il documente maintenant une commande fausse et plus aucune vraie pour démarrer la base ; et `.claude/rules/build-test-dev-commands.md:34` est **la consigne à suivre avant `npm test`**. ⚠️ **Aucun motif du garde-fou ne peut la voir** : il n'y a pas de dos d'accent devant `start` | Un agent ou l'utilisateur qui suit la règle lance une commande inexistante et ne sait pas démarrer sa base. Et une règle du dépôt est enfreinte : la commande documentée n'est pas la commande |
| 17 | 🔴 bloquant | `.claude/rules/build-test-dev-commands.md:20` | **La ligne de référence de `npm run match` dit encore de taper `start "<position>"`** — un verbe refusé —, à côté de `start-game-from <nom>`, qui est renommé. La même ligne est juste pour les cinq autres verbes. ⚠️ **Et le garde-fou l'exempte** : la ligne porte *(2026-10-27)*, qui date `delete-position`, et `2026-` est dans `GONE`. Mesuré : le motif `` /`start(?![\w?-])/ `` **touche bien cette ligne** ; c'est `dated()` qui l'écarte | C'est le fichier qu'un agent lit en premier, et la ligne qu'il recopie pour jouer. Le trou que le compte rendu déclare « laisse passer une ligne au présent » ne cache pas un détail : il cache la consigne |
| 18 | 🟠 majeur | `packages/simulation/src/notes.ts:87` · `saved-match.ts:1285` · `verbs.ts:94` · `apps/web/lib/simulation.ts:437` | **Quatre des « 86 lignes » nomment toujours un verbe retiré au présent**, et la première est **celle que la passe 1 citait mot pour mot** *(constat 9 : « `notes.ts:87` *« — `rename`, et le »* »)*, pendant que sa voisine `:83` a bien été reprise. Le compte rendu écrit *« toutes reprises »*. `saved-match.ts:1285` dit *« à qui vient de taper `delete` »* ; `simulation.ts:437` dit *« le compte que `delete` imprime »* ; `verbs.ts:94` dit *« `delete` est déjà pris par la partie, et il se tape après l'identifiant : `<match> delete-game` »* — **la phrase se contredit en deux lignes** : plus rien ne s'appelle `delete`, et l'explication du nom long de `delete-position` ne tient plus. Les quatre sont cachées par la fenêtre de `dated()` | Une affirmation du compte rendu qui ne se vérifie pas, sur le constat même que la passe 1 avait détaillé. Et ces phrases sont ce qu'un développeur lit pour savoir quoi taper |
| 19 | 🟠 majeur | `packages/simulation/src/verbs.ts:51-53` | **Une phrase est attribuée à l'utilisateur, datée du 2026-12-04, qu'il n'a pas dite** : *« L'utilisateur a tranché le 2026-12-04 : « tout verbe dit sur quoi il porte, sans exception ». »* Ses deux phrases de ce jour-là sont *« laisse comme ça »* et *« fais ca maintenant, pourquoi une autre story !!! »* ; celle-ci est **l'intitulé d'une option** que le compte rendu décrit lui-même comme telle, et **la story l'a désavouée à la passe 1** — son §C écrit *« La première version de cette décision disait… »*. Le code affirme donc comme parole de l'utilisateur ce que la story déclare retiré. ⚠️ Et `verbs.ts:78` coupe une autre citation : *« les nuances sont importantes »* là où la story écrit *« les nuances sont importantes et ça t'échappe complètement »* | `story-workflow.md` : *« une attribution invérifiable vaut une attribution fausse »*, et le code **renvoie** à une décision, il ne la porte pas. Un relecteur qui ne lit que le code croit à une décision que la story a retirée |
| 20 | 🟠 majeur | la story, §C *(« Les décisions de l'utilisateur »)* | **La frontière récrite est fausse pour cinq verbes sur seize.** Elle dit : *« un verbe qui s'écrit **en premier**, sans identifiant de partie devant lui, doit nommer son objet »*, et justifie les autres par *« Les dix autres se tapent **après** l'identifiant, qui l'a déjà nommé »*. Or `--from`, `next`, `back`, `end` et le `show` du rejeu portent **`needsMatch: false`** *(`verbs.ts:345-399`)* et se tapent **seuls** : `npm run replay -- --scope local next` *(`Docs/commandes/replay.md:29`)*. Aucun ne nomme son objet, et **aucun ne se tape après un identifiant**. ⚠️ Et la parenthèse qui énumère *« les dix verbes restants »* en nomme **huit**. La passe 1 demandait d'adoucir la promesse ; la version récrite en pose une autre, vérifiable et fausse | C'est la faute *« une promesse plus forte que la preuve »* reprise par l'autre bout, et dans la section que l'utilisateur vient de trancher. Son *« laisse comme ça »* reste valable ; c'est la règle écrite autour qui ne décrit pas le dépôt |
| 21 | 🟠 majeur | `Docs/commandes/match.md:104` · `:223` · `:578` · `:584` · `Docs/moteur/simulation.md:236` | **Cinq lignes citent une sortie de terminal que le programme n'imprime pas.** Elles écrivent `to start-game again from here:` et `start-game again with:` ; le code imprime `to start again from here:` *(`saved-match.ts:688`)* et `start again with: …` *(`:1401`)*, et deux tests l'épinglent *(`saved-match.test.ts:346`, `:1351`)*. `match.md:584` va plus loin : il **nomme la ligne** — *« La ligne **`to start-game again from here:`** écrit les pièces… »* —, donc il apprend au lecteur un repère qui n'existe pas. C'est la faute du constat 5 de la passe 1, à l'identique : une phrase anglaise abîmée par le remplacement, dans une citation de sortie | La règle du dépôt veut que chaque sortie montrée soit recopiée d'un vrai terminal. Cinq ne le sont plus, et aucun test ne lit ces lignes |
| 22 | 🟡 mineur | `apps/web/components/simulation/matches.tsx:250` | **La correction du constat 12 n'est tenue par rien.** J'ai remis *« Supprimer « x » ? »* à la place de *« Supprimer la partie « x » ? »* → **102 tests, 0 échec**. Son jumeau de la section 1 est épinglé, lui *(`screen.test.tsx:316`)*. Fichier remis, `diff -q` muet | Le dépôt exige qu'une règle neuve soit tenue par un test. Celle-ci repartira au prochain remplacement |
| 23 | 🟡 mineur | `supabase/migrations/20261129120000_match.sql` · `supabase/tests/match.test.sql` | **Les six commentaires SQL du constat 10 sont bien repris** — vérifié ligne par ligne —, **mais rien ne les garde** : le garde-fou ne lit que les `.ts`/`.tsx` et onze pages de `.md`. Mesuré plus haut : un ancien verbe ajouté à un fichier non lu ne fait rougir personne. ⚠️ Et `match.sql:344` écrit `` `update` ET `delete` `` en minuscules, là où ce lot vient d'imposer les capitales — `en UPDATE et en DELETE` — pour qu'on ne les confonde pas avec des verbes | La convention posée au bloquant 1 n'est appliquée qu'à moitié, et la moitié non appliquée est celle qui n'est pas mesurée |
| 24 | 🟡 mineur | `Docs/commandes/simulation.md:99` | *« **« en faire un début de partie »** écrit la position de cette partie **dans le dépôt** »* — un début de partie est une **ligne de `match_start`** depuis la 4.3, et le même fichier le dit correctement ailleurs. La phrase est antérieure à ce lot, mais le lot a récrit 95 lignes de ce fichier et la laisse | C'est la famille exacte de la dette de la 4.3.1 — une prose qui décrit en fichiers ce qui vit en base — dans la page que le lot vient de reprendre |
| 25 | 🟡 mineur | `apps/web/lib/simulation-line.ts:88-91` | Le récit du défaut du 2026-10-25 montre maintenant `start-game "a1:… e8:…"` arrivant *« en **trois** mots : `start`, la première pièce, puis la seconde »*. Avec `start-game` tapé, le premier mot est `start-game` : l'exemple a été renommé et son résultat non, donc le récit ne se tient plus | Une explication qui ne s'accorde plus avec son exemple. Petit, mais c'est le fichier qui explique pourquoi les guillemets existent |

### Gravité, en nombres — passe 2

| 🔴 bloquant | 🟠 majeur | 🟡 mineur |
|---|---|---|
| 2 | 4 | 4 |

## Ce qui est bien fait

- **Les deux garde-fous neufs sont de la bonne forme, et leurs réglages sont mesurés et non supposés.** Le contre-exemple du motif fermé se reproduit au test près — 33 verts —, et chacune des deux fautes réelles remises donne **1 rouge nommément**. La liste `RETIRED` du mémo plutôt qu'un motif « tout mot qui ressemble à un verbe » est le bon arbitrage, et sa raison est écrite avec sa mesure.
- **Les 25 tests de plus ne sont pas du remplissage** : ce sont 25 cas paramétrés de deux vérifications réelles, comptés nom par nom.
- **La dette de la 4.3.1 est soldée sérieusement.** Le constat 56 a été mesuré avant d'être récrit, et j'ai refait la mesure moi-même contre la vraie base : `save-position payload-1` est accepté, la phrase le dit maintenant, et elle nomme le seul refus qui existe.
- **Les trois étiquettes, le dialogue du début de partie, le bouton d'envoi et la phrase de la section 1 sont justes en français**, et chacun nomme son objet. La phrase que la décision A existe pour tuer a bien disparu : *« Ouvrez une partie en cours et cliquez « en faire un début de partie ». »*
- **Les deux désambiguïsations par l'écriture** — `Note.match` / `Note.start`, et `UPDATE` / `DELETE` en capitales — sont la bonne réponse au bloquant 1 : elles lèvent le doute **dans le texte**, pas dans le contexte, et le garde-fou les connaît.
- **Le compte rendu dit la faute qu'il a commise en corrigeant** *(le fichier vidé par `open(p,'w')`)* au lieu de la taire, et le fichier est effectivement entier.

## Ce que je recommande

1. **Rendre `npm run db:start` à ses dix lignes** *(constat 16)*, et poser dessus la seule mesure qui l'empêche de revenir : un test qui confronte **chaque `npm run <x>` écrit dans `Docs/commandes/` et dans les règles** aux clés de `scripts` du `package.json`. C'est la forme du garde-fou qui existe déjà, appliquée aux commandes plutôt qu'aux chemins.
2. **Corriger `.claude/rules/build-test-dev-commands.md:20`** en `start-game "<position>"` *(constat 17)*, puis **fermer le trou de `dated()` par les phrases** — `offendersInPhrases` est déjà écrit, il suffit de lui passer les cinq verbes, plus `s'appelait`, `pouvait`, `partageaient` et `4.3.2` dans `GONE`. Mesuré : il trouve alors les quatre lignes du constat 18, et six faux positifs que ces quatre mots effacent.
3. **Reprendre les quatre lignes du constat 18**, dont `notes.ts:87`, que la passe 1 citait, et **dire dans le compte rendu que « toutes reprises » était faux** — une affirmation corrigée coûte moins cher qu'une affirmation défendue.
4. **Récrire la frontière de la story §C** *(constat 20)* pour qu'elle décrive le dépôt : ce sont les verbes de `npm run match` qui créent une partie qui nomment leur objet, et les cinq verbes du rejeu n'en nomment aucun tout en se tapant seuls. Corriger aussi « dix verbes » suivi de huit noms. **Le `« laisse comme ça »` de l'utilisateur n'est pas en cause** : c'est la règle écrite autour qui est fausse.
5. **Retirer de `verbs.ts:51-53` la phrase attribuée à l'utilisateur** *(constat 19)* et la remplacer par un renvoi à la story, comme la règle l'exige ; et rendre à la citation de `:78` sa fin.
6. **Reprendre les cinq sorties de terminal du constat 21**, en les recopiant d'un vrai terminal.
7. **Épingler le dialogue de suppression d'une partie** *(constat 22)*, puis traiter les constats 23, 24, 25.

---

*Notes de méthode — passe 2.* **Rien corrigé** dans le dépôt : je n'ai écrit que ce fichier, et j'ai ajouté cette section sans toucher à la passe 1. **Rien stagé, rien commité, aucun statut touché.** Jamais `--scope prod`, jamais `db:reset`, aucun serveur de développement. **Sept fichiers cassés pour mesurer** — `packages/simulation/src/verbs.ts`, `scripts/documented-paths.test.ts`, `Docs/commandes/match.md`, `Docs/PRD.md`, `Docs/commandes/show-board.md`, `packages/simulation/src/match-store.ts`, `apps/web/components/simulation/matches.tsx` — tous remis depuis une copie prise avant, et `diff -q` est muet sur les sept. Le durcissement de `dated()` a été essayé **hors du dépôt**, dans un script qui rejoue la logique du garde-fou en lecture seule. **J'ai créé une partie et un début de partie** pour mesurer le constat 56 — `01a2415c-6209-709b-9780-9dccdaa8c671` et `payload-1` — et **je les ai effacés** : `public.match` en `local` ne porte plus que `01a24105-ca05-7a6f-bb2a-cce01c90024b`, celle de l'utilisateur, que je n'ai pas touchée, et `public.match_start` en `local` ne porte que les deux débuts livrés avec le jeu. Le signet du rejeu n'a pas bougé : j'ai travaillé sous `CARD_SIMULATION`. Les seules phrases que j'attribue à l'utilisateur sont les deux de la story, §C et §D.

---

# Passe 3 — relue le 2026-12-04

## Statut : 🔨 **EN COURS** — relecture rendue, défauts à traiter

## Verdict : ❌ NON CONFORME

**Les 25 défauts des passes 1 et 2 sont tous traités, et bien** : j'ai vérifié chacun dans le code, remesuré les sept commandes au chiffre près, et les 12 tests de plus sont exactement les 12 cas des garde-fous neufs. Mais **le garde-fou qui est censé tenir le critère de fin a été élargi jusqu'à laisser passer la faute même de la passe 2** — j'ai remis `npm run db:start-game` dans l'index des commandes avec `*(4.3.2)*` au bout de la ligne : **0 test rouge** —, et **la frontière de la décision C, fausse deux fois dans la story, est fausse une troisième fois dans le code**, à soixante lignes des cinq verbes qui la démentent.

## Les mesures — toutes relancées par moi

Base locale démarrée, `.env.local` en place, aucun `--scope prod`.

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(`--reporter=json`, `assertionResults`)* | **82 fichiers · 2673 tests · 0 échec** | identique |
| `npm run coverage` | **100 %** — 4381/4381 · 3036/3036 · 782/782 · 3713/3713 | identique |
| `npm run typecheck` | 0 erreur | identique |
| `npm run typecheck:engine` | 0 erreur | identique |
| `npm run lint` | 0 erreur, 0 avertissement | identique |
| `npm run check-cards` | `no problem in 38 cards` | identique |
| `npm run db:test` | `Files=1, Tests=89` · **Result: PASS** | identique |

**Les 12 tests de plus tiennent quelque chose, et je les ai comptés nom par nom** en comparant le rapport JSON de la passe 2 à celui d'aujourd'hui. Ce sont exactement : **1** « reads the SQL of the database », **5** « names no retired verb in the SQL either », **1** « writes no npm script that does not exist », **5** « does not hide a retired verb by wrapping the date over two lines ». Aucun remplissage. *(Sept autres noms ont changé — les titres paramétrés par `GONE`, qui porte six mots de plus ; ce ne sont pas des tests neufs.)*

## Les deux choses que la session de code demandait de contester

### 1 · Les mots ajoutés à `GONE` — l'élargissement est réel, et il rouvre le bloquant 16

Elle écrivait : *« Un numéro de story qui date une phrase est un élargissement réel […] ça mérite d'être contesté si ça vous paraît trop large. »* Je l'ai pris au mot et mesuré, au lieu de juger sur l'allure.

**L'essai décisif, c'est la faute de la passe 2, remise avec un numéro de story au bout :**

| Ce que j'ai écrit, et où | Rouges |
|---|---|
| `Docs/commandes/README.md:42` → `` | **`npm run db:start-game`** | démarrer la base locale… *(4.3.2)* | `` | **0 sur 45** |
| la **même ligne, sans** `*(4.3.2)*` *(témoin)* | **1, nommément** — *« writes no npm script that does not exist »* |
| `match-store.ts`, en tête → `` /** Toute commande sauf `start` et `start-from` nomme sa partie *(4.3.2)*. */ `` | **0 sur 45** |
| la **même phrase, sans** `*(4.3.2)*` *(témoin)* | **4, nommément** — les deux `start-from` et les deux `` `start `` |

**Donc le garde-fou qui, d'après la story, « tient ce critère maintenant » ne tient plus rien là où la story travaille.** `*(4.3.2)*` est la forme d'annotation la plus courante du dépôt : 82 lignes de code et 30 lignes des onze pages en portent une aujourd'hui.

**Et la surface exacte de l'élargissement, mesurée** *(un script en lecture seule hors du dépôt, qui rejoue la logique du garde-fou)* :

| Ce que les deux numéros de story exemptent **à eux seuls** | Combien |
|---|---|
| lignes des onze pages *(garde-fous `PATHS`, verbes, SQL, scripts npm — tous filtrent sur la **ligne**)* | **11** |
| lignes de code | **64** |
| lignes de code couvertes par leur fenêtre `dated()` de ±2 | **294** |

**Et il existe un réglage bien plus étroit, qui garde les faux positifs écartés.** Mesuré, pas supposé :

| Ce que j'ai retiré de `GONE` | Ce que ça donne |
|---|---|
| `4.3.1` · `s'appelait` · `disait` | **0 offenseur** — ces trois mots n'exemptent **aucune** phrase qui en ait besoin, et j'ai aussi retiré les trois du fichier et relancé le test : **45 tests, 0 échec** |
| `4.3.2` en plus | **3 rouges**, et **une seule ligne chacun** : `verbs.ts:48`, `⚠️ **`start-game`, et non `start`** *(4.3.2)*.` Elle s'exempte en une réécriture — `jusqu` est **déjà** dans `GONE` |
| `partageaient` · `disaient` | chacun est nécessaire à **exactement une** phrase d'histoire réelle *(`match-command.test.ts:505`, `verbs.test.ts:264`)* — ceux-là sont justifiés |

**Trois des six mots ajoutés ne servent à rien et coûtent 294 lignes de couverture.** Le compte rendu les justifie en bloc — *« les quatre faux positifs sont effacés par quatre mots dans `GONE` »* — là où **une seule phrase du dépôt** avait besoin de l'un des deux numéros de story.

### 2 · La frontière de la décision C — juste dans la story, fausse dans le code

**Les quinze verbes, recomptés à la source** *(`npx tsx` sur `MATCH_VERBS` et `REPLAY_VERBS`, pas de mémoire)* :

| Famille | Nombre | `needsMatch: false` |
|---|---|---|
| `MATCH_VERBS` | **10** | `start-game` · `start-game-from` · `delete-position` |
| `REPLAY_VERBS` | **5** | les cinq — `--from <match>` · `next` · `back` · `end` · `show` |
| `VERBS` | **15** | — |

**Le chiffre de la story est juste** : 15, dix et cinq. *(Les deux passes précédentes disaient « seize » ; `at` n'est pas un verbe, c'est le paramètre `AT_A_MOVE`.)*

**Et la règle de la story est vraie**, vérifiée verbe par verbe : les **trois** verbes de `match` qui s'écrivent en tête de ligne — les seuls à porter `needsMatch: false` — nomment tous leur objet. Aucun contre-exemple.

⛔ **Mais le code énonce une autre règle, et c'est celle que la passe 2 a mesurée fausse.** `verbs.ts:51-53` :

> *« Un verbe qui s'écrit en premier, sans identifiant de partie devant lui, doit nommer son objet »*

**Sans le « dans `npm run match` ».** Les cinq verbes du rejeu s'écrivent en premier, ne portent aucun identifiant de partie devant eux, et ne nomment aucun objet — et ils sont déclarés **soixante lignes plus bas, dans le même fichier**. C'est le constat 20 déplacé de la story vers le code.

## Les 25 défauts des passes 1 et 2 — vérifiés un par un

| # | Tenu ? | Ce que j'ai vérifié, et avec quoi |
|---|---|---|
| **1** · les 4 phrases du glossaire | ✅ | `language.md:190` `on delete cascade` · `:191` `Note.match`/`Note.start` · `:195` `en UPDATE et en DELETE` · `:520` `newMatch(board, rules, start)` |
| **2** · le mémo au joueur | ✅ **et tenu** | remis `start-from` en dur dans le `does` de `save-position` → **1 rouge nommément** *« the prose of the memo names no verb that was retired: "save-position" »*, sur 58 |
| **3** · le critère n° 1 | ✅ **pour ce qu'il dit** | voir ci-dessous |
| **4** · `Docs/commandes/simulation.md` | ✅ | les trois lignes, le nom du bouton, les deux maquettes |
| **5** · la citation de `match.md` | ✅ | `delete it`, et plus de `rename le mat du PRD` |
| **6** · « tapez une ligne start » | ✅ | `start-game`, et le test suit |
| **7** · « Sauvegardez une partie en cours » | ✅ | *« Ouvrez une partie en cours et cliquez… »* |
| **8** · `saved-match.test.ts` | ✅ | la phrase entière est épinglée |
| **9** · les 86 docblocks | ✅ | plus aucun verbe retiré dans les 224 fichiers, ni sur une ligne ni sur une phrase — **sous réserve du constat 26** |
| **10** · les 6 commentaires SQL | ✅ | repris, **et gardés** — voir 23 |
| **11** · le garde-fou élargi | ✅ **puis trop** | voir le constat 26 |
| **12** · le dialogue de la partie | ✅ | *« Supprimer la partie « x » ? »* |
| **13** · le bouton d'envoi | ✅ | *« enregistrer ce début de partie »* |
| **14 · 20** · la décision C | ⚠️ **juste dans la story, fausse dans le code** | constat 27 |
| **15** · la dette de la 4.3.1 | ✅ | les 56, 60 et 63, vérifiés à la passe 2 |
| **16** · les dix `db:start-game` | ✅ **mais le garde-fou ne tient plus** | **aucun `db:start-game` nulle part** hors archives et hors du docblock du garde-fou lui-même ; les neuf lignes des six fichiers disent `db:start`, et `package.json` porte bien `db:start`. **Et j'ai cherché ce que le garde-fou ne voit pas** : les `npm run <x>` de **tous** les `.md` du dépôt hors archives, confrontés aux 18 clés de `scripts` → **2 seuls écarts, les deux `npm run db:seed`, tous deux dans des pages lues et tous deux légitimement datés**. Le garde-fou voit un bloc de code comme de la prose *(mesuré : 2 offenseurs trouvés dans un bloc ```bash)*. Son seul trou réel est `GONE` — constat 26 |
| **17** · `build-test-dev-commands.md:20` | ✅ | la ligne dit `start-game "<position>"`, `start-game-from`, `rename-game`, `save-position`, `delete-game`, `delete-position` — les six justes |
| **18** · les 4 lignes au présent | ✅ **les quatre** | `notes.ts:84` et `:88` *(c'est bien **`notes.ts:87`**, la ligne citée par la passe 1 puis restée fausse à la passe 2, qui dit maintenant `rename-game`)* · `saved-match.ts:1285` `delete-game` · `verbs.ts:94` récrit, il ne se contredit plus · `apps/web/lib/simulation.ts:437` `delete-game` |
| **19** · la phrase attribuée | ✅ **supprimée, pas atténuée** | `verbs.ts:48-53` ne porte plus aucune décision : il **renvoie** à `STORY-4.3.2 §« Les décisions de l'utilisateur »`. **Une seule attribution reste dans tout le code** *(grep sur `2026-12-04` + `utilisateur`)*, `verbs.ts:78`, et **elle est exacte** : je l'ai confrontée mot pour mot à la ligne 17 de la story — c'est la fin entière de la phrase de l'utilisateur, *« et ça t'échappe complètement »* comprise |
| **21** · les 5 sorties de terminal | ✅ | les cinq disent `to start again from here:` / `start again with:`, ce que `saved-match.ts:688` et `:1401` impriment, et ce que `saved-match.test.ts:346` et `:1351` épinglent |
| **22** · le dialogue épinglé | ✅ **et mesuré** | remis *« Supprimer « x » ? »* → **1 rouge nommément** *« the list of matches asks before deleting, naming the match and how far it was played »*, sur 102 |
| **23** · le SQL gardé | ✅ **et mesuré** | ajouté `c'est lui qu'on tape après start-from` dans la migration → **1 rouge nommément** *« names no retired verb in the SQL either: start-from »*. Et `match.sql:344` écrit `UPDATE ET DELETE` en capitales, avec sa raison |
| **24** · `simulation.md:99` | ✅ | dit maintenant *« écrit la position de cette partie **en base**, dans `match_start` »*. ⚠️ **Mais le compte rendu numérote mal** — constat 32 |
| **25** · `simulation-line.ts` | ✅ | *« en **trois** mots : le verbe, la première pièce, puis la seconde »* — se tient quel que soit le nom du verbe |

### Le critère de fin n° 1 — recompté

Le `grep` de la story rend **256** lignes, dont 238 dans `implementation-artifacts/` et `planning-artifacts/`, donc **18 hors archives** — le chiffre annoncé. **Je les ai classées une par une, et aucune n'est une faute** : **7** déclarations de garde-fou *(les six de `documented-paths.test.ts`, la liste `RETIRED` de `verbs.test.ts:287`)*, **8** phrases d'histoire au passé ou datées, **3** mots qui ne sont pas des verbes *(le `'delete'` de Legend State, les deux du constructeur de requêtes SQL)*.

⚠️ **La session de code reconnaît que sa ventilation précédente était fausse : c'est exact et je le confirme.** Mais elle écrit aussi, du trou de ce `grep` : *« C'est écrit dans la story »*. **Ce n'est pas écrit dans la story** — constat 31.

## Son aveu de tête — vérifié

> *« les 86 lignes, toutes reprises » — il en restait quatre, dont `notes.ts:87` »*

✅ **Exact, complet, et pas minimisant.** Il nomme les quatre lignes, dit que la passe 1 citait la première mot pour mot, dit pourquoi son garde-fou ne pouvait pas le contredire — *« Les quatre vivaient sous la fenêtre de `dated()` […] et je n'ai pas vérifié autrement »* —, et renvoie la leçon à la réparation plutôt qu'à sa parole. C'est la bonne forme.

## Constats de la passe 3

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 26 | 🔴 bloquant | `scripts/documented-paths.test.ts:120-131` *(la liste `GONE`)* | **Le garde-fou a été élargi jusqu'à laisser passer la faute de la passe 2.** `4.3.1` et `4.3.2` sont des sous-chaînes de `GONE`, et `GONE` exempte **la ligne** pour quatre des cinq vérifications *(chemins, verbes, SQL, scripts npm)* et **la phrase** pour la cinquième. **Mesuré** : `npm run db:start-game` remis dans l'index des commandes avec `*(4.3.2)*` → **0 rouge sur 45** ; sans le numéro → **1 rouge nommément**. Et une phrase au présent nommant deux verbes retirés, dans `match-store.ts`, avec `*(4.3.2)*` → **0 rouge** ; sans → **4 rouges**. Surface exemptée **par ces deux mots seuls** : 11 lignes des onze pages, 64 lignes de code, **294** avec la fenêtre `dated()`. ⚠️ **Et un réglage plus étroit existe, mesuré** : retirer `4.3.1`, `s'appelait` et `disait` du fichier laisse **45 tests, 0 échec** — ces trois mots n'exemptent aucune phrase qui en ait besoin ; retirer `4.3.2` aussi donne **3 rouges, une seule ligne chacun**, `verbs.ts:48`, qui s'exempte en se récrivant puisque `jusqu` est déjà dans `GONE`. `partageaient` et `disaient`, eux, sont justifiés : un vrai usage chacun | La story écrit *« **C'est le garde-fou qui tient ce critère maintenant**, pas le `grep` »*. Il ne le tient pas là où la 4.3.2 travaille : la forme `*(4.3.2)*` est celle que le dépôt emploie partout pour annoter une ligne neuve. C'est **exactement le trou que la 4.3.1 a mis trois passes à fermer**, rouvert par le mot censé le fermer |
| 27 | 🟠 majeur | `packages/simulation/src/verbs.ts:51-53` | **La frontière de la décision C est fausse une troisième fois, et maintenant dans le code.** Le docblock dit *« Un verbe qui s'écrit en premier, sans identifiant de partie devant lui, doit nommer son objet »* — **sans le « dans `npm run match` »** qui est tout ce qui la rend vraie. Les cinq verbes du rejeu portent `needsMatch: false`, s'écrivent seuls, ne nomment aucun objet, et sont déclarés **dans le même fichier, soixante lignes plus bas** *(`REPLAY_VERBS`, vérifié à l'exécution)*. La story, elle, est juste : son §C porte la restriction | La passe 1 a fait récrire cette frontière, la passe 2 l'a mesurée fausse et fait récrire encore — et la version fausse a survécu dans le fichier que la story renomme. `story-workflow.md` veut que le code **renvoie** à la décision ; ici il renvoie **et** énonce, et ce qu'il énonce est faux |
| 28 | 🟠 majeur | `packages/simulation/src/verbs.test.ts` | **Rien ne tient la décision C.** `grep -rn needsMatch` sur tous les fichiers de test du dépôt rend **une seule ligne**, `verbs.test.ts:137`, et elle filtre sur `needsMatch === true` — l'inverse de la règle. Aucun test n'affirme que chaque verbe de `MATCH_VERBS` à `needsMatch: false` nomme son objet. Une quatrième version de cette phrase sera donc jugée à l'œil, comme les trois premières | C'est la règle de la story, reposée à l'utilisateur et tranchée par lui. Le dépôt exige qu'une règle neuve soit tenue par un test, et celle-ci — trois fois fausse — ne l'est par rien. Trois lignes suffiraient : `for (const verb of MATCH_VERBS.filter((v) => !v.needsMatch)) expect(verb.words).toMatch(/-game|-position/)` |
| 29 | 🟡 mineur | `scripts/documented-paths.test.ts:69-131` | **Rien ne tient `GONE` non plus.** Aucun test n'affirme qu'un mot de cette liste est **nécessaire**. Mesuré : j'en ai retiré trois et relancé → **0 échec**. Une liste d'exemptions qui ne peut que grossir finit par exempter tout, et c'est ce qui vient d'arriver | Le garde-fou se dérègle en silence. Un test qui, pour chaque mot de `GONE`, vérifie que le retirer fait rougir au moins une chose, aurait refusé `4.3.1`, `s'appelait` et `disait` le jour où ils ont été écrits |
| 30 | 🟡 mineur | la story `:123` · le compte rendu `:124` et `:220` · `documented-paths.test.ts:494` | **Trois chiffres différents pour un seul compte, dans une seule story.** La story dit *« les **227** fichiers du dépôt »*, le compte rendu dit **227** à un endroit et **223** à un autre, le docblock du garde-fou dit **224**. **Le nombre réel est 224**, mesuré en rejouant `SOURCES`. Et aucun test ne le tient : le garde-fou n'affirme que `toBeGreaterThan(100)` | `build-test-dev-commands.md` : *« Les comptes se mesurent, ils ne se recomptent pas à la main. »* Un chiffre recopié quatre fois a divergé quatre fois |
| 31 | 🟡 mineur | le compte rendu `:214` | **Une affirmation du compte rendu qui ne se vérifie pas** : *« C'est écrit dans la story : le critère garde son `grep` parce qu'il attrape ce que les garde-fous laissent »*. La story ne dit **nulle part** que ce `grep` est aveugle en prose — ni « apostrophe », ni « ne voit pas », ni `db:start-game` n'y figurent *(grep fait)*. Son §« Critère de fin » dit seulement que le garde-fou tient le critère | C'est la famille *« une affirmation du compte rendu qu'il faut vérifier »*, pour la troisième passe de suite. Et ici elle porte sur le seul endroit où la story se sert du `grep` comme d'une preuve |
| 32 | 🟡 mineur | le compte rendu, § « Les quatre mineurs » de la passe 2 | **Le compte rendu numérote mal le constat 24.** Il l'intitule *« le trou de `dated()` »* — qui était la **recommandation 2** de la passe 2 — alors que le constat 24 était `Docs/commandes/simulation.md:99`, *« écrit la position de cette partie **dans le dépôt** »*. **Les deux sont traités**, j'ai vérifié les deux ; c'est la table qui trompe son lecteur | Un relecteur qui vérifie « constat 24 traité » lit la réponse à autre chose. Dans une boucle à trois passes, c'est la table de correspondance qui sert de fil |

### Gravité, en nombres — passe 3

| 🔴 bloquant | 🟠 majeur | 🟡 mineur |
|---|---|---|
| 1 | 2 | 4 |

## Ce qui est bien fait

- **Les 25 défauts des passes 1 et 2 sont traités, et aucun à la va-vite.** J'ai relu chaque ligne citée. Les deux qui avaient résisté — `notes.ts:87` et la frontière de la décision C — sont nommément reprises, et la première est juste.
- **Les sept mesures se reproduisent au chiffre près**, pour la troisième passe de suite : 82 fichiers, 2673 tests, les quatre nombres de couverture, 38 cartes, 89 tests de base.
- **Les 12 tests de plus sont exactement les 12 cas annoncés**, comptés nom par nom en comparant deux rapports JSON. Aucun remplissage.
- **Chacun des trois garde-fous donne 1 rouge nommément** quand on lui remet sa faute : le SQL, le mémo, le dialogue. Et le garde-fou des scripts npm donne 1 rouge nommément sur la faute de la passe 2 — **à condition que la ligne ne porte pas de numéro de story**.
- **Le garde-fou des scripts npm est de la bonne forme, et son champ suffit aujourd'hui.** Je l'ai contrôlé en dehors de sa liste : les `npm run <x>` de **tous** les `.md` du dépôt hors archives ne nomment que deux scripts inexistants, les deux `db:seed`, les deux dans des pages lues et les deux datés. Il voit aussi bien un bloc de code que de la prose.
- **Le dépôt est propre sur les cinq verbes.** Aucun `save-as`, aucun `start-from`, aucun `` `start ``/`` `delete ``/`` `rename `` au présent — ni dans les 224 fichiers de code, ni dans les onze pages, ni dans le SQL, **ni dans les `.md` que le garde-fou ne lit pas**, que j'ai fouillés à part.
- **L'aveu de tête du compte rendu est exact et complet**, et il tire la leçon du bon côté : la preuve est dans le durcissement, pas dans sa parole.
- **La citation qui reste dans le code est exacte**, confrontée mot pour mot à la story, fin comprise.

## Ce que je recommande

1. **Resserrer `GONE`** *(constat 26)* : retirer `4.3.1`, `s'appelait` et `disait` — mesuré, **0 rouge** —, puis récrire la seule phrase qui a besoin de `4.3.2`, `verbs.ts:48`, pour qu'elle se date elle-même *(`jusqu` est déjà dans la liste)*, et retirer `4.3.2`. Vérifier ensuite que la faute du bloquant 16, **annotée `*(4.3.2)*`**, rougit bien.
2. **Rendre à `verbs.ts:51-53` la règle que la story écrit** *(constat 27)* — avec le « dans `npm run match` » — ou lui faire ne rien énoncer du tout et se borner au renvoi.
3. **Tenir la décision C par un test** *(constat 28)* : chaque verbe de `MATCH_VERBS` à `needsMatch: false` nomme son objet. Puis casser la ligne et compter les rouges.
4. **Tenir `GONE` par un test de nécessité** *(constat 29)* : pour chaque mot, le retirer doit faire rougir au moins une vérification.
5. **Mesurer le compte des fichiers une fois et ne plus le recopier** *(constat 30)* — ou l'épingler dans le garde-fou à la place de `toBeGreaterThan(100)`.
6. **Corriger les deux affirmations du compte rendu** *(constats 31 et 32)* : ce que la story dit du `grep`, et la numérotation du constat 24.

## ⚠️ La boucle ne converge pas — et ce qu'il faudrait mettre sous garde-fou

**C'est la troisième passe, et les deux mêmes familles reviennent, chaque fois déguisées.**

| La famille | Passe 1 | Passe 2 | Passe 3 |
|---|---|---|---|
| **un mot récrit là où ce n'était pas un verbe, et rien ne le voit** | 4 phrases du glossaire, le mémo, 86 docblocks | 10 `db:start-game`, 4 docblocks, 5 sorties de terminal | **le garde-fou lui-même**, élargi jusqu'à ne plus voir la faute de la passe 2 |
| **une règle écrite plus forte que le dépôt** | *« sans exception »* | la frontière, fausse pour 5 verbes | **la même frontière, dans le code** |

**Ce qui se passe est net** : chaque passe répare les lignes nommées, puis élargit le garde-fou juste assez pour que ses propres phrases d'excuse passent — et l'élargissement rouvre le trou. Trois passes de plus donneront trois listes de plus.

**Pour en sortir, deux garde-fous, et ils ne portent pas sur les verbes :**

1. **Un test de nécessité sur chaque liste d'exemptions** — `GONE`, `NOT_A_VERB`, `IN_SQL`, `declares`. Retirer un élément doit faire rougir quelque chose, sinon il n'a rien à faire là. C'est le seul garde-fou qui regarde **le garde-fou**, et c'est précisément ce qui manque : les trois élargissements inutiles d'aujourd'hui auraient été refusés le jour où ils ont été écrits.
2. **Un test par règle que la story énonce**, lu sur les données du moteur et non sur la prose. La décision C est une affirmation sur `MATCH_VERBS` : elle se vérifie en trois lignes, et elle n'aurait pas pu être fausse trois fois.

Tant que les listes d'exemptions ne sont tenues par rien, **chaque passe de relecture produira son propre trou**, et la mesure qui prouve la réparation sera celle qui la défait.

---

*Notes de méthode — passe 3.* **Rien corrigé** dans le dépôt : je n'ai écrit que ce fichier, et j'ai ajouté cette section **sans toucher aux passes 1 et 2**. **Rien stagé, rien commité, aucun statut touché.** Jamais `--scope prod`, jamais `db:reset`, aucun serveur de développement. **Sept fichiers cassés pour mesurer** — `Docs/commandes/README.md`, `Docs/commandes/base.md`, `packages/simulation/src/match-store.ts`, `scripts/documented-paths.test.ts`, `supabase/migrations/20261129120000_match.sql`, `apps/web/components/simulation/matches.tsx`, `packages/simulation/src/verbs.ts` — tous remis depuis une copie prise avant, et **`diff -q` est muet sur les sept** ; `npm test` relancé après les restaurations rend **82 fichiers · 2673 tests · 0 échec**. Les essais de resserrement de `GONE` ont été faits **deux fois** : dans un script en lecture seule hors du dépôt, puis dans le fichier lui-même, remis ensuite. **Je n'ai créé aucune partie ni aucun début de partie** : en sortant, `public.match` en `local` porte la partie de l'utilisateur `01a24105-ca05-7a6f-bb2a-cce01c90024b`, que je n'ai pas touchée, plus la partie livrée `le mat du §11 du PRD`, et `public.match_start` en `local` porte les deux débuts livrés. Les seules phrases que j'attribue à l'utilisateur sont les deux de la story, §C et §D.

---

# Passe 4 — relue le 2026-12-04

## Statut : 🔨 **EN COURS** — relecture rendue, un défaut à traiter

## Verdict : ❌ NON CONFORME

**Les deux garde-fous structurels sont bien construits, et 31 des 32 défauts sont traités pour de vrai** : le test de nécessité rejoue le vrai garde-fou et non une copie, les trois listes amputées rougissent nommément, la décision C est enfin tenue sur les données avec un cas témoin qui prouve sa borne, et les sept mesures se reproduisent au chiffre près. **Mais le mécanisme de la boucle n'est pas fermé : il est déplacé.** Le test de nécessité a fermé la porte `*(4.3.2)*` et laisse grande ouverte la porte `*(2026-12-04)*` — et j'ai remis **le bloquant 17 de la passe 2, mot pour mot**, dans la ligne qu'un agent recopie avant de travailler : **0 rouge sur les 2689 tests du dépôt**.

## Les mesures — toutes relancées par moi

Base locale démarrée, `.env.local` en place, jamais `--scope prod`.

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(`--reporter=json`, `assertionResults`)* | **82 fichiers · 2689 tests · 0 échec** | identique |
| `npm run coverage` | **100 %** — 4381/4381 · 3036/3036 · 782/782 · 3713/3713 | identique |
| `npm run typecheck` | 0 erreur | identique |
| `npm run typecheck:engine` | 0 erreur | identique |
| `npm run lint` | 0 erreur, 0 avertissement | identique |
| `npm run check-cards` | `no problem in 38 cards` | identique |
| `npm run db:test` | `Files=1, Tests=89` · **Result: PASS** | identique |

**Les 16 tests de plus tiennent quelque chose, et je les ai comptés nom par nom** en comparant le rapport JSON de la passe 3 à celui d'aujourd'hui : **21 cas neufs** — les 13 mots de `GONE`, les 2 de `NOT_A_VERB`, les 2 de `DECLARES`, le témoin *« finds nothing to refuse with the lists as they are »*, et les 3 de la décision C — **moins 5 fusionnés**, soit +16. Aucun remplissage. *(Sept autres noms ont changé : les titres des tests de chemins, raccourcis depuis que `GONE` a maigri. Ce ne sont pas des tests neufs.)*

⚠️ **Mais les 5 cas fusionnés ne sont pas ceux que le compte rendu annonce** — constat 35.

## ⚖️ Le jugement des deux garde-fous structurels

### 1 · Le test de nécessité — bien construit, et il ne ferme pas le mécanisme

**Il rejoue le vrai garde-fou, et ce n'est pas une copie.** Vérifié en lisant : les huit vérifications sont des fonctions qui reçoivent `Allowances`, les tests réels les appellent avec `ALLOWED`, et `everyOffender(allowed)` appelle **les huit mêmes fonctions** avec une liste amputée. Aucune logique n'est dupliquée, et les huit vérifications qui lisent une exemption sont **toutes** dans `everyOffender` — j'ai confronté la liste à celle des `it(...)` un par un. C'est la bonne forme, et c'est exactement ce que le paramètre rapporte.

**Les trois essais demandés — trois rouges, chacun nommément :**

| Ce que j'ai remis | Rouges |
|---|---|
| un mot inutile dans `GONE` *(`'banane-inutile'`)* | **1, nommément** — *« needs the word that says a thing is gone: banane-inutile »* |
| un mot inutile dans `DECLARES` *(`'LISTE_INUTILE = ['`)* | **1, nommément** — *« needs the line that declares forbidden words: LISTE_INUTILE = [ »* |
| un motif dans `IN_SQL` *(`/on delete cascade/`)* | **1, nommément** — *« needs the word of Postgres: /on delete cascade/ »* |

**Et la mesure clé de la passe 3 se reproduit** : la faute de la passe 2 remise dans l'index des commandes, **annotée `*(4.3.2)*`**, donne bien **2 rouges nommément** — *« writes no npm script that does not exist »* et *« finds nothing to refuse… »*. Le bloquant 26 est traité.

⛔ **Et voici la faille, qui est la question que cette passe devait trancher.** La nécessité demande *« ce mot exempte-t-il au moins une ligne ? »*. Elle ne demande **jamais** *« est-il étroit ? »*. Un mot peut donc être **à la fois nécessaire à de la vraie histoire et assez large pour cacher une vraie faute** — et `2026-` est exactement ce mot.

| Ce que j'ai écrit, et où | Rouges |
|---|---|
| `Docs/commandes/README.md:42` → `npm run db:start-game`, **sans annotation** *(témoin)* | **2, nommément** |
| la même ligne, annotée `*(4.3.2)*` *(la mesure de la passe 3)* | **2, nommément** ✅ |
| la même ligne, annotée **`*(2026-12-04)*`** | **0 sur 58** ⛔ |

**Donc le durcissement a fermé la forme la plus rare et laissé la plus courante.** `2026-` exempte **133 lignes des onze pages et 436 lignes de code** — là où les deux numéros de story que la passe 3 a fait retirer en exemptaient 11 et 64. Et il est indéboulonnable par ce test : retiré de `GONE`, il donne **7 rouges**, donc il est « nécessaire » pour toujours.

**La cause est structurelle, et elle n'est pas dans le test de nécessité** : **une seule liste `GONE` sert cinq vérifications qui n'ont pas les mêmes besoins.** `2026-` est utile à la vérification des chemins et à celle des justifications ; il est **nuisible** dans celle des scripts npm et dans celle des verbes des pages. Le test ne peut pas exprimer *« ce mot est nécessaire ici, pas là »*, parce que les listes sont partagées — et le compte rendu défend ce couplage comme voulu *(§ « Ce que je demande au relecteur de regarder »)*. C'est lui qui laisse passer la faute.

### 2 · Le test par règle, lu sur les données — celui-là ferme bien

`packages/simulation/src/verbs.test.ts`, trois tests. **Reproduit et cassé :**

| Ce que j'ai cassé | Rouges |
|---|---|
| `DELETE_POSITION = 'erase'` *(la règle)* | **1, nommément** — *« a verb that opens a line of `match` names what it acts on › is the rule for every verb of match that opens a line »* |
| `NEXT = 'next-game'` *(la règle élargie au rejeu)* | **1, nommément** — *« … › is NOT the rule for the verbs of replay, which name nothing »* |

**Le cas témoin prouve vraiment la borne, et je l'ai éprouvé plutôt que jugé à l'œil.** Il porte **deux** assertions, et il faut les deux : `REPLAY_VERBS.every((v) => !v.needsMatch)` dit que les cinq verbes du rejeu **s'écrivent bien seuls** — donc que la version non bornée de la règle *devrait* s'appliquer à eux —, et `REPLAY_VERBS.filter(names)` dit qu'**aucun ne nomme son objet**. Ensemble, c'est le contre-exemple qui réfute la règle non bornée. Sans la première, le témoin deviendrait creux le jour où un verbe du rejeu prendrait un identifiant. Et la liste exacte est épinglée — `['start-game', 'start-game-from', 'delete-position']` —, donc un quatrième verbe sans objet ne peut pas se glisser dedans.

**Le docblock de `verbs.ts:51-56` porte la règle avec son « Dans `npm run match` »**, et il dit en plus **pourquoi** la borne existe et que les cinq verbes du rejeu ne nomment rien. Quatrième écriture, et la première qui soit vraie. Constat 27 traité.

## Les deux choses que le compte rendu demandait de contester

### 3 · Le prix du durcissement — il est bas, et c'est le problème

**Les trois phrases récrites se lisent bien et disent ce qu'elles disaient.** Les deux visibles — `verbs.ts:51` *« Il s'appelait `start` jusqu'à la 4.3.2 »* et `:79` *« Il s'appelait `save-as` jusqu'à la 4.3.2 »* — sont **meilleures** qu'avant : une phrase qui se date elle-même se comprend sans aller voir sa voisine, et c'est ce qu'on veut d'un commentaire. Sujet, verbe, complément.

**Est-ce que ce test se fera désactiver dans quinze jours ? Non — et pas pour une bonne raison.** Il ne se fera pas désactiver parce qu'il **ne serre presque rien** : `2026-` reste, il couvre 436 lignes de code, et toute phrase d'histoire peut continuer à se dater comme avant. La contrainte d'écriture réelle porte sur les seules phrases qui parlent d'un des cinq verbes **sans** porter de date. C'est tenable, et ça le restera. Mon avis de conception : **le durcissement est bon, il n'est pas allé au bout**, et le resserrer *davantage* ne coûterait rien non plus — je l'ai mesuré, voir le constat 33.

### 4 · `IN_SQL` vide — à supprimer

**Tranché : c'est du code mort, et le dépôt a pour habitude de le supprimer.** Le champ `inSql` traverse trois fonctions et `under([], …)` rend toujours `false` : il n'a **aucun effet mesurable**, et son `it.each` ne produit **aucun cas**. Le dépôt a retiré `timeOfMatchId` le 2026-11-30 pour exactement ça — personne ne l'appelait. Garder un paramètre « parce que la question se reposera » est la justification que la 4.3.1 a refusée ailleurs.

⚠️ **Mais je le classe mineur et je dis franchement ce que ça coûte : rien au jeu.** C'est trois lignes et un commentaire honnête, et le retirer ou le garder ne change aucun comportement. Si la session de code préfère l'écrire en dette déclarée, c'est défendable.

## Les 32 défauts des passes 1 à 3 — les sept de la passe 3, un par un

| # | Tenu ? | Ce que j'ai vérifié, et avec quoi |
|---|---|---|
| **26** · `GONE` trop large | ⚠️ **à moitié** | la liste est bien passée de 32 mots à **13** *(comptés)*, `IN_SQL` est **vide**, `DECLARES` a **2** mots. `4.3.1` et `4.3.2` sont partis, et la faute de la passe 2 annotée `*(4.3.2)*` donne **2 rouges**. ⛔ **Mais la même faute annotée `*(2026-12-04)*` donne 0** — constat 33 |
| **27** · la frontière dans le code | ✅ | `verbs.ts:51-56` porte « Dans `npm run match` », et dit pourquoi la borne existe |
| **28** · rien ne tenait la décision C | ✅ **et éprouvé** | trois tests sur `MATCH_VERBS` ; règle cassée → 1 rouge nommément ; témoin élargi → 1 rouge nommément |
| **29** · rien ne tenait `GONE` | ✅ **et éprouvé** | le test de nécessité porte sur les **quatre** listes ; trois essais, trois rouges nommément |
| **30** · trois chiffres pour un compte | ✅ **et éprouvé** | `expect(SOURCES).toHaveLength(224)` ; **224 mesuré** en rejouant la marche des dossiers, et un fichier `.ts` ajouté → **1 rouge nommément** *« reads every source file of the repository »*. Fichier retiré |
| **31** · *« c'est écrit dans la story »* | ✅ **corrigé, pas défendu** | la story le dit maintenant en toutes lettres, critère de fin n° 1 : *« ce `grep` est aveugle là où les fautes vivent […] il ne voit ni un `start` écrit en prose, ni un `npm run db:start-game` »*. Et le compte rendu `:215` porte sa correction datée au lieu de sa défense |
| **32** · la numérotation du constat 24 | ✅ | les deux lignes sont séparées : le constat 24 porte `simulation.md:99`, la `rec. 2` porte le trou de `dated()` |

**Les 25 défauts des passes 1 et 2** ont été vérifiés un par un à la passe 3, et j'ai recontrôlé les deux qui avaient résisté : `notes.ts` ne nomme plus aucun verbe retiré, et le critère de fin n° 2 est épinglé sur les étiquettes exactes.

### Le critère de fin n° 1 — recompté

Le `grep` de la story rend **261** lignes, dont 246 dans `implementation-artifacts/` et `planning-artifacts/`, donc **15 hors archives** — trois de moins qu'à la passe 3. **Je les ai classées une par une, et aucune n'est une faute** : **4** déclarations de garde-fou *(`verbs.test.ts:339`, `documented-paths.test.ts:101`, `:104`, `:105`)*, **8** phrases d'histoire au passé ou datées, **3** mots qui ne sont pas des verbes *(le `'delete'` de Legend State, les deux du constructeur de requêtes SQL)*. Les trois sortes que la story exige, et rien d'autre.

## Constats de la passe 4

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 33 | 🔴 bloquant | `scripts/documented-paths.test.ts:88` *(`'2026-'` dans `GONE`)* · `:305-314` *(`unknownScriptsIn`)* · `:291-302` *(`retiredIn`)* | **Le mécanisme de la boucle n'est pas fermé, il est déplacé — de `*(4.3.2)*` vers `*(2026-12-04)*`.** Le test de nécessité ne juge que l'utilité d'un mot, **jamais sa largeur**, donc il ne peut pas refuser `2026-` : retiré, il donne **7 rouges**, il est nécessaire pour toujours. Et il exempte **133 lignes des onze pages et 436 lignes de code**, contre 11 et 64 pour les deux numéros de story que la passe 3 a fait retirer comme bloquants. **Mesuré, trois essais :** la faute de la passe 2 sans annotation → **2 rouges** ; annotée `*(4.3.2)*` → **2 rouges** ; annotée `*(2026-12-04)*` → **0 sur 58**. ⛔ **Et la preuve que ça cache une faute déjà trouvée dans cette story même** : j'ai remis **le bloquant 17 de la passe 2 mot pour mot** — `.claude/rules/build-test-dev-commands.md:20`, la ligne de référence de `npm run match`, rendue à `` `start "<position>"` et `start-from <nom>` `` —, et j'ai lancé **toute** la suite : **82 fichiers, 2689 tests, 0 échec.** La ligne porte `*(2026-10-27)*`, qui date `delete-position`, et c'est tout ce qu'il faut. ⚠️ **La cause est le partage des listes** : une seule `GONE` sert cinq vérifications aux besoins opposés — `2026-` est utile aux chemins et aux justifications, nuisible aux scripts npm et aux verbes des pages, et le test ne peut pas dire « nécessaire ici, pas là ». ✅ **Et deux resserrements existent, mesurés hors du dépôt, à 0 faux positif aujourd'hui** : (a) dans `unknownScriptsIn`, remplacer l'exemption par date par une **liste explicite des commandes retirées** — `['db:seed']` suffit : **0 offenseur**, et la faute annotée d'une date est **attrapée** ; `2026-` n'y sert qu'à **une seule ligne**, `base.md:85`. (b) pour les verbes des pages, lire **par phrase** comme le code le fait déjà *(`offendersInPhrases` est écrit)* : **0 offenseur**, et le bloquant 17 régressé est **attrapé**, les deux verbes nommément | La story écrit *« **C'est le garde-fou qui tient ce critère maintenant**, pas le `grep` »*, et le compte rendu annonce le mécanisme arrêté — *« C'est ce mécanisme-là que cette passe arrête »*. Il ne l'est pas : la forme d'annotation la plus courante du dépôt le rouvre, et elle cache **aujourd'hui** une régression du bloquant 17 sans qu'un seul des 2689 tests ne bronche. C'est la quatrième passe que cette famille revient, et la deuxième fois que la mesure censée prouver la réparation est celle qui la défait |
| 34 | 🟡 mineur | `scripts/documented-paths.test.ts:126-136` *(`IN_SQL_WORDS`)* | **`IN_SQL` est vide, et son paramètre n'a aucun effet.** `under([], …)` rend toujours `false`, l'`it.each` ne produit aucun cas, et le champ traverse trois fonctions pour rien. Gardé *« parce que la question se reposera »* — justification que le dépôt a refusée en supprimant `timeOfMatchId`, qui n'avait pas d'appelant | Du code mort dans le fichier qui existe pour empêcher les listes de grossir toutes seules. **Ne coûte rien au jeu** : aucun comportement ne change. Dette déclarée acceptable si la session de code préfère la garder |
| 35 | 🟡 mineur | le compte rendu, § « Les mesures, après la passe 3 » | **Le compte rendu se trompe sur les 5 tests fusionnés.** Il écrit *« moins les 5 cas fusionnés **du SQL** »* ; les cinq tests du SQL *(« names no retired verb in the SQL either: … »)* sont **tous les cinq encore là**, je les ai comptés dans le rapport JSON. Les cinq qui ont disparu sont *« does not hide a retired verb by wrapping the date over two lines: … »*, la lecture **par phrase du code**, repliée dans `RETIRED_IN_CODE` et donc toujours exigée par *« names no verb that was retired: … »*. **La fusion est réelle et ne perd rien** ; c'est son étiquette qui est fausse | L'arithmétique est juste *(21 − 5 = 16)* et la règle reste tenue, donc rien n'est perdu. Mais c'est la quatrième passe de suite où le compte rendu porte une petite affirmation vérifiable et fausse, et c'est la famille même que la passe 3 relevait au constat 32 |

### Gravité, en nombres — passe 4

| 🔴 bloquant | 🟠 majeur | 🟡 mineur |
|---|---|---|
| 1 | 0 | 2 |

## Ce qui est bien fait

- **Le test de nécessité est de la bonne forme, et le paramètre tient sa promesse** : il rejoue le vrai garde-fou, aucune logique n'est dupliquée, et les huit vérifications qui lisent une exemption y sont toutes. Trois listes amputées, trois rouges nommément. La faille que je rapporte n'est **pas** un défaut de construction : c'est ce que ce test, par nature, ne peut pas mesurer.
- **La liste a vraiment maigri, et sur une mesure** : 32 mots → 13, `IN_SQL` vidée, `DECLARES` à deux. Dix-neuf mots retirés parce qu'ils n'exemptaient rien, pas parce qu'ils avaient l'air de trop.
- **Le test par règle sur `MATCH_VERBS` ferme son sujet pour de bon**, et son cas témoin est le meilleur morceau du lot : deux assertions, et il faut les deux. La règle cassée et la règle élargie donnent chacune **1 rouge nommément**. Une cinquième version fausse de cette frontière est désormais impossible.
- **Le compte des fichiers est épinglé et il mord** : 224 mesuré, et un fichier ajouté rougit nommément.
- **Les sept mesures se reproduisent au chiffre près, pour la quatrième passe de suite**, et les 16 tests de plus sont 21 cas réels moins 5 fusions, comptés nom par nom.
- **Les 31 autres défauts sont traités, et aucun à la va-vite.** J'ai relu chaque ligne citée par les trois passes.
- **Les deux phrases qui se datent elles-mêmes sont meilleures que ce qu'elles remplacent.** Le durcissement n'a pas abîmé l'histoire du dépôt, il l'a rendue lisible sur place.
- **Le critère de fin n° 1 est tenu pour ce qu'il dit** — 15 lignes, classées une par une, aucune faute — **et la story dit maintenant honnêtement ce qu'il ne voit pas.**

## Ce que je recommande

1. **Resserrer les deux vérifications où `2026-` est nuisible** *(constat 33)* — c'est le seul point bloquant, et les deux corrections sont mesurées à **0 faux positif** :
   - dans `unknownScriptsIn`, remplacer `!under(allowed.gone, line)` par une **liste explicite des commandes retirées** — `['db:seed']` ; c'est le motif que `PATHS` emploie déjà ;
   - pour les verbes des **pages**, lire par **phrase** comme le code le fait, avec `offendersInPhrases`.
   Puis **remettre le bloquant 17 de la passe 2** et vérifier qu'il rougit nommément, et **remettre `db:start-game` annoté d'une date** et vérifier qu'il rougit aussi.
2. **Supprimer `IN_SQL` et son paramètre** *(constat 34)*, ou écrire la dette dans le compte rendu.
3. **Corriger l'étiquette des 5 tests fusionnés** *(constat 35)* : ce sont ceux de la lecture par phrase du code, pas ceux du SQL.

## ⚠️ Sur la boucle — ce que la passe 4 a vérifié

**Les deux garde-fous ne ferment pas le mécanisme : ils le déplacent.** Et ce n'est pas un échec de leur conception — c'est une limite que je peux énoncer précisément, ce que les trois passes précédentes ne pouvaient pas :

> **La nécessité n'est pas l'étroitesse.** Un mot d'exemption peut être indispensable à de la vraie histoire **et** assez large pour cacher une vraie faute. Le test de nécessité le déclarera nécessaire pour toujours.

La porte s'est refermée sur `*(4.3.2)*` et reste ouverte sur `*(2026-…)*`, qui est vingt fois plus large. **Mais la boucle n'est pas sans fin**, et c'est la différence avec la passe 3 : le défaut est **borné, nommé et chiffré**, et sa réparation est deux modifications dont j'ai mesuré qu'elles ne coûtent **aucun** faux positif et qu'elles attrapent les deux fautes. Il n'y a plus de liste à élargir pour y arriver.

**Ce qui mérite la passe 5, et ce qui peut partir en dette.** Le constat 33 la mérite — pas pour la pureté du garde-fou, mais parce que **la story affirme que ce garde-fou tient son critère de fin, et il laisse passer aujourd'hui une régression du bloquant 17 dans le fichier qu'un agent lit avant de travailler**. C'est le seul défaut du lot qui coûterait quelque chose au dépôt. Les constats 34 et 35 ne coûtent rien au jeu : du code inerte et une étiquette fausse dans un compte rendu — **ils peuvent partir en dette déclarée** si l'utilisateur préfère clore.

---

*Notes de méthode — passe 4.* **Rien corrigé** dans le dépôt : je n'ai écrit que ce fichier, et j'ai ajouté cette section **sans toucher aux passes 1, 2 et 3**. **Rien stagé, rien commité, aucun statut touché.** Jamais `--scope prod`, jamais `db:reset`, aucun serveur de développement. **Quatre fichiers cassés pour mesurer** — `scripts/documented-paths.test.ts`, `packages/simulation/src/verbs.ts`, `Docs/commandes/README.md`, `.claude/rules/build-test-dev-commands.md` — tous remis depuis une copie prise avant, et **`diff -q` est muet sur les quatre** ; un fichier `scripts/zz-probe.ts` créé pour éprouver le compte de 224 a été supprimé. Les deux resserrements du constat 33 ont été essayés **hors du dépôt**, dans un script en lecture seule qui rejoue la logique du garde-fou. **Je n'ai créé aucune partie ni aucun début de partie** : en sortant, `public.match` porte la partie de l'utilisateur `01a24105-ca05-7a6f-bb2a-cce01c90024b`, que je n'ai pas touchée, et la partie livrée `le mat du §11 du PRD` en `local` et en `prod` ; `public.match_start` porte les quatre débuts livrés. Les seules phrases que j'attribue à l'utilisateur sont les deux de la story, §C et §D.

---

# Passe 5 — relue le 2026-12-04 · **la dernière**

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-04

Le bloquant 33 est traité, et je l'ai éprouvé de la seule façon qui comptait : **la régression du bloquant 17, remise mot pour mot dans la ligne qu'un agent recopie, est vue — 3 tests rouges nommément**, là où la passe 4 obtenait 2689 verts. Les 35 défauts des quatre passes sont traités, les sept mesures se reproduisent au chiffre près, et les trois mineurs qui restent sont écrits plus bas en dette déclarée : ils ne coûtent rien au jeu.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le lot tient tout ce que la story promet, et le mécanisme que quatre passes traquaient est fermé là où il coûtait quelque chose. Trois petites choses restent, toutes mesurées, aucune n'atteint un joueur ni un agent : une quatrième liste d'exemptions que le garde-fou du garde-fou ne garde pas, une fenêtre de date encore ouverte sur les lignes de code qui ne sont pas des commentaires, et une justification fausse dans le compte rendu.

## Les mesures — toutes relancées par moi

Base locale démarrée, `.env.local` en place, jamais `--scope prod`.

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(`--reporter=json`, `assertionResults`)* | **82 fichiers · 2689 tests · 0 échec** | identique |
| `npm run coverage` | **100 %** — 4381/4381 · 3036/3036 · 782/782 · 3713/3713 | identique |
| `npm run typecheck` | 0 erreur | identique |
| `npm run typecheck:engine` | 0 erreur | identique |
| `npm run lint` | 0 erreur, 0 avertissement | identique |
| `npm run check-cards` | `no problem in 38 cards` | identique |
| `npm run db:test` | `Files=1, Tests=89` · **Result: PASS** | identique |

### Le compte identique est vrai, et il s'explique

La passe 4 mesurait **2689** ; j'en mesure **2689**, après deux resserrements et une suppression. Ce n'est pas une mesure recopiée — je l'ai comptée cas par cas dans le rapport JSON :

| Ce que le garde-fou produit aujourd'hui | Cas |
|---|---|
| chemins supprimés | 7 |
| verbes retirés, dans le SQL | 5 |
| verbes retirés, dans les onze pages | 5 |
| verbes retirés, dans le code | 5 |
| ancres mortes, par page | 11 |
| `npm run <x>` inexistant · le SQL est lu · une partie vit en base | 3 |
| nécessité : `GONE` **13** · `NOT_A_VERB` 2 · `DECLARES` 2 · le témoin 1 | 18 |
| les trois autres du fichier | 4 |
| **total du fichier** | **58** |

**Deux absences, et les deux sont normales** : aucun cas *« needs the word of Postgres »* — `IN_SQL` est supprimée, et sa liste était déjà vide, donc son `it.each` ne produisait rien à la passe 4 non plus ; aucun cas *« does not hide a retired verb by wrapping the date over two lines »* — ces cinq-là s'étaient déjà repliés dans `RETIRED_IN_CODE` à la passe 3. Les deux resserrements, eux, changent de la **logique**, pas un nombre de cas : la lecture par phrase remplace la lecture par ligne au même endroit, et `SCRIPTS_GONE` remplace un paramètre. **Donc 2689 inchangé est exact.**

## ⚖️ La mesure qui décidait de cette passe — **la régression du bloquant 17 est vue**

J'ai refait l'essai de la passe 4 **à l'identique**, sans rien assouplir : `.claude/rules/build-test-dev-commands.md:20` rendue à `` `start "<position>"` et `start-from <nom>` créent la partie… ``, le reste de la ligne intact, son `*(2026-10-27)*` à sa place. Puis **toute** la suite.

| Ce que j'ai remis | Passe 4 | Passe 5 |
|---|---|---|
| le bloquant 17, mot pour mot | **2689 verts, 0 rouge** ⛔ | **3 rouges nommément** ✅ |

Les trois, tels que vitest les nomme :

```
names start-from nowhere in the documentation, for it is no verb any more
names `start nowhere in the documentation, for it is no verb any more
every exemption the guard grants is necessary › finds nothing to refuse with the lists as they are
```

**La session de code annonçait « 2 rouges nommément » : c'est exact**, les deux vérifications de verbes, et le témoin de nécessité rougit avec eux — ce qui est sa fonction, et elle l'écrivait déjà.

**La seconde mesure se reproduit aussi.** `npm run db:start-game` remis dans l'index des commandes **annoté `*(2026-12-04)*`** — l'annotation même qui donnait 0 rouge à la passe 4 :

| | Passe 4 | Passe 5 |
|---|---|---|
| `npm run db:start-game *(2026-12-04)*` dans `Docs/commandes/README.md` | **0 sur 58** ⛔ | **1 rouge nommément** — *« writes no npm script that does not exist »* ✅ *(plus le témoin)* |

## Les deux resserrements, jugés

### 1 · `unknownScriptsIn` — la signature tient la promesse, mais une quatrième liste est née sans garde

**La signature est bien ce qui est annoncé, et c'est là qu'était la promesse.** Lue à la source : `const unknownScriptsIn = (): readonly string[] =>` *(`scripts/documented-paths.test.ts:341`)* — **aucun paramètre**. Elle n'interroge plus `Allowances` du tout, donc **aucun mot ajouté ailleurs ne peut l'élargir**. C'est exactement la bonne forme, et c'est ce qui ferme la porte `*(2026-…)*` sur les commandes.

**En revanche, le test de nécessité ne couvre pas la liste neuve** — c'est la question que la session appelante posait, et la réponse est non. `SCRIPTS_GONE` n'est pas dans `Allowances` ; les `it.each` de nécessité portent sur `GONE`, `NOT_A_VERB_WORDS` et `DECLARES_WORDS`, et sur rien d'autre. Mesuré dans les deux sens :

| Ce que j'ai fait à `SCRIPTS_GONE` | Rouges |
|---|---|
| **vidée** *(`[]`)* | **2** — *« writes no npm script that does not exist »* et le témoin. Donc `db:seed` est bien **nécessaire** aujourd'hui |
| **un mot inutile ajouté** *(`'db:banane-inutile'`)* | **0 sur 58** ⛔ — rien ne le refuse |

C'est le constat 36, et il est mineur : la liste porte **une** valeur, et une commande supprimée est un fait fini. Mais c'est, en petit, le mécanisme que la recommandation 4 de la passe 3 existait pour arrêter — une liste d'exemptions que rien n'empêche de grossir.

### 2 · La lecture par phrase des pages — le resserrement marche, sa justification est fausse

**Le resserrement marche** : c'est lui qui donne les 3 rouges ci-dessus.

**Mais la phrase du compte rendu qui l'explique ne se vérifie pas.** Elle écrit : *« Le découpage se fait sur la ponctuation forte **et sur les barres d'un tableau Markdown** — sans ça, une ligne de tableau reste une seule phrase et le resserrement ne sert à rien. »* **Mesuré** : j'ai retiré la coupure sur les barres — `` .split(/(?<=[.!?])\s+/) `` au lieu de `` .split(/(?<=[.!?])\s+|\s*\|\s*/) `` — et remis le bloquant 17 :

| Le découpage | Le bloquant 17 remis |
|---|---|
| ponctuation forte **+ barres** | **3 rouges nommément** |
| ponctuation forte **seule** | **3 rouges nommément** — *les mêmes* |

La ligne du bloquant 17 porte des points : la ponctuation seule sépare déjà `` `start "<position>"` `` de son `*(2026-10-27)*`, qui tombe dans une phrase suivante. **Donc la coupure sur les barres n'était pas ce qui attrape le bloquant 17**, contrairement à ce que le compte rendu affirme.

⚠️ **Elle n'est pas inutile pour autant, et je l'ai mesurée plutôt que de la juger** *(sonde en lecture seule, hors du dépôt)*. Sur une ligne de tableau où le verbe et la date vivent dans **deux cellules différentes** et où aucune ponctuation forte ne les sépare :

| La ligne | ponctuation seule | + barres |
|---|---|---|
| `` \| `start-from <nom>` \| ouvre un début de partie *(2026-12-04)* \| `` | **0 offenseur** ⛔ | **1 offenseur** — `` `start-from <nom>` `` ✅ |

**Le code est donc bon et la coupure gagne sa place** ; c'est la raison écrite à côté qui est fausse. C'est le constat 38, mineur — et c'est la cinquième passe de suite où le compte rendu porte une petite affirmation vérifiable et fausse.

## Ce que les deux resserrements ne voient pas — cherché, et mesuré

| La forme | Vue ? | Ma mesure |
|---|---|---|
| un verbe retiré dans un **bloc de code indenté** d'une page lue | ✅ **vue** | `npm run match -- … start-from armies-deployed` dans un bloc ```` ```bash ```` de `base.md` → **1 rouge nommément** |
| un verbe retiré dans une **cellule de tableau** sans ponctuation forte | ✅ **vue** | la sonde ci-dessus — c'est ce que la coupure sur les barres apporte vraiment |
| un verbe retiré dans une **page hors des onze** | ❌ **non vue** | `start-from` **et** `npm run db:start-game` ajoutés à `Docs/architecture.md` → **0 sur 58**. **Frontière déclarée**, pas un défaut : le docblock du garde-fou l'écrit, et la passe 3 a fouillé **tous** les `.md` du dépôt à la main |
| un **nom de commande sans `npm run` devant** | ❌ **non vue** | `On lance db:start-game pour demarrer.` dans `base.md` → aucun rouge pour lui. Même frontière déclarée : `unknownScriptsIn` cherche `npm run <x>`, et c'est sa définition |
| un verbe retiré dans une **ligne de code qui n'est pas un commentaire** | ❌ **non vue** | **constat 37, ci-dessous** |

### Le trou qui reste, mesuré avec son témoin

`offendersInPhrases` ne lit que les lignes de **commentaire** — `phrasesOf` filtre sur `comments(line)`. Une ligne de code qui n'est pas un commentaire n'est donc lue que par `offendersOf`, **avec la fenêtre `dated()` de ±2 lignes** : exactement le mécanisme du bloquant 17, resté ouvert d'un côté.

| Ce que j'ai planté dans `packages/simulation/src/match-store.ts` | Rouges |
|---|---|
| `const SONDE = ['start-from', 'save-as'] as const;` **avec** `// Note d'histoire sans rapport, 2026-11-30.` deux lignes au-dessus | **0 sur 58** ⛔ |
| **la même ligne, sans la date** *(témoin)* | **3 rouges nommément** — les deux verbes, plus le témoin ✅ |

**Ce que ça coûte vraiment, dit franchement : peu.** La forme existe — le constat 8 de la passe 1 était un littéral de ce genre — mais les **valeurs** des verbes sont tenues ailleurs et solidement : la passe 1 a muté `START_GAME` et obtenu **220 rouges sur 2636**. Un littéral faux dans du code exécuté se fait attraper par le comportement. Le trou porte donc sur un littéral **inerte**, et c'est pour ça que je le classe mineur et non bloquant.

## L'aveu de la session de code — mon jugement, et il est franc

> *« `2026-` exempte toujours une phrase qui porte sa propre date, dans le code comme dans les pages. C'est voulu, et c'est ton réglage de la passe 2. Ce qui change, c'est qu'une date ne protège plus sa voisine dans les deux vérifications où la faute est revenue deux fois. »*

**C'est une borne honnête, et je le dis aussi clairement que j'ai dit le contraire à la passe 4.**

Voici pourquoi, et ce n'est pas une mesure, c'est de la conception.

**La règle qui reste est énonçable en une phrase, et elle est juste** : *une phrase qui nomme un verbe retiré doit, dans la phrase même, dire qu'il est parti ou la dater.* Ce n'est pas un abri, c'est la définition de ce qu'on veut d'un commentaire — une phrase qui se comprend sans aller lire sa voisine. C'est le même réglage que le dépôt applique au code depuis la passe 2, et les deux phrases récrites pour l'obtenir *(`verbs.ts:51` et `:79`, « Il s'appelait `save-as` jusqu'à la 4.3.2 »)* sont meilleures que ce qu'elles remplacent.

**Et la surface a vraiment changé de nature.** Ce qui est tombé n'est pas une ligne de liste, c'est le **couplage** : `unknownScriptsIn` ne lit plus `GONE` du tout, donc aucun mot futur ne peut l'élargir ; et pour les verbes des pages, l'unité jugée est passée de « cinq lignes autour » à « une phrase ou une cellule ». Ce qui reste exempté est la seule phrase qui parle d'un verbe retiré **et** porte sa propre date — et une telle phrase est, par construction, une phrase d'histoire.

**Donc oui, ce garde-fou tient le critère de fin que la story lui fait tenir**, pour ce que la story lui demande : refuser les cinq verbes dans les onze pages, dans les 224 fichiers de code et dans le SQL, sans refuser l'histoire du dépôt. Il ne prétend plus rien de plus, et la story écrit maintenant en toutes lettres ce que son `grep` ne voit pas.

**Ce que je ne lui accorde pas** : l'étanchéité. Le constat 37 montre une porte restée ouverte d'un côté, et le constat 36 une liste qui peut grossir sans qu'on le sache. Les deux sont petits, les deux sont écrits, et aucun des deux ne vaut une sixième passe.

## Les 35 défauts des passes 1 à 4

**Les 32 des passes 1 à 3** ont été vérifiés un par un aux passes 3 et 4. J'ai recontrôlé ce qui pouvait avoir régressé en modifiant le garde-fou — rien n'a bougé : le `grep` du critère de fin rend les mêmes **15** lignes hors archives, et les cinq verbes sont absents des onze pages, du SQL et des 224 fichiers de code.

**Les trois de la passe 4 :**

| # | Tenu ? | Ce que j'ai vérifié |
|---|---|---|
| **33** · le mécanisme déplacé de `*(4.3.2)*` vers `*(2026-12-04)*` | ✅ **et c'est la mesure qui décidait** | le bloquant 17 remis mot pour mot → **3 rouges nommément** *(0 à la passe 4)* ; `db:start-game` annoté d'une date → **1 rouge nommément** *(0 à la passe 4)*. Les deux resserrements sont là, et la signature de `unknownScriptsIn` ne reçoit plus les exemptions |
| **34** · `IN_SQL` et son paramètre | ✅ **supprimés, et proprement** | `grep -rn "inSql\|IN_SQL"` sur tout le code : **plus une seule occurrence** hors du docblock qui raconte la suppression. `Allowances` porte **trois** champs, `everyOffender` appelle les huit vérifications, et **rien n'a été emporté au passage** : les cinq cas du SQL sont tous les cinq là *(comptés dans le rapport JSON)*, et le témoin de nécessité continue de rougir quand on ampute une des trois listes qui restent |
| **35** · l'étiquette des cinq cas fusionnés | ✅ **corrigée sur place, avec l'aveu** | le compte rendu dit maintenant *« moins les 5 cas de la lecture par phrase du code »*, et ajoute *« Je disais « les 5 du SQL », et c'était faux »*. C'est la bonne forme : corrigé, pas défendu |

### Chaque règle neuve, cassée et comptée

| La règle | Ce que j'ai cassé | Rouges |
|---|---|---|
| les verbes retirés, dans les pages, **par phrase** | le bloquant 17 remis | **3 nommément** |
| les `npm run <x>` inexistants, **hors exemption par date** | `db:start-game *(2026-12-04)*` | **2 nommément** |
| la décision C, sur `MATCH_VERBS` | `DELETE_POSITION = 'erase'` | **1 nommément** — *« is the rule for every verb of match that opens a line »* |
| la nécessité de `SCRIPTS_GONE` | liste vidée | **2 nommément** |
| les verbes retirés, dans le code | une sonde non datée | **3 nommément** |

### Le critère de fin n° 1 — reclassé

Le `grep` de la story rend **264** lignes, dont 249 dans les archives, donc **15 hors archives** — le même compte qu'à la passe 4. **Je les ai classées une par une, et aucune n'est une faute** : **4** déclarations de garde-fou *(`documented-paths.test.ts:101`, `:104`, `:105`, `verbs.test.ts:339`)*, **8** phrases d'histoire datées ou au passé, **3** mots qui ne sont pas des verbes *(le `'delete'` de Legend State, les deux du constructeur de requêtes SQL)*. Les trois sortes que la story exige, et rien d'autre.

## Constats de la passe 5

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 36 | 🟡 mineur · **dette déclarée** | `scripts/documented-paths.test.ts:338` *(`SCRIPTS_GONE`)* | **Une quatrième liste d'exemptions est née, et le garde-fou du garde-fou ne la garde pas.** Elle n'est pas dans `Allowances`, et les trois `it.each` de nécessité portent sur `GONE`, `NOT_A_VERB_WORDS` et `DECLARES_WORDS`. **Mesuré dans les deux sens** : vidée → **2 rouges** *(donc `db:seed` est bien nécessaire)* ; `'db:banane-inutile'` ajouté → **0 sur 58** | En petit, le mécanisme que la recommandation 4 de la passe 3 existait pour arrêter. **Ne coûte rien aujourd'hui** : la liste porte une valeur, et une commande supprimée est un fait fini. Une ligne de test la fermerait |
| 37 | 🟡 mineur · **dette déclarée** | `scripts/documented-paths.test.ts:236-254` *(`phrasesOf`)* · `:229-230` *(`dated`)* | **La fenêtre `dated()` de ±2 lignes reste ouverte sur les lignes de code qui ne sont PAS des commentaires.** `phrasesOf` filtre sur `comments(line)`, donc un littéral n'est lu que par ligne. **Mesuré avec son témoin** : une sonde `['start-from', 'save-as']` avec une date sans rapport deux lignes au-dessus → **0 sur 58** ; la même sans la date → **3 rouges nommément** | C'est le mécanisme du bloquant 17, fermé pour les pages et pour les commentaires, resté ouvert pour les littéraux. **Le coût réel est faible** : les valeurs des verbes sont tenues par le comportement — muter `START_GAME` donne **220 rouges** — donc le trou ne porte que sur un littéral inerte, comme le constat 8 de la passe 1 |
| 38 | 🟡 mineur · **dette déclarée** | le compte rendu, § « Les deux resserrements », point 2 | **La justification de la coupure sur les barres est fausse.** Le compte rendu écrit *« sans ça, une ligne de tableau reste une seule phrase et le resserrement ne sert à rien »*. **Mesuré** : coupure retirée, bloquant 17 remis → **3 rouges nommément, les mêmes**. La ligne porte des points, et la ponctuation seule suffit. ⚠️ **La coupure n'est pas inutile** — je l'ai mesurée utile sur une autre forme, un verbe et sa date dans deux cellules voisines : **0 offenseur** sans elle, **1** avec | Le code est bon, c'est la raison écrite à côté qui ne l'est pas. Cinquième passe de suite avec une petite affirmation vérifiable et fausse dans le compte rendu — famille déjà relevée aux constats 32 et 35 |

### Gravité, en nombres — passe 5

| 🔴 bloquant | 🟠 majeur | 🟡 mineur |
|---|---|---|
| **0** | **0** | 3 *(les trois en dette déclarée)* |

## ⚠️ Un point à faire confirmer par l'utilisateur, et je ne le compte pas comme un défaut

La session appelante m'écrit que les deux phrases de l'utilisateur du 2026-12-04 sont *« laisse comme ça »* et *« fais ca maintenant, pourquoi une autre story !!! »*, et que toute autre phrase attribuée serait un défaut.

`packages/simulation/src/verbs.ts:80` en attribue une troisième à cette date : *« elle sauvegarde la partie ou elle sauvegarde une position de départ à partir d'une partie ? les nuances sont importantes et ça t'échappe complètement »*.

**Je ne la compte pas comme un défaut, et voici pourquoi** : elle est **écrite dans la story**, ligne 17, sous *« Ses mots, en lisant la liste des verbes »*, dans une story ouverte le 2026-12-04 ; la passe 3 l'a confrontée mot pour mot à cette ligne et l'a trouvée exacte, fin comprise. Elle est donc **vérifiable**, ce que `story-workflow.md` demande. Son seul début est coupé — la story écrit avant elle *« je ne comprends pas cette commande: `save-as mon-essai` »*. **Si l'utilisateur ne reconnaît pas cette phrase, elle sort de `verbs.ts` et de la story**, et c'est lui seul qui peut le dire.

## Ce qui est bien fait

- **La mesure qui décidait se renverse proprement.** Le même essai que la passe 4, à la ligne et au caractère près : **0 rouge hier, 3 rouges nommément aujourd'hui.** C'est la seule preuve qui comptait, et elle est franche.
- **La signature de `unknownScriptsIn` est la bonne réponse, pas un contournement.** Retirer le paramètre plutôt que durcir un motif rend l'élargissement **impossible depuis ailleurs** — c'est structurel, et c'est mieux que ce que la passe 4 recommandait.
- **La suppression d'`IN_SQL` est propre** : plus une occurrence dans le code, `Allowances` à trois champs, et rien d'emporté au passage — les cinq cas du SQL sont tous là, comptés.
- **Le compte identique de 2689 est vrai et explicable**, cas par cas, et la session de code ne l'a pas maquillé en progrès.
- **Les trois mineurs restants sont de la bonne nature** : une liste d'une valeur, un trou sur un littéral inerte, une raison fausse à côté d'un code juste. Aucun ne change un comportement.
- **Les deux aveux du compte rendu sont à leur place** : celui du constat 35 *(« je disais les 5 du SQL, et c'était faux »)*, et celui sur la borne de `2026-`, écrit avant qu'on le lui demande.
- **Cinq passes, 35 défauts, et aucun écarté.** Les deux mineurs que la passe 4 proposait de passer en dette ont été traités quand même.

## Ce que je recommande

**Rien à faire pour clore.** Les trois constats de cette passe sont en dette déclarée, et je les classe par ordre d'intérêt pour le jour où un lot touchera ce fichier :

1. **Mettre `SCRIPTS_GONE` dans `Allowances`** *(constat 36)* — une ligne d'`it.each`, et le garde-fou du garde-fou couvre ses quatre listes au lieu de trois.
2. **Lire les phrases des lignes de code qui ne sont pas des commentaires** *(constat 37)*, ou accepter que la fenêtre de ±2 lignes reste là pour les littéraux, ce qui est défendable puisque le comportement les tient.
3. **Corriger la raison écrite à côté de la coupure sur les barres** *(constat 38)* : elle attrape une cellule de tableau, pas le bloquant 17.

---

*Notes de méthode — passe 5.* **Rien corrigé** dans le dépôt : je n'ai écrit que ce fichier, et j'ai ajouté cette section **sans toucher au corps des passes 1 à 4** — seule la ligne de statut du document, sous son titre, est passée en ✅ **DONE** ; les verdicts et les constats des quatre passes sont intacts. **Rien stagé, rien commité.** Jamais `--scope prod`, jamais `db:reset`, aucun serveur de développement. **Six fichiers cassés pour mesurer** — `.claude/rules/build-test-dev-commands.md`, `Docs/commandes/README.md`, `Docs/commandes/base.md`, `Docs/architecture.md`, `scripts/documented-paths.test.ts`, `packages/simulation/src/verbs.ts`, `packages/simulation/src/match-store.ts` — tous remis depuis une copie prise avant, et **`diff -q` est muet sur tous** ; `npm test` relancé après les restaurations rend **82 fichiers · 2689 tests · 0 échec**. La sonde de la coupure sur les barres a été écrite **hors du dépôt**, en lecture seule. **Je n'ai créé aucune partie ni aucun début de partie** : en sortant, `public.match` porte la partie de l'utilisateur `01a24105-ca05-7a6f-bb2a-cce01c90024b`, que je n'ai pas touchée, et la partie livrée `le mat du §11 du PRD` en `local` et en `prod` ; `public.match_start` porte les quatre débuts livrés, et rien d'autre. Les seules phrases que j'attribue à l'utilisateur sont les deux de la story, §C et §D ; la troisième, je la signale pour qu'il la confirme et je ne la juge pas.
