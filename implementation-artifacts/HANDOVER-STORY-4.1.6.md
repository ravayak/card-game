# Compte rendu — STORY 4.1.6 : Une carte écrite pour un joueur

## Statut : ✅ **DONE** — le 2026-11-05

*Premier lot codé le 2026-11-03. **Vingt-quatre constats sur quatre passes de relecture, tous traités** ; close par la relecture le 2026-11-05 — voir [`REVIEW-STORY-4.1.6.md`](./REVIEW-STORY-4.1.6.md).*

---

## En une phrase

**Un paquet neuf, `packages/card-text`, qui prend une carte et une langue et rend des phrases qu'un joueur comprend — en anglais, la langue de base, et en français.**

Les écrans ne sont pas touchés : c'est le [second lot](./STORY-4.1.6.1-les-phrases-a-l-ecran.md).

---

## ⛔ Ce qui s'est passé, et qu'il faut lire avant le reste

**Une première version a été livrée, et refusée.** Elle traduisait la **structure de la donnée** au lieu d'écrire une carte. Les mots de l'utilisateur :

> *« rien que l'exemple que tu me présentes est illisible […] "unité et sort???" […] "un corps : il n'atteint aucune case et ne se déplace pas" => heu quoi? ca veut dire quoi? […] "surveille depuis la cible 1" ??? Bon rien ne va rien que dans cet exemple... Prend appui sur les cartes correctement écrites dans hearthstone, duelyst. Fixe toi une règle de compréhension en te mettant à la place d'un joueur humain. »*

Il avait raison sur les trois, et la cause était la même. La **règle de compréhension** qui en sort est écrite dans la story et en tête de `text.ts` :

> **Un joueur qui n'a jamais vu ce jeu comprend-il cette phrase, seul ?**

| Avant ❌ | Après ✅ |
|---|---|
| `Vieille souche — unité et sort` | `Vieille souche — Créature` |
| `· un corps : il n'atteint aucune case et ne se déplace pas` | `Obstacle` |
| `→ surveille depuis la cible 1 — quand une pièce meurt :` | `Tant que ce minion est en vie, chaque fois qu'une pièce meurt :` |
| `1. Choisis un minion ennemi` + `→ tue la cible 1` | `Tue un minion ennemi à portée 4 de ton héros.` |

**Et la source à copier était dans le dépôt depuis le début** : `Docs/classes/mage.md` écrit *« Tue une unité à portée 4, sans ligne de vue »*, `Docs/classes/priest.md` *« Donne un jeton d'armure à une de tes unités »*. C'est ce style-là, qui est aussi celui de Hearthstone et de Duelyst.

---

## Ce que ça a changé dans la conception

| Ce qui a changé | Pourquoi |
|---|---|
| **La cible vit dans la phrase de l'effet**, plus dans une liste à part | « Tue un minion ennemi à portée 4 » est une idée ; « choisis… puis tue la cible 1 » en est deux, et la seconde parle JSON |
| **Nommée une fois, on y renvoie** — « cette unité » | `Noun.again`. C'est ce qui a tué « la cible 1 » |
| **Le premier choix d'un déclencheur n'est pas un choix du joueur** : c'est le **filtre de l'événement** | *Nécrose* disait « chaque fois qu'une pièce meurt · choisis un minion ennemi là où ça vient de se passer ». Elle dit maintenant **« chaque fois qu'un minion ennemi meurt »** |
| **Une zone est CE QUI EST TOUCHÉ**, **son centre compris**, et elle porte ses propres conditions | *Écorce* disait « à une case…, ainsi que les unités voisines ». ⚠️ **Ma raison était fausse** — j'avais écrit « la case n'est pas armée », et elle l'est : `squaresOfZone` fait `.with(around)`. Ma « correction » a donc créé un bloquant *(relecture du 2026-11-03, constats 2 et 9)*. Elle dit maintenant **« à chaque unité amie sur une case à portée 4 de ton héros et sur ses voisines »**, ce que `Docs/classes/druid.md` écrivait déjà |
| **Les caractéristiques sont des étiquettes** | `Portée croix 1 · Déplacement 1 · Armure 1`, le « 3/4 » de Hearthstone |
| **`type` remplace `is`** — « Créature » ou « Sort » | Une carte qui pose une créature **est** une créature |
| **L'anglais est la langue de base** | Décision de l'utilisateur, 2026-11-03 |

