# Review — STORY 4.6 : Les dégâts, et la carte de l'Arbre

*Relu le 2026-12-09.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-09, **six passes de relecture**

**C'est le statut qui fait foi.** Les trois défauts de la passe 5 — l'extrait de
feuille périmé *(31)*, les deux phrases au présent sur le Cycle *(32)* et les
trois renvois de ligne rouillés *(33)* — sont traités et vérifiés. Mesures de
clôture : `npm test` **2814 verts / 0 rouge / 87 fichiers**, `coverage`
**100 %** *(4589 · 3194 · 841 · 3875)*, `typecheck`, `typecheck:engine` et
`lint` à **0**, `check-cards` `no problem in 39 cards`, `db:test` **120 PASS**,
seed refabriqué **à l'octet** *(`ceff4cd4…`)*. Les six lignes de statut
ci-dessous sont celles des six passes, dans l'ordre ; la passe 6 est à la fin du
fichier.

---

## La passe 1

### Verdict : ❌ **NON CONFORME**

Le cœur du lot tient et il tient bien : les dégâts se lisent au seul endroit
qu'il fallait, les six tests du coup portent de vrais cas témoins, la donnée des
cinq cartes tombe juste au centime, et le renversement des couleurs est déclaré
avec la décision qu'il renverse, citée et datée. Mais **le validateur a un trou
que j'ai joué** — une carte qu'il déclare propre casse la partie —, le compte des
cartes n'a pas été balayé jusqu'au bout, et **la story dit encore une règle que
le code contredit**.

---