---

## Les fichiers livrés

### Nouveaux

| Fichier | Son rôle |
|---|---|
| `packages/card-text/package.json` | **une seule dépendance, `@card/engine`** |
| `src/message.ts` | **le sous-ensemble d'ICU** — trous nommés, `plural`, `select`. Il ne casse jamais |
| `src/dictionary.ts` | ce qu'une langue est : tables fermées, trois ouvertes, `PHRASES`, `NOUNS`, genres, voyelles |
| `src/languages/en.ts` | **l'anglais** — la langue de base |
| `src/languages/fr.ts` | **le français** — une traduction |
| `src/languages/index.ts` | la liste des langues du jeu |
| `src/text.ts` | `cardText()` — la composition, et la règle de compréhension en tête |
| `src/sheet.ts` | une carte à plat : `cardSheet`, `cardsSheet` |
| `src/message.test.ts` · `text.test.ts` · `complete.test.ts` · `every-card.test.ts` · `dependencies.test.ts` | 114 tests |
| `packages/card-text/cards.en.txt` · `cards.fr.txt` | **les 38 cartes rendues — c'est ce qu'il faut lire** |
| `Docs/moteur/lire-une-carte.md` | le document du paquet, la règle de compréhension en tête |
| `implementation-artifacts/STORY-4.1.6.1-…md` | la story du second lot |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `STORY-4.1.6-…md` | les arbitrages du 2026-11-03, **et la règle de compréhension** |
| `.claude/rules/language.md` | **l'anglais est la langue de base** · le fichier de traduction existe · six entrées de glossaire |
| `.claude/rules/project-structure-module-organization.md` | le paquet, sa frontière, les deux fiches |
| `package-lock.json` | le paquet déclaré |

---

## Les mesures — prises après la dernière modification

| Commande | Résultat |
|---|---|
| `npm test` | **65 fichiers · 2449 tests · 0 échec** |
| `npm run coverage` | **100 %** — 4143 / 2874 / 706 / 3517 |
| `npm run typecheck` · `:engine` · `:web` | **0 erreur** |
| `npm run lint` | **0**, et 0 avertissement |
| `npm run build` | ✓ |
| `npm run check-cards` | `no problem in 38 cards` |

### Les gardes, et **qui** s'en aperçoit

| Ce qu'on casse | Ce qui l'attrape |
|---|---|
| un mot ajouté au moteur sans phrase | **le compilateur** — `error TS2741: Property 'kill' is missing` — **et** `complete.test.ts`, qui nomme la langue. Deux preuves, deux natures |
| une clé que le lecteur demande et qu'une langue n'a pas | les 38 cartes rendues, et **aucune ne laisse un `{`** |
| un mot du code qui ressort sur une carte | *« never says a word of the code to a player »* — il cherche `cible N`, `surveille`, `unité et sort`, `watch`, `zone`, `à portée 0` **dans les phrases**, pas dans l'en-tête *(`watchtower` contient `watch`)* |
| une phrase sans majuscule ou sans point | *« ends every sentence it writes »*, sur les 38, dans les deux langues |
| une tournure qui se dégrade | `cards.en.txt` et `cards.fr.txt`, refabriqués à chaque `npm test` : **ça se voit dans le diff du commit** |

---

## Les écarts par rapport à la story

| L'écart | Pourquoi |
|---|---|
| **`CardText` n'a plus `is`, `unit` ni `spell`** : `type`, `stats`, `keywords`, `text` | La story esquissait une sortie calquée sur la carte. C'est exactement ce que l'utilisateur a refusé |
| **`Line` n'a plus `n`** | Plus aucun numéro n'est montré au joueur |
| **`src/sheet.ts` n'était pas prévu** | Il faut bien produire les deux fiches, et le §8 l'annonce pour `check-cards` |
| **`Dictionary` porte `vowels` et `capitalizes`** | L'élision et la majuscule appartiennent à la langue, pas au code |
| **`"type": "module"` dans le manifeste** | Sans lui le paquet se charge en CommonJS et **n'exporte rien** — vérifié |
| **Le document est `Docs/moteur/lire-une-carte.md`** | La story ne le nommait pas |

---

## Ce qui a été vérifié soi-même, et comment

- **Les 38 cartes ont été lues, dans les deux langues, à chaque étape.** La lecture a corrigé **plus de vingt tournures** et trouvé **six défauts du lecteur** qu'aucun test n'aurait vus :
  - `from` absent voulait dire **le héros**, et je disais « la cible 1 » *(lu dans `target.ts`)* ;
  - « qui porte du terrain, du terrain appelé des bois » disait deux fois la même chose ;
  - « à portée 0 de là où ça vient de se passer » n'est pas du français ;
  - le filtre d'un déclencheur était annoncé comme un choix du joueur ;
  - *old-stump* disait **« chaque fois qu'une case meurt »** — son filtre désigne la case, pas la pièce ;
  - *Permutation* disait « de une unité amie et de une unité amie ».
- **Les deux langues ont été écrites en même temps**, et c'est ce qui a prouvé la conception : l'anglais pose l'adjectif **avant** le nom et choisit son article, le français **après** et l'accorde. Un code qui concatènerait rendrait l'un des deux faux.
- **Trois branches mortes ont été retirées** plutôt que contournées, dont un garde dans `options()` qui cachait un risque de boucle infinie.

---

## Ce sur quoi je demande au relecteur d'insister

1. **Lis `cards.fr.txt` et `cards.en.txt` en entier.** C'est le livrable. Le critère est celui de l'utilisateur, et il n'est pas mesurable.
2. ~~**Le mot « tour ».** […] **C'est peut-être faux d'un facteur deux**, et je n'ai trouvé aucune décision là-dessus dans le dépôt.~~
   ⚠️ **Écrit avant la relecture, et faux sur un point.** Le doute était juste — c'était bien un facteur deux, et c'est corrigé *(constat 1)*. Mais **la décision existait à six endroits**, dont `Docs/classes/mage.md` qui avertit mot pour mot. Ma recherche était mauvaise, pas mon doute *(constat 8)*.
3. **Deux tournures que je n'aime pas**, et je n'ai pas trouvé mieux :
   - *« Invoque Cycle sur cette case libre »* — « Invoque Cycle » emploie le nom de la carte pour désigner la créature qu'elle imprime ;
   - *« Sur cette case, jusqu'à la fin de ton deuxième tour, au début de ton tour : »* — trois compléments avant le verbe. *(La phrase citée disait « pendant 3 tours » : c'était l'ancienne, corrigée au constat 1. Ligne mise à jour le 2026-11-04.)*
4. **Les 38 genres français et les 38 noms anglais**, posés à la main. Les noms français sont confrontés aux documents par un test ; **les anglais ne le sont par rien** — `en.ts` est leur seule source, et c'est voulu, mais ça veut dire que personne ne les a relus.
5. **Le garde des mots du code** est une liste noire : il attrape ce que je sais être mauvais, pas ce que je n'ai pas vu.

---

# Les corrections de la relecture du 2026-11-03 — **les 14 constats, un par ligne**