### Les mesures — prises moi-même, après la dernière modification

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(`vitest run --reporter=json`, `assertionResults`)* | **2799** verts · 0 rouge · **87** fichiers | 2799 / 0 / 87 ✅ |
| `npm run coverage` | **100 %** — 4551 instructions · 3154 branches · 834 fonctions · 3847 lignes | identique ✅ |
| `npm run typecheck` | **0** erreur | 0 ✅ |
| `npm run typecheck:engine` | **0** erreur | 0 ✅ |
| `npm run lint` | **0** erreur | 0 ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` | identique ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | identique ✅ |
| `documented-paths` + `documented-errors` | **52 + 179 = 231** assertions vertes | 231 ✅ |
| `scripts/engine-reference.test.ts` | 34 assertions vertes → **le compte de §8 est mesuré, pas recompté** | — |
| `git diff --cached` | **vide** | vide ✅ |
| `git diff --stat vitest.config.ts` | **vide** — aucune exclusion neuve de la couverture | — |

**Les cartes, comptées à la main** : `ls -d packages/cards/*/` → **39** dossiers ·
`find packages/cards -name '[0-9]*.json'` → **42** fichiers. L'en-tête du seed dit
*« 39 cartes, 42 versions × 2 environnements »*. ✅

**Le seed est reproductible** : `md5sum` avant `npm run write-card-seed`
= `ceff4cd4235971436cc2851e20b2b361`, après = **identique**. Son diff contre
`HEAD` porte bien les trois versions neuves, dans les deux environnements.

**`npm run db:reset` : je ne l'ai PAS lancé** — l'utilisateur travaille en
parallèle et un reset emporterait ses parties. `db:test` seul est à 120 PASS. ⚠️
**Et la migration a bien été appliquée** : la base locale porte déjà
`select scope, count(*) from public.card group by scope` → `local|42`, `prod|42`,
et `tree` y est deux fois. Le `db:reset` du développeur a donc eu lieu et la
migration passe.

---

### Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` vert | ✅ | 2799 / 0 |
| `npm run coverage` à 100 % | ✅ | 4551 · 3154 · 834 · 3847 |
| `typecheck` et `typecheck:engine` à zéro | ✅ | lancés |
| `npm run lint` à zéro | ✅ | lancé |
| `check-cards` sans problème | ✅ | `no problem in 39 cards` |
| `db:test` à 120 | ✅ | `Tests=120, Result: PASS` |
| `reference.md` §2 porte `damage` et `/damage-3` | ✅ | `Docs/moteur/reference.md:70` |
| le compte de §8 **mesuré** | ✅ | `engine-reference.test.ts`, 34 assertions vertes |
| le glossaire porte **dégâts → `damage`** | ✅ | `.claude/rules/language.md:306` |
| les deux feuilles refabriquées, **et l'Arbre s'y lit** | ✅ | `cards.fr.txt:139` · `cards.en.txt:139` |
| **le prix de l'Animation remesuré et soumis à l'utilisateur** | ❌ | **aucune trace** — constat 5 |

---

### Les six décisions de l'utilisateur — chaque citation est-elle dans la story ?

| | Dans la story, entière, datée ? | Où |
|---|---|---|
| **A** le mot est « dégâts » | ✅ *« non dégats 3 »* et *« non on garde dégats »*, 2026-12-08 | `STORY-4.6:50`, `:133` |
| **B** la règle ne change pas | ✅ *« 3 - 3 = 0 armure il manque bien un coup pour tuer la créature on reste à là dessus »*, 2026-12-08 | `:44`, `:134` |
| **C** l'étiquette est « Dégâts 3 » | ✅ *« non dégats 3 »*, 2026-12-08 | `:135` |
| **D** l'Arbre coûte 3 verts | ✅ *« 3 verts : arbre qui inflige 3 points de dégats et à 3 points d'armure »*, 2026-12-08, et l'arbitrage du 2026-12-09 | `:105`, `:136` |
| **E** une clé sur l'effet | ⚠️ **datée, mais sans ses mots** — constat 12 | `:137`, `:140-170` |
| **F** l'Animation et le Bois dur au vert | ✅ **trois phrases entières**, 2026-12-09 | `:179-185` |

---

### Ce que j'ai joué moi-même sur le moteur — la décision B

Position posée à la main, pas les tests du développeur : un Arbre
`damage-3` contre un corps à armure variable.

| Ce que j'ai joué | Résultat mesuré | Attendu par la story |
|---|---|---|
| armure **5** | `armorLost` → `c4:ogre@upper/armor-2` | 2 jetons restent ✅ |
| armure **3** | `armorLost` → `c4:ogre@upper`, **sans armure** et vivant | debout à zéro *(décision B)* ✅ |
| armure **2** | `killed` | elle meurt ✅ |
| une pièce **sans** `damage` | `armorLost` → `armor-2` depuis 3 | absent vaut **un** ✅ |
| Arbre **béni** par un Prêtre voisin | 5 → `armor-1`, donc **4** pris | la bénédiction s'ajoute ✅ |
| le **cas témoin** : le même Arbre, Prêtre à quatre cases | 5 → `armor-2`, donc **3** pris | sans lui le test ne prouve rien ✅ |

**Les six comportements sont exacts.** La décision B est tenue par le moteur, pas
seulement par un test.

### Les deux lignes cassées, et les rouges **nommément**

`md5sum` avant : `in-force.ts` = `bf6286ce8717b57f41187f7427344aee`,
`spell.ts` = `70ff8f23bdf72d3c90889ecc22183cef`. **Les deux fichiers sont rendus
octet pour octet** — `md5sum -c` vérifié après chaque passe, et la suite est
verte à 2799.

**1. `(unit.damage ?? ONE_TOKEN)` remplacé par `ONE_TOKEN` → 5 rouges**, tous dans
`packages/engine/src/match/activation.test.ts` :

- `the damage of a blow takes what the card prints: three tokens off a piece carrying five`
- `the damage of a blow leaves it standing at zero when it takes exactly what it carries`
- `the damage of a blow kills outright what carries less than it takes`
- `the damage of a blow adds the blessing of a Priest: a blessed Tree takes four, and an unblessed one three`
- `the damage of a blow is not blessed by a Priest it does not stand beside`

Le sixième — *« is one when the card prints none »* — reste vert, et **c'est
correct** : c'est le cas témoin, il ne porte pas de `damage`.

**2. `putDown` rendant toujours la carte jouée → 4 rouges** :

- `packages/cards/classes.test.ts` — `awaken lifts every free wood of its zone, and leaves the rest standing`
- `packages/cards/classes.test.ts` — `awaken stands up what the card prints: inert, THREE tokens of armour, walking, holding its four neighbours`
- `packages/cards/classes.test.ts` — `AWAKEN LEAVES A WOOD SOMEBODY STANDS IN, and raises nothing there`
- `packages/engine/src/match/caught-first.test.ts` — `'spell.ts — a summon that names a card…' the engine really throws it — played, not assumed`

**Les deux chiffres annoncés, 5 et 4, sont exacts, et ce sont bien ces tests-là.**

### La donnée des cartes, fichier par fichier

| Vérifié | Résultat |
|---|---|
| `packages/cards/tree/1.json` | `3 green`, croix 1, `speed 1`, `armor 3`, **`damage 3`** ✅ *(décision D)* |
| `awaken/1.json`, `awaken/2.json`, `hardwood/1.json` | `git diff --stat` **vide** — intactes ✅ |
| `hardwood/2.json` contre `1.json` | **une seule différence**, clé par clé : `cost` `{white:1}` → `{green:1}` ✅ |
| `awaken/3.json` contre `2.json` | `cost` blanc→vert · `brings: ["tree"]` ajouté · `card: "tree"` sur le `raise` · `unit` **retirée** — et rien d'autre ✅ |
| le tableau des cinq cartes de la section **F** | `grove` 4 vert · `bark` 2 blanc · `cycle` 3 blanc · `awaken` 6 vert · `hardwood` 1 vert · `tree` 3 vert — **tous justes** ✅ |
| le Druide | **8** cartes, et `apps/web/lib/__tests__/cards.test.ts:109` l'épingle ✅ |

### Le renversement du 2026-10-20 — traité

`packages/cards/classes.test.ts:265-286` : l'ancienne décision est **citée entière
et datée**, la nouvelle est écrite avec les mots de l'utilisateur, et le test
gagne **un cas témoin** — `bark` et `cycle` restent blanches, donc *« tout est
vert »* ne passerait pas. `Docs/classes/druid.md:206-214` porte le même
renversement, en français. **Rien n'est effacé en silence, et les deux règles
contraires ne cohabitent pas.** ✅

### Ce qu'un joueur lit

**L'Arbre, dans les deux langues** :

```
Arbre (tree) — Créature — 3 cristaux verts
  Portée croix 1 · Déplacement 1 · Armure 3 · Dégâts 3

Tree (tree) — Creature — 3 green crystals
  Reach cross 1 · Speed 1 · Armour 3 · Damage 3
```

**« Dégâts 3 »** — la décision C est tenue au mot. Le nom « Arbre » tombe sur la
ligne de `Docs/classes/druid.md`, et un test du dépôt le confronte déjà. Aucun mot
du code dans ce que le joueur lit.

**La phrase de l'Animation est INTACTE**, octet pour octet celle que la 4.5 a
figée après onze passes :

> *« Animez vos bois sur cette case et ses voisines. Les arbres sont désormais
> des créatures qui peuvent se déplacer et attaquer. »*

⚠️ **Mais l'Animation a changé de type** — « Créature » → « Sort » — et a perdu
sa ligne d'étiquettes. C'est le constat 6.

### Les changements non déclarés — je n'en ai trouvé aucun

J'ai confronté `git status` aux deux listes du compte rendu — le tableau « Les
fichiers livrés » **et** le tableau du balayage des comptes. Les 31 fichiers
modifiés et les 3 ajoutés y sont tous. Les quatre que la demande de relecture ne
citait pas — `.claude/rules/project-structure-module-organization.md`,
`Docs/commandes/README.md`, `Docs/moteur/lire-une-carte.md`,
`scripts/write-card-seed.ts` — sont **déclarés dans le tableau du balayage**, et
j'ai lu leur diff ligne par ligne : **ce ne sont que des corrections de compte**,
aucun changement de comportement. `artifacts/conversations/` et
`artifacts/etudes/references-ui/charte/` sont écartés comme convenu.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 **bloquant** | `packages/engine/src/cards/problems.ts:430` *(`namesPutDown`)*, et `:1009` · `:1059` | **Le trou du validateur, joué.** `namesPutDown` ne retient un nom que si `typeof value.card === 'string'`, et `effectOf` se contente de `effect.card === undefined` pour ne plus exiger d'unité. Donc une carte qui écrit `card: 42` — ou `null`, ou un objet — **passe `problemsWith` avec ZÉRO problème**, puis `play` **casse la partie** : `putDown` appelle `cardCalled(42, …)`, n'obtient rien et lève `"namer puts down 42, and no card of this match is called that"`. Mesuré sur une vraie partie. **Tous les autres mots comparables du fichier sont typés** — `id`, `heroClass`, `moves`, les éléments de `brings` | Une **quinzième** phrase du moteur qu'une carte atteint, ni devancée ni déclarée : la prose de `problems.ts:4-12` *(« onze des quatorze sont attrapées ici »)*, celle de `caught-first.test.ts:25` et le glossaire disent donc tous les trois quelque chose de faux. C'est exactement la faute que le compte de `caught-first` existe pour empêcher |
| 2 | 🟠 majeur | `Docs/commandes/README.md:3023` | *« 39 cartes × 2 = 76 lignes »*. Le seed pose **84** lignes — compté : `grep -c "^  ('local'\|^  ('prod'"` → 84. La phrase est fausse **deux fois** : 39 × 2 ne fait pas 76, et le vrai nombre est 42 **versions** × 2. Le développeur a modifié cette ligne même *(38 → 39)* et n'a pas touché au produit | Le compte des cartes est ce qui s'est fauxé **cinq fois** dans la seule story 4.5. Une ligne corrigée à moitié est pire qu'une ligne oubliée : elle a l'air relue |
| 3 | 🟠 majeur | six endroits, listés ci-dessous | **Le balayage des comptes est incomplet**, contre ce que le compte rendu affirme *(« quinze corrigés, trois laissés exprès »)*. **Six phrases au présent disent encore 38**, et aucune n'est dans les trois exemptions déclarées. **Trois d'entre elles portent la chaîne littérale `38 cartes`**, que le `grep` du développeur aurait trouvée | La liste du compte rendu est une affirmation fausse, et c'est la seconde fois que ce compte dérive |
| 4 | 🟠 majeur | `STORY-4.6:88` et `:270` | **La story dit encore `damage` « au moins 1 », le code exige 2.** La ligne 88 écrit *« le validateur : des `damage` entiers et au moins 1 »* ; la ligne 270 n'énumère que `0`, `-1` et `1.5`. Le glossaire, `reference.md` et `problems.ts` disent **deux au moins**. Le compte rendu déclare l'écart *(doute n°4)*, **la story non**, et elle ne renvoie à rien | Deux fichiers du dépôt énoncent deux règles de jeu contraires. Le prochain qui lit la story écrira une carte à `damage: 1` et ne comprendra pas le refus |
| 5 | 🟠 majeur | `STORY-4.6:282` | **Critère de fin non tenu** : *« Le prix de l'Animation est remesuré **et soumis à l'utilisateur** »*. La seule trace est une ligne du tableau des écarts du compte rendu — *« formule 13 + armure 3 + dégâts 3 … 6 verts tient »*. **Rien n'est écrit dans la story**, et rien ne dit que la mesure a été soumise. Le doute n°1 du compte rendu dit d'ailleurs que l'utilisateur *« n'a pas tranché »* | Une mesure qui ne vit que dans un compte rendu n'est pas retrouvable : le prix de l'Animation se rouvrira, et personne ne saura ce qui a été calculé le 2026-12-09 ni avec quoi |
| 6 | 🟠 majeur | `packages/card-text/cards.fr.txt:10` · `cards.en.txt:10` | **L'Animation est devenue un « Sort » et a perdu sa ligne d'étiquettes.** Un joueur lit *« Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer »* et **n'apprend rien de ce qu'est un arbre** : ni portée, ni déplacement, ni armure, ni dégâts. ⚠️ **Et la raison de la décision D5 de la 4.5 ne tient plus** : elle avait retiré les chiffres de la phrase **parce que l'étiquette les portait**. Le développeur l'a déclaré honnêtement *(doute n°1)* et l'utilisateur n'a pas tranché | C'est la règle de compréhension de la 4.1.6 — *« un joueur qui n'a jamais vu ce jeu comprend-il cette phrase, seul ? »* — qui n'est plus tenue par cette carte. **Ça demande une décision de l'utilisateur**, pas une correction |
| 7 | 🟡 mineur | `packages/engine/src/match/spell.ts:709-726` et `packages/engine/src/cards/problems.ts:381-403` | **Deux commentaires de documentation déplacés, par la même faute** : une fonction neuve a été insérée **entre** un commentaire et la fonction qu'il documentait. Dans `spell.ts:709`, la documentation de `summoned` — *« The unit a creature card puts down… A shooter reads a direction »* — coiffe maintenant `putDown`, qui n'a rien à voir avec une direction, et porte **deux** blocs de documentation empilés ; `summoned` n'en a plus. Dans `problems.ts:381`, la documentation de `bringsOf` coiffe `summonsNamed` *(`:404`)*, et `bringsOf` n'en a plus | Un commentaire trompeur sur la fonction neuve du lot, dans les deux fichiers que la prochaine story lira en premier |
| 8 | 🟡 mineur | `STORY-4.6:103` et `:272` | La story dit encore **« 40 versions »** ; le lot en livre **42**. Elle a été reprise pour D, E et F, et ces deux chiffres sont restés | Même famille que le constat 3 |
| 9 | 🟡 mineur | `packages/card-text/src/every-card.test.ts:276` | `const awaken = (CARDS.find((one) => one.id === 'tree') as Card).unit;` — la variable s'appelle `awaken` et porte l'unité de l'**Arbre** | Le garde-fou le plus important du fichier se lit à l'envers |
| 10 | 🟡 mineur | `Docs/moteur/reference.md:466` | La ligne `raise` a gagné `card?` dans sa liste de clés, mais **sa phrase dit toujours seulement** *« l'unité que la carte imprime »* — là où la ligne `summon`, juste au-dessus, explique la carte nommée | Le document se contredit d'une ligne à l'autre |
| 11 | 🟡 mineur | `packages/engine/src/board/notation.ts:465-480` | **`renderPosition` écrit ce que `parsePosition` refuse.** Mesuré : une unité de plateau à `damage: 1` se rend `c3:tree@lower/cross:1/damage-1`, et relire ce texte lève `bad damage "1" … two or more`. Aucun chemin vivant ne produit un 1 aujourd'hui *(le validateur le refuse)*, mais la story annonce *« une carte pourra un jour augmenter les dégâts d'une créature »* — un changement qui le **baisserait** à 1 rendrait la position illisible. ⚠️ L'armure a la même forme d'asymétrie, mais le moteur l'en protège : à zéro il **retire la clé** — mesuré | Un aller-retour cassé, latent, que rien ne signale |
| 12 | 🟡 mineur | `STORY-4.6:137` et `:158` | **La décision E est datée mais ne porte aucun mot de l'utilisateur** — *« trois sorties, et l'utilisateur a choisi la première »*. C'est la seule des six dans ce cas, et c'est **celle qui a changé la taille du lot** | `story-workflow.md` : une attribution invérifiable vaut une attribution fausse. Ici c'est un choix parmi des options, pas une phrase — mais rien ne permet de relire ce qui lui a été présenté |
| 13 | 🟡 mineur | `HANDOVER-STORY-4.6.md:116` | *« les dégâts de 3 ne **mordent** presque sur rien »*. `parler-clair.md` interdit ce mot **nommément** : *« mordre, c'est ce que fait un chien. Un fichier ne mord personne »* | — |

### Les six phrases au présent qui disent encore 38 — constat 3

| Où | La phrase |
|---|---|
| `apps/web/app/page.tsx:19` | *« qui montre les 38 cartes du dépôt telles que leurs fichiers les écrivent »* |
| `apps/web/app/cards/page.tsx:10` | *« Les 38 cartes du dépôt, rangées par classe »* |
| `apps/web/app/cards/page.tsx:37` | *« les 38 lignes `prod` que le seed pose »* |
| `apps/web/lib/__tests__/cards.test.ts:234` | *« parce que les 38 fichiers sont écrits comme `JSON.stringify(…, 2)` les écrit »* — ⚠️ **dans un fichier que ce lot modifie** |
| `supabase/tests/card.test.sql:37` | *« Le seed a déjà posé les 38 du dépôt »* |
| `Docs/commandes/README.md:459` | *« sans lui, les 38 lignes que le seed y pose ne seraient regardées par personne »* |

**Les trois exemptions déclarées sont légitimes**, je les ai lues : `architecture.md:560`
*(« Jusqu'à la story 4.1.4 … Mesuré le 2026-10-27 »)* et les descriptions des
stories closes 4.1.4 et 4.1.5 dans `EPIC-04` sont des phrases **datées sur le
passé**. ✅

**Deux autres sont à la limite, et je ne les compte pas** :
`apps/web/components/cards/__tests__/index.test.tsx:9` cite le critère de fin de
la story 4.1.5, qui est une archive ; `packages/card-text/src/text.ts:182`
raconte au passé une phrase supprimée.

---

## Mon avis sur le refus de `damage: 1` — demandé

**Sur le fond, l'argument du développeur est juste, et sa symétrie est fausse.**

Juste : les dégâts d'un coup valent **un** par défaut, donc `damage: 1` est une
clé qui ne change rien. Le dépôt refuse ailleurs exactement ça — `armor: 0`,
un `count` d'armure nul, un `turns` à zéro.

Fausse : il invoque *« la symétrie avec l'armure »*, et l'armure ne dit pas ça.
Le défaut de l'armure est **aucune armure**, donc `armor: 1` est parfaitement
légal et porte du sens. Le défaut des dégâts est **un**, donc c'est `damage: 1`
qui est le no-op. La règle est bonne ; la raison écrite dans le code est à côté.

**Ce que ça coûte, et c'est mesurable** *(constat 11)* : le refus est posé à
**trois** endroits — le validateur, la notation en lecture, et rien en écriture.
Donc `renderPosition` écrit `/damage-1` et `parsePosition` le refuse. Aujourd'hui
c'est latent. Le jour où une carte **baisse** les dégâts d'une créature — ce que
la story annonce en toutes lettres, ligne 86 —, la position de cette partie ne se
relira plus, et **une partie qui ne se relit plus ne se rejoue plus**.

**Ce que je recommande à l'utilisateur, en deux lignes** :

- garder le refus **sur la carte** — une carte qui écrit `damage: 1` n'écrit rien,
  et le validateur a raison de le dire ;
- **lever le refus dans la notation** — un plateau n'est pas une carte, il décrit
  ce qui *est*, et il doit pouvoir écrire un 1 qu'un changement a posé. Ou, à
  l'inverse, faire que `renderPosition` **n'écrive pas** `damage-1`, comme le
  moteur retire déjà la clé d'armure à zéro. Les deux marchent ; aujourd'hui
  **aucune des deux n'est faite**, et c'est la seule chose qui ne va pas.

Ce n'est pas une contrainte gratuite. C'est une bonne règle posée à un endroit de
trop.

---

## Ce qui est bien fait

- **Les six tests du coup, et leurs deux cas témoins.** Le développeur a mesuré
  que la clé n'était tenue par rien *avant* de continuer, et je l'ai refait : les
  cinq rouges sont les cinq attendus, et le sixième reste vert pour la bonne
  raison. C'est exactement la discipline que `build-test-dev-commands.md` demande.
- **La donnée est juste au fichier près.** Trois versions neuves, trois anciennes
  intactes, et `hardwood/2.json` ne diffère de `1.json` que par la clé annoncée.
  Je l'ai confronté clé par clé, pas de mémoire.
- **Le renversement des couleurs est déclaré avec la décision qu'il renverse**,
  citée entière et datée, à trois endroits — et le test gagne un cas témoin qui
  empêche « tout est vert » de passer.
- **La phrase de l'Animation n'a pas dérivé d'un caractère**, après onze passes
  de la 4.5.
- **Aucun changement non déclaré.** Les 34 entrées de `git status` sont toutes
  dans l'une des deux listes du compte rendu.
- **Le compte rendu ne cache pas ses doutes** : les six qu'il écrit sont réels,
  et deux d'entre eux — le minimum à 2, l'étiquette perdue de l'Animation — sont
  parmi mes constats. Un compte rendu qui pointe lui-même ses faiblesses fait
  gagner une passe.

---

## Ce que je recommande, la plus grave d'abord

1. **Typer la clé `card` d'un effet** *(constat 1)*. Un `wrongType` quand elle
   n'est pas une chaîne, et un test qui le joue. Puis relire la prose des trois
   endroits qui comptent les erreurs du moteur, et relancer `caught-first`.
2. **Corriger `Docs/commandes/README.md:3023`** : 42 versions × 2 = 84 lignes
   *(constat 2)*.
3. **Finir le balayage des comptes** sur les six phrases du tableau ci-dessus
   *(constat 3)*, avec un motif qui ne suppose pas le mot « cartes ».
4. **Corriger la story sur le minimum de `damage`** *(constat 4)* : qu'elle dise
   **deux**, et qu'elle dise qui l'a tranché et pourquoi. Et poser à l'utilisateur
   la question de la notation — voir mon avis ci-dessus.
5. **Écrire la mesure du prix de l'Animation dans la story**, et la soumettre
   *(constat 5)*.
6. **Poser à l'utilisateur la question de l'étiquette de l'Animation**
   *(constat 6)* : la carte ne dit plus ce qu'est un arbre.
7. Les sept mineurs, 7 à 13 — dont les deux commentaires déplacés, qui sont deux
   lignes à remonter.

---

# La passe 2

*Relu le 2026-12-09, après les treize défauts annoncés traités.*

### Verdict : ⚠️ **CONFORME AVEC RÉSERVES**

**Le bloquant est bel et bien bouché** : j'ai rejoué les cinq formes moi-même,
elles sont les cinq refusées sur `summon` **et** sur `raise`, et le nom juste
passe encore avec zéro problème. Les douze autres défauts sont traités, et
plusieurs le sont mieux que demandé. **Mais j'ai trouvé deux lignes neuves que
rien ne tient** — dont celle qui pose les dégâts d'une créature invoquée sur le
plateau, le cœur même de la story —, le balayage des comptes est **encore**
incomplet pour la troisième fois, et la **décision G** reste non appliquée alors
qu'elle ne concerne qu'**une seule carte**.

---

## Les mesures — prises moi-même, après les corrections

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(`vitest run --reporter=json`, `assertionResults`)* | **2802** verts · 0 rouge · **87** fichiers | 2802 / 0 / 87 ✅ |
| `npm run coverage` | **100 %** — 4557 instructions · 3160 branches · 835 fonctions · 3852 lignes | identique ✅ |
| `npm run typecheck` | **0** erreur | 0 ✅ |
| `npm run typecheck:engine` | **0** erreur | 0 ✅ |
| `npm run lint` | **0** erreur | 0 ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` | identique ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | identique ✅ |
| `git diff --cached` | **vide** | vide ✅ |
| `git diff --stat vitest.config.ts` | **vide** — aucune exclusion neuve de la couverture | — |
| le seed, relancé | `md5sum` avant **et** après `npm run write-card-seed` = `ceff4cd4235971436cc2851e20b2b361` — **reproductible** | `ceff4cd4…` ✅ |
| `grep -c "::jsonb"` sur le seed | **84** | 84 ✅ |

**`npm run db:reset` : je ne l'ai PAS lancé** — l'utilisateur travaille en
parallèle et un reset emporterait ses parties. `db:test` seul, à 120 PASS.

**Aucune partie créée en base de mon fait**, donc rien à effacer. Jamais
`--scope prod`.

### Les quatre lignes que j'ai cassées, et leurs empreintes

`md5sum` avant, confronté après : **les quatre fichiers sont rendus octet pour
octet** *(`md5sum -c` : `Réussi` sur les quatre)*, et la suite est verte à 2802.

| Le fichier | Avant et après |
|---|---|
| `packages/engine/src/cards/problems.ts` | `43f7a22cbfb4aaddd2d969ec04690d97` |
| `packages/engine/src/board/notation.ts` | `5902a747a14eaa7824cb305e0a001b94` |
| `packages/engine/src/match/in-force.ts` | `bf6286ce8717b57f41187f7427344aee` |
| `packages/engine/src/match/spell.ts` | `bb31856288b47f5bdc1641c5ded96796` |

---

## 1. Le bloquant — rejoué, pas relu

J'ai écrit les cinq formes moi-même, sur la **vraie** carte de l'Animation et la
**vraie** carte de l'Arbre, et sur les **deux** effets :

| Ce que j'ai écrit sous `card` | `raise` | `summon` |
|---|---|---|
| `42` | `wrongType: the card whose unit it puts down is not named by words` | la même |
| `null` | la même | la même |
| `{ id: 'tree' }` | la même | la même |
| `['tree']` | la même | la même |
| `true` | la même | la même |
| **`'tree'`** *(le nom juste)* | **0 problème** | 0 *(hors un `mayBeTaken` propre à ma carte d'essai)* |

**Les cinq formes sont refusées, chacune avec son nom de problème, et le nom
juste passe encore.** Le remède n'est donc pas un refus général. ✅

**Et le compte des erreurs du moteur est juste et cohérent aux trois endroits** :
`problems.ts:4` et `:12` disent *« fourteen sentences … Eleven of the fourteen
are caught here … the other three are declared »*, `caught-first.test.ts:28` dit
*« fourteen since 4.6 »*, `.claude/rules/language.md:377` dit *« quatorze …
onze … trois »*. ⚠️ **Et ce compte n'est pas recopié** : `caught-first.test.ts`
le **fabrique** depuis `REACHABLE.length + NOT_CAUGHT.length` et le confronte à
la prose des trois fichiers, sans qu'aucun nombre soit écrit dans le test. C'est
le bon garde-fou, et il est vert. ✅

### 🟠 Mais la moitié de la correction n'est tenue par rien

`problems.ts` appelle `namesACard` à **deux** endroits : `:1023` pour `summon`,
`:1077` pour `raise`. **Le test neuf ne joue que `summon`**
*(`problems.test.ts:512`, `effects: [{ does: 'summon', … }]`)*.

**Mesuré** : j'ai remplacé la ligne `:1077` par un commentaire — donc supprimé
la vérification de la forme sur `raise` — et lancé la suite entière :

```
passed 2802 FAILED 0
```

**Zéro rouge.** La règle n'est tenue, sur `raise`, par rien du tout — et `raise`
est **le seul effet qu'une vraie carte du dépôt emploie avec `card`**
*(l'Animation)*. C'est exactement la forme que
[`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md)
nomme : *« une branche exécutée n'est pas une branche éprouvée »*. La couverture
est à 100 % sur cette ligne, et elle ne prouve rien.

---

## 2. 🟠 Et la clé centrale de la story n'est pas tenue sur le plateau

Le compte rendu annonce, dans ses fichiers livrés, *« **la clé `damage` que
`summoned` oubliait de poser sur le plateau** »* — `spell.ts:749` :

```ts
...(template.damage === undefined ? {} : { damage: template.damage }),
```

**Mesuré** : j'ai remplacé cette ligne par un commentaire, et lancé la suite
entière :

```
passed 2802 FAILED 0
```

**Zéro rouge.** Donc, sans cette ligne, l'Animation lèverait des Arbres qui
frappent à **un** au lieu de **trois** — la promesse même de la story — et
**aucun test ne s'en apercevrait.**

**Pourquoi aucun ne le voit**, et c'est la seconde forme que
`build-test-dev-commands.md` décrit — *« une assertion qui regarde à côté »*.
Le test qui joue l'Animation, `packages/cards/classes.test.ts:578`, s'appelle
*« awaken stands up what the card prints: inert, **THREE tokens of armour**,
walking, holding its four neighbours »* et lit **trois** grandeurs :

```ts
expect(match.board.unitAt(s('c2'))?.armor).toBe(3);
expect(match.board.unitAt(s('c2'))?.speed).toBe(1);
expect(match.board.unitAt(s('c2'))?.coverage).toEqual({ shape: 'cross', range: 1 });
```

**Il ne lit pas `damage`.** Les six tests du coup, eux, sont excellents — mais
ils posent l'Arbre **à la main**, dans une position écrite en notation ; aucun ne
part d'une **carte jouée**. Le chemin carte → effet → plateau n'est donc éprouvé
pour `damage` nulle part.

*(Le reste de la clé est, lui, bien tenu : j'ai recassé
`(unit.damage ?? ONE_TOKEN)` dans `blowTakes` et obtenu **5 rouges nommés**, les
cinq de `activation.test.ts` — les mêmes qu'à la passe 1.)*

---

## 3. Les trois clés neuves, et les trois questions posées à chacune

| La clé | Qu'accepte-t-elle ? | Que produit son écriture ? | L'aller-retour tient-il ? |
|---|---|---|---|
| `UnitTemplate.damage` | **éprouvé** : `1`, `0`, `-2`, `1.5`, `'three'` refusés chacun avec son nom, `3` accepté — `problems.test.ts:488` | *(une carte ne s'écrit pas en notation)* | — |
| `Unit.damage` | **éprouvé** : `damage-1`, `damage-0`, `damage-x`, `damage-03` et le doublon refusés — `notation.test.ts:572-580` | **éprouvé, et je l'ai remesuré** : `damage: 1` s'écrit **sans le mot**, `2`, `3`, `7` s'écrivent `/damage-N` | **oui, dans les deux sens** — mesuré sur `undefined, 1, 2, 3, 7` : tous se relisent, et `1` revient `undefined`, ce qui **veut dire un** |
| `Effect.card` | **éprouvé** : cinq formes refusées *(ci-dessus)*, plus les trois dûs — carte inconnue, carte sans unité, carte non amenée | ⚠️ **ce qu'elle produit sur le plateau n'est PAS éprouvé** — constat 2 ci-dessus | — |

**Donc il reste une forme non vérifiée, et c'est celle de la clé `card`** : ce
que son écriture **produit**. C'est le défaut de cette passe, et c'est la même
famille que le bloquant de la passe 1 — la leçon que le compte rendu écrit
lui-même, appliquée à moitié.

**Et la brisure du mineur 11 donne bien 1 rouge nommé**, comme annoncé :
`notation.test.ts :: the damage a unit deals writes nothing when it is one, so a
position always reads back — both directions`. ✅ L'argument corrigé est écrit
aux trois endroits annoncés : `notation.ts:493-499`, `STORY-4.6:103-107`, et le
compte rendu. ✅

---

## 4. 🟠 Le balayage des comptes est **encore** incomplet, et le compte rendu l'affirme fini

Le compte rendu écrit : *« les sept sont corrigées, et **le seul 38 qui reste**
est la phrase datée d'`architecture.md:560` »*. **C'est faux.** Balayage refait
**depuis la racine**, sur `Docs .claude packages apps scripts supabase
artifacts/epics` :

### a) La même phrase que le majeur 2, dans un fichier du lot — et elle n'a pas été touchée

`scripts/write-card-seed.ts:12-13` :

> *« 39 cartes × 2 environnements = **76 lignes** de JSON échappé. »*

Le seed pose **84** lignes — mesuré, `grep -c "::jsonb"` → 84 — et le bon
multiplicande est **42 versions**. ⚠️ **C'est mot pour mot la faute du majeur 2
de la passe 1**, corrigée dans `Docs/commandes/README.md:3023` *(qui dit
maintenant bien « 42 versions × 2 = 84 », vérifié)* et **laissée ici, dans le
diff du même lot, sur la ligne juste en dessous de celle qu'il a éditée**
*(38 → 39)*. C'est, pour la troisième fois, un nombre corrigé dans une phrase
sans relire la phrase.

### b) Quatre phrases **au présent** disent encore 38 — trois dans des fichiers du lot

| Où | La phrase | Dans le lot ? |
|---|---|---|
| `packages/card-text/src/dictionary.ts:82` | *« le **Cycle** est une réaction qui pose une réaction, la seule des **38** à deux niveaux d'emboîtement »* | **oui** |
| `packages/card-text/src/every-card.test.ts:100` | *« Aucune des **38** n'est gratuite »* | **oui** |
| `apps/web/components/cards/__tests__/index.test.tsx:92` | *« **38** blocs de JSON fabriqués d'un coup »* | **oui** |
| `apps/web/components/cards/index.tsx:24` | *« **38** blocs d'un coup, c'est lourd pour rien »* | non |

Aucune des quatre n'est datée ni au passé : les quatre parlent du dépôt
**aujourd'hui**, et aucune ne figure dans les exemptions déclarées.

⚠️ **Pourquoi son motif les a ratées, encore** : les quatre écrivent « 38 »
**sans le mot « cartes » à côté**. Un motif qui suppose le mot suivant rate ce
qui compte en sous-entendu. La cause qu'il a écrite — *« un balayage se lance
sur la racine »* — est juste et insuffisante : il faut aussi que le **motif** ne
suppose rien.

**Et les exemptions, elles, tiennent** : `architecture.md:560` et `:564`,
`EPIC-04:115-116` *(stories closes)*, `packages/card-text/src/text.ts:182`
*(« elle **a eu** une phrase pendant un mois »)* sont du passé daté. ✅

### c) Deux « 39 lignes » qui devraient être 42 — 🟡

Le seed pose **42 lignes par environnement**, pas 39 : il porte **toutes** les
versions.

| Où | La phrase |
|---|---|
| `Docs/commandes/README.md:459` | *« sans lui, les **39 lignes** que le seed y pose ne seraient regardées par personne »* |
| `apps/web/app/cards/page.tsx:37` | *« il était écrit `local` en dur, donc les **39 lignes** `prod` que le seed pose n'étaient lues par personne »* |

*(Les autres « 39 » que j'ai lus un par un sont justes : ils comptent des
**cartes**, et il y en a 39.)*

---

## 5. 🟠 La décision G non appliquée — mon chiffre et mon avis, puisqu'ils sont demandés

**Déclarée honnêtement dans la story ?** ✅ Oui, et bien : `STORY-4.6:338-352`
porte une section intitulée *« Ce que G demande et que ce lot ne fait PAS
encore »*, avec les mots entiers de l'utilisateur, les cinq points de la règle,
et même le fait que la question lui a été mal posée.

**Dans le compte rendu ?** ❌ **Non, et il dit même le contraire** — voir le
constat 🟡 plus bas.

### Combien de cartes la décision G concerne — **mesuré**

J'ai parcouru les 39 cartes du dépôt, version la plus récente de chacune, en
cherchant tout `summon` et tout `raise`, où qu'il soit *(sort, pouvoir d'une
pièce, réaction)* :

| La carte | Ce qu'elle invoque | Son étiquette dit-elle déjà les chiffres ? |
|---|---|---|
| **Animation** `awaken` | `raise(card: "tree")` — **elle nomme une autre carte** | ❌ **non** : *« Animation (awaken) — Sort — 6 cristaux verts »*, et plus aucune étiquette |
| **Cycle** `cycle` | `summon` de sa **propre** unité | ✅ *« Créature — Portée croix 1 · Déplacement 1 »* |
| **Nécrose** `necrosis` | `summon` de sa propre unité *(un spore)* | ✅ *« Créature — Obstacle »* |
| **Vieille souche** `old-stump` | `summon` de sa propre unité *(une souche)* | ✅ *« Créature — Obstacle »* |

> **Quatre cartes sur 39 invoquent une créature. Trois montrent déjà leurs
> chiffres parce qu'elles impriment leur propre unité. Il en reste UNE :
> l'Animation.**

### Et ce lot lui a **retiré** son étiquette — régression mesurée

`git diff packages/card-text/cards.fr.txt` :

```diff
-Animation (awaken) — Créature — 6 cristaux blancs
-  Portée croix 1 · Déplacement 1 · Armure 3
+Animation (awaken) — Sort — 6 cristaux verts
```

Avant ce lot, un joueur qui lisait l'Animation apprenait ce qu'un arbre tient,
de combien il marche et combien de coups il encaisse. **Il ne l'apprend plus.**

### Mon avis, franchement : **c'est un défaut, pas une exclusion légitime**

Quatre raisons, dans l'ordre de leur poids :

1. **Le travail ne touche pas « toutes les cartes qui invoquent » : il touche
   une carte.** Le compte rendu et la story le présentent comme *« un travail de
   `packages/card-text` »*, ce qui suggère une ampleur que la mesure ne trouve
   pas. Lire l'étiquette de la carte que `card` nomme et la montrer sous le sort
   est un lecteur de plus dans un paquet sans dépendance, sur **une** carte.
2. **G n'est pas une idée venue d'ailleurs : c'est la réponse de l'utilisateur
   au majeur 6 de la passe 1.** Laisser G non appliquée laisse donc le majeur 6
   non corrigé — rebaptisé « écart déclaré ».
3. **Le lot fait perdre de l'information au joueur.** Ce n'est pas une
   fonctionnalité en attente, c'est une régression par rapport à `HEAD`.
4. **La règle de compréhension de la 4.1.6 n'est plus tenue par cette carte** :
   *« un joueur qui n'a jamais vu ce jeu comprend-il cette phrase, seul ? »*.
   Non — il lit *« les arbres sont désormais des créatures »* et doit aller
   chercher une carte qu'il **ne peut pas piocher** pour savoir ce que c'est.

**Ce que je ne reproche pas** : le mot reste **« Dégâts »** *(décision C)*, et
c'est bien ce que la story écrit, en signalant que *« attaque »* était une
tournure orale. ✅ Et **aucun caractère d'icône n'a été inventé** dans
`cards.fr.txt` ni `cards.en.txt` — la story range les icônes épée/bouclier à
l'Epic 5, ce qui est la bonne place. ✅

---

## 6. Le prix de l'Animation — ma mesure, et mon avis sur son argument

**La formule du §6.3 du PRD**, lue dans le document :
`Prix = 2 × (cases contrôlées) + 2 × (portée max) + 3 × (déplacement) + effets − faiblesses`,
*« ramené sur l'échelle de 1 à 10 »*.

**Refaite carte par carte, sur les fichiers** :

| La carte | Ce qu'elle imprime | Le calcul | Formule | Son prix |
|---|---|---|---|---|
| **Arbre** `tree` | croix 1 *(4 cases)*, déplacement 1 | 2×4 + 2×1 + 3×1 | **13** | 3 verts |
| **Cycle** `cycle` | croix 1, déplacement 1 — le même corps | 2×4 + 2×1 + 3×1 | **13** | 3 blancs |
| **Pavois** `pavise` | aucune portée, déplacement 1, armure 3 | 2×0 + 2×0 + 3×1 | **3** | 2 gris |
| **Cavalier** `rider` | étoile 1 *(8 cases)*, déplacement 3 | 2×8 + 2×1 + 3×3 | **27** | 4 gris |

**Les quatre chiffres de la story sont exacts** — 13, 13, 3, 27. ✅ Et sa
conclusion tient : l'Arbre est le corps du Cycle *(3 cristaux)* plus une armure
de 3, donc **≈ 4 cristaux**, et l'Animation en lève jusqu'à neuf pour 6.

### Son argument « le montage est devenu monocolore » — vrai, et je le chiffre

**Vrai, et ce n'est pas un détail.** Avant la décision F, la ligne forte
*« Futaie puis Animation »* demandait **4 verts puis 6 blancs** : deux couleurs,
et un cristal gagné ne prend qu'**une** couleur par tour. Après F, elle demande
**4 verts puis 6 verts = 10 verts**, soit **exactement le plafond de cristaux**
d'une partie *(`crystalCap` = 10)*.

**De combien c'est plus fort** : la ligne cesse d'être un pari sur la
consécration et devient **mécaniquement sûre** pour un Druide monochrome. Ça ne
change ni le nombre d'arbres ni le nombre de tours — donc, en prix, **l'écart
vaut de l'ordre d'un cristal** : l'Animation se joue aujourd'hui comme une
carte à 5 se jouait dans l'ancien partage de couleurs.

**Mon avis** : **garder 6 verts**, comme il le propose. L'argument de
l'utilisateur du 2026-12-08 tient toujours — *« c'est une carte tres lente, donc
elle ne doit pas couter 9 »* —, et son prix réel reste *1 ou 4 verts de bois,
puis 6*, sur deux tours au moins, à une activation par tour. Si l'utilisateur
veut reprendre le cristal que F a offert, **7 verts** est la réponse
conservatrice ; mais le levier juste reste **le nombre d'arbres**, parce que
c'est lui qui fait l'écart entre un cas réaliste *(un ou deux arbres)* et le cas
extrême *(neuf)*.

⚠️ **Et le critère de fin reste à moitié tenu** : la mesure est désormais écrite
dans la story *(`:354-391`)*, ce que le majeur 5 demandait. Elle n'a **pas** été
soumise à l'utilisateur, et le développeur le dit. C'est à la session qui me
lance de le faire.

---

## Les treize défauts de la passe 1 — ce que j'ai constaté, un par un

| # | Annoncé | Constaté |
|---|---|---|
| **1** 🔴 | la clé `card` typée, les deux effets, un test et son cas témoin, 1 rouge | ✅ **sur le comportement** — cinq formes refusées sur `summon` **et** `raise`, nom juste accepté, 1 rouge nommé à la brisure de `namesACard`. ⚠️ **mais la branche `raise` n'est tenue par aucun test** — voir ci-dessus |
| **2** 🟠 | `README.md:3023` → « 42 versions × 2 = 84 », compté | ✅ la ligne le dit, et `grep -c "::jsonb"` rend **84** |
| **3** 🟠 | sept phrases corrigées, « le seul 38 qui reste est `architecture.md:560` » | ❌ **faux** — `write-card-seed.ts:13` dit encore « 76 lignes », et **quatre** phrases au présent disent encore 38 |
| **4** 🟠 | la story dit « au moins 2 », avec un encadré qui dit qui a tranché | ✅ `STORY-4.6:88`, `:93-112`, `:401` — les trois disent deux, et l'encadré dit *« c'est **moi** qui l'ai tranché, et personne ne me l'a demandé »*, avec ce qu'on perd. **La story et le code disent la même règle.** Vérifié que `damage: 1` figure bien dans la liste des refus de la story |
| **5** 🟠 | le prix mesuré et écrit dans la story, non soumis | ✅ écrit, mesure **exacte** *(je l'ai refaite)*. ❌ non soumis — à faire par la session appelante |
| **6** 🟠 | réglé par la décision G | ⚠️ **la décision est prise, le travail ne l'est pas** — constat 🟠 ci-dessus |
| **7** 🟡 | les deux commentaires remis sur leurs fonctions | ✅ `spell.ts:709` documente `putDown`, `:727` documente `summoned` *(tireurs et directions)* ; `problems.ts:381` documente `namesACard`, `:404` `summonsNamed`, `:443` `bringsOf` |
| **8** 🟡 | « 42 versions » aux deux endroits de la story | ✅ aucun « 40 versions » ne subsiste |
| **9** 🟡 | `const tree` | ✅ `every-card.test.ts:276` — `const tree = …id === 'tree'`, et `const raise` pour l'Animation juste au-dessus |
| **10** 🟡 | la phrase de `raise` dans `reference.md` | ✅ `:466` — *« celle que la carte imprime, ou celle de la carte que `card` nomme »* |
| **11** 🟡 | `renderPosition` n'écrit plus `damage-1`, deux tests, 1 rouge, argument corrigé | ✅ **tout vérifié** : aller-retour mesuré sur cinq valeurs, 1 rouge nommé, et l'argument juste écrit à `notation.ts:493-499`, `STORY-4.6:103-107` et dans le compte rendu |
| **12** 🟡 | la décision E dit qu'il n'y a aucun mot de l'utilisateur | ✅ `STORY-4.6:182-195` — *« sans un mot de lui, et c'est la seule des sept décisions dans ce cas »*, le texte de l'option choisie **cité en entier**, et *« C'est son choix, pas ses mots »*. C'est la bonne forme |
| **13** 🟡 | « mordent » retiré | ✅ le mot ne paraît plus que dans la ligne qui annonce son retrait. ⚠️ **deux autres mots interdits restent** — voir le constat 🟡 |

**Les changements non déclarés : aucun, encore.** J'ai confronté les 35 fichiers
modifiés aux deux listes du compte rendu — « Les fichiers livrés » et le tableau
du balayage — et **les 35 y sont**. Les 7 entrées non suivies sont les 3 cartes
neuves, les 2 documents de la story, et les 2 dossiers de l'utilisateur,
écartés comme convenu. ✅

---

## Constats de la passe 2

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 14 | 🟠 majeur | `packages/engine/src/match/spell.ts:749` · `packages/cards/classes.test.ts:578` | **La ligne qui pose les dégâts d'une créature invoquée sur le plateau n'est tenue par rien.** Supprimée, la suite reste verte à **2802**. Le seul test qui joue l'Animation lit l'armure, la vitesse et la portée de l'arbre levé — **pas ses dégâts** | La promesse centrale de la story — *un Arbre invoqué frappe à 3* — n'est éprouvée nulle part sur le chemin **carte → effet → plateau**. Les six tests du coup posent l'Arbre à la main, en notation ; aucun ne part d'une carte jouée |
| 15 | 🟠 majeur | `packages/engine/src/cards/problems.ts:1077` · `problems.test.ts:512` | **La moitié de la correction du bloquant n'est tenue par rien.** `namesACard` est appelé pour `summon` **et** pour `raise` ; le test neuf ne joue que `summon`. Supprimée, la vérification sur `raise` laisse la suite verte à **2802** — et `raise` est le seul effet qu'une **vraie** carte du dépôt emploie avec `card` | Le trou que la passe 1 a joué peut se réouvrir sur l'effet qui compte, sans qu'un seul test rougisse. Une branche à 100 % de couverture et à zéro preuve |
| 16 | 🟠 majeur | `scripts/write-card-seed.ts:13` · `packages/card-text/src/dictionary.ts:82` · `packages/card-text/src/every-card.test.ts:100` · `apps/web/components/cards/__tests__/index.test.tsx:92` · `apps/web/components/cards/index.tsx:24` | **Le balayage des comptes est incomplet pour la troisième fois, et le compte rendu affirme le contraire.** *« 39 cartes × 2 = **76 lignes** »* subsiste dans un fichier du lot, sur la ligne juste sous celle qu'il a éditée — **la faute exacte du majeur 2**. Et **quatre** phrases au présent disent encore **38**, dont trois dans des fichiers de ce lot | Le compte rendu porte une affirmation fausse *(« le seul 38 qui reste »)*, et le compte des cartes a maintenant dérivé **sept fois** en deux stories. La cause neuve est le **motif**, pas le périmètre : les quatre écrivent « 38 » sans le mot « cartes » |
| 17 | 🟠 majeur | `packages/card-text/cards.fr.txt:10` · `cards.en.txt:10` · `STORY-4.6:338-352` | **La décision G n'est pas appliquée, et elle ne concerne qu'une carte** — mesuré : 4 des 39 cartes invoquent une créature, 3 montrent déjà leurs chiffres parce qu'elles impriment leur propre unité. **Il reste l'Animation.** Et ce lot lui a **retiré** son étiquette : le diff de la feuille montre *« Portée croix 1 · Déplacement 1 · Armure 3 »* supprimée | C'est le majeur 6 de la passe 1, non corrigé mais rebaptisé en écart déclaré. Un joueur qui lit l'Animation ne sait plus ce qu'est un arbre, et la carte de l'Arbre **ne se pioche pas**. C'est une régression par rapport à `HEAD`, pas une fonctionnalité en attente |
| 18 | 🟡 mineur | `Docs/commandes/README.md:459` · `apps/web/app/cards/page.tsx:37` | *« les **39 lignes** que le seed y pose »*. Le seed pose **42** lignes par environnement — il porte toutes les versions, pas une par carte. Les deux ont été corrigées de 38 à 39, et 39 n'est pas le bon nombre non plus | Même famille que le constat 16 : un nombre corrigé sans relire ce qu'il compte |
| 19 | 🟡 mineur | `HANDOVER-STORY-4.6.md` — la ligne 6 du tableau des majeurs, et le doute n°1 | **Le compte rendu dit deux choses que la story contredit.** Le majeur 6 est donné pour *« réglé par sa décision G »* — une décision n'est pas une correction —, et le doute n°1 dit *« je l'ai signalé à l'utilisateur ; **il n'a pas tranché** »*, alors que la story cite sa décision G entière et datée. La seule trace de l'écart dans le compte rendu est une ligne de « ce qui n'a pas été fait » qui l'attribue à *« une décision de l'utilisateur »* encore attendue | `story-workflow.md` : *« un écart tu, découvert par le relecteur, est un défaut majeur »*. Ici l'écart est écrit dans la story — bien écrit — et **effacé du compte rendu**, qui est le document que la relecture confronte |
| 20 | 🟡 mineur | `STORY-4.6:391` · `STORY-4.6:297` | **Deux mots interdits par [`parler-clair.md`](../../.claude/rules/parler-clair.md)**, nommément : *« qu'aucun effet du moteur ne sait **borner** aujourd'hui »* *(la table dit : « borner une carte → lui mettre une limite »)*, et *« une armure **bon marché** »* *(« bon marché parle d'un prix en argent »)*. ⚠️ Le second se discute — on paie bien des cristaux, et la règle exempte « acheter » pour cette raison exacte ; elle n'exempte pas « bon marché » | Deux lignes à récrire. *(Le mineur 13 a bien retiré « mordent ».)* |

---

## Ce qui est bien fait, et qui mérite d'être dit

- **Le bloquant est corrigé au bon endroit, et pour la bonne raison.** `namesACard`
  type la valeur et laisse les trois questions de liste à `summonsNamed` : la
  séparation est juste. J'ai rejoué les cinq formes sur les deux effets.
- **L'aller-retour de la notation est le meilleur travail de cette passe.** Le
  choix de ne jamais écrire `damage-1` plutôt que de lever le refus en lecture
  garde la règle *« un s'écrit en n'écrivant rien »* dans les deux sens, et il
  est tenu par un test qui rougit nommément. Mesuré sur cinq valeurs.
- **L'argument faux a été retiré et remplacé, aux trois endroits annoncés.** Le
  dépôt dit maintenant pourquoi l'armure et les dégâts ne sont pas symétriques,
  au lieu d'affirmer qu'ils le sont.
- **La décision E est écrite dans la forme exacte qu'il fallait** : aucun mot de
  l'utilisateur, le texte de l'option qu'il a choisie cité en entier, et la
  phrase *« c'est son choix, pas ses mots »*. C'est le remède du bloquant 1 de
  la story 4.5, appliqué sans qu'on ait eu à le redemander.
- **Le compte des erreurs du moteur est mesuré, pas recopié**, et les trois
  endroits qui le portent disent la même chose. Le garde-fou fabrique ses
  nombres depuis la longueur des listes : il n'y a aucun nombre écrit dans le
  test.
- **La mesure du prix est exacte au point près** : j'ai refait les quatre
  calculs de la formule du §6.3 sur les fichiers, et les quatre tombent juste.
- **Le compte rendu nomme encore ses propres faiblesses**, et deux de ses six
  doutes sont des constats réels. C'est ce qui fait gagner des passes.

---

## Ce que je recommande, la plus grave d'abord

1. **Écrire un test qui lit les dégâts d'un Arbre levé par l'Animation**
   *(constat 14)* — une assertion de plus dans
   `packages/cards/classes.test.ts:578`, et son titre qui le dit. Puis casser
   `spell.ts:749` et vérifier qu'il rougit **nommément**.
2. **Jouer les cinq formes sur `raise` dans le test du validateur**
   *(constat 15)*, et vérifier que supprimer `problems.ts:1077` rougit.
3. **Appliquer la décision G sur l'Animation** *(constat 17)* : une carte, un
   lecteur dans `packages/card-text`. Ou, si l'utilisateur préfère la reporter,
   **qu'il le dise lui-même** — ce n'est pas une exclusion que le développeur
   peut décider, puisque c'est sa décision à lui qui est en attente.
4. **Finir le balayage** *(constats 16 et 18)* avec un motif qui ne suppose
   aucun mot après le nombre : `grep -rn -E "\b(38|39|40|76)\b"` sur la racine,
   et lire chaque ligne. Corriger `write-card-seed.ts:13` en **42 versions × 2
   = 84**.
5. **Corriger le compte rendu** *(constat 19)* : dire que G n'est pas appliquée,
   et retirer *« il n'a pas tranché »*.
6. **Soumettre le prix de l'Animation à l'utilisateur** — avec la mesure
   ci-dessus et l'écart qu'a creusé la décision F.
7. Les deux mots de `parler-clair.md` *(constat 20)*.

---

### Le statut de la passe 2 — 🔨 **EN COURS** : **4 majeurs et 3 mineurs à traiter**

**La story n'est pas close.** Le bloquant de la passe 1 est bien bouché et douze
des treize défauts sont traités, mais deux lignes neuves du moteur ne sont
tenues par aucun test — dont celle qui pose les dégâts sur le plateau —, le
compte des cartes a dérivé une troisième fois, et **la décision G de
l'utilisateur, qui ne concerne qu'une seule carte, n'est pas appliquée** : je la
compte comme un défaut, et non comme une exclusion légitime.


---

# La passe 3

*Relue le 2026-12-09, sur l'arbre non commité.*

## Verdict : ⚠️ **CONFORME AVEC RÉSERVES**

Les sept défauts de la passe 2 sont traités, et **les deux lignes du moteur qui
n'étaient tenues par rien le sont maintenant** : j'ai cassé chacune et compté les
rouges nommément. La décision **G** est appliquée sur l'Animation, la ligne est
bien **engendrée** — je l'ai prouvé en changeant les chiffres de l'Arbre —, et le
troisième paramètre de `cardText` est un bon choix de conception. Mais **trois
choses ne tiennent pas** : la règle de G n'est tenue par **aucun test** sur les
deux écrans *(0 rouge quand je la casse)*, la raison écrite pour ne pas appliquer
la **seconde moitié de G** est contredite par les feuilles commitées, et la story
affirme encore que ce lot **ne fait pas** ce qu'il fait.

## Les mesures — toutes reprises, aucune recopiée

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(reporter JSON)* | **2808** verts / **0** rouge / **87** fichiers | 2808 · 87 ✅ |
| `npm run coverage` | **100 %** — 4580 instructions · 3183 branches · 840 fonctions · 3868 lignes | identique ✅ |
| `npm run typecheck` | **0** erreur | ✅ |
| `npm run typecheck:engine` | **0** erreur | ✅ |
| `npm run lint` | **0** erreur | ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` | ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | ✅ |
| `npm run write-card-seed` *(relancé)* | `ceff4cd4235971436cc2851e20b2b361` **inchangé** — engendré et reproductible | ✅ |
| `git diff --stat vitest.config.ts` | **vide** | ✅ |
| `git diff --cached` | **vide** — rien n'est stagé | ✅ |
| les comptes de données | **42** versions · **39** cartes · **84** lignes `::jsonb` dans le seed | ✅ |

*(`npm run db:reset` n'a pas été relancé : l'utilisateur travaille en parallèle
sur ce dépôt, et `db:test` seul suffisait à mesurer les 120.)*

**Ce que j'ai cassé, et rendu octet pour octet** — les quatre empreintes
confrontées après remise en place, et la suite laissée **verte à 2808** :

| Le fichier | Empreinte avant | Après remise |
|---|---|---|
| `packages/cards/tree/1.json` | `cde50dbd0f8043a85b3603dcbb230a6b` | identique |
| `packages/card-text/src/text.ts` | `149bc67bda697dcd6b18c7eed140b9fa` | identique |
| `packages/engine/src/match/spell.ts` | `bb31856288b47f5bdc1641c5ded96796` | identique |
| `packages/engine/src/cards/problems.ts` | `43f7a22cbfb4aaddd2d969ec04690d97` | identique |
| `apps/web/components/cards/index.tsx` · `components/simulation/in-hand.tsx` | `md5sum -c` : **Réussi** | identiques |

Aucune partie créée en base *(`select count(*) … where scope='local' and not
shipped` → **0**)*, aucun serveur lancé, et le fichier jetable écrit à la racine
pour lire une carte a été supprimé dans la même commande.

---

## Les sept défauts de la passe 2 — vérifiés un par un

| # | Ce que j'ai mesuré | Tenu ? |
|---|---|---|
| **14** 🟠 la pose de `damage` sur le plateau | ligne `spell.ts:749` supprimée → **1 rouge nommé** : *« awaken stands up what the card prints: inert, THREE tokens of armour, walking, holding its four neighbours »*. Et le test lit bien **les dégâts**, sur **les quatre** arbres : `classes.test.ts:610` pour `c2`, puis la boucle `615` sur `c1 c2 c3 b2`. **Les quatre cases sont les bonnes** : la position pose des bois en `c1 c2 c3 b2 g6`, une **montagne** en `d2`, une forteresse en `a4` ; la zone est une étoile de 1 autour de `c2`, donc `d2` en fait partie et n'est pas un bois. Sa trouvaille est réelle | ✅ |
| **15** 🟠 `namesACard` sur les **deux** effets | brisé **séparément** dans chaque branche. Branche `summon` : **1 rouge nommé**. Branche `raise` : **1 rouge nommé** — le même test, *« refuses a named card that is not named by words — five shapes, on BOTH effects »*. La branche qui sert est désormais couverte | ✅ |
| **16** 🟠 le compte, troisième cause | balayage refait moi-même depuis la racine, motifs **nus** `\b38\b`, `\b76\b`, `\b39\b`, `\b40\b`, `\b42\b`, puis `\b(38\|76\|40) (cartes\|cards\|créatures\|versions\|lignes\|blocs)`. **Aucun compte faux au présent ne reste.** Les trois « 38 » encore écrits sont les trois qu'il déclare garder, et ils sont bien datés sur le passé : `Docs/architecture.md:560`, et les descriptions des stories closes **4.1.4** et **4.1.5** d'`EPIC-04`. `scripts/write-card-seed.ts:14` dit **84 pour 42 versions**, `Docs/commandes/README.md:3023` **42 × 2 = 84** — et les deux sont **mesurés** : `grep -c '::jsonb'` rend 84 | ✅ |
| **17** 🟠 la décision G | appliquée sur l'Animation, dans les deux langues *(détail plus bas)*. **Mais sa seconde moitié ne l'est pas, et la raison écrite est fausse** — constat **22** | ⚠️ partiel |
| **18** 🟡 « 39 lignes » → 42 | `Docs/commandes/README.md:459` dit **42 lignes**, `apps/web/app/cards/page.tsx:37` dit **42 lignes** | ✅ |
| **19** 🟡 les deux phrases qui se contredisaient | le compte rendu ne porte plus qu'une lecture : le doute n°1 est barré et renvoie au majeur 17 | ✅ |
| **20** 🟡 les mots de `parler-clair.md` | *« borner »*, *« bon marché »* et *« la borne »* sont partis. **Mais j'en trouve deux autres de la liste** — constat **24** | ⚠️ partiel |

---

## Mon jugement sur la ligne engendrée — ✅ **c'est le bon choix, et il est prouvé**

**Ce que les feuilles commitées disent**, lues et non déduites :

```
Animation (awaken) — Sort — 6 cristaux verts
  Choisissez une case, à 4 cases ou moins de votre héros.
  Animez vos bois sur cette case et ses voisines.
  Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer.
  Chaque Arbre a 3 dégâts et 3 jetons d’armure.
```

```
Awaken (awaken) — Spell — 6 green crystals
  …
  Each Tree has 3 damage and 3 armour tokens.
```

**La règle de compréhension de la 4.1.6 est tenue dans les deux langues.** Un
joueur qui n'a jamais vu ce jeu lit une phrase à sujet, verbe, complément, avec
la créature **nommée** et ses deux chiffres dits en mots — *« 3 dégâts »*,
*« 3 jetons d'armure »*. Aucun mot du code, aucun numéro de cible. **G point 1
est satisfaite** : la carte dit ce qu'elle invoque.

**Et le chiffre se recalcule vraiment.** Je l'ai mesuré, et c'est son argument
principal : `packages/cards/tree/1.json` passé à `damage: 7` et `armor: 9`, la
ligne devient *« Chaque Arbre a 7 dégâts et 9 jetons d'armure. »* — fichier rendu
ensuite octet pour octet *(empreinte `cde50dbd…` confrontée)*. Et deux garde-fous
la paient : les feuilles commitées sont refabriquées à chaque `npm test`, donc une
créature qui change **sans** que les feuilles suivent fait rougir *« the fr sheet
committed beside this package is what the reader produces today »*.

**Casser la règle, et les rouges nommés.** La ligne `...summonsText(card, pen,
brought)` *(`text.ts:179`)* supprimée → **6 rouges nommés** : les deux tests de
feuille, et quatre des six tests du bloc *« what a card says of the creature it
summons »*. Les deux qui restent verts sont les **deux cas témoins négatifs**
*(« says nothing when… », « says nothing for a card that prints its OWN unit »)*,
et c'est leur rôle. Puis, mutation plus fine : `other.unit.damage ?? ONE_TOKEN`
et `other.unit.armor ?? NO_ARMOR` remplacés par **3 et 3 en dur** → **2 rouges
nommés**, *« falls back on the rule when the creature prints neither »* et
*« falls back on the id when the language does not name the creature »*. **La
lecture sur la carte nommée est donc éprouvée**, pas seulement exécutée : les six
tests tiennent la règle et non son voisinage.

## Mon jugement sur le troisième paramètre de `cardText` — ✅ **bien conçu**, ❌ **mais rien ne le tient à l'écran**

**Les trois questions de sa propre leçon, posées à la clé neuve :**

| | Ce que j'ai mesuré |
|---|---|
| **ce qu'il accepte** | `readonly Card[]`, **vide par défaut**. Aucune validation, et il n'en faut aucune : le paquet reçoit des cartes **comme valeurs**, ce qui est tout son propos |
| **ce qu'il produit** | vide → **aucune ligne**, et la carte se lit quand même *(test « says nothing when the named card is not handed over »)* · la carte nommée dedans → la ligne, dans la langue · une carte qui n'est **pas** celle nommée → aucune ligne · une carte nommée **sans unité** → aucune ligne · la même nommée **deux fois** → une seule ligne · la langue qui ne la nomme pas → son `id` nu. **Les six cas sont écrits** |
| **l'écriture relue** — sa troisième question | sans objet : rien ne se relit |

**La frontière du paquet tient.** `dependencies.test.ts` est vert — *« the
card-text package imports nothing but its own files and the engine »* — et le
paramètre ne la touche pas : on **donne** les cartes, comme on donne la langue.
C'est exactement le patron d'`ADR-02`, et c'est la bonne réponse à la question
*« comment lire l'Arbre depuis l'Animation sans savoir où les cartes vivent ? »*.

**Et les deux écrans passent bien ce qu'il faut** : `/cards` passe toutes les
cartes de toutes ses sections *(`components/cards/index.tsx:64`)*, la simulation
passe le catalogue entier que la page lui donne *(`in-hand.tsx:86`,
`shownCards(cards)`)*. L'Arbre y est, donc **l'écran est juste aujourd'hui.**

⚠️ **Mais le défaut vide cache bien quelque chose, et c'est le constat 21** :
j'ai retiré le troisième argument des **deux** écrans et remplacé leurs listes
par `[]` — **0 rouge**. Voir ci-dessous.

## Ma réponse sur la seconde moitié de G — **mesurée, et la raison écrite est fausse**

**Quatre cartes du dépôt invoquent** *(les fichiers de `packages/cards/` où `summon` ou `raise` est écrit)* : l'**Animation**, le **Cycle**, la **Nécrose** et la
**Vieille souche**. Les trois dernières impriment leur propre unité. **Ce
qu'elles portent, lu dans les fichiers :**

| La carte | `damage` | `armor` | Ce que la feuille commitée montre |
|---|---|---|---|
| **Cycle** | absent *(= 1)* | absent *(= aucune)* | `Portée croix 1 · Déplacement 1` |
| **Nécrose** — `unit: {}` | absent | absent | `Obstacle` |
| **Vieille souche** — `unit: {}` | absent | absent | `Obstacle` |

**Donc la réponse est double.** Sur le fond, elles n'ont **ni dégâts ni armure
qui s'écartent de la règle**, et aucune étiquette ne les cache : il n'y a
littéralement rien à montrer qui sorte du défaut du jeu. **Mais aucune des trois
ne dit ses chiffres**, et G point 3 demande qu'on les indique *« de la meme
manière »* même quand le sort ne nomme pas de carte — ce que le chemin nommé
fait, lui, en écrivant les défauts **en clair** *(« Chaque Arbre a 1 dégât et
aucune armure »)*, et pour la raison que le développeur écrit lui-même :
*« parce qu'un joueur ne les devine pas »*. **Les deux chemins traitent donc les
mêmes défauts de deux façons opposées**, et ce n'est pas déclaré.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **21** | 🟠 majeur | `apps/web/components/cards/index.tsx:64,129,136` · `apps/web/components/simulation/in-hand.tsx:86,158,166` | **La décision G n'est tenue par aucun test sur les deux écrans.** J'ai retiré le troisième argument des deux appels et remplacé les deux listes par `[]` : `npx vitest run apps/web` rend **0 rouge**, `npm run lint` ne dit rien, et le compilateur non plus — le paramètre est **facultatif avec un défaut vide**. Les composants `.tsx` ne sont pas mesurés par la couverture, donc les 100 % ne voient rien non plus | **C'est la troisième fois dans cette story qu'une ligne neuve n'est tenue par rien** *(constats 14 et 15)*, et c'est la plus silencieuse : cassée, l'écran montre l'Animation **sans** la phrase que l'utilisateur a demandée, et rien ne le dit. La règle du dépôt est explicite : *« Zéro veut dire que la règle n'est tenue par rien, même à 100 % de couverture »*. Le choix de conception — défaut vide — est bon ; c'est ce qu'il rend invisible qui demande un test |
| **22** | 🟠 majeur | `packages/card-text/src/text.ts:188-190` · `packages/card-text/src/text.test.ts:930` · `HANDOVER-STORY-4.6.md:226` | **La raison écrite pour ne pas appliquer la seconde moitié de G est contredite par les feuilles commitées.** Les trois endroits affirment que le Cycle, la Nécrose et la Vieille souche *« montrent déjà leurs chiffres sur leur étiquette »*. **Mesuré : aucune des trois ne montre ni dégâts ni armure** — `Portée croix 1 · Déplacement 1` pour le Cycle, `Obstacle` pour les deux autres. Elles n'en ont aucun, donc il n'y a rien à montrer **qui s'écarte de la règle** ; mais c'est une tout autre phrase que celle qui est écrite | Un défaut écarté sur une raison fausse a l'air traité : il est écrit, daté, assumé — et c'est ce qui le rend durable *(`story-workflow.md`)*. Et la **question de fond reste ouverte** : le chemin nommé écrit les défauts en clair *« parce qu'un joueur ne les devine pas »*, le chemin propre les tait. Les deux ne peuvent pas avoir raison. **C'est à l'utilisateur de trancher**, pas au développeur : c'est sa décision qui est en jeu |
| **23** | 🟠 majeur | `STORY-4.6-les-degats-et-la-carte-de-l-arbre.md:338-352` | **La story affirme encore que ce lot ne fait pas ce qu'il fait.** La section s'intitule *« ⚠️ Ce que G demande et que ce lot ne fait PAS encore »*, montre l'Animation **sans** sa dernière ligne, et conclut : *« G exige qu'ils soient sur les deux. C'est un travail de `packages/card-text` »*. C'est fait, et c'est le cœur de cette passe | C'est exactement le mineur **19** de la passe 2, d'un cran au-dessus : deux documents de la même story disent le contraire l'un de l'autre. Un lecteur de la story rouvrira un travail terminé, et un relecteur suivant comptera G comme un défaut |
| **24** | 🟡 mineur | `HANDOVER-STORY-4.6.md:202,223,273,283` | **Deux mots de plus de la liste de `parler-clair.md`**, après les trois de la passe 2 : *« épinglé »* *(ligne 223 — la liste dit : « **épingler** un comportement → écrire un test qui échoue si ça change »)* et *« aller-retour »*, trois fois, dont **dans sa propre leçon** *(« si l'aller-retour tient », ligne 283 — la liste dit : « écrire puis relire, et vérifier qu'on retrouve la même chose »)*. ⚠️ **Et je le dis avec sa mesure** : les deux sont des habitudes du dépôt entier — *« épingler »* dans **102** fichiers `.md`, *« lot »* dans **70** stories —, donc ce n'est pas une faute née dans ce lot. Je le relève parce que la liste les nomme, et je laisse l'utilisateur décider s'il veut un balayage du dépôt plutôt qu'une correction locale | Rien pour le code. Pour la lecture : la cinquième passe du même mot en trois passes dit que la liste n'est pas relue, elle est consultée de mémoire |
| **25** | 🟡 mineur | `HANDOVER-STORY-4.6.md:16-73` | **Quatre fichiers touchés à cette passe ne sont dans aucune des deux listes** — `packages/card-text/src/sheet.ts`, `packages/card-text/src/text.test.ts`, `apps/web/components/cards/index.tsx`, `apps/web/components/simulation/in-hand.tsx`. Les quatre sont **expliqués en prose** deux sections plus bas *(« un troisième paramètre à `cardText` et à `cardSheet` … et les deux écrans »)*, donc rien n'est caché ; mais le tableau « Les fichiers livrés » est ce qu'on confronte à `git status`, et il porte en tête l'avertissement *« À la story 4.5, j'ai oublié quatre fichiers … parce que j'écrivais cette liste de tête »*. **Quatre, de nouveau.** Tout le reste de l'arbre s'explique par les deux listes | Faible : le relecteur retrouve les quatre par la prose. C'est la même faute que l'avertissement annonce, au même nombre |
| **26** | 🟡 mineur | `STORY-4.6-…md:354-357` | **Le prix de l'Animation est bien attribué à l'utilisateur, avec sa date, mais sans un seul de ses mots.** Le titre dit *« TRANCHÉ : 6 cristaux verts »* et le corps *« tranché par lui le même jour sur cette mesure »* — c'est la bonne forme et la bonne date. Mais les six autres décisions de cette story citent ses phrases entières, et celle-ci n'en porte aucune, pas même la forme déclarée de la décision **E** *(« c'est son choix, pas ses mots »)* | `story-workflow.md` : *« une attribution invérifiable vaut une attribution fausse »*. Ici l'attribution est datée et crédible, et il manque une ligne pour qu'elle soit vérifiable comme les autres |

**Aucun bloquant.**

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm test` vert | ✅ | **2808** / 0 rouge / 87 fichiers, reporter JSON |
| `coverage` à 100 % | ✅ | 4580 · 3183 · 840 · 3868, tous à 100 % |
| `typecheck` et `typecheck:engine` à zéro | ✅ | 0 erreur chacun |
| `lint` à zéro | ✅ | 0 erreur |
| `check-cards` sans problème | ✅ | `no problem in 39 cards` |
| `db:test` à 120 | ✅ | `Files=2, Tests=120, Result: PASS` |
| `reference.md` §2 porte `damage` et `/damage-3`, §8 **mesuré** | ✅ | `engine-reference.test.ts` vert : le compte est tenu par un test, aucun nombre n'est recopié |
| le glossaire porte **dégâts** → `damage` | ✅ | `.claude/rules/language.md`, et la ligne de la carte qu'un effet nomme avec |
| les deux feuilles refabriquées, l'Arbre s'y lit | ✅ | `Arbre (tree) — Créature — 3 cristaux verts · Portée croix 1 · Déplacement 1 · Armure 3 · Dégâts 3` · `Tree (tree) — Creature …` |
| le prix de l'Animation remesuré et soumis | ✅ | remesuré, soumis, **tranché à 6 verts** — la citation manque *(mineur 26)* |
| **la décision G appliquée** | ⚠️ | appliquée sur l'Animation, **tenue par aucun test à l'écran** *(majeur 21)*, **seconde moitié écartée sur une raison fausse** *(majeur 22)*, et la story dit encore le contraire *(majeur 23)* |

---

## Mon jugement sur les nombres retirés plutôt qu'entretenus — ✅ **honnête, et une fois salutaire**

Il écrit : *« là où le nombre n'apprenait rien, je l'ai retiré au lieu de
l'entretenir »*. J'ai lu les trois endroits, et **les trois sont de la première
sorte** :

| Où | Avant | Après | Mon jugement |
|---|---|---|---|
| `apps/web/components/cards/index.tsx:24` | *« 38 blocs d'un coup, c'est lourd pour rien »* | *« Un bloc de JSON par carte, fabriqués d'un coup »* | **le nombre n'apprenait rien** : la phrase explique pourquoi le JSON n'est fabriqué qu'ouvert, et le raisonnement vaut à 38 comme à 300. Le retirer **rend la phrase plus vraie**, pas moins |
| `packages/card-text/src/every-card.test.ts:100` | *« Aucune des 38 n'est gratuite »* | *« Aucune carte du dépôt n'est gratuite »* | la phrase porte sur **toutes** les cartes ; le nombre était du décor, et c'est lui qui rouillait |
| `packages/card-text/src/text.ts:182` | *« une par forme, héritée par les 38 créatures »* | *« héritée par **toutes** les créatures »* | **le nombre était faux, et pas seulement périmé** : 38 était le compte des **cartes**, jamais celui des créatures. Le retirer supprime une erreur, il n'en cache aucune |

**Ce n'est donc pas une fuite.** Une fuite serait un nombre qui **disait**
quelque chose — un compte qu'un lecteur vient chercher, comme les 42 versions du
seed ou les 120 tests de la base — retiré pour n'avoir plus à le tenir. Aucun des
trois n'est de cette sorte, et il a **gardé** les deux qui disent quelque chose
*(« les 39 cartes du dépôt », « 42 versions × 2 = 84 lignes »)* en les
remesurant. La distinction est la bonne, et il l'a appliquée dans le bon sens.

---

## Ce qui est bien fait

- **Les deux lignes nues de la passe 2 sont tenues, et les rouges sont nommés**,
  pas comptés en bloc. La brisure de chaque branche de `namesACard`
  **séparément** est exactement ce que la passe 2 demandait, et sa trouvaille sur
  `d2` — une **montagne** là où il avait écrit un bois — est réelle : j'ai
  reconfronté les quatre cases à la position, et elles tombent juste.
- **La ligne engendrée est le bon choix, et c'est le seul des trois qui ne peut
  pas mentir.** Je l'ai éprouvé en changeant les chiffres de l'Arbre, pas en le
  lisant. Les deux garde-fous qui la paient — les feuilles commitées et les six
  tests — sont du bon genre : l'un confronte au fichier que relit l'utilisateur,
  l'autre à la règle.
- **Le troisième paramètre respecte la frontière du paquet** sans l'élargir d'un
  pouce : on donne les cartes comme on donne la langue, et
  `dependencies.test.ts` reste vert.
- **Les trois cas qui ne se devinent pas sont écrits** : la même créature nommée
  deux fois, la carte nommée qu'on ne donne pas, et la langue qui ne la nomme
  pas. Ce dernier porte même son commentaire disant pourquoi aucune carte du
  dépôt n'y tombe et pourquoi la branche existe quand même.
- **Le balayage des comptes est enfin complet.** Je l'ai refait depuis la racine
  avec cinq motifs nus, et il n'en reste rien. Les trois « 38 » qu'il garde sont
  les trois bons, et ils sont datés sur le passé.
- **Le seed est reproductible au bit près** : relancé, `ceff4cd4…` inchangé.

---

## Ce que je recommande, la plus grave d'abord

1. **Écrire le test qui tient la décision G à l'écran** *(majeur 21)* — un rendu
   de `/cards` ou du panneau de la main qui lit la phrase *« Chaque Arbre a
   3 dégâts »*. Puis **retirer le troisième argument des deux appels** et
   vérifier qu'il rougit **nommément**. Les composants ne sont pas mesurés : sans
   ce test, rien au monde ne tient cette règle.
2. **Poser la seconde moitié de G à l'utilisateur** *(majeur 22)*, avec la
   mesure : ses trois cartes qui invoquent sans nommer n'ont **ni dégâts ni
   armure**, et le chemin nommé écrit ces mêmes défauts **en clair**. Lui demander
   s'il veut *« Chaque spore a 1 dégât et aucune armure »* sur la Nécrose, ou si
   l'étiquette d'une carte créature suffit. **Et corriger les trois endroits qui
   affirment qu'elles « montrent déjà leurs chiffres »** — c'est faux.
3. **Corriger la section G de la story** *(majeur 23)* : elle dit que ce lot ne
   fait pas ce qu'il fait, et montre une carte sans sa dernière ligne.
4. **Ajouter les quatre fichiers à la liste livrée** *(mineur 25)*.
5. **Citer les mots de l'utilisateur sur le prix**, ou dire *« c'est son choix,
   pas ses mots »* comme pour la décision E *(mineur 26)*.
6. Les deux mots de `parler-clair.md` *(mineur 24)* — et décider s'il s'agit d'un
   balayage du dépôt plutôt que d'une correction de deux lignes.

---

## Statut de la passe 3 *(dépassé — voir la passe 4, plus bas)* : 🔨 **EN COURS** — passe 3 rendue le 2026-12-09 : **0 bloquant, 3 majeurs, 3 mineurs**

**La story n'est pas close.** Les sept défauts de la passe 2 sont bien traités et
les deux lignes du moteur sont tenues ; la ligne engendrée et le troisième
paramètre sont tous deux de bons choix, prouvés et non affirmés. Mais **la règle
que cette passe était censée poser n'est tenue par aucun test là où le joueur la
lit**, la seconde moitié de la décision de l'utilisateur est écartée sur une
raison que les feuilles commitées contredisent, et la story affirme encore le
contraire de ce que le code fait.

---
---

# La passe 4

*Relue le 2026-12-09. Les trois passes ci-dessus sont conservées telles quelles.*

## Verdict de la passe 4 : ⚠️ **CONFORME AVEC RÉSERVES**

**Le code est bon, et la décision H est réellement appliquée** : les quatre cartes
qui posent une créature écrivent leur ligne dans les deux langues, le chemin est
unique, et mes trois brisures donnent plus de rouges nommés qu'annoncé. **Ce qui
ne tient pas est de la prose et un commentaire de test** : la story affirme
encore, dans son tableau de décisions, que ce lot ne fait pas ce qu'il fait ; un
test déclare une langue d'écran qui est en réalité une fuite entre deux tests ; et
un fichier du lot est absent du compte rendu, dont la boucle de vérification
annonce le contraire.

## Les mesures — toutes reprises moi-même, aucune recopiée

| Commande | Annoncé | **Obtenu** |
|---|---|---|
| `npm test` | 2812 / 0 · 87 fichiers | ✅ **2812 verts · 0 rouge · 87 fichiers** *(`--reporter=json`, `testResults.length`)* |
| `npm run coverage` | 100 % — 4586 · 3192 · 841 · 3873 | ✅ **100 % — 4586 · 3192 · 841 · 3873**, au chiffre près |
| `npm run typecheck` | 0 | ✅ **0** |
| `npm run typecheck:engine` | 0 | ✅ **0** |
| `npm run lint` | 0 | ✅ **0** |
| `npm run check-cards` | `no problem in 39 cards` | ✅ **`check-cards — no problem in 39 cards`** |
| `npm run db:test` | 120 PASS | ✅ **`Files=2, Tests=120, Result: PASS`** |
| `documented-paths` + `documented-errors` | 231 | ✅ **179 + 52 = 231** |
| le seed | `ceff4cd4…` inchangé | ✅ **`ceff4cd4235971436cc2851e20b2b361`** · `grep -c "::jsonb"` → **84** = 42 × 2, et l'en-tête dit « 39 cartes, 42 versions × 2 environnements » |
| `git diff --cached` | vide | ✅ **vide** — rien n'est stagé |
| `git diff --stat vitest.config.ts` | vide | ✅ **vide** — aucune exclusion de couverture ajoutée |

⚠️ **`npm run db:reset` n'a pas été lancé** : l'utilisateur travaille en parallèle
sur ce dépôt, et un `db:reset` efface ses parties. `db:test` seul, donc, et il
passe à 120.

## Les trois brisures de la décision H — refaites, et elles tiennent mieux qu'annoncé

| Ce que j'ai cassé | Annoncé | **Obtenu** |
|---|---|---|
| `creatureLaid` : la branche de l'unité **imprimée** rendue `undefined` *(`text.ts:245-247`)* | 6 | **8 rouges nommés** — les deux feuilles, le Cycle, les trois tests de H, et les **deux** tests d'écran *(un neuvième, `match-command.test.ts`, est instable et sans rapport : il passe dans la suite propre)* |
| le nom de la langue ignoré : `pen.card.creature ?? pen.card.says` → `pen.card.says` | 3 | **4 rouges nommés** — les deux feuilles, *« names the creature as the language names it »*, et `card-text.test.tsx` |
| `putsDown` : les effets sans nom rendus invisibles | 6 | **8 rouges nommés** |

**Et la liste des deux cartes qui portent un `CardName.creature` est bien tenue dans
les deux langues** : en retirant `creature: 'souche'` de `fr.ts` **seulement**,
deux rouges nommés sortent — la feuille française et *« names every card that
writes its own sentence, and every card that replaces one word »*
*(`every-card.test.ts:221`)*. Une troisième carte ajoutée dans une seule langue
serait donc vue.

**`text.ts` rendu octet pour octet** — `md5sum` relevé avant
*(`4e8589d33b0f499f9f71f1388b568751`)*, confronté après : identique. Idem pour
`fr.ts`, `index.tsx`, `in-hand.tsx`, et les treize autres fichiers que j'avais
relevés. La suite est verte.

## Le chemin est-il unique ? — ✅ **oui, et c'est vérifié par le grep, pas par la lecture**

`grep -rn "summons.stats"` sur `packages/card-text/src/` et `apps/web/` hors
tests rend **trois** lignes, et une seule écrit : la clé dans la liste fermée
*(`dictionary.ts:185`)*, le modèle dans chaque langue *(`fr.ts:111`, `en.ts:111`)*,
et **un seul appel**, `text.ts:218`. `summonsText` boucle sur `putsDown`,
`creatureLaid` résout les **deux** sortes de cartes — carte nommée ou unité
imprimée — et rend la même forme `{ unit, name }`. Il n'y a qu'un endroit qui
fabrique cette phrase.

Deux détails qui méritent d'être dits, parce qu'ils sont bien faits :

- **la déduplication porte sur la clé `named`, `undefined` compris** : deux effets
  qui posent la même créature n'en disent les chiffres qu'une fois, et un test le
  tient ;
- **`summonsText` lit `card.spell`, jamais `card.unit` seul** : l'Arbre lui-même
  n'écrit donc pas *« Chaque Arbre a 3 dégâts »* sous sa propre étiquette. C'est
  le bon découpage, et c'est ce qui garde la ligne réservée à ce qu'une carte
  **pose**.

## Les trois questions posées à `CardName.creature`

| La question | La réponse, mesurée |
|---|---|
| **ce qu'elle accepte** | ✅ **le compilateur**, et c'est la bonne preuve pour une table écrite en TypeScript. Trois sondes : `creature: 42` → `TS2322` · `creatures: 'spore'` → `TS2561` *(« Did you mean to write 'creature'? »)* · `creature: null` → `TS2322`. Les trois sont refusées |
| **ce que son écriture produit** | ✅ les deux feuilles commitées, ligne pour ligne, plus *« names the creature as the language names it, and falls back on the card's name »*, qui porte **son cas témoin dans le même test** : `necrosis` → « Chaque spore », `cycle` → « Chaque Cycle » |
| **l'aller-retour** | ⚪ **sans objet, et il faut le dire plutôt que de l'inventer.** Un dictionnaire ne se relit pas : rien ne reconstruit un `CardName` depuis une phrase. La troisième question appartient à la notation — `/damage-3` —, où elle a été posée et traitée au mineur 11 de la passe 1 |

## Mon jugement sur « Chaque Cycle a 1 dégât et aucune armure » — **la phrase passe, de justesse**

C'est demandé, donc je réponds franchement, et la réponse est **oui, mais pour une
raison qui ne vaut que pour cette carte**.

**Pourquoi elle passe.** Le Cycle **est** une carte Créature : son nom est le nom de
sa créature, exactement comme « Arbre ». Un joueur qui lit *« Chaque Cycle a
1 dégât et aucune armure »* lit donc « chaque Cycle posé sur le plateau », et c'est
juste. La phrase n'est pas fausse, et elle n'est pas creuse : elle dit deux
chiffres que **rien d'autre sur la carte ne dit**, puisque l'étiquette du Cycle
s'arrête à *« Portée croix 1 · Déplacement 1 »*.

**Ce qui la rend inconfortable, et ce n'est pas un défaut de ce lot.** La même carte
tait ses dégâts et son armure sur son **étiquette** et les écrit dans une
**phrase** attachée à son effet de pousse. Un lecteur pressé peut comprendre
*« les copies qui poussent ont 1/0 »* au lieu de *« tous les Cycles ont 1/0 »*.
C'est une conséquence directe de la décision H telle que l'utilisateur l'a
tranchée — *les défauts aussi* — et le remède ne vit pas dans cette ligne : il
vivrait dans l'étiquette, qui devrait alors écrire ses défauts elle aussi, ce qui
renverserait la règle *« la règle s'écrit en n'écrivant rien »*. **Ce n'est pas au
développeur de trancher ça, et ce lot a eu raison de ne pas y toucher.**

**Ce que je proposerais si l'utilisateur veut mieux**, et c'est une question pour
lui, pas un constat :

| | La phrase | Ce qu'elle gagne |
|---|---|---|
| aujourd'hui | « Chaque Cycle a 1 dégât et aucune armure. » | rien à changer |
| **A** | « Chaque créature ainsi posée a 1 dégât et aucune armure. » | elle ne demande aucun nom, donc elle marche pour toute carte qui pose sa propre unité sans mot à elle |
| **B** | donner au Cycle un `creature` comme aux deux autres — *« une pousse »*, *« un rejet »* | elle garde la forme des trois autres cartes, et nomme ce qui pousse |

Je recommanderais **A** : elle supprime le besoin du recours « nom de la carte »,
qui est la seule branche de ce chemin dont le sens dépende de la carte qu'on lit.

## Ma réponse sur la langue des deux écrans — ❌ **le test dit faux, l'écran va bien**

**Le produit n'a aucun défaut, et la trouvaille déclarée dans le compte rendu est une
erreur de diagnostic.** Mesuré :

- les **deux** écrans appellent le **même** `useLanguage()`
  *(`apps/web/components/cards/language.tsx`)*, qui lit le **même** `localStorage`
  sous la **même** clé — `LANGUAGE_KEPT = 'card-game.language'`,
  `apps/web/lib/language.ts:34` ;
- la langue de départ est le **français** : `STARTS_IN = 'fr'`,
  `apps/web/lib/language.ts:40`, rendue par `languageKept(null)` ;
- donc un joueur voit **la même langue sur les deux pages**, et le français au
  premier passage. Il n'y a pas deux langues, et rien n'est à trancher à la
  story 4.1.6.1 sur ce point.

**Alors pourquoi le test du panneau lit-il l'anglais ?** Parce que le test qui le
précède dans le même fichier, *« switches the language of that card without
leaving the window »* *(`screen.test.tsx:1375`)*, clique sur le bouton
**English** à la ligne **1382**, ce qui écrit `'en'` dans `localStorage` par
`keepLanguage` — et **ni `beforeEach` ni `afterEach` de ce fichier n'efface
`localStorage`** *(`screen.test.tsx:102` et `128` : `fetch` est remis à neuf, pas
le stockage)*.

**La preuve, en une commande** :

```bash
npx vitest run apps/web/components/simulation/__tests__/screen.test.tsx \
  -t "reads the stats of the creature a card summons"
# → 1 failed — le panneau a ouvert la carte EN FRANÇAIS
```

Le même test joué seul **échoue**. Et son homologue de `/cards`, joué seul,
**passe** en français. Donc le commentaire des lignes 1409-1410 —
*« c'est la langue dans laquelle ce panneau ouvre une carte, et le test dit ce
que l'écran fait »* — **dit le contraire de ce que l'écran fait**, et le compte
rendu *(constat 21)* reprend cette erreur comme une découverte.

C'est un constat, et c'est le constat **27** ci-dessous.

## Ce que ma relance de sa boucle de vérification a donné — ❌ **elle sort quelque chose**

Le compte rendu écrit, deux fois : *« Elle ne sort plus rien. »* Je l'ai relancée
telle qu'elle est écrite, mot pour mot :

```bash
for f in $(git status --porcelain | awk '{print $2}'); do
  grep -q -- "$f" artifacts/stories/HANDOVER-STORY-4.6.md || echo "ABSENT: $f"
done
```

```
ABSENT: apps/web/components/cards/__tests__/card-text.test.tsx
ABSENT: artifacts/stories/STORY-4.6-les-degats-et-la-carte-de-l-arbre.md
ABSENT: artifacts/stories/HANDOVER-STORY-4.6.md
ABSENT: artifacts/stories/REVIEW-STORY-4.6.md
```

**J'ai refait le contrôle autrement**, `git status --short` ligne par ligne contre
les deux listes, en acceptant un chemin abrégé comme une mention. Il reste **une**
ligne, et c'est la même :

| La ligne | Ce qu'il en est |
|---|---|
| `HANDOVER-STORY-4.6.md` · `REVIEW-STORY-4.6.md` | ⚪ légitimement absentes : un compte rendu ne se liste pas lui-même |
| `STORY-4.6-les-degats-et-la-carte-de-l-arbre.md` | ⚪ **mentionnée**, mais écrite `artifacts/stories/STORY-4.6-…md` avec une **ellipse** — c'est le raccourci d'écriture qu'il annonce avoir supprimé, et c'est lui qui rend sa boucle bavarde |
| **`apps/web/components/cards/__tests__/card-text.test.tsx`** | 🟠 **absente de tout le document** — ni par son chemin, ni par son nom de fichier : `grep -n "card-text.test"` sur le compte rendu ne rend **rien**. Le fichier est bien du lot : `git diff` montre **8 insertions, 2 suppressions** |

**Et c'est un outil muet pour la seconde raison, pas pour la première** : la boucle
n'est pas silencieuse, elle a simplement été lue comme telle. Le compte rendu
affirme une mesure qui le contredit.

## Les trois changements déclarés en plus — jugés

### `Docs/moteur/lire-une-carte.md` — ✅ **exact au caractère**

C'est le document que la story 4.5 a pris en défaut quatre passes de suite. Je l'ai
confronté **à la machine** : chaque ligne de ses blocs d'exemple sans langage a été
cherchée **littéralement** dans `cards.fr.txt` et `cards.en.txt`.

**16 lignes de feuille vérifiées, 0 écart.** La seule ligne d'un bloc nu qui ne s'y
trouve pas est une erreur du compilateur *(`lire-une-carte.md:168`)*, qui n'a rien à
y faire. Les trois excerpts — Vieille souche, Cycle, Animation — portent bien leur
ligne de dégâts, et elle est identique à l'octet.

La section neuve, *« La dernière ligne : la créature que la carte pose »*, dit juste
sur les trois points qu'elle avance. Et la signature du document est exacte : il
écrit `cardSheet(card, words, brought)` **et** `cardsSheet(cartes, words)` à deux
paramètres, ce qui est bien ce que `sheet.ts:35` déclare — `cardsSheet` passe la
liste entière lui-même.

### `.claude/rules/language.md` — ✅ **quatre entrées neuves, et rien d'autre n'a bougé**

Le `git diff` du fichier porte **sept** blocs, et pas un de plus :

| Ce qui change | Ce que c'est |
|---|---|
| **dégâts** → `damage` | la décision A, avec ses mots, et le « deux au moins » attribué au développeur |
| **la carte dont un effet pose l'unité** → `card?` | la décision E |
| **ce qu'une carte dit de la créature qu'elle pose** | la décision H, avec `summons.stats`, `summonsText`, `creatureLaid`, `putsDown` |
| **comment s'appelle la créature qu'une carte fait pousser** → `CardName.creature?` | la décision H, et le cas du Cycle |
| 38 → 39, trois fois | l'index des cartes, le seed |
| treize → **quatorze** erreurs du moteur | et le détail suit : **onze** devancées, **trois** déclarées, soit 14 |

Les deux mots de la décision H sont là, ils disent juste, et aucune autre ligne du
glossaire n'a été touchée.

### Les deux littéraux d'écran, et le choix du retrait — ✅ **le retrait est le bon**

`card-text.test.tsx` compte maintenant **une ligne de plus** pour la Vieille souche
et **deux** au lieu d'une pour le Cycle. Les deux chiffres sont justes, confrontés
aux feuilles.

**Et le choix de présentation est bon.** La ligne est posée à `depth: 0`, à la
surface, et non en retrait sous la réaction. Je l'ai jugé sur la feuille, pas sur
l'intention :

```
  Tant que ce minion est en vie, et chaque fois qu’une pièce meurt :
    Une souche pousse sur une case libre, à 1 case ou moins de cette pièce : …
  Chaque souche a 1 dégât et aucune armure.
```

Un retrait se lit comme une **subordination** : la ligne indentée est ce qui arrive
*quand* la pièce meurt. Mettre les dégâts à `depth: 1` ferait donc lire *« quand une
pièce meurt, chaque souche a 1 dégât »*, qui ne veut rien dire — ces chiffres sont
vrais tout le temps. La surface est le bon niveau, et la justification écrite dans
le commentaire est la bonne.

⚠️ **Mais ce choix n'est déclaré que dans le commentaire du test.** Il n'est **pas**
dans le compte rendu : `grep -n "surface\|depth\|retrait"` sur
`HANDOVER-STORY-4.6.md` ne rend rien. C'est la conséquence du constat 28 — le
fichier entier manque au document.

## Les six défauts de la passe 3 — vérifiés un par un

| # | Ce que la passe 3 demandait | Vérifié ? |
|---|---|---|
| **21** 🟠 | la décision G tenue par un test **à l'écran** | ✅ **et tenue écran par écran.** Je les ai cassés **séparément**, ce que la passe 3 avait demandé : `/cards` seul → **1 rouge nommé**, *« the index of the cards reads the stats of the creature a card summons »* · le panneau seul → **1 rouge nommé**, *« the cards each camp holds, on the page reads … »*. Aucun des deux ne couvre l'autre, donc le défaut du majeur 15 n'est pas reproduit. ⚠️ **Mais le second porte une assertion fausse sur sa langue** — constat 27 |
| **22** 🟠 | la raison fausse retirée des trois endroits, et le test récrit en test de H | ✅ **les trois endroits sont nets** : les seules occurrences restantes de *« montrent déjà leurs chiffres »* sont des citations qui disent que c'était faux, plus mes propres passes antérieures. **Et le test récrit tient bien H, il ne regarde pas à côté** : *« says it for a card that prints its OWN unit, by the same path »* *(`text.test.ts`)* donne à la carte un Arbre **à 5 dégâts et 1 armure** dans `brought` et exige de lire **3 et 3**. C'est un vrai cas témoin : il prouve que les chiffres viennent de l'unité imprimée, et pas de la carte qu'on a tendue |
| **23** 🟠 | la section *« ce que ce lot ne fait PAS encore »* récrite et datée | ⚠️ **à moitié.** La section l'est — *« ✅ Comment G est appliquée — faite le 2026-12-09 »*, avec l'Animation et sa dernière ligne. **Mais la ligne G du tableau de décisions dit toujours le contraire** — constat 29 |
| **24** 🟡 | *« épinglé »* et *« aller-retour »* partis de ses deux fichiers | ✅ **partis**, et les seules occurrences restantes sont les lignes de correction qui **citent** le mot retiré, ce qui est légitime. J'ai balayé **la liste entière** de `parler-clair.md` sur ses deux fichiers : aucun quatrième mot interdit. *« l'achète »* *(STORY:280)* est l'emploi **littéral** que la règle autorise expressément — on achète vraiment une carte avec des cristaux. Voir l'observation sur « lot », plus bas |
| **25** 🟡 | les tables refaites et vérifiées à la machine | ❌ **non** — sa boucle sort une ligne, et elle est juste : constat 28 |
| **26** 🟡 | le prix écrit comme un choix parmi trois options, daté, intitulé de nous | ✅ *« proposé à l'utilisateur sous la forme de trois options. Il a choisi « Garder 6 verts », le 2026-12-09. C'est sa décision, mais ce ne sont pas ses mots — l'intitulé de l'option est de nous »*. C'est exactement la forme demandée |

## Constats de la passe 4

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **27** | 🟠 majeur | `apps/web/components/simulation/__tests__/screen.test.tsx:1409-1411` | **Le test déclare une langue d'écran qui n'existe pas, et il ne passe que par la fuite du test d'à côté.** Son commentaire dit *« c'est la langue dans laquelle ce panneau ouvre une carte »* ; mesuré, le panneau ouvre en **français** — `STARTS_IN = 'fr'`, et les deux écrans partagent `useLanguage()` et la clé `card-game.language`. L'anglais vient du test de la ligne **1375**, qui clique `English` à la ligne **1382** et laisse `'en'` dans `localStorage`, qu'aucun `beforeEach` de ce fichier n'efface. Joué seul, le test **échoue**. Et le compte rendu *(constat 21)* publie cette erreur comme une découverte | Le test fait bien son travail sur ce qu'il devait tenir — je l'ai cassé seul, 1 rouge nommé — mais **il passe pour une raison qu'il ne nomme pas**, et il tombera le jour où quelqu'un réordonne, renomme ou supprime le test du dessus, pour un motif sans rapport. Surtout : le dépôt porte désormais une **phrase fausse sur le produit**, écrite dans un test et recopiée dans le compte rendu. C'est la forme *« une assertion qui regarde à côté »* de `build-test-dev-commands.md`, avec en plus un diagnostic faux |
| **28** | 🟠 majeur | `artifacts/stories/HANDOVER-STORY-4.6.md:26-28` et `:324` · fichier absent : `apps/web/components/cards/__tests__/card-text.test.tsx` | **Un fichier du lot est absent du compte rendu, et le compte rendu affirme qu'une machine l'a vérifié.** Il écrit deux fois *« Elle ne sort plus rien »* de sa boucle ; relancée telle qu'écrite, elle sort **quatre** lignes, dont une vraie : `card-text.test.tsx` n'est mentionné **nulle part**, ni par chemin ni par nom, alors qu'il porte 8 insertions. **Troisième récidive du même défaut** — quatre fichiers à la 4.5, quatre à la passe 3, un ici | C'est une **mesure annoncée et non obtenue**, ce que le dépôt grade au-dessus d'un simple oubli : *« annoncer une mesure qu'on n'a pas obtenue coûte plus cher que le défaut lui-même »*. Et le contenu manquant n'est pas neutre : c'est **là qu'est déclaré le choix du retrait de la ligne de dégâts**, qui est un choix de présentation à juger. Un relecteur qui se fie à la boucle le rate |
| **29** | 🟠 majeur | `artifacts/stories/STORY-4.6-…md:162` | **Le tableau de décisions de la story dit encore que ce lot ne fait pas ce qu'il fait.** La ligne **G** se termine par *« et **ce lot ne la fait pas encore**. Section dédiée plus bas »*, alors que la section dédiée dit *« ✅ Comment G est appliquée — faite le 2026-12-09 »* et que les quatre cartes écrivent leur ligne sur les feuilles commitées | C'est **exactement le constat 23, d'un cran de plus** : à la passe 2 il avait corrigé une phrase et laissé la section ; à la passe 3 il a corrigé la section et laissé **la ligne du tableau**. Et le tableau est ce qu'on lit **en premier** : c'est le résumé des huit décisions. La story est une spécification, et elle affirme le contraire du code |
| **30** | 🟡 mineur | `artifacts/stories/STORY-4.6-…md:148` | **Le titre du tableau compte mal les décisions apparues, et la décision H n'y a aucune ligne.** Il dit *« les quatre sont tranchées, et TROIS de plus sont apparues »* — il y en a **quatre** : E, F, G et **H**. H n'existe que dans sa section, à la ligne 365 ; le tableau s'arrête à G | Le tableau est le seul endroit où les huit décisions se lisent d'un coup. Celle que cette passe-ci devait appliquer n'y est pas, et le compte annonce trois là où il y en a quatre — la même sorte de nombre non entretenu que les sept « 38 » de la passe 1 |

## Ce qui est bien fait, et qui mérite d'être dit

- **La décision H est appliquée pour de vrai, et par un seul chemin.** Un grep, pas une
  lecture : **un** appel de `summons.stats`, et `creatureLaid` résout les deux sortes
  de cartes vers la même forme. Les quatre cartes qui posent une créature écrivent
  leur ligne dans **les deux** langues, à l'octet identique entre le document et les
  feuilles.
- **Les trois brisures tiennent mieux qu'annoncé** — 8, 4 et 8 rouges nommés contre
  6, 3 et 6 annoncés. Aucune branche de ce chemin n'est nue.
- **Les deux tests d'écran sont réellement indépendants.** C'est précisément ce que le
  majeur 15 avait raté, et cette fois chaque écran tombe seul.
- **Le vrai cas témoin du chemin imprimé** : donner un Arbre à 5/1 et exiger 3/3
  prouve d'où les chiffres viennent. C'est la forme qu'une relecture réclame depuis
  la 3.18, et elle est là sans qu'on l'ait demandée.
- **`lire-une-carte.md` est exact au caractère**, vérifié à la machine sur 16 lignes.
  C'est le document qui a coûté quatre passes à la story 4.5.
- **Les comptes sont tenus** : 39 cartes, 42 versions, 84 lignes de seed, 14 erreurs
  du moteur — chacun mesuré de mon côté, aucun écart. Et les « 38 » qui restent dans
  le dépôt sont **tous** des archives datées ou des stories closes.

## Deux observations, qui ne sont pas des constats

- **« lot »** est nommé dans la liste de `parler-clair.md` *(« les fichiers d'un même
  commit »)*, et les deux fichiers l'emploient une vingtaine de fois. **Je ne le
  compte pas comme un défaut** : le mot vit dans **72 fichiers `.md`** du dépôt,
  mes propres passes comprises, donc c'est le balayage de documentation que la
  passe 3 a déjà renvoyé à une tâche à part — pas une faute de ce lot.
- **Un rangement, pour l'œil** : dans `en.ts`, `tree: { says: 'Tree', … }` est posé
  **après** `watchtower`, alors que la liste est alphabétique. Rien ne le vérifie et
  rien n'en dépend ; c'est dit une fois, pour que ça se corrige au passage.

## Ce que je recommande, la plus grave d'abord

1. **Constat 27 — réparer le test du panneau, pas son commentaire.** Deux chemins, et
   le premier est le bon : effacer `localStorage` dans le `beforeEach` de
   `screen.test.tsx` *(ou dans `vitest.setup.ts`, qui profiterait à tous)*, puis
   écrire l'assertion **en français**, la langue réelle de l'écran. Un test
   dépendant de l'ordre est un test qui mentira un jour. Et **retirer de
   `HANDOVER-STORY-4.6.md` la phrase qui annonce une découverte** : il n'y en a pas,
   le panneau ouvre en français comme l'autre page.
2. **Constat 29 — corriger la ligne G du tableau de la story**, qui affirme le
   contraire du code. Et relire **chaque ligne** de ce tableau contre l'état livré,
   pas seulement celle-là : c'est la troisième fois que cette correction est faite à
   un endroit et oubliée à un autre.
3. **Constat 28 — ajouter `apps/web/components/cards/__tests__/card-text.test.tsx`
   aux tables du compte rendu**, avec le choix du retrait qu'il déclare, et
   **corriger la phrase « elle ne sort plus rien »**. Pour que la boucle redevienne
   utile, il lui faut deux choses : écrire les chemins **en entier**, sans ellipse,
   et exclure explicitement les trois fichiers de la story elle-même — sinon elle
   restera bavarde et on cessera de la lire.
4. **Constat 30 — porter H dans le tableau des décisions**, et passer *« TROIS de
   plus »* à quatre.
5. **Et une question à poser à l'utilisateur, qui n'est pas un défaut** : *« Chaque
   Cycle a 1 dégât et aucune armure »* est juste, mais c'est la seule des quatre
   lignes dont le nom est celui de **la carte** et non d'une créature. Lui soumettre
   la variante **A** — *« Chaque créature ainsi posée a 1 dégât et aucune armure. »* —
   qui n'a besoin d'aucun nom. C'est son arbitrage, pas le mien.

---

## Statut : 🔨 **EN COURS** — passe 4 rendue le 2026-12-09 : **0 bloquant, 3 majeurs, 1 mineur**

**La story n'est pas close, et cette fois le code n'est pas en cause.** La décision H
est appliquée par un chemin unique, éprouvée par trois brisures qui donnent plus de
rouges nommés qu'annoncé, et les deux écrans sont tenus séparément ; toutes les
mesures du compte rendu se reproduisent au chiffre près. **Ce qui reste est trois
phrases fausses** : un test qui déclare une langue d'écran que l'écran n'a pas et
qui ne passe que par une fuite entre deux tests, une boucle de vérification annoncée
muette qui ne l'est pas — avec un fichier du lot absent du compte rendu —, et la
ligne G du tableau de la story, qui affirme encore que ce lot ne fait pas ce qu'il
fait.

---
---

# La passe 5 — *relue le 2026-12-09*

> **Cette passe a mesuré d'abord et lu ensuite.** Les quatre défauts de la passe 4
> sont tous traités, et je les ai vérifiés **dans les deux sens** quand le compte
> rendu l'annonçait. Ce qui reste n'est ni du code ni une mesure : **deux endroits
> où la ligne de chiffres du Cycle, retirée à la passe 4, est encore écrite comme
> si elle existait** — dont un **extrait de feuille commitée** dans le document de
> référence que la passe 4 avait certifié exact au caractère. Il l'était ce
> jour-là : la ligne a été retirée **après**, et l'extrait n'a pas suivi.

## Les mesures — toutes reprises, aucune reprise de parole

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` *(vitest, rapport JSON)* | **2814** verts · **0** rouge · **87** fichiers | 2814 / 0 / 87 ✅ |
| `npm run coverage` | **100 %** — 4589 instructions · 3194 branches · 841 fonctions · 3875 lignes | identique au chiffre ✅ |
| `npm run typecheck` | **0** erreur | 0 ✅ |
| `npm run typecheck:engine` | **0** erreur | 0 ✅ |
| `npm run lint` | **0** erreur | 0 ✅ |
| `npm run check-cards` | `check-cards — no problem in 39 cards` | identique ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | 120 PASS ✅ |
| `documented-paths` + `documented-errors` | **52 + 179 = 231** verts, comptés dans le rapport JSON | 231 ✅ |
| le seed, **refabriqué** par `npm run write-card-seed` | **`ceff4cd4235971436cc2851e20b2b361`, inchangé** · `grep -c "::jsonb"` = **84** = 42 × 2 | hash inchangé, 42 versions ✅ |
| `git diff --cached` | **vide** | vide ✅ |
| `git diff --stat vitest.config.ts` | **vide** | — ✅ |

**`npm run db:reset` n'a pas été lancé** — l'utilisateur travaille en parallèle sur
ce dépôt, et un `reset` effacerait ses parties. `db:test` seul suffit à dire que la
base porte bien les 42 versions : `card.test.sql` les compte, et il passe.

**Mon compte des cartes, pris de mon côté** : **39** dossiers dans
`packages/cards/`, **42** fichiers de version au total. Les deux chiffres du compte
rendu se reproduisent.

## Les quatre défauts de la passe 4 — vérifiés un par un

| # | Ce que la passe 4 demandait | Vérifié ? |
|---|---|---|
| **27** 🟠 | le test du panneau réparé, pas son commentaire · l'assertion en français · `localStorage` vidé · **les deux sens** | ✅ **les deux sens tenus, mesurés.** Le `localStorage.clear()` retiré et le fichier joué en entier → **1 rouge nommé**, *« reads the stats of the creature a card summons, which lives on another card »*, et lui seul. Le test joué **seul** → **vert** *(`-t` sur son titre : 1 passed, 112 skipped)*, ce qui n'était pas le cas avant. Le commentaire dit maintenant *« En français, qui est la langue de départ des deux écrans — `STARTS_IN` »*, ce qui est vrai, et il **nomme son ancien faux diagnostic** |
| **28** 🟠 | le fichier absent déclaré, la phrase corrigée, **la boucle rendue utile** | ✅ **et j'ai refait le contrôle autrement.** Sa boucle, relancée telle qu'écrite, rend **zéro ligne**. Mon propre contrôle, qui **déplie les dossiers non suivis** *(`--untracked-files=all`, 48 chemins)* et accepte un nom de fichier seul comme une mention, sort **deux** lignes, toutes deux légitimes : `REVIEW-STORY-4.6.md` *(ce fichier, qui ne se cite pas)* et `artifacts/conversations/conversation-epic-5-interface.md` *(cité par son nom, et déclaré hors du lot)*. **`card-text.test.tsx` est bien dans les tables**, avec son choix de retrait. L'outil est muet pour la bonne raison |
| **29** 🟠 | la ligne **G** du tableau corrigée, **et tout le tableau relu** | ✅ **la ligne G dit l'inverse de ce qu'elle disait** : *« Faite le 2026-12-09, à la passe 2 — cette ligne a dit “ce lot ne la fait pas encore” pendant deux passes après le travail »*. **J'ai relu les huit lignes** : voir le tableau ci-dessous |
| **30** 🟡 | *« TROIS de plus »* → quatre, **et H dans le tableau** | ✅ le titre dit *« les quatre sont tranchées, et QUATRE de plus sont apparues »*, et **H a sa ligne**, avec son exception annoncée |

### Les huit lignes du tableau de décisions, relues contre l'état livré

| | Ce qu'elle affirme | Mesuré |
|---|---|---|
| **A** | le mot est « dégâts », `damage` dans le code, au glossaire | ✅ `.claude/rules/language.md` porte l'entrée · `stat.damage` = « Dégâts {damage} » / « Damage {damage} » |
| **B** | la règle ne change pas : un coup qui retire exactement ce que la pièce porte la laisse debout à zéro | ✅ `activation.test.ts` *« leaves it standing at zero when it takes exactly what it carries »*, vert, et il rougit quand on casse la lecture |
| **C** | l'étiquette est « Dégâts 3 » | ✅ la feuille écrit `Portée croix 1 · Déplacement 1 · Armure 3 · Dégâts 3` |
| **D** | 3 cristaux verts | ✅ `packages/cards/tree/1.json` → `{ "green": 3 }`. ⚠️ Une observation sur sa phrase de justification, plus bas — **pas un constat** |
| **E** | une clé sur l'effet | ✅ `effect.ts:207` et `:210` portent `card?: CardId` sur `summon` **et** sur `raise` · `reference.md:463` et `:466` le disent |
| **F** | l'Animation et le Bois dur passent au vert | ✅ **mesuré sur les fichiers** : `awaken/3` 6 vert · `hardwood/2` 1 vert · `grove` 4 vert · `tree` 3 vert · `bark` 2 blanc · `cycle` 3 blanc. Les six lignes de son tableau sont exactes, et `awaken/1` et `/2` sont intactes |
| **G** | toute carte qui invoque une créature montre ses dégâts et son armure, **faite** | ✅ les quatre cartes, les deux langues — voir §« les quatre cartes » |
| **H** | les cartes qui impriment leur unité le disent aussi, **avec l'exception de la copie** | ✅ dans le code et sur les feuilles. ⚠️ **Mais le corps de la section H décrit encore la ligne retirée** — constat **32** |

## ⚠️ Mon jugement sur `COPIES` — **c'est un compromis acceptable, pas une entorse. Je le défends.**

L'utilisateur m'a demandé un avis, pas une hésitation : **je recommande de le
garder**, à trois conditions qui sont déjà remplies.

### 1. Sa première raison est vraie — je l'ai vérifiée sur les deux fichiers

| | `packages/cards/cycle/1.json` | `packages/cards/necrosis/1.json` |
|---|---|---|
| l'effet qui pose | `{ "does": "summon", "where": 1 }` | `{ "does": "summon", "where": 1 }` |
| nomme-t-il une carte ? | **non** — aucune clé `card` | **non** — aucune clé `card` |
| imprime-t-elle une unité ? | **oui**, `coverage: cross 1`, `speed: 1` | **oui**, `unit: {}` |
| un mot qui dirait « une copie » ? | **aucun** | aucun |

**Sur la question qui sépare les deux cas — « la carte identifie-t-elle ce qu'elle
pose ? » — les deux données répondent exactement la même chose.** La règle qu'il
dit être la bonne passerait donc le Cycle du mauvais côté. Sa raison tient.

Et j'ai cherché ce qui pourrait les séparer autrement : la forme des choix *(les
deux visent une unité `from: 'event'`, puis une case)*, le type de carte *(les deux
sont des Créatures)*, le fait de porter une phrase écrite à la main *(le Cycle en
porte une, mais l'Animation aussi, et elle **écrit** sa ligne)*. **Rien ne les
sépare.**

### 2. La condition de sortie est écrite là où on la lira — dans le code

`packages/card-text/src/text.ts:236-261`, dans le commentaire qui coiffe la liste :
*« Cette liste **disparaît avec la 4.7**, quand l'effet dira ce qu'il copie et que
le lecteur pourra le lire. »* Elle est aussi dans `lire-une-carte.md:117` et dans le
glossaire. Elle n'est donc pas une exception orpheline qu'on retrouvera dans six
mois sans savoir pourquoi.

### 3. Elle ne peut pas grandir en silence

Le test *« counts the cards that pose a creature, and which of them says its
numbers »* *(`every-card.test.ts:211`)* lit **les 39 cartes du dépôt**, liste celles
qui posent une créature et celles qui disent leurs chiffres, et **épingle les deux
listes nommément**. J'ai refait le compte de mon côté, en parcourant chaque carte à
sa version courante et en cherchant tout `summon`/`raise` **où qu'il soit** :
**quatre cartes**, `awaken` *(qui nomme `tree`)*, `cycle`, `necrosis`, `old-stump`.
Une cinquième ferait rougir ce test.

### Les deux brisures — **6 rouges nommés chacune**, là où il annonce 5

```
liste vidée  → new Set([])        : 6 rouges
ligne de garde supprimée          : 6 rouges
```

Les six, identiques dans les deux cas : les **deux** feuilles commitées, *« says the
Cycle in one sentence »*, *« counts the cards that pose a creature… »*, *« says
nothing for a card that poses a COPY of another creature »*, et
`card-text.test.tsx` *« writes the very same sentences, with the very same
indents »*. **Il sous-estime d'un**, ce qui est le bon sens de l'erreur.

### Pourquoi ce n'est pas une entorse à l'ADR-05 — et où est la limite

**L'ADR-05 porte sur le moteur** : *« le moteur possède le vocabulaire ; les cartes
le combinent »*, et le dépôt en tire partout *« le moteur branche là-dessus, jamais
sur la classe »*. `packages/card-text` n'est pas le moteur : il ne décide aucune
règle, il écrit des phrases. Et il **connaît déjà les cartes par leur identifiant**,
par conception : `CardName.says`, `CardName.creature`, `CardName.instead`,
`CardName.spellSays` sont toutes des tables indexées par `id`.

**La différence réelle, et elle mérite d'être dite** : ces quatre-là sont des
**données de langue**, et `COPIES` est **du code**. Un fait de jeu écrit dans un
lecteur de texte est un endroit de plus où la vérité du jeu vit. C'est le prix, il
est petit — une ligne, un `Set` privé au module, sans export —, et il est **daté**.

**Ma limite, à écrire quelque part** : cette liste ne doit jamais recevoir un
deuxième nom. Le jour où une seconde carte pose une copie, c'est la story 4.7 qu'il
faut, pas une ligne de plus dans ce `Set`.

## Les trois comptes de brisure, remesurés **sur la suite entière, sans coupure**

Sa confession est juste sur la cause — un `head -6` qui coupait la liste — et il a
remesuré. **Mais ses nouveaux chiffres sont à leur tour un cran trop hauts.**

| La ligne cassée | Il annonce | **Je mesure** | Les rouges nommés |
|---|---|---|---|
| la branche de l'unité imprimée *(`creatureLaid`, `named === undefined`)* | 9 | **8** | les 2 feuilles · *« counts the cards that pose a creature… »* · 4 tests de `text.test.ts` · `card-text.test.tsx` *« rents each line in by its OWN depth »* |
| le nom que la langue donne à la créature *(`pen.card.creature ?? pen.card.says`)* | 6 | **5** | les 2 feuilles · *« names the creature as the language names it… »* · *« says nothing for a card that poses a COPY… »* · *« rents each line in by its OWN depth »* |
| les effets sans nom rendus invisibles *(`putsDown`)* | 9 | **8** | les mêmes huit que la première ligne |

**Je ne le compte pas comme un défaut**, et voilà pourquoi : un compte de brisure
dépend de **la façon exacte dont on casse la ligne**, et deux personnes qui cassent
« la même » ligne de deux façons obtiennent deux chiffres. L'écart est de **un** sur
chacun des trois, il ne change aucune conclusion — chaque ligne est tenue par
plusieurs tests nommés, dont les deux feuilles commitées —, et il va dans le sens
qui ne trompe personne sur la solidité du lot. **Mais le chiffre juste, mesuré sur
`npx vitest run` complet, est 8 · 5 · 8.**

### Ma recherche d'autres comptes pris avec un outil qui tronque — **elle n'a rien trouvé**

- `grep -n "head -\|tail -\|grep -m"` sur le compte rendu et sur la story : **une
  seule occurrence**, et c'est sa confession.
- **Et j'ai refait chaque chiffre du compte rendu plutôt que de chercher la
  commande** : 2814, 87, les quatre chiffres de la couverture, 39, 42, 84, 231, 120,
  l'empreinte du seed. **Tous se reproduisent exactement.**
- **J'ai aussi remesuré trois comptes de brisure que ce lot pouvait avoir
  déplacés** — ceux de la table de `lire-une-carte.md`, écrits à la story 4.5 :
  **4 ✅**, **3 ✅**, **8 ✅**, et les huit noms de la dernière ligne sont exactement
  ceux que le document liste. **Les comptes de ce document sont intacts ; ses
  numéros de ligne, non** — constat **33**.

## Les quatre cartes qui posent une créature — lues sur les deux feuilles

| La carte | Son chemin | `cards.fr.txt` | `cards.en.txt` |
|---|---|---|---|
| **Animation** `awaken` | elle **nomme** `tree` | `Chaque Arbre a 3 dégâts et 3 jetons d’armure.` | `Each Tree has 3 damage and 3 armour tokens.` |
| **Nécrose** `necrosis` | elle **imprime** son corps | `Chaque spore a 1 dégât et aucune armure.` | `Each spore has 1 damage and no armour.` |
| **Vieille souche** `old-stump` | elle **imprime** son corps | `Chaque souche a 1 dégât et aucune armure.` | `Each stump has 1 damage and no armour.` |
| **Cycle** `cycle` | une **copie** | **aucune ligne** ✅ | **aucune ligne** ✅ |

**L'Animation est inchangée** là où elle devait l'être : son `git diff` ne touche
que son type *(Créature → Sort)*, sa couleur *(blanc → vert)* et **l'ajout** de la
dernière ligne. Ses trois phrases dictées sont au caractère identiques à celles que
les onze passes de la story 4.5 ont figées.

**Et la règle de compréhension de la 4.1.6 tient pour les quatre.** *« Chaque Arbre
a 3 dégâts et 3 jetons d'armure. »* — un verbe, des mots de joueur, aucun mot du
code. Les défauts sont dits en clair, *« 1 dégât et aucune armure »*, ce qu'un
joueur ne devine pas. La carte de l'Arbre, elle, ne dit que ses étiquettes :
`Portée croix 1 · Déplacement 1 · Armure 3 · Dégâts 3`.

**Mesuré sur le lecteur lui-même**, pour ne pas croire la feuille sur parole :
`cardText` rend **1** ligne de texte pour le Cycle *(d'où le `toHaveLength(1)` de
`card-text.test.tsx`, qui est juste)*, **3** pour la Nécrose, **4** pour la Vieille
souche et **4** pour l'Animation, et la ligne de chiffres est à `depth: 0` — **à la
surface**, ce qui est le bon niveau et ce que le littéral d'écran écrit.

## Les deux choses déclarées en passant — jugées

| | Mon jugement |
|---|---|
| **`tree` remis à sa place, sans test** | ✅ **acceptable, et je ne demande pas de test.** Mesuré : les deux tables de noms portent **39 entrées** chacune et sont **parfaitement alphabétiques**, zéro paire hors d'ordre. Un désordre ne change aucun comportement et ne rend aucune phrase fausse : c'est de la lisibilité, et sa raison est la bonne |
| **le littéral d'écran passé de 2 lignes à 1 pour le Cycle** | ✅ **juste, confronté au lecteur et pas seulement à la feuille** : `cardText(cycle, FR, cards).text` a **exactement une** ligne. Et la raison écrite à côté est la bonne — *« le Cycle pose une copie, donc il n'écrit aucun chiffre »* |

## Constats de la passe 5

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **31** | 🟠 majeur | `Docs/moteur/lire-une-carte.md:90` | **Un extrait de feuille commitée montre une ligne que la feuille ne porte plus.** Le bloc présenté comme *« les 39 cartes, rendues, commitées. C'est eux qu'on lit pour juger la langue »* écrit, sous le Cycle : `  Chaque Cycle a 1 dégât et aucune armure.` — **cette ligne a été retirée à la passe 4**, et `cards.fr.txt` ne la contient pas. **Mesuré à la machine** : j'ai confronté **chaque ligne** des blocs sans langage du document aux deux feuilles ; **une seule** manque aux deux, et c'est celle-là *(la seconde non trouvée est un message du compilateur, légitime)*. Et le document **se contredit 25 lignes plus bas**, en `:115` : *« une carte qui pose une COPIE n'écrit aucun chiffre … C'est le cas du **Cycle**, et de lui seul »* | C'est le document que la story 4.5 a pris en défaut quatre passes de suite, et celui que **ma passe 4 a certifié exact au caractère** — il l'était, et la ligne a été retirée **après**. Un extrait annoncé comme la copie d'un fichier commité est la seule chose, dans ce document, qu'un lecteur n'a aucune raison de vérifier : il le croit. Et `language.md` désigne ce fichier comme **le seul endroit** où ces comptes s'écrivent |
| **32** | 🟠 majeur | `artifacts/stories/STORY-4.6-les-degats-et-la-carte-de-l-arbre.md:405-408` · et `.claude/rules/language.md`, entrée *« comment s'appelle la créature qu'une carte fait pousser »* | **La story affirme au présent que le Cycle écrit la ligne, huit lignes au-dessus de la section qui la retire.** Son texte : *« La ligne reprend alors **le nom de la carte** — « Chaque Cycle a 1 dégât et aucune armure. » —, jamais son identifiant. »* La section suivante, `### ⛔ L'exception à H`, dit l'inverse. **Et le glossaire porte la même idée** : *« Absent, c'est le nom de la carte qui sert …, et c'est le cas du **Cycle** »* — or `creatureLaid` **n'est jamais appelée** pour le Cycle, la garde `COPIES` rendant la liste vide avant. C'est un chemin décrit comme emprunté et qui ne l'est pas | **C'est exactement le constat 29, une passe plus tard et une ligne plus bas** : à la passe 3 il avait corrigé la section et laissé la ligne du tableau ; ici il a écrit la section de l'exception et laissé **le paragraphe juste au-dessus**. La story est une spécification : elle décrit une sortie que le lecteur ne trouvera nulle part, et elle cite entre guillemets une phrase qui n'existe plus |
| **33** | 🟡 mineur | `Docs/moteur/lire-une-carte.md:306-308` | **Trois renvois de ligne dans `text.ts` pointent ailleurs depuis ce lot.** Le fichier est passé de **722** à **864** lignes, et la table des brisures renvoie à `text.ts:160` *(`spellSays` — il est à **173**)*, `text.ts:271` *(la phrase d'un effet — elle est à **416**)* et `text.ts:449` *(celle d'un changement — elle est à **594**)*. Les trois étaient justes avant le lot, vérifié sur `git show HEAD`. ⚠️ **Les chiffres, eux, sont intacts** : j'ai rejoué les trois brisures sur la suite entière — **4**, **3**, **8**, et les huit noms de la dernière correspondent | Un renvoi de ligne faux fait chercher au mauvais endroit celui qui veut refaire la mesure, et ce document existe précisément pour qu'on la refasse. C'est une ligne à corriger, pas une mesure à reprendre |

## Ce qui est bien fait

- **Les deux promesses centrales du lot sont tenues par des tests qui rougissent
  nommément.** `unit.damage ?? ONE_TOKEN` cassé → **5 rouges**, exactement les cinq
  annoncés, et le **cas témoin reste vert**, ce qui est le signe d'un bon cas
  témoin. `putDown` rendant toujours la carte jouée → **4 rouges**, les quatre
  annoncés. La clé `damage` retirée de ce que `summoned` pose sur le plateau →
  **1 rouge nommé**. Les trois chiffres du compte rendu sont exacts.
- **La correction du 27 porte sur la cause, et elle est tenue dans les deux sens.**
  Et le fichier est désormais **insensible à l'ordre** : joué trois fois en ordre
  mélangé, 113 verts à chaque fois.
- **La liste `COPIES` est le seul endroit du lot où un fait de jeu entre dans un
  lecteur, et c'est le mieux instruit des choix de ces cinq passes** : les trois
  solutions écartées sont écrites avec leur raison, la première raison est
  vérifiable et vraie, la condition de sortie est dans le code, et un test empêche
  la liste de grandir sans qu'on le voie.
- **Le seed est reproductible à l'octet** : refabriqué par la commande, même
  empreinte.
- **Aucune ligne de la story 4.7 n'est codée** : pas de `cycle/2.json`, aucun mot
  `like`, et `DOES` porte toujours ses quinze mots.
- **Tout fichier du lot est déclaré** dans le compte rendu — contrôlé sur 48 chemins
  dépliés, pas sur la boucle du compte rendu.

## Deux observations, qui ne sont pas des constats

### ⚠️ Deux fichiers de tests dépendent de leur ordre — **et ce n'est pas ce lot qui l'a fait**

C'est la forme même du constat 27, et je l'ai cherchée comme demandé. Elle n'est
plus dans `screen.test.tsx`, mais **la suite entière jouée en ordre mélangé**
*(`--sequence.shuffle.tests`, graine 424242)* donne **5 rouges**, dans deux
fichiers :

| Le fichier | Est-il de ce lot ? |
|---|---|
| `apps/web/components/cards/__tests__/index.test.tsx` | **modifié** par ce lot, et **son test neuf est l'une des victimes** |
| `apps/web/lib/__tests__/language.test.ts` | **non** — intouché |

La cause est la même qu'au constat 27 : le test qui clique `English` laisse `'en'`
dans `localStorage`, et ce fichier n'a **aucun `beforeEach`** qui l'efface — seul un
`afterEach(cleanup)`. En ordre de fichier tout passe, parce que ce test est **le
dernier** ; mélangé, deux à six tests tombent selon la graine.

**Je ne le compte pas comme un défaut de la story 4.6, et voilà ma raison, essayée
et non supposée** : le `git diff` de ce fichier n'ajoute **qu'un test** ; le test qui
clique `English` et l'absence de `beforeEach` sont tous deux antérieurs, et **deux
des tests qui tombent sous mélange sont eux aussi antérieurs**. Le même défaut vit
dans un second fichier que ce lot n'a pas touché. C'est une fragilité **du dépôt**,
pas de ce lot — mais elle guette le test neuf de cette story, et le remède est la
ligne que le constat 27 a déjà fait écrire ailleurs : `localStorage.clear()` dans un
`beforeEach`, ou dans `vitest.setup.ts`, qui profiterait aux deux fichiers.

### La phrase de justification de la décision D

`STORY-4.6:159` écrit, pour justifier le vert : *« Mesuré avant de lui soumettre :
les cartes du Druide sont presque toutes **blanches** — l'Animation 6, l'Écorce 2,
le Cycle 3, le Bois dur 1 — et **la Futaie est la seule verte**, à 4. »*

**Mesuré sur l'état d'avant le lot** : le Druide avait **sept** cartes — 4 blanches,
**2 noires** *(Nécrose, Vieille souche)* et 1 verte. *« Presque toutes blanches »*
décrit 4 sur 7, et l'énumération qui suit en omet deux sans le dire.

**Je n'en fais pas un constat** : la phrase est datée dans ses propres mots, elle
porte un argument déjà tranché, et **ce qui la fait tenir est vrai** — la Futaie
*était* bien la seule verte. Aucun code n'en dépend, et personne ne sera conduit à
une erreur. Je le dis parce que la mesure est faite, et que l'utilisateur peut
vouloir la ligne exacte.

## Ce que je recommande, la plus grave d'abord

1. **Constat 31 — retirer la ligne `Chaque Cycle a 1 dégât et aucune armure.` de
   l'extrait de `Docs/moteur/lire-une-carte.md:90`.** C'est une suppression d'une
   ligne. Et **refaire la confrontation à la machine** après, parce qu'un extrait de
   feuille commitée est une chose qui se vérifie en trois lignes de script :
   chaque ligne d'un bloc sans langage doit se trouver **littéralement** dans
   `cards.fr.txt` ou `cards.en.txt`.
2. **Constat 32 — récrire le paragraphe de `STORY-4.6:405-408`** pour qu'il dise ce
   qui est : le Cycle ne porte pas de `CardName.creature`, **et il n'écrit aucune
   ligne**, la garde `COPIES` passant avant. Et **corriger l'entrée du glossaire**
   dans le même geste : elle cite le Cycle comme un cas du recours au nom de la
   carte, chemin qu'il n'emprunte jamais.
3. **Constat 33 — remettre les trois numéros de ligne** de la table de
   `lire-une-carte.md` : `text.ts:173`, `:416`, `:594`. Les trois chiffres de rouges
   *(4, 3, 8)* sont justes et n'ont pas à être retouchés — je les ai rejoués.
4. **Et une ligne à ajouter quelque part, pour plus tard** : `COPIES` ne reçoit
   jamais un second nom. Une deuxième carte qui pose une copie appelle la story 4.7,
   pas une ligne de plus dans ce `Set`.
5. **Hors de cette story, à soumettre à l'utilisateur** : vider `localStorage` dans
   `vitest.setup.ts`, ce qui rendrait `index.test.tsx` **et** `language.test.ts`
   insensibles à l'ordre. Cinq tests du dépôt tombent aujourd'hui en ordre mélangé.

## Ce que j'ai touché, et rendu

Cinq fichiers ont été cassés exprès puis **rendus octet pour octet**, empreintes
prises avant et confrontées après :

| Le fichier | Empreinte avant | Après |
|---|---|---|
| `packages/card-text/src/text.ts` *(6 brisures)* | `ad77535b82c7d4846534198ab2a25bad` | **identique** |
| `packages/engine/src/match/in-force.ts` | `bf6286ce8717b57f41187f7427344aee` | **identique** |
| `packages/engine/src/match/spell.ts` *(2 brisures)* | `bb31856288b47f5bdc1641c5ded96796` | **identique** |
| `apps/web/components/simulation/__tests__/screen.test.tsx` | `5360ab3ff74934aa9ff4a0732620bb78` | **identique** |
| `supabase/migrations/20261206120100_seed_data_cards.sql` *(refabriqué)* | `ceff4cd4235971436cc2851e20b2b361` | **identique** |

**La suite est verte en rendant la main** : 2814 verts, 0 rouge, 87 fichiers. La
liste de `git status --untracked-files=all` est **identique** à celle de l'ouverture,
48 chemins. **Rien n'est stagé, rien n'est commité.** Aucune partie n'a été créée en
base, aucun serveur de développement n'a été démarré, et `--scope prod` n'a jamais
été tapé.

---

## Statut : 🔨 **EN COURS** — passe 5 rendue le 2026-12-09 : **0 bloquant, 2 majeurs, 1 mineur**

**La story n'est pas close, et le code n'est pas en cause.** Les quatre défauts de
la passe 4 sont traités et vérifiés dans les deux sens ; les deux promesses du lot
rougissent nommément quand on les casse ; toutes les mesures du compte rendu se
reproduisent, l'empreinte du seed comprise ; et **la liste `COPIES` est un
compromis que je défends**, parce que sa raison est vraie, sa condition de sortie
est écrite dans le code et un test l'empêche de grandir. **Ce qui reste est la
ligne de chiffres du Cycle, retirée du code à la passe 4 et encore écrite à deux
endroits comme si elle existait** — dont un extrait de feuille commitée dans le
document de référence, qui contredit sa propre prose vingt-cinq lignes plus bas —,
plus trois renvois de ligne que ce lot a déplacés. Trois corrections de prose,
aucune de code.

---

# La passe 6 — **la clôture**

*Relue le 2026-12-09.*

## Verdict de la passe 6 : ✅ **CONFORME**

Les trois défauts de la passe 5 sont traités, et je les ai **éprouvés plutôt que
crus** : la confrontation des extraits de feuille est refaite par un script à
moi — il trouve bien les blocs, et n'y trouve **aucune ligne absente** —, la
phrase *« aucune carte du dépôt n'est dans ce cas »* est **mesurée vraie** sur
les 39 cartes, et j'ai rejoué **quatre** des six comptes de brisure, dont les
deux de `COPIES`. **Rien ne reste : ni bloquant, ni majeur, ni mineur**, et je
clos les trois fichiers.

## Les mesures — toutes reprises moi-même, aucune recopiée

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2814** verts · **0** rouge · **87** fichiers — compté dans `assertionResults`, jamais par `grep` ni à travers une commande qui tronque |
| `npm run coverage` | **100 %** — `4589/4589` instructions · `3194/3194` branches · `841/841` fonctions · `3875/3875` lignes |
| `npm run typecheck` | **0** erreur |
| `npm run typecheck:engine` | **0** erreur |
| `npm run lint` | **0** erreur |
| `npm run check-cards` | `check-cards — no problem in 39 cards` |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` — **`db:reset` NON lancé**, l'utilisateur travaille en parallèle sur ce dépôt |
| `documented-paths` + `documented-errors` | **231** verts *(52 + 179)*, plus `engine-reference.test.ts` à 34 |
| le seed | **refabriqué par `npm run write-card-seed`** depuis `main`, et **identique à l'octet** : `ceff4cd4235971436cc2851e20b2b361` avant **et** après. `grep -c "::jsonb"` rend **84** = 42 versions × 2 environnements |
| `git diff --cached` | **vide** · `git diff --stat vitest.config.ts` **vide** |

**Les dix chiffres du compte rendu se reproduisent, sans exception.**

## 1. Le constat 31 — son outil relancé, et un contrôle indépendant

Le script n'est pas dans le dépôt ; j'en ai donc écrit **un à moi**, de la forme
qu'il décrit : pour chaque bloc d'exemple dont la première ligne a la forme
`Nom (id) — Type`, chacune de ses lignes doit se trouver **telle quelle** dans
`packages/card-text/cards.fr.txt` ou `cards.en.txt`.

```
BLOCK Docs/moteur/lire-une-carte.md:80  -> Vieille souche (old-stump) — Créature — 4 cristaux noirs
BLOCK Docs/moteur/lire-une-carte.md:99  -> Animation (awaken) — Sort — 6 cristaux verts
BLOCK STORY-4.6-…md:349                 -> Animation (awaken) — Sort — 6 cristaux verts
BLOCK STORY-4.6-…md:392                 -> Nécrose (necrosis) — Créature — 2 cristaux noirs
blocks found: 4 · missing lines: 0
```

⚠️ **J'ai fait imprimer les blocs trouvés, précisément parce qu'un outil qui
rend zéro peut être muet pour la mauvaise raison.** Il en trouve **quatre**, et
ce sont les bons — le Cycle vit dans le même bloc que la Vieille souche, à
`:80`, donc il est bien lu.

**Et j'ai refait le contrôle autrement, plus largement** : j'ai confronté
**chaque ligne de CHAQUE bloc sans langage** des cinq fichiers du lot aux deux
feuilles, sans filtre d'en-tête. Dix-neuf lignes ne s'y trouvent pas, et **les
dix-neuf sont légitimes** : un message du compilateur
*(`lire-une-carte.md:173`)* et dix-huit schémas de notation de
`Docs/moteur/reference.md` *(`e1:hunter@lower/move-1/hero:hunter`, les arbres en
`└──`, la table des vagues de réactions)*. **Aucune ligne annoncée comme une
feuille n'est absente d'une feuille.**

**Mon propre contrôle littéral**, à la main, sur quatre lignes prises dans le
document et dans la story :

| La ligne cherchée | `cards.fr.txt` |
|---|---|
| `  Chaque Arbre a 3 dégâts et 3 jetons d’armure.` | **1** |
| `  Chaque souche a 1 dégât et aucune armure.` | **1** |
| `  Chaque spore a 1 dégât et aucune armure.` | **1** |
| `Cycle (cycle) — Créature — 3 cristaux blancs` | **1** |

**La ligne du Cycle a bien disparu.** `Docs/moteur/lire-une-carte.md:87-89`
montre le Cycle en **deux** lignes — ses étiquettes et sa phrase à la main — et
rien d'autre ; la feuille commitée dit exactement la même chose. **Et `:115` ne
se contredit plus** : il écrit *« une carte qui pose une COPIE n'écrit aucun
chiffre … C'est le cas du Cycle, et de lui seul »*, ce que l'extrait vingt-cinq
lignes plus haut montre désormais.

Le seul `Chaque Cycle` qui subsiste dans le dépôt est `STORY-4.6:410`, et il est
**cité au passé, comme une erreur réparée** : *« Ce paragraphe a donné le Cycle
en exemple pendant une passe … »*. C'est légitime.

## 2. Le constat 32 — les deux phrases, et la mesure de ce qu'elles affirment

Les deux sont corrigées, avec la même formulation :

| Où | Ce qui s'y lit |
|---|---|
| `STORY-4.6:406-408` | *« **Absent, c'est le nom de la carte qui sert** — jamais son identifiant. ⚠️ **Et aucune carte du dépôt n'est dans ce cas** : le **Cycle** n'en porte pas, et il n'écrit **aucune ligne de chiffres**, par l'exception de la section suivante. »* |
| `.claude/rules/language.md:309` | *« Absent, c'est le **nom de la carte** qui sert … ⚠️ **Aucune carte du dépôt n'est dans ce cas** : le **Cycle** n'en porte pas et n'écrit aucune ligne du tout, la garde `COPIES` passant avant `creatureLaid` »* |

### ⚠️ Et je l'ai MESURÉ, pas cru — c'est une affirmation sur 39 cartes

Un script jetable, lancé à la racine puis supprimé, qui rejoue `putsDown` sur
les 39 cartes du dépôt et demande, pour chacune et dans les deux langues, si le
recours au nom de la carte est atteignable :

```
cards: 39
awaken     : poses=["tree"] hasUnit=false  creature=NONE   fallbackReached=false
cycle      : poses=[null]   hasUnit=true   creature=NONE   fallbackReached=false
necrosis   : poses=[null]   hasUnit=true   creature=spore  fallbackReached=false
old-stump  : poses=[null]   hasUnit=true   creature=stump  fallbackReached=false
```

**Quatre cartes posent une créature, et le recours n'est atteignable par
aucune** : l'Animation ne porte pas d'unité, donc elle passe par la carte
nommée ; la Nécrose et la Vieille souche portent toutes deux leur
`CardName.creature` ; et le Cycle est arrêté par `COPIES.has(card.id)` à
`text.ts:212`, **avant** l'appel à `creatureLaid`. **Sa phrase est exacte, et sa
raison l'est aussi.** Au passage, cela remesure le chiffre que la story et le
document annoncent — *« quatre cartes posent une créature, une la nomme, deux
impriment, une pose une copie »* : juste.

### Ce qui entoure les deux phrases — relu, comme demandé

C'est la faute qui a coûté les constats 23, 29 et 32, trois fois. J'ai relu la
section entière de H et celle de l'exception, et les deux entrées du glossaire.
**Aucune phrase n'y décrit plus un chemin que le code n'emprunte pas** ;
`STORY-4.6:447` compte les quatre cartes avec *« dit-elle les chiffres ? »* →
**non** pour le Cycle, et l'exception nomme les trois qui restent — *« l'Animation,
la Nécrose, la Vieille souche »*. Une seule tournure m'a fait hésiter, et je dis
plus bas pourquoi je n'en fais pas un constat.

## 3. Le constat 33 — les numéros supprimés plutôt que mis à jour : ✅ **c'est le bon choix**

Je le juge, puisqu'il le demande. **Les trois noms désignent une ligne et une
seule**, et je l'ai vérifié par `grep`, pas à l'œil :

| Le nom écrit dans la table | Ce que `grep` trouve |
|---|---|
| `pen.card.instead?.[effect.does]`, dans `effectLines` | **une** occurrence, `text.ts:428` — et `effectLines` commence à `:423` |
| `…[change.does]`, dans `changeSays` | **une** occurrence, `text.ts:606` — `changeSays` commence à `:604` |
| `pen.card.spellSays`, dans `cardText` | l'expression vit à `:173`/`:175`, **dans `cardText` et nulle part ailleurs** |

Aucun des trois n'est un nom général : ce sont des expressions littérales du
fichier, uniques. **Sa raison est juste**, et le chiffre qui l'accompagne l'est
aussi : `text.ts` fait **876** lignes aujourd'hui contre **722** sur `HEAD`,
exactement ce que le document écrit.

**Et j'ai rejoué la brisure la plus lourde des trois**, celle de
`pen.card.spellSays` dans `cardText` *(remplacé son test par `true`, donc toute
carte repasse par les modèles)* : **8 rouges**, et les **huit** noms sont ceux
que le document liste, dans son ordre :

```
every-card.test.ts :: is what the reader produces today, card for card   (×2, une par langue)
every-card.test.ts :: says the Cycle in one sentence, because its shape has two levels
every-card.test.ts :: keeps the hand-written sentences in step with the numbers on their card
every-card.test.ts :: keeps the hand-written sentences in step with the CREATURE their card prints
every-card.test.ts :: keeps the hand-written sentences in step with the SHAPE and the words on their card
every-card.test.ts :: makes the Druid’s woods awaken, in both languages
card-text.test.tsx :: writes the very same sentences, with the very same indents
```

## 4. Les comptes de brisure — **quatre refaits par moi, sur la suite entière**

Un chiffre recopié d'un rapport n'est pas un chiffre mesuré. J'ai donc cassé la
ligne, lancé `npx vitest run --reporter=json` **sur la suite entière**, et lu
`assertionResults` — jamais `head`, jamais `grep`.

| La ligne cassée | Annoncé | **Obtenu** | Les rouges |
|---|---|---|---|
| la liste `COPIES` vidée *(`new Set([])`)* | 6 | **6** ✅ | les deux feuilles, *« says the Cycle in one sentence… »*, *« counts the cards that pose a creature… »*, `text.test.ts` *« says nothing for a card that poses a COPY… »*, `card-text.test.tsx` *« writes the very same sentences… »* |
| la ligne de garde de `COPIES` supprimée *(`text.ts:212`)* | 6 | **6** ✅ | **exactement les six mêmes** |
| le nom que la langue donne à la créature *(`pen.card.creature ?? pen.card.says` → `pen.card.says`)* | 5 | **5** ✅ | les deux feuilles, `text.test.ts` *« names the creature as the language names it… »* et *« says nothing for a card that poses a COPY… »*, `card-text.test.tsx` *« rents each line in by its OWN depth »* |
| une carte n'écrit plus tout son sort *(`pen.card.spellSays`, dans `cardText`)* | 8 | **8** ✅ | les huit nommés ci-dessus |

**Les quatre retrouvent ses chiffres, exactement.** Les deux que je n'ai pas
refaits — la branche de l'unité imprimée *(8)* et les effets sans nom rendus
invisibles *(8)* — avaient déjà été rejoués par la passe 5 et par lui ; les
quatre que j'ai reprises concordent avec les deux séries, ce qui ne laisse aucune
raison de douter des deux dernières.

⚠️ **Et sa leçon est la bonne, déclarée dans ses mots** : *« ma première série
était fausse parce que ma commande tronquait, et ma correction l'était aussi
parce que je l'ai écrite sans refaire la brisure. »* C'est la phrase qui manquait
aux trois passes précédentes.

## 5. La limite de `COPIES` — écrite dans le code, et elle dit la bonne chose

`packages/card-text/src/text.ts:262-272`, juste au-dessus de la liste :

> ⛔ **CETTE LISTE NE REÇOIT JAMAIS UN SECOND NOM.**
>
> Une deuxième carte qui pose une copie appelle **la story 4.7** — apprendre au
> moteur à dire ce qu'il copie —, pas une ligne de plus dans ce `Set`. Un nom
> ajouté « juste une fois » transforme une exception datée, d'une carte, en
> règle de jeu écrite dans un lecteur de texte, et plus personne n'aura de
> raison de la retirer.

✅ **C'est exactement ce que la passe 5 a demandé** : l'interdit est dans le
code, à l'endroit où quelqu'un ira ajouter la ligne, avec sa raison et sa porte
de sortie. Et il est tenu par un test — la liste ne peut pas grandir sans que
*« counts the cards that pose a creature, and which of them says its numbers »*
rougisse *(mesuré : 6 rouges quand elle change)*.

## 6. Ce qu'il dit n'avoir pas touché — **vérifié par `git diff`**

| Le fichier | `git diff` · `git status` |
|---|---|
| `vitest.setup.ts` | **aucune ligne, non suivi d'aucune modification** |
| `apps/web/lib/__tests__/language.test.ts` | **aucune ligne** |
| `apps/web/components/cards/__tests__/index.test.tsx` | modifié, **sans aucun `beforeEach`** : le diff ajoute **un** test *(celui de l'Arbre)* et corrige deux commentaires *(38 → 39, et un compte retiré)* |
| `vitest.config.ts` | **vide** |

**La fragilité d'ordre des cinq tests est donc intacte, et c'est bien ce qui
était demandé** : la décision appartient à l'utilisateur, hors de cette story.

## 7. Rien de la story 4.7 n'est codé

| Ce que j'ai cherché | Résultat |
|---|---|
| `packages/cards/cycle/` | **`1.json` seul** — pas de `2.json` |
| un mot `like` sur un effet | **aucun** dans `packages/engine/src`, `packages/card-text/src`, `packages/cards` |
| `DOES` | **quinze** mots, inchangés |
| `STORY-4.7-…md` | **⏳ À VALIDER**, intouchée. Je ne l'ai ni jugée ni modifiée |

## Les trois défauts de la passe 5 — vérifiés un par un

| # | Était | Maintenant |
|---|---|---|
| **31** 🟠 | un extrait de feuille montrait une ligne retirée, et `:115` disait l'inverse | ✅ **traité** — la ligne est partie, l'extrait **et** la prose concordent, et la confrontation à la machine rend **zéro ligne absente** sur quatre blocs trouvés |
| **32** 🟠 | deux phrases affirmaient au présent que le Cycle écrit la ligne | ✅ **traité** — les deux disent maintenant qu'aucune carte n'emprunte ce chemin, et **je l'ai mesuré sur les 39 cartes** |
| **33** 🟡 | trois renvois `text.ts:160/271/449` pointaient ailleurs | ✅ **traité, et mieux que demandé** — remplacés par des noms uniques plutôt que par des numéros neufs, et le chiffre de la brisure la plus lourde *(8)* rejoué |

## Constats de la passe 6

**Aucun.** Ni bloquant, ni majeur, ni mineur.

## Une observation, qui n'est pas un constat

`STORY-4.6:389` écrit, dans la narration de la décision H : *« Ce que les trois
disent maintenant : »*, suivi de la feuille de la Nécrose. **Les trois** sont le
Cycle, la Nécrose et la Vieille souche, nommés onze lignes plus haut — et le
Cycle, lui, ne dit rien, par l'exception qui suit.

**Je n'en fais pas un constat, et voici ma raison, pesée contre les constats 23,
29 et 32 qui ont la même forme.** Ce qui les rendait graves manque ici : aucune
sortie n'est citée entre guillemets — la ligne `Chaque Cycle a 1 dégât et aucune
armure` ne figure nulle part —, aucun chemin de code n'est décrit comme emprunté,
et la correction est **dans la même section**, dite deux fois : à `:407` *« il
n'écrit aucune ligne de chiffres »*, puis sous le titre `### ⛔ L'exception à H`,
qui nomme les trois cartes qui restent. C'est une narration chronologique — la
décision, puis son exception —, et un lecteur n'en sort pas avec une idée fausse.

C'est la classe de tournure que la passe 5 a déjà refusé de compter, pour
*« presque toutes blanches »* *(4 sur 7)*, avec le même raisonnement. **Si
l'utilisateur veut la ligne exacte, un seul mot change** : « les deux qui
l'écrivent » au lieu de « les trois ».

## Ce qui est bien fait

- **Les trois corrections sont de la prose, et les trois sont justes** — et deux
  d'entre elles portent sur **la cause** plutôt que sur le symptôme : la
  confrontation des extraits est devenue un script, et les renvois de ligne sont
  devenus des noms. Un outil et une convention, à la place de deux retouches.
- **La phrase la plus risquée du lot est mesurée.** *« Aucune carte du dépôt
  n'est dans ce cas »* est une affirmation sur 39 cartes et quatre chemins de
  code ; je l'ai rejouée sur les données, et elle tient.
- **Les six comptes de brisure se reproduisent.** Quatre refaits ici, tous les
  quatre au chiffre annoncé, avec les mêmes noms de rouges. Après trois séries
  fausses, la quatrième est la bonne, et sa leçon est écrite — *« une mesure non
  reprise »* — là où on la relira.
- **La limite de `COPIES` est posée là où elle sera lue**, dans le code, avec sa
  raison et sa porte de sortie. C'est le meilleur traitement possible d'une
  exception qu'on sait temporaire.
- **Le seed est reproductible à l'octet**, refabriqué depuis `main` : même
  empreinte, 84 lignes `::jsonb` pour 42 versions.
- **Les cinq tests sensibles à l'ordre n'ont pas été « réparés » en passant.**
  C'était la bonne retenue : la décision n'est pas la sienne.

## Ce que je recommande

**Rien à faire.** La story est close.

*(Et une chose à ne pas perdre, pour plus tard : `localStorage` n'est pas vidé
entre deux tests, ce qui fait tomber cinq tests du dépôt en ordre mélangé —
`apps/web/components/cards/__tests__/index.test.tsx` et
`apps/web/lib/__tests__/language.test.ts`. Ce n'est pas de cette story ; le
remède tient en une ligne dans `vitest.setup.ts`, et il demande l'accord de
l'utilisateur.)*

## Ce que j'ai touché, et rendu

| Le fichier | Empreinte avant | Après |
|---|---|---|
| `packages/card-text/src/text.ts` *(4 brisures)* | `c68450b916605229a8759fc5790b51ed` | **identique** |
| `supabase/migrations/20261206120100_seed_data_cards.sql` *(refabriqué)* | `ceff4cd4235971436cc2851e20b2b361` | **identique** |

Deux scripts jetables ont vécu dans le dossier temporaire de la session, et un
seul à la racine du dépôt — `rev6.tmp.ts`, pour résoudre les chemins `@card/*` —
**supprimé dans la même commande**. `npm run db:reset` **n'a pas été lancé** :
l'utilisateur travaille en parallèle. **Aucune partie n'a été créée en base**,
`--scope prod` n'a jamais été tapé, et aucun serveur de développement n'a été
démarré. **Rien n'est stagé, rien n'est commité** : `git diff --cached` est vide.

Les fichiers hors périmètre — `artifacts/conversations/`,
`artifacts/etudes/references-ui/`, `STORY-4.7-…md` — n'ont été ni jugés, ni
modifiés, ni restaurés.

## Le contrôle des trois statuts

```
$ grep -H "^## Statut" artifacts/stories/*STORY-4.6*.md
artifacts/stories/STORY-4.6-les-degats-et-la-carte-de-l-arbre.md:## Statut : ✅ **DONE** — écrite le 2026-12-08, validée puis **close le 2026-12-09** par la relecture, à sa sixième passe
artifacts/stories/REVIEW-STORY-4.6.md:## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-09, **six passes de relecture**
artifacts/stories/REVIEW-STORY-4.6.md:## Statut de la passe 3 *(dépassé — voir la passe 4, plus bas)* : 🔨 **EN COURS** — passe 3 rendue le 2026-12-09 : **0 bloquant, 3 majeurs, 3 mineurs**
artifacts/stories/REVIEW-STORY-4.6.md:## Statut : 🔨 **EN COURS** — passe 4 rendue le 2026-12-09 : **0 bloquant, 3 majeurs, 1 mineur**
artifacts/stories/REVIEW-STORY-4.6.md:## Statut : 🔨 **EN COURS** — passe 5 rendue le 2026-12-09 : **0 bloquant, 2 majeurs, 1 mineur**
artifacts/stories/REVIEW-STORY-4.6.md:## Statut de la passe 6 : ✅ **DONE** — la story 4.6 est close le 2026-12-09
artifacts/stories/HANDOVER-STORY-4.6.md:## Statut : ✅ **DONE** — clos par la relecture le 2026-12-09, à la **sixième** passe
```

**Trois fichiers sortent** — `grep -l` en rend **3** — et **le premier statut
de chacun porte ✅ DONE.** Les quatre lignes suivantes du rapport de relecture
sont les statuts datés des passes 3, 4, 5 et 6 : ils restent, ce sont des
archives.

---

## Statut de la passe 6 : ✅ **DONE** — la story 4.6 est close le 2026-12-09

**Six passes, et c'est la bonne fin.** Rien ne reste : les trois défauts de la
passe 5 sont traités, les quatre comptes de brisure que j'ai refaits retrouvent
les siens, la seule affirmation sur les données a été mesurée vraie, et les dix
mesures du compte rendu se reproduisent à l'octet pour le seed. **Le code n'a
pas été en cause depuis la passe 3** — ces trois dernières passes n'ont corrigé
que de la prose, et chacune a corrigé la cause plutôt que la ligne. Les trois
fichiers portent ✅ **DONE**.