| # | Ce qui a été fait |
|---|---|
| 1 🔴 | **La durée ne ment plus d'un facteur deux.** `turns` compte des prises de main ; une table `endOf` les dit dans les mots d'un joueur — `1` → *« jusqu'à la fin de ton tour »*, `2` → *« du tour d'en face »*, `4` → *« du tour d'en face suivant »*. **Les sept cartes** sont corrigées, dans les deux langues |
| 2 🔴 | **La zone porte ses conditions ET son centre.** `zoneSays` lit `whose`, `role`, `must` et `name`, et dit *« sur X **et sur ses voisines** »* — `squaresOfZone` fait `.with(around)`. L'Écorce dit maintenant ce que `druid.md` écrivait déjà |
| 3 🔴 | **Le Mur de force se lit à l'endroit** : un changement qui n'arrive qu'au bout porte une **date**, pas une durée — *« Cette case perd son terrain **à la fin** du tour d'en face »* |
| 4 🟠 | L'élision marche sur un échange de deux cibles différentes : *« d'une unité amie et d'un minion ennemi »*. Le test qui verrouillait la faute est corrigé |
| 5 🟠 | `lay` suit son verbe : *« Une case libre… **reçoit** un piège qui tue… »* |
| 6 🟠 | L'Animation **se lève** au lieu d'être *« transformée »*, et le verbe arrive après son sujet |
| 7 🟠 | `language.md` ne promet plus de langue par défaut — **il n'y en a pas** : `cardText` exige la sienne |
| 8 🟠 | Le compte rendu disait *« aucune décision dans le dépôt »* : **faux**, elle y est six fois. La ligne est barrée et corrigée plus haut |
| 9 🟠 | La raison donnée pour récrire l'Écorce était **fausse**, et c'est elle qui a créé le constat 2. Corrigée plus haut |
| 10 🟠 | **Le test de l'Écorce joue l'Écorce** — `whose: 'friend'`, la forme réelle de la carte. C'est ce qui rendait le constat 2 invisible |
| 11 🟡 | Le commentaire sur la portée zéro est revenu au-dessus de la fonction qu'il décrit |
| 12 🟡 | La clé `turns`, que personne ne lisait, est retirée des trois fichiers |
| 13 🟡 | `ground.moveCost` ne dit plus un nombre de tours : *« qui coûte 2 à quitter »* |
| 14 🟡 | `project-structure…md` ne dit plus « en français » : le paquet porte les deux langues |

## Les mesures, après corrections

| Commande | Avant | Après |
|---|---|---|
| `npm test` | 2449 · 0 échec | **2454 · 0 échec** |
| `npm run coverage` | 100 % — 4143 / 2874 / 706 / 3517 | **100 % — 4153 / 2886 / 709 / 3525** |
| typecheck · `:engine` · `:web` · lint | 0 | **0** |
| build · check-cards | ✓ | **✓ · no problem in 38 cards** |

## Les trois mutations, rejouées sur les corrections

| La ligne cassée | Rouges | Le test qui tombe |
|---|---|---|
| la durée redevient un nombre de tours | **11** | *« never prints a hand-over as if it were a turn »* · *« says a DATE, not a span »* |
| la zone reperd ses conditions | 3 | *« touches the ZONE, and the target is only its centre »* |
| la zone reperd son centre | 4 | le même, **et les deux fiches** |

Les deux fichiers mutés sont restaurés, `sha256sum -c` → **Réussi** sur les deux.

⚠️ **Ce qui reste à relire dans la langue** : l'Animation tient en 24 mots — *« Chaque case libre et qui porte des bois sur une case qui porte des bois à portée 4 de ton héros et sur ses voisines se lève en Animation »*. C'est **juste**, et c'est lourd : la zone répète la condition du choix. Je n'ai pas trouvé de tournure plus courte qui reste vraie.

---

# La deuxième passe de relecture — **les 6 réserves, traitées**

*Verdict de la deuxième passe : ✅ CONFORME AVEC RÉSERVES, 12 constats sur 14 tenus. Voici les six qui restaient.*

| Ce qui restait | Ce qui a été fait |
|---|---|
| 🟠 **Deux documents affirmaient une correction non faite** | `Docs/moteur/lire-une-carte.md` imprimait encore *« Pendant 4 tours »* dans son exemple : corrigé, **et le document porte maintenant la règle de la durée**. Et la ligne du compte rendu est **vraiment** barrée cette fois — ma réécriture complète du fichier l'avait ressuscitée sans que je le voie |
| 🟠 **« Juste mais lourd » n'était pas une réponse** | Le dépôt avait la réponse : `Docs/classes/druid.md` écrit l'Animation **en deux phrases** — *« Choisis une case : chaque bois sur cette case et sur ses voisines se lève »*. **Une zone se dit donc en deux phrases** : on nomme le centre, puis on y renvoie. L'Animation passe de 24 mots à **deux phrases de 11 et 16**, la Futaie de 28 à deux |
| 🟠 **Les conditions d'une zone n'étaient tenues que par la fiche** | **Quatre tests neufs**, par la valeur : son `must`, son `role`, son `whose`, et le nom de son terrain. Une fiche attrape une dérive, jamais une erreur du jour — c'est exactement ce qui avait rendu le bloquant invisible |
| 🟠 **`=2` et `=4` étaient indistinguables** | *« du tour d'en face »* contre *« du **deuxième** tour d'en face »*, et *« de ton deuxième tour »* pour `=3`. En anglais, *« after that »* — qui ne renvoyait à rien — devient *« the second opposing turn »* |
| 🟠 **Nécrose en anglais gardait ses deux relatives** | `target.at.target` dit *« where {from} stands »* : *« on a square that is empty **where that minion stands** »* |
| 🟡 **Deux mutations ne touchaient aucun test nommé** | Rejouées : casser le `must` d'une zone fait rougir **4** tests dont *« keeps the zone's OWN conditions »* ; casser le nom du terrain, **3** dont *« keeps the terrain a zone names »*. `sha256sum -c` → Réussi |

## Les mesures, après la deuxième passe

| Commande | 1<sup>re</sup> passe | Après corrections | Après la 2<sup>e</sup> passe |
|---|---|---|---|
| `npm test` | 2449 | 2454 | **2458 · 0 échec** |
| `npm run coverage` | 4143/2874/706/3517 | 4153/2886/709/3525 | **100 % — 4159 / 2893 / 711 / 3530** |
| typecheck · `:engine` · `:web` · lint | 0 | 0 | **0** |
| build · check-cards | ✓ | ✓ | **✓ · no problem in 38 cards** |

**Le dénominateur de branches monte encore de 7** : les branches neuves sont couvertes, pas contournées.

## Et les deux parties de `matches/`

Elles datent de **09:30 et 09:32**, cinquante minutes avant le premier fichier de `packages/card-text/`, et rien dans cette story ne touche `matches/`. **Elles ne viennent pas de ce travail** — ce sont celles de la recette du matin. Je n'y ai pas touché.

---

# La troisième passe de relecture — **les 5 lignes, traitées**

*Verdict de la troisième passe : ⚠️ CONFORME AVEC RÉSERVES. Un seul défaut de fond, et quatre retards.*

| Ce qui restait | Ce qui a été fait |
|---|---|
| 🟠 **Une case n'est pas « sur » une case** | Le modèle était choisi sur **le centre**, jamais sur **ce que la zone touche**. Ce sont deux questions : le centre dit comment on le **nomme** — une case telle quelle, une pièce par la case où elle se tient —, et ce qui est touché dit la **préposition**. Une unité est **sur** une case ; une case est **parmi** les cases touchées. *« Chaque case libre **parmi** cette case et ses voisines »* · *« each empty square **among** that square and its neighbours »* |
| 🟠 **Le recours des durées n'avait aucun test, et j'ai écrit le contraire** | Il en a un, et il le nomme : *« still says something for a duration no card prints yet »*, sur `turns` 5 et 7. **Mutation rejouée** : casser la branche `other` fait rougir **ce test, seul**. Et c'est l'exemple même de la branche qu'aucune carte ne joue — donc la seule que personne n'aurait lue |
| 🟠 **Nécrose en anglais n'avait pas d'assertion nommée** | *« reads Nécrose in English without piling two relatives »*, qui épingle la phrase entière : *« Summon Necrosis on a square that is empty where that minion stands. »* |
| 🟡 **Le compte rendu citait encore « pendant 3 tours »** | La citation est celle d'après la correction, et la ligne dit qu'elle a changé |
| 🟡 **Le glossaire disait « ses trois formes »** | `Noun` en a **quatre** — `says`, `again`, `bare`, `many` —, et le glossaire les nomme toutes |

## Les mesures, après la troisième passe

| Commande | 1<sup>re</sup> | 2<sup>e</sup> | **3<sup>e</sup>** |
|---|---|---|---|
| `npm test` | 2449 | 2458 | **2460 · 0 échec** |
| `npm run coverage` | 4143/2874/706/3517 | 4159/2893/711/3530 | **100 % — 4160 / 2895 / 711 / 3531** |
| typecheck · `:engine` · `:web` · lint · build | 0 · ✓ | 0 · ✓ | **0 · ✓** |
| `npm run check-cards` | ✓ | ✓ | **no problem in 38 cards** |

⚠️ **Et les 38 cartes ont été relues dans les deux langues après ce changement**, parce qu'il touche un modèle partagé par cinq effets. Aucune phrase voisine cassée.

---

## Ce qui n'a pas été fait

- **Les écrans** — `/cards` et la fenêtre de `/simulation` montrent toujours le JSON. [Story 4.1.6.1](./STORY-4.1.6.1-les-phrases-a-l-ecran.md), écrite et en attente.
- **`check-cards` n'imprime pas encore la carte en clair.** `cardSheet` existe pour ça.
- **Aucun bump de version** — rien de ce que voit le joueur ne change tant que les écrans n'emploient pas le lecteur.
- **Rien n'est commité**, l'index est vide, et je n'ai lancé aucun serveur. ⚠️ **`packages/simulation/matches/` porte deux parties — ce sont celles de l'utilisateur**, créées à sa recette du matin ; je n'y ai pas touché.

---

# Recette de l'utilisateur — 2026-11-05

> **Ce qui suit est postérieur à la clôture de la relecture.** Les sections au-dessus racontent la journée du 2026-11-03 et ne sont pas récrites. Les trois statuts ne sont **pas touchés** : la relecture seule les passe.

L'utilisateur a lu les deux fiches, comme la story le demandait. **Trois corrections, et l'une portait un défaut réel.**

| Ce qu'il a tranché | Ses mots |
|---|---|
| l'Animation **s'anime** | *« S'animer et pas se lever en animation, on ne traduit pas littéralement »* |
| on dit **tour adverse** | *« j'ai dit jusqu'à la fin du tour adverse ! adverse pas "d'en face" »* |
| le Mur de force fait perdre **son mur de force** | *« Cette case perd son mur de force… » oui* |

## Ce que ça a changé

| | Avant | Après |
|---|---|---|
| l'Animation | « Chaque case … se lève en Animation. » | « Chaque case … **s'anime**. » |
| le Mur de force | « Cette case perd son terrain … » | « Cette case perd **son mur de force** … » |
| six lignes de durée | « du tour **d'en face** » | « du tour **adverse** » |
| une condition de case | « qui **porte** des bois » | « qui **contient** des bois » |

## Le défaut que sa question a trouvé

Il a demandé : *« il s'agit bien du mur de force ? »*. Oui — et la phrase générique n'était pas seulement mal dite, **elle était fausse**. Le moteur garde ce que le mur recouvrait (`restores`, `spell.ts:599`) et le **remet** au balayage (`end-of-turn.ts:154`). La carte n'exige qu'une case **libre**, et « libre » ne dit rien du terrain : un mur posé sur un bois laisse donc la case **retrouver son bois**. « Perd son terrain » est faux sur un cas atteignable.

**Aucune des quatre passes de relecture ne l'avait vu**, parce qu'aucune n'a demandé *« et si le mur recouvre un bois ? »*.

## Le mécanisme ajouté

`CardName.instead` — une phrase propre à une carte, rangée sous le mot du moteur qu'elle remplace. Les deux endroits qui écrivaient ces phrases connaissaient déjà la carte, donc le câblage est **deux lignes**.

- `packages/card-text/src/dictionary.ts` — le champ
- `packages/card-text/src/text.ts` — les deux lectures
- `packages/card-text/src/languages/{fr,en}.ts` — les deux phrases, dans les deux langues
- `packages/card-text/cards.{fr,en}.txt` — régénérées
- `Docs/moteur/lire-une-carte.md` · `.claude/rules/language.md` — la règle et le mot

## Les mesures

| | |
|---|---|
| `npm test` | **2463** tests · 0 échec *(+3)* |
| `npm run coverage` | **100 %** — 4160 instructions, 2899 branches, 711 fonctions |
| `npm run typecheck` · `typecheck:engine` · `typecheck:web` | 0 erreur |
| `npm run lint` | 0 |
| `npm run check-cards` | no problem in 38 cards |

**11 tests ont rougi** au changement de phrase : ce sont ceux qui épinglent les phrases sur des littéraux. Chacun a été corrigé sur la phrase neuve.

## Les mutations — et un test de moi qui mentait

| La ligne cassée | Rouges |
|---|---|
| l'effet ne lit plus la phrase de la carte | **3**, dont *« makes the Druid's woods awaken »* |
| le changement ne lit plus la phrase de la carte | **3**, dont *« makes the Mage's wall lose the WALL »* |
| le repli générique pointe sur un autre mot du moteur | **46**, dont le témoin par son nom |
| la phrase d'une carte est appliquée à toutes | **1** — *« each read as one imperative sentence »*, dans `text.test.ts` |
| on retire la phrase de l'Animation du français **(la donnée)** | **2**, dont le test de l'Animation |

⚠️ **Un test que j'avais écrit annonçait plus qu'il ne prouvait.** Son titre était *« leaves every other card on the engine's own words »* — il promettait le **cloisonnement par carte**. Ma première mutation pour l'éprouver a donné **0 rouge**, et en cherchant mieux : le cloisonnement est tenu, mais par un **autre** test, dans `text.test.ts`. Celui-ci ne tient que le **repli**. Il s'appelle maintenant *« keeps a card with no sentence of its own on the engine's template »*, et le comment porte les deux mesures.

## Ce sur quoi la relecture doit insister

1. ~~**Le modèle générique de `unground` reste faux**~~ — **corrigé le 2026-11-08**, l'utilisateur l'ayant tranché : *« ben oui !!!! »*. La phrase partagée disait *« perd son terrain »* ; elle dit maintenant *« retrouve son terrain d'origine à la fin … »* en français et *« gets its original terrain back at the end … »* en anglais. **Aucune fiche ne change** — `grep` rend **0** sur les deux, avant comme après : la seule carte qui posait ce changement est le Mur de force, et il a sa phrase à lui. Un test épinglait l'ancienne (*« says the four other things a change may do »*), il porte la neuve.
2. **`qui contient` plutôt que `qui porte`** : l'utilisateur l'a écrit deux fois dans sa phrase, je l'ai donc appliqué. Mais il a écrit *« contient **un** bois »* et la fiche dit *« contient **des** bois »* — `grounds.wood` vaut `'des bois'`, et le changer ferait dire à la Futaie *« un terrain appelé un bois »*. **Non appliqué littéralement, et c'est le seul écart.**
3. Le glossaire de [`language.md`](../.claude/rules/language.md) donne `hasGround` pour *« le sol **porte** du terrain »* — mot du domaine, inchangé — là où le joueur lit maintenant *« contient »*. Les deux ont le droit de différer ; vérifier que c'est voulu.
4. **Rien n'est commité.**

