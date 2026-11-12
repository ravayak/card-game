# Review — STORY 4.1.6 : Une carte écrite pour un joueur *(premier lot : le paquet)*

*Relu le 2026-11-03. **Seconde passe le 2026-11-03**, **troisième le 2026-11-04**.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-11-05

**Vingt-quatre constats sur quatre passes, tous traités et vérifiés.** La relecture a remesuré les cinq commandes à chaque passe — `npm test` **2449 → 2460 · 0 échec**, couverture **100 % de bout en bout**, le dénominateur de branches montant de **2874 à 2895** sans qu'un seuil soit jamais contourné — et rejoué **dix-huit** mutations, dont les six de cette passe : chaque règle que cette story pose rougit maintenant sur un test **qui la nomme**.

Ce qui a changé, en deux lignes : les durées ne mentent plus d'un facteur deux *(sept cartes, deux langues, confrontées à cinq documents de conception)* ; une zone dit ses conditions, son centre **et** la bonne préposition, parce que le modèle se lit enfin sur `zone.what` et non sur son centre. Les 38 cartes se lisent dans les deux langues.

*Trois notes pour plus tard sont écrites en fin de quatrième passe — elles ne tenaient pas la story ouverte.*

## Verdict de la première passe : ❌ NON CONFORME

*Conservé tel quel : c'est ce qui a été constaté ce jour-là. La seconde passe est à la fin.*

Le paquet est bien bâti — zéro dépendance, aucune phrase dans le code, un test de complétude qui marche vraiment (prouvé en cassant une ligne), et les mesures annoncées sont exactes au chiffre près. Mais **six des 38 cartes disent au joueur une règle fausse**, dans les deux langues : les durées sont annoncées deux fois trop longues, les conditions d'une zone disparaissent de la phrase, et le Mur de force se lit à l'envers — or le livrable de cette story **est** ces phrases.

---

## Les mesures

Toutes relancées par moi, après la dernière modification du dépôt.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **65 fichiers · 2449 tests · 0 échec** — identique au compte rendu |
| `npm run coverage` | **100 %** — Stmts 4143/4143 · Branches 2874/2874 · Funcs 706/706 · Lines 3517/3517 — identique |
| `npm run typecheck` *(inclut `typecheck:web`)* | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run lint` | **0 erreur, 0 avertissement** |
| `npm run check-cards` | `check-cards — no problem in 38 cards` |

**Aucun écart de mesure.** Le compte rendu ne gonfle rien.

### La mutation que j'ai rejouée

| Ce que j'ai cassé | Ce qui a rougi |
|---|---|
| `kill` retiré de `fr.does` *(`languages/fr.ts`)* | `complete.test.ts` → `1 failed | 26 passed`, message : `fr says nothing for does: kill`. **La langue est nommée.** Le fichier a été restauré à l'octet près *(sha256 identique)* |

Le test au cœur de la story fait donc ce qu'elle promet.

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `cardText()` rend les **38** cartes sans chemin particulier | ✅ | `every-card.test.ts` les rend toutes, dans les deux langues, et `cardsOnDisk().everything()` en lit 38 |
| `complete.test.ts` échoue si un mot manque, **en nommant la langue** | ✅ | mutation ci-dessus |
| **Aucune chaîne concaténée dans le code** | ✅ | tout passe par `fill()` ; les deux exceptions — `Intl.ListFormat` et la majuscule — sont déclarées et appartiennent à la langue |
| `cards.fr.txt` commité, **et ses 38 entrées se lisent** | ❌ | six phrases disent une règle fausse *(constats 1 à 3)*, trois autres sont illisibles *(constats 5 et 6)* |
| `/cards` et la fenêtre de `/simulation` montrent les phrases | — | **hors lot**, déclaré : story 4.1.6.1 |
| Mesures vertes, couverture à 100 % | ✅ | ci-dessus |
| Pas de bump de version | ✅ | `package.json` reste à `0.36.0` |
| Paquet sans dépendance npm, ni DOM, ni Node | ✅ | `dependencies.test.ts` lit **les fichiers livrés, commentaires retirés**, et vérifie aussi le manifeste. Garde réel, pas un `grep` complaisant |
| Les noms français confrontés aux documents de conception | ✅ | `complete.test.ts` §« the French names, against the design documents » lit `Docs/cartes-communes.md` et `Docs/classes/*.md` et compare les 38 |
| `cycle` se lit comme des tiroirs | ✅ | sortie exacte épinglée, `every-card.test.ts:103` |

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `languages/fr.ts:39,139,140` · `en.ts:40,138,139` | **Les durées sont annoncées deux fois trop longues.** `turns` compte des **prises de main** — `spell.ts:608` : `until: handOversTaken(match) + effect.turns - ONE_HAND_OVER` —, et le modèle les imprime comme des tours de jeu. Le détail est dans le tableau ci-dessous | Un joueur croit qu'une Dissipation couvre le tour d'en face : elle tombe à la fin du sien. Il croit *Cycle* bon pour 4 tours quand le document dit « deux de tes tours ». **`parler-clair.md` l'interdit mot pour mot** : *« on ne compte pas en prises de main quand on parle au joueur : on compte en tours »* |
| 2 | 🔴 bloquant | `text.ts:480-484` *(`zoneSays`)* | **Une zone perd ses conditions, et son centre.** `zoneSays` ne lit que `what`, `shape` et `range` : `whose`, `role`, `must` et `name` sont jetés. Et il dit « voisine de » / « around » alors que `squaresOfZone` **inclut la case du centre** — `cards/target.ts:235`, `.with(around)`. **Mesuré** : pour la zone de l'Écorce autour de `d4`, le moteur rend `d4 e4` ; sans `whose: friend`, `d4 e4 d5` | Trois cartes, six phrases, deux langues. *Écorce* promet l'armure à **chaque** unité voisine : la carte ne la donne qu'aux **amies**, et elle la donne **aussi** à celle du centre — `Docs/classes/druid.md:70` : *« Chacune de **tes** unités sur une case que tu choisis **et sur ses voisines** »*. *Futaie* oublie que la case doit être **libre**. *Animation* oublie **libre** et **qui porte des bois**, et exclut le centre que l'utilisateur a tranché le 2026-10-12 |
| 3 | 🔴 bloquant | `cards.fr.txt:56-57` · `cards.en.txt:56-57` | **Le Mur de force se lit à l'envers.** *« Une case libre … devient un terrain que personne ne traverse … / **Cette case perd son terrain pendant 2 tours.** »* Le second changement (`unground`) est imprimé comme un effet à part, donc le joueur lit que la case **perd** son terrain pendant deux tours, c'est-à-dire le contraire du mur | `Docs/classes/mage.md:70` : *« devient infranchissable et opaque pendant deux prises de main — ton tour et celui d'en face »*. La règle de compréhension — critère de fin de cette story — n'est pas tenue sur cette carte |
| 4 | 🟠 majeur | `text.test.ts:293` | **Un test épingle du français fauté** : `'Échange les places de une unité amie et de un minion ennemi.'` — ni « d'une » ni « d'un ». La machinerie d'élision existe (`vowel()`, `Dictionary.vowels`) et `swapPlaces` ne s'en sert pas | Aucune des 38 cartes n'y passe aujourd'hui *(Permutation tombe sur le cas « deux unités amies »)*, mais le test **verrouille** la faute : qui la corrigera fera rougir un test vert |
| 5 | 🟠 majeur | `cards.fr.txt:129` · `cards.en.txt:129,87` | **Trois phrases sur lesquelles on trébuche.** *« Pose un piège qui tue le premier minion ennemi qui y entre **sur une case libre**, dans ton camp… »* : le complément du verbe `Pose` arrive après la relative, et on lit d'abord « qui y entre sur une case libre ». En anglais c'est pire — *« …to step on it **on a square** that is empty »*, et *« on a square that is empty that minion stands on »* empile deux relatives | La règle 1 de la story — *« une phrase, un verbe, à l'impératif »* — veut que le complément suive son verbe. Le modèle `lay` met `{where}` en dernier, après l'objet |
| 6 | 🟠 majeur | `cards.fr.txt:12` · `cards.en.txt:12` | **L'Animation est illisible** même une fois le constat 2 corrigé : *« Transforme le terrain de chaque case voisine d'une case qui porte des bois à portée 4 de ton héros **en Animation**. »* — dix-sept mots entre le verbe et son complément | `parler-clair.md` : *« Empiler trois compléments avant le verbe rend la question illisible »*. Et le document dit la chose en clair : *« chaque bois sur cette case et sur ses voisines **se lève** »* |
| 7 | 🟠 majeur | `.claude/rules/language.md` *(bloc du 2026-11-03)* | **La règle affirme « c'est l'anglais que le paquet rend par défaut ». Il n'y a aucun défaut dans le paquet** : `cardText(card, words)` exige sa langue, et `languageCalled(code)` rend `undefined` quand il ne la trouve pas. `LANGUAGES[0] === ENGLISH` est un ordre de liste, pas un recours | Une promesse plus forte que le code, dans un fichier de règles — et c'est ce fichier que le second lot lira pour choisir sa langue par défaut |
| 8 | 🟠 majeur | `HANDOVER-STORY-4.1.6.md:133` | **Le compte rendu dit *« je n'ai trouvé aucune décision là-dessus dans le dépôt »*.** La décision est écrite à **six** endroits : `Docs/classes/mage.md:70` *(avec l'avertissement exact)*, `mage.md:77`, `druid.md:124`, `priest.md:39`, `cartes-communes.md:141`, et `.claude/rules/language.md` *(`Power.holds`, ACTÉ le 2026-10-17)* | Le doute était juste, la recherche non. C'est ce qui a laissé passer le constat 1 |
| 9 | 🟠 majeur | `HANDOVER-STORY-4.1.6.md:43` | **La raison donnée pour récrire l'Écorce est fausse** : *« la case n'est pas armée »*. Elle l'est — `squaresOfZone` ajoute le centre, et je l'ai mesuré *(`d4 e4`)*. La « correction » a introduit le constat 2 | Une raison non vérifiée, exactement ce que `story-workflow.md` interdit depuis la 4.1.1 |
| 10 | 🟠 majeur | `text.test.ts:298-313` | **Le test de l'Écorce ne joue pas l'Écorce.** Sa zone d'essai est `{ what: 'unit', shape: 'star', range: 1 }` — **sans `whose`** —, là où la carte imprime `whose: 'friend'`. Le tableau des mutations de la story demandait pourtant *« le test de `bark`, qui distingue… »* | C'est pour ça que le constat 2 est invisible : le seul test qui porte le nom de la carte n'éprouve pas sa forme réelle |
| 11 | 🟡 mineur | `text.ts:412-415` | Le commentaire *« Une portée de zéro ne se dit pas « à portée 0 » »* est posé juste au-dessus de `function same(...)`, qui compare deux choix et ne parle pas de portée | Un commentaire qui décrit la fonction d'à côté |
| 12 | 🟡 mineur | `dictionary.ts:125` · `fr.ts:141` · `en.ts:140` | La clé `turns` de `PHRASES` **n'est lue par personne** : `hold`, `watch.there` et `watch.turns` portent chacun son propre pluriel | Deux langues doivent l'écrire, le test de complétude l'exige, et rien ne s'en sert |
| 13 | 🟡 mineur | `fr.ts:150` · `en.ts:149` | `ground.moveCost` rend un **coût de déplacement** en nombre de tours — *« qui retient 2 tours »*. Ce n'est vrai que pour une pièce de vitesse 1 | Aucune carte n'imprime de `moveCost` aujourd'hui ; le modèle est faux d'avance |
| 14 | 🟡 mineur | `.claude/rules/project-structure-module-organization.md` | La ligne neuve dit `card-text/ LIRE UNE CARTE **en français**`, alors que la même story fait de l'anglais la langue de base | La règle dit l'inverse de la décision du jour |

### Le détail du constat 1 — carte par carte, et ce que le dépôt avait déjà décidé

`turns: 1` est balayé **à la fin du tour de celui qui joue la carte** *(`end-of-turn.ts:139-141` : `until <= handOversTaken(match)`)*. `turns: 2` tient jusqu'à la fin du **tour suivant**, celui d'en face.

| La carte | Ce qu'elle imprime | Ce que la fiche dit | Ce que le document de conception dit |
|---|---|---|---|
| Dissipation | `turns: 1` | « pendant un tour » | *« jusqu'à la fin de **ton** tour »* — `mage.md:77` |
| Œil du chasseur | `turns: 1` | « pendant un tour » | *« Jusqu'à la fin du tour »* — `hunter.md:60` |
| Mur de force | `turns: 2` | « pendant 2 tours » | *« pendant deux prises de main — ton tour et celui d'en face (**ACTÉ le 2026-09-26 : « 2 tours » se lit ainsi, et pas « deux tours pleins », qui en ferait quatre**) »* — `mage.md:70` |
| Chaînes de givre | `turns: 2` | « pendant 2 tours » | *« jusqu'au prochain tour adverse »* — `mage.md:71` |
| Confesseur | `turns: 2` | « pendant 2 tours » | *« jusqu'à la fin du tour d'en face »* — `cartes-communes.md:141` |
| Nécrose | `turns: 2` | « Pendant 2 tours » | *« Jusqu'à ton prochain tour »* — `druid.md:124` |
| **Cycle** | `turns: 4` *(et `3` dedans)* | « Pendant 4 tours » | *« **Pendant deux de tes tours** »* — `druid.md:71` |

**Cycle est la preuve la plus nette : 4 contre 2.** Le facteur deux que le compte rendu craignait est réel.

Les deux en-têtes de langue — `fr.ts:14-16` et `en.ts:16-17` — redéfinissent « tour » comme une prise de main pour s'en sortir. C'est précisément ce que `parler-clair.md` refuse : l'expression *« reste le mot du glossaire […] jamais seule dans un texte »*, et le texte d'une carte est le seul endroit du dépôt où un joueur lit sans glossaire.

---

## Ce qui est bien fait

- **Les mesures annoncées sont exactes**, toutes, y compris la couverture au chiffre près. Rien n'est embelli.
- **Le test de complétude tient vraiment** : prouvé en retirant une clé, et il nomme la langue.
- **`dependencies.test.ts` attrape quelque chose** : il lit les fichiers livrés *(tests exclus)*, **retire les commentaires** avant de chercher `document`, `window`, `process`, et vérifie le manifeste. Il ne se contente pas du `package.json`.
- **Le test qui confronte les 38 noms français aux documents de conception** est une vraie preuve externe : la donnée vient de `Docs/`, pas du code.
- **ICU écrit à la main, sans dépendance, et qui ne casse jamais** — accolade non fermée, type inconnu, branche absente : tout retombe sur du texte, et c'est éprouvé.
- **Les tests jugent par la valeur**, pas par la longueur ni par le nombre de lignes. La story le demandait ; c'est tenu.
- **Les deux langues écrites ensemble** ont bel et bien prouvé la conception : l'anglais choisit son article dans le modèle, le français accorde dans le sien, et aucun code ne recolle de morceaux.
- **Le repli sur l'anglais** pour une couleur, un terrain ou une carte sans phrase est en place et testé : un mot neuf n'abat pas l'écran.

---

## Ce que je recommande

1. **Corriger les durées** *(constat 1)*. La décision existe, datée : 2 prises de main se disent *« jusqu'à la fin du tour d'en face »* / *« jusqu'à ton prochain tour »*, 1 se dit *« jusqu'à la fin de ton tour »*. Ça se joue dans les modèles `hold`, `watch.there` et `watch.turns`, sans toucher au code — et ça demande un **test par valeur** sur chacune des trois formes, dans les deux langues.
2. **Lire la zone en entier** *(constat 2)* : `whose`, `role`, `must`, `name`, et dire que le centre en fait partie. Puis **refaire le test de l'Écorce avec la forme réelle de la carte** *(constat 10)* — zone `whose: friend` — et ajouter la Futaie et l'Animation, qui sont les deux autres porteuses de conditions.
3. **Dire le Mur de force en une phrase** *(constat 3)*, avec sa durée, au lieu de rendre `unground` comme un effet séparé. La question générale à trancher : un `hold { unground }` qui suit un `ground` sur la même case **est** la date de péremption du terrain, pas un second effet.
4. **Reprendre les trois phrases illisibles** *(constats 5 et 6)* : mettre le complément de lieu avant la relative dans `lay`, et écrire l'Animation comme le document l'écrit — *« chaque bois … se lève »*.
5. **Élider dans `swapPlaces`** et corriger le test qui verrouille la faute *(constat 4)*.
6. **Retirer de `language.md` la phrase « c'est l'anglais que le paquet rend par défaut »**, ou donner au paquet un défaut *(constat 7)*. Corriger la ligne de `project-structure…` qui dit « en français » *(constat 14)*.
7. **Corriger le compte rendu** sur les deux affirmations fausses *(constats 8 et 9)* : la décision sur le « tour » existe, et la case du centre **est** touchée.
8. Le reste — commentaire déplacé, clé `turns` morte, `ground.moveCost` — se fait en passant.

**Et rien n'est à clore.** Les trois statuts restent 🔨 **EN COURS**.

---

## Hygiène

- **Rien n'est commité, l'index est vide**, et le dépôt est dans l'état où je l'ai trouvé : la seule mutation que j'ai jouée a été restaurée à l'octet près *(sha256 identique avant/après)*.
- **Aucune partie créée** : `packages/simulation/matches/` n'a pas été touché ; les deux parties qui s'y trouvent sont celles de l'utilisateur.
- **Aucun serveur lancé.**

---
---

# Seconde passe — 2026-11-03, après les corrections

## Verdict : ⚠️ CONFORME AVEC RÉSERVES — **la story n'est pas close**

**Les trois bloquants sont vraiment traités.** Je n'ai pas cru le compte rendu : j'ai relancé les cinq commandes, rejoué quatre mutations, et confronté les sept phrases de durée et les trois phrases de zone aux documents de conception, un par un. Les corrections sont **méritées**.

**Mais six choses restent**, et trois d'entre elles sont du même genre que les constats 8 et 9 de la première passe : **un document qui affirme une correction qui n'a pas eu lieu.** Deux cartes échouent encore à la règle de compréhension — celle que l'utilisateur a posée lui-même après avoir refusé la première livraison.

---

## Les mesures — avant, annoncées, et celles que j'ai obtenues

| Commande | Avant *(1re passe)* | Annoncé par le développeur | **Mesuré par moi** | |
|---|---|---|---|---|
| `npm test` | 2449 · 0 échec | 2454 · 0 échec | **65 fichiers · 2454 tests · 0 échec** | ✅ |
| `npm run coverage` — Stmts | 4143 | 4153 | **100 % (4153/4153)** | ✅ |
| — **Branches** | 2874 | 2886 | **100 % (2886/2886)** | ✅ **le dénominateur a bien monté de 12** : les branches neuves sont couvertes, pas contournées |
| — Funcs | 706 | 709 | **100 % (709/709)** | ✅ |
| — Lines | 3517 | 3525 | **100 % (3525/3525)** | ✅ |
| `npm run typecheck` *(+ `:web`)* | 0 | 0 | **0 erreur** | ✅ |
| `npm run typecheck:engine` | 0 | 0 | **0 erreur** | ✅ |
| `npm run lint` | 0 | 0 | **0 erreur, 0 avertissement** | ✅ |
| `npm run check-cards` | 38 ok | 38 ok | **`no problem in 38 cards`** | ✅ |

**Aucun écart de mesure, et l'arbre mesuré est bien l'arbre livré** — la couverture de `packages/card-text/` monte dans le même total, et le seuil à 100 % tiendrait rouge sinon.

---

## Les mutations — les siennes, rejouées, et deux de plus

Toutes jouées sur `fr.ts`, `en.ts` et `text.ts`, chacune restaurée, `sha256sum -c` → **Réussi** sur les trois.

| Ce que j'ai cassé | Ses rouges | **Mes rouges** | Le test qui tombe, nommément |
|---|---|---|---|
| **la durée redevient un nombre de tours** — `endOf` rendu au pluriel et `duration` remis à *« pendant … »* | 11 | **14** | *« never prints a hand-over as if it were a turn »* · *« never says « pendant N tours », which is what was wrong »* · *« says a DATE, not a span, for what only happens at the end »* — **les trois**, plus les deux fiches et *Cycle* |
| **la zone reperd à qui elle s'applique** — `whose: NOTHING` | 3 | **3** | *« touches the ZONE, and the target is only its centre »* ✅ |
| **la zone reperd son centre** — le modèle redevient *« voisine de »* | 4 | **5** | le même, plus trois autres ✅ |
| **la zone reperd ses conditions** — `must: NOTHING` | *(comptée avec la précédente)* | **2** | ⚠️ **aucun test nommé** : les deux rouges sont les comparaisons de fiches |
| **la zone oublie le nom du terrain qu'elle exige** — `named(zone)` → `false` | — | **2** | ⚠️ **aucun test nommé**, les mêmes deux |

**Les comptes de 11, 3 et 4 sont honnêtes** : mes écarts viennent de la ligne exacte que j'ai cassée, pas d'une complaisance. La première fois que j'ai cassé la durée, j'ai obtenu 12 et non 14 — parce que ma mutation injectait un `NaN` au lieu d'une prise de main. **Reprise correctement, elle fait rougir les trois tests dédiés.** Le garde du bloquant 1 est réel.

---

## Les sept durées, confrontées aux documents de conception

| La carte | Imprime | Ce que la fiche dit maintenant | Le document | |
|---|---|---|---|---|
| Dissipation | `turns: 1` | « jusqu'à la fin de ton tour » | *« jusqu'à la fin de **ton** tour »* — `mage.md:77` | ✅ mot pour mot |
| Œil du chasseur | `turns: 1` | « jusqu'à la fin de ton tour » | *« Jusqu'à la fin du tour »* — `hunter.md:60` | ✅ |
| Mur de force | `turns: 2` | « perd son terrain **à la fin** du tour d'en face » | *« ton tour et celui d'en face »* — `mage.md:70` | ✅ et la **date** au lieu d'une durée, ce qui lève le bloquant 3 |
| Chaînes de givre | `turns: 2` | « jusqu'à la fin du tour d'en face » | *« jusqu'au prochain tour adverse »* — `mage.md:71` | ✅ |
| Confesseur | `turns: 2` | « jusqu'à la fin du tour d'en face » | *« jusqu'à la fin du tour d'en face »* — `cartes-communes.md:141` | ✅ mot pour mot |
| Nécrose | `turns: 2` | « Jusqu'à la fin du tour d'en face » | *« Jusqu'à ton prochain tour »* — `druid.md:124` | ✅ même moment |
| **Cycle** | `turns: 4` | « Jusqu'à la fin du tour d'en face **suivant** » | *« **Pendant deux de tes tours** »* — `druid.md:71` | ⚠️ même moment, **mais la phrase ne se distingue pas de celle de 2** *(constat 18)* |

**Le facteur deux est éteint.** `Docs/classes/mage.md:70` avait acté le piège le 2026-09-26 — *« "2 tours" se lit ainsi, et pas "deux tours pleins" »* — et la fiche l'applique.

## Les trois zones, confrontées aux documents

| La carte | Ce que la fiche dit | Le document | |
|---|---|---|---|
| **Écorce** | « à chaque unité **amie** sur une case à portée 4 de ton héros **et sur ses voisines** » | *« **Chacune de tes unités** sur une case que tu choisis **et sur ses voisines** »* — `druid.md:70` | ✅ la phrase du document, retrouvée |
| **Futaie** | « Chaque case **libre** sur la case d'un minion ami … et sur ses voisines » | *« **Toutes** les cases **vides** voisines d'un de tes minions »* — `druid.md:201` | ✅ juste, mais 22 mots de sujet *(constat 16)* |
| **Animation** | « Chaque case libre et qui porte des bois sur une case qui porte des bois … et sur ses voisines se lève en Animation » | *« Choisis une case : **chaque bois sur cette case et sur ses voisines se lève** »* — `druid.md:73` | ❌ juste, **illisible** *(constat 16)* |

J'ai remesuré la géométrie moi-même plutôt que de la croire : pour la zone de l'Écorce autour de `d4`, le moteur rend **`d4 e4`** — le centre compris — et **`d4 e4 d5`** quand on retire `whose: friend`. Les deux moitiés du bloquant 2 sont donc bien les bonnes.

---

## Les 14 constats, un par un

| # | Tenu ? | Ce que j'ai vérifié |
|---|---|---|
| 1 🔴 | ✅ | table `endOf`, sept cartes, deux langues, confrontées aux cinq documents ; mutation → 14 rouges dont les trois tests nommés |
| 2 🔴 | ✅ *(avec une réserve de test)* | `zoneSays` lit `whose`, `role`, `must`, `name` et dit le centre ; géométrie remesurée. **Mais `must` et `name` ne sont tenus par aucun test nommé** *(constat 15)* |
| 3 🔴 | ✅ | *« Cette case perd son terrain à la fin du tour d'en face »* — une date, et celle du document |
| 4 🟠 | ✅ | *« d'une unité amie et d'un minion ennemi »* ; le test qui verrouillait la faute est corrigé |
| 5 🟠 | ⚠️ **à moitié** | le Piège se lit — *« Une case libre, dans ton camp, … reçoit un piège qui tue… »*. **Nécrose en anglais n'a pas bougé** : *« on a square that is empty that minion stands on »*, les deux relatives que je nommais *(constat 17)* |
| 6 🟠 | ❌ | l'Animation est passée de 21 à **24 mots** en français et **27 en anglais**. *« le verbe arrive après son sujet »* décrit le défaut, pas sa correction *(constat 16)* |
| 7 🟠 | ✅ | `language.md:62` dit maintenant *« "Première" veut dire première de la liste, pas "par défaut" »*, et cite le constat. Vérifié dans le code : `cardText` exige sa langue, `languageCalled` rend `undefined` |
| 8 🟠 | ❌ | **la ligne n'est pas barrée.** `HANDOVER:133` dit toujours *« je n'ai trouvé aucune décision là-dessus dans le dépôt »*, et le tableau des corrections affirme le contraire *(constat 19)* |
| 9 🟠 | ✅ | `HANDOVER:43` porte la raison fausse, reconnue et corrigée |
| 10 🟠 | ✅ | le test de l'Écorce joue `whose: 'friend'` ; ma mutation 2b le fait rougir nommément |
| 11 🟡 | ✅ | le commentaire est au-dessus de `whereSays` |
| 12 🟡 | ✅ | la clé `turns` a disparu de `dictionary.ts`, `fr.ts` et `en.ts` |
| 13 🟡 | ✅ | *« qui coûte 2 à quitter »* |
| 14 🟡 | ✅ | *« LIRE UNE CARTE pour un joueur — anglais ET français »* |

---

## Ce qui reste — six constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 15 | 🟠 majeur | `text.ts:521` | **Les conditions d'une zone ne sont tenues que par la fiche qu'elles produisent.** Mesuré : `must: NOTHING` → **2 rouges**, `named(zone)` → `false` → **2 rouges**, et dans les deux cas ce sont **les deux comparaisons de fiches**, rien d'autre | La fiche attrape une **dérive**, jamais une **erreur du jour** : elle est engendrée par le code qu'elle juge. C'est précisément pour ça que le bloquant 2 est resté invisible la première fois, **alors que la fiche existait déjà**. Il manque une assertion qui dise la règle : *une zone porte ses conditions dans sa phrase* |
| 16 | 🟠 majeur | `cards.fr.txt:12,64` · `cards.en.txt:12,64` | **« Juste mais lourd » n'est pas acceptable sur ces deux-là, et je réponds franchement : non.** *« Each square that is empty and carrying a wood on a square that is carrying a wood within 4 of your hero and on its neighbours rises as Awaken. »* — **27 mots avant le verbe**, et la condition dite deux fois. La Futaie en anglais en fait **28**. Un joueur ne lit pas ça, et c'est le test que l'utilisateur a posé | ⚠️ **Et la raison d'écartement a une réponse dans le dépôt** — *« je n'ai pas trouvé de tournure plus courte qui reste vraie »*. `druid.md:73` l'écrit : *« Choisis une case : chaque bois sur cette case et sur ses voisines se lève »*. **Deux phrases**, et le lecteur sait déjà en produire deux : `spellText` imprime une ligne *« Choisis … »* pour un choix qu'aucun effet ne nomme. Le choix nommé en premier **supprime aussi la condition dite deux fois** |
| 17 | 🟠 majeur | `cards.en.txt:87,45` | **Nécrose et Cycle en anglais empilent deux relatives** : *« Summon Necrosis on a square that is empty **that minion stands on** »*, *« Summon Cycle on that square that is empty »*. C'était la moitié de mon constat 5 et elle n'a pas été traitée | `target.at.target` vaut `' {from} stands on'` : collé derrière un `must`, il donne deux `that` de suite. Le français s'en sort avec *« où se tient »* ; l'anglais, non |
| 18 | 🟠 majeur | `fr.ts:145` · `en.ts:142` | **Les deux durées longues ne se distinguent pas.** `=2` donne *« du tour d'en face »* et `=4` *« du tour d'en face **suivant** »* : un joueur lit « suivant » comme « le prochain », donc comme `=2`. En anglais c'est pire — *« Until the end of the opposing turn **after that** »* ouvre la carte de Cycle, et *« that »* ne renvoie à rien | `druid.md:71` dit la chose en clair : *« Pendant deux de tes tours »*. C'est juste, c'est court, et ça ne se confond avec rien |
| 19 | 🟠 majeur | `Docs/moteur/lire-une-carte.md:84-90` · `HANDOVER-STORY-4.1.6.md:133,136` | **Deux documents affirment une correction qui n'a pas été faite.** Le document de référence du paquet imprime encore *« **Pendant 4 tours**, chaque fois qu'une unité amie meurt »* et *« Sur cette case, **pendant 3 tours** »* — mot pour mot le bloquant 1. Et `HANDOVER:133` porte toujours *« je n'ai trouvé aucune décision là-dessus dans le dépôt »*, alors que le tableau des corrections dit *« La ligne est barrée »* : elle ne l'est pas. `HANDOVER:136` cite encore *« pendant 3 tours »* comme une tournure actuelle | `doc-du-moteur.md` le dit : *« un document de référence qui a trois semaines de retard est pire que pas de document : on le croit »* — et sa liste de contrôle exige que **les exemples touchés marchent encore**. Ici l'exemple montre la faute qu'on vient de corriger |
| 20 | 🟡 mineur | `fr.ts:145` · `en.ts:142` | Le recours `other {du {turns}e tour}` / `{turns}th turn` **recompte les prises de main comme des tours** pour tout `turns ≥ 5`. Aucune carte n'y passe, et **aucun test ne le joue** — vérifié : `turns: 5` n'apparaît nulle part dans `packages/card-text/src/` | Le facteur deux survit dans la branche que personne ne regarde. Un `other` qui dirait *« pendant {n} prises de main »* serait au moins reconnaissable comme un trou à combler |

---

## Ce qui est bien fait, à la seconde passe

- **Le développeur n'a touché aucun statut.** C'est la règle, et elle est respectée.
- **Il reconnaît ses deux raisons fausses par écrit**, sans les diluer : *« j'avais écrit "la case n'est pas armée", et elle l'est »*. C'est la bonne façon de clore un défaut.
- **Il signale la lourdeur de l'Animation au lieu de la cacher** — et il la mesure (24 mots). C'est ce qui m'a permis de la juger au lieu de la découvrir.
- **Le test du bloquant 1 nomme la règle** : *« never prints a hand-over as if it were a turn »*, et un second *« never says « pendant N tours », which is what was wrong »*. Les deux rougissent quand on casse la ligne, et le second cite la faute dans son titre — on saura pourquoi il existe dans six mois.
- **Le test de l'Écorce joue l'Écorce**, avec `whose: 'friend'` et un commentaire qui dit pourquoi. Le piège qui a rendu un bloquant invisible est refermé et documenté.
- **Les corrections ont ajouté 12 branches, toutes couvertes.** Le seuil à 100 % n'a pas été contourné.

---

## Ce que je recommande, dans cet ordre

1. **Corriger les deux documents** *(constat 19)* : récrire l'extrait de `Docs/moteur/lire-une-carte.md` à partir de la fiche d'aujourd'hui — recopié du fichier, pas de mémoire —, et barrer ou dater la ligne 133 du compte rendu comme son propre tableau l'annonce. C'est le moins cher et le plus trompeur des six.
2. **Couper l'Animation et la Futaie en deux phrases** *(constat 16)*, sur le modèle de `druid.md:73` : *« Choisis une case qui porte des bois à portée 4 de ton héros. / Chaque bois sur cette case et sur ses voisines se lève en Animation. »* La condition cesse d'être dite deux fois, et le verbe revient devant.
3. **Dire Cycle comme le document le dit** *(constat 18)* : *« Pendant deux de tes tours »* / *« For two of your turns »*, et retirer *« suivant »* / *« after that »*, qui ne renvoient à rien.
4. **Donner une phrase anglaise à `target.at.target`** qui ne suive pas un `must` par un second `that` *(constat 17)*.
5. **Ajouter l'assertion qui manque** *(constat 15)* : une zone avec `must` et `name` — la forme de l'Animation — dont la phrase les porte. Puis casser `must: NOTHING` et vérifier que **ce test-là** rougit, pas seulement les fiches.
6. **Changer le recours des durées** *(constat 20)*, et lui donner un test à `turns: 5`.

**Les cinq commandes restent vertes après chaque correction** — c'est la seule chose à ne pas perdre.

---

## Hygiène, seconde passe

- **Rien n'est commité, l'index est vide.** Les quatre mutations ont été restaurées depuis des copies hors dépôt, `sha256sum -c` → **Réussi** sur `fr.ts`, `en.ts` et `text.ts`.
- **Je n'ai créé aucune partie** et n'ai lancé aucun serveur.
- ⚠️ **Les deux parties de `packages/simulation/matches/`** — `2026-11-03T08-30-38-807Z` et `2026-11-03T08-32-02-375Z` — sont datées de **09:30 et 09:32**, soit **cinquante minutes avant le premier fichier de `packages/card-text/`** (10:21). Rien dans cette story ne touche `matches/`. Elles ne viennent donc pas de ce travail, et **je ne les ai pas effacées** : ce dossier appartient à l'utilisateur, c'est lui qui tranche.
- **Les trois statuts restent 🔨 EN COURS.** Je ne clos pas.

---
---

# Troisième passe — 2026-11-04

## Verdict : ⚠️ CONFORME AVEC RÉSERVES — **la story n'est pas close, et il s'en faut de peu**

**Cinq des six réserves sont tenues**, et deux d'entre elles sont mieux résolues que ce que je recommandais. Il reste **une tournure qui ne se lit pas sur deux cartes**, **un test annoncé qui n'existe pas** — mesuré : zéro rouge — et trois retards de documentation.

Je le dis franchement pour que personne ne croie que je déplace la cible : **la liste qui reste tient en cinq lignes**, elle est écrite à la fin, et une seule d'entre elles est un vrai défaut de langue.

---

## Les mesures — les trois jeux, et ceux que j'ai obtenus

| Commande | 1<sup>re</sup> passe | 2<sup>e</sup> passe | Annoncé | **Mesuré par moi, 3<sup>e</sup> passe** | |
|---|---|---|---|---|---|
| `npm test` | 2449 · 0 | 2454 · 0 | 2458 · 0 | **65 fichiers · 2458 tests · 0 échec** | ✅ |
| coverage — Stmts | 4143 | 4153 | 4159 | **100 % (4159/4159)** | ✅ |
| — **Branches** | 2874 | 2886 | 2893 | **100 % (2893/2893)** | ✅ **+7, et couvertes** |
| — Funcs | 706 | 709 | 711 | **100 % (711/711)** | ✅ |
| — Lines | 3517 | 3525 | 3530 | **100 % (3530/3530)** | ✅ |
| `typecheck` *(+ `:web`)* · `:engine` | 0 | 0 | 0 | **0 erreur · 0 erreur** | ✅ |
| `lint` | 0 | 0 | 0 | **0 erreur, 0 avertissement** | ✅ |
| `check-cards` | 38 ok | 38 ok | 38 ok | **`no problem in 38 cards`** | ✅ |

**Trois passes, trois jeux de mesures, aucun écart.** Il n'a jamais gonflé un chiffre, et le seuil à 100 % n'a jamais été contourné : le dénominateur de branches monte à chaque fois.

---

## Les mutations — ses deux comptes, et cinq des miennes

Toutes restaurées depuis des copies hors dépôt, `sha256sum -c` → **Réussi** sur les trois fichiers.

| Ce que j'ai cassé | Annoncé | **Mes rouges** | Le test nommé qui tombe |
|---|---|---|---|
| **la zone reperd son `must`** | 4 | **4** | *« keeps the zone's OWN conditions — they are not the choice's »* ✅ **au mot** |
| **la zone oublie le nom du terrain** | 3 | **3** | *« keeps the terrain a zone names, and says it with its condition »* ✅ **au mot** |
| la zone reperd son `whose` *(la mienne)* | — | **5** | trois tests nommés ✅ |
| **`=4` redevient indistinguable de `=2`** *(la mienne)* | — | **3** | *« never prints a hand-over as if it were a turn »* ✅ |
| **la zone redevient d'un seul trait** *(la mienne)* | — | **10** | *« names the centre first, then refers back to it — two sentences, as the documents do »* ✅ |
| **l'anglais remet les deux relatives de Nécrose** *(la mienne)* | — | **1** | ⚠️ **aucun test nommé** — la seule comparaison de fiche |
| **le recours des durées recompte les prises de main** *(la mienne)* | « un test » | **0** | ⚠️ **rien.** Voir le constat 23 |

**Ses deux comptes sont exacts au test près.** La réserve 15 — *« une règle tenue par la seule fiche qu'elle engendre »* — est **vraiment** fermée : les deux moitiés des conditions d'une zone ont maintenant leur assertion par la valeur.

---

## Les six réserves, une par une

| # | Tenue ? | Ce que j'ai vérifié |
|---|---|---|
| **15** — les conditions d'une zone | ✅ **fermée** | quatre tests neufs, par la valeur ; mes mutations donnent 4 · 3 · 5 rouges, chacune sur un test qui **nomme** la règle |
| **16** — l'Animation et la Futaie | ⚠️ **à moitié** | la coupe en deux phrases est **le bon geste**, et l'Écorce en sort excellente. Mais *« chaque case … **sur** cette case »* n'est pas du français, et c'est pire en anglais *(constat 21)* |
| **17** — Nécrose en anglais | ✅ *(avec une réserve de test)* | *« on a square that is empty **where that minion stands** »* — les deux `that` ont disparu, la phrase se lit. **Mais rien ne la nomme** : ma mutation ne fait rougir que la fiche *(constat 22)* |
| **18** — `=2` contre `=4` | ✅ **fermée, et mieux que ma recommandation** | je disais *« pendant deux de tes tours »*, il a écrit **une échelle** : `1` ton tour · `2` le tour d'en face · `3` ton deuxième tour · `4` le deuxième tour d'en face. C'est **juste** — `turns: 4` expire bien à la fin du second tour d'en face —, c'est **sans ambiguïté**, et ça **se généralise**, là où ma formule ne valait que pour Cycle |
| **19** — les deux documents | ✅ *(à une citation près)* | l'extrait de `Docs/moteur/lire-une-carte.md` est **identique ligne pour ligne** à `cards.fr.txt` — vérifié par comparaison, pas à l'œil —, et le document porte en plus la règle de la durée. La ligne du compte rendu est **vraiment** barrée. ⚠️ **Mais sa recommandation n° 3 cite toujours « pendant 3 tours »** *(constat 24)* |
| **20** — le recours des durées | ⚠️ **à moitié** | le modèle est **corrigé et juste** : *« du {n}e tour à venir »* est une date, plus une durée. **Le test annoncé n'existe pas** *(constat 23)* |

### Les deux questions que le coordinateur m'a posées, et mes réponses

**1. Le total de mots a monté — a-t-on seulement déplacé le poids ?**

Ma plainte portait sur **la distance au verbe**, et elle est réglée pour l'Écorce, pas pour l'Animation :

| | avant | après |
|---|---|---|
| **Écorce** | *« Donne un jeton d'armure à chaque unité amie sur une case à portée 4 de ton héros et sur ses voisines. »* | *« Choisis une case à portée 4 de ton héros. / Donne un jeton d'armure à chaque unité amie sur cette case et sur ses voisines. »* — **verbe en tête, 13 mots, limpide** ✅ |
| **Animation** | 24 mots, 22 avant le verbe | 11 + 16 mots, et **17 encore avant `se lève`** ⚠️ |

**Le poids a été déplacé, pas enlevé** : l'Animation garde une phrase dont le sujet fait 17 mots. Et **je me suis trompé sur un point en seconde passe** : j'avais écrit que nommer le centre *« supprime aussi la condition dite deux fois »*. C'est faux. La condition du choix porte sur **la case cliquée** et celle de la zone sur **chaque case touchée** — l'Animation ne lève que les voisines qui **portent un bois**. La redite **informe**, elle ne pèse pas pour rien. Je retire cette moitié de mon constat 16.

**2. « Chaque case … sur cette case » passe-t-il, lu par un joueur qui n'a jamais vu le jeu ?**

**Non.** Et la cause est nette, ce n'est pas une affaire de goût : le modèle est choisi sur ce qu'est **le centre**, jamais sur ce que la zone **touche**. Quand la zone touche des **unités**, *« sur »* est exact — une unité se tient **sur** une case. Quand elle touche des **cases**, il est faux : une case n'est pas *sur* une case.

---

## Ce qui reste — quatre constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **21** | 🟠 majeur | `fr.ts:134,136` · `en.ts:131,133` *(`zone.neighbours.square`, `zone.shape.square`)* | **Une case n'est pas « sur » une case.** `zoneSays` choisit son modèle sur la nature du **centre** — `of = centre === SQUARE ? 'square' : 'unit'` *(`text.ts:537`)* — et jamais sur `zone.what`. D'où, sur les deux cartes dont la zone touche des cases : *« Chaque case libre et qui porte des bois **sur cette case** et sur ses voisines se lève en Animation. »* et *« Chaque case libre **sur la case de ce minion** et sur ses voisines devient… »*. **En anglais c'est un vrai faux-chemin** : *« Each square that is empty and carrying a wood **on that square** »* se lit d'abord « portant un bois sur cette case ». Et le modèle à forme, qu'un test épingle, donne *« chaque case sur cette case **et en croix à portée 2** »* | Deux cartes sur 38, dans les deux langues, et c'est la **troisième** fois que l'Animation est signalée. ⚠️ **Rien n'est faux sur la règle** — la phrase dit le bon ensemble de cases —, c'est la **langue** qui ne tient pas, et c'est le critère de fin de cette story. **Un modèle de plus le règle** : une zone qui touche des **cases** se dit *« parmi cette case et ses voisines »*, celle qui touche des **unités** garde *« sur »*. Et `druid.md` esquive le problème autrement, en nommant le **bois** plutôt que la case : *« chaque bois sur cette case et sur ses voisines se lève »* |
| **22** | 🟡 mineur | `en.ts:119` *(`target.at.target`)* | **La phrase anglaise de Nécrose n'est tenue par aucun test nommé.** Mesuré : la remettre à *« {from} stands on »* ne fait rougir **que** la comparaison de fiche — 1 rouge. C'est exactement le motif de la réserve 15, déplacé d'un cran | Une fiche attrape une **dérive**, jamais une **erreur du jour** : elle est engendrée par le code qu'elle juge. Le jour où quelqu'un réécrit la fiche de bonne foi, la tournure part sans bruit |
| **23** | 🟡 mineur | `fr.ts:145` · `en.ts:142` | **Le test annoncé pour le recours des durées n'existe pas.** Mesuré : remplacer `other {du {turns}e tour à venir}` par un décompte de prises de main donne **0 rouge**. Aucun test ne joue `turns ≥ 5` — vérifié, les seules valeurs employées dans tout le paquet sont `1`, `2`, `3`, `4`. ⚠️ **Et ce constat n'est pas dans le tableau du compte rendu** : il n'y a donc rien d'écrit à vérifier, et c'est pour ça que j'ai mesuré | `build-test-dev-commands.md` le dit : *« Zéro veut dire que la règle n'est tenue par rien, même à 100 % de couverture »*. **Le modèle, lui, est juste** — c'est une date et plus une durée, donc le facteur deux ne survit plus dans la branche que personne ne regarde. Il manque trois lignes de test |
| **24** | 🟡 mineur | `HANDOVER:137` · `.claude/rules/language.md:338` | **Deux retards de documentation.** La recommandation n° 3 du compte rendu cite encore *« Sur cette case, **pendant 3 tours**, au début de ton tour »* comme une tournure actuelle — c'est la ligne que j'avais nommée en seconde passe, et le fond de sa remarque tient toujours, seuls les mots sont périmés. Et `Noun` porte maintenant **quatre** formes — `bare` s'est ajouté *(`dictionary.ts:51`)* — là où le glossaire dit *« un nom, et ses **trois** formes »* et n'en liste que trois | `language.md` l'exige de lui-même : *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit »* |

---

## Ce que j'ai vérifié en plus, et qui va bien

- **Les 38 cartes relues en entier, dans les deux langues** — pas seulement les lignes touchées. **Aucune phrase voisine n'a été cassée** par les six corrections, alors qu'elles portaient sur des modèles partagés : le Piège, la Tour de guet, le Bois dur, le Mur de force, le Confesseur et les trente autres sont mot pour mot ce qu'ils étaient, aux durées près.
- **L'échelle des durées est juste aux quatre valeurs**, et je l'ai recalculée sur le moteur plutôt que de la croire : `turns: 4` pose `until = handOversTaken + 3`, soit, depuis un tour à soi, *l'autre · soi · l'autre* — **la fin du deuxième tour d'en face**. `turns: 3` donne bien *« ton deuxième tour »*.
- **L'extrait du document de référence est identique à la fiche, ligne pour ligne**, vérifié par comparaison automatique et non à l'œil — c'était le constat le plus trompeur de la seconde passe, et il est éteint.
- **Il m'a corrigé sur un point, et il a eu raison** : sa solution pour `=4` est meilleure que la mienne, parce qu'elle vaut pour toute valeur au lieu de nommer Cycle.

---

## Ce qui ferme la story — cinq lignes

1. **Un modèle de zone pour ce qui touche des cases** *(constat 21)* : *« parmi cette case et ses voisines »* / *« among that square and its neighbours »*, et le choisir sur `zone.what`, non sur le centre. C'est le seul vrai défaut qui reste, et il touche deux cartes.
2. **Trois lignes de test pour `turns ≥ 5`** *(constat 23)* — et le constat écrit dans le tableau du compte rendu, pour qu'il soit vérifiable et pas seulement fait.
3. **Une assertion nommée pour la phrase anglaise de Nécrose** *(constat 22)*.
4. **La citation périmée du compte rendu**, et **`bare` dans le glossaire** *(constat 24)*.
5. **Relancer les cinq commandes** et vérifier que les deux fiches ne bougent que là où on voulait.

---

## Hygiène, troisième passe

- **Rien n'est commité, l'index est vide**, aucun fichier temporaire laissé. Les sept mutations ont été restaurées depuis des copies hors dépôt, `sha256sum -c` → **Réussi** sur `fr.ts`, `en.ts` et `text.ts`.
- **Aucune partie créée, aucun serveur lancé.**
- ⚠️ **Les deux parties de `matches/` sont toujours là**, et **je n'y ai pas touché**. Le seul élément solide reste l'horodatage : **09:30 et 09:32**, cinquante minutes avant le premier fichier de `packages/card-text/` (10:21), et rien dans cette story n'écrit dans `matches/`. **Elles ne viennent pas de ce travail** — c'est tout ce qu'on peut affirmer. Le compte rendu les attribue à *« la recette du matin de l'utilisateur »* : c'est une **déduction**, pas un fait, et elle n'a pas sa place dans un compte rendu sous cette forme. **C'est à l'utilisateur de trancher**, et il ne l'a pas fait.
- **Les trois statuts de la story restent 🔨 EN COURS**, et `STORY-4.1.6.1` reste ⏳ **À VALIDER** : elle n'est pas codée et elle attend le feu vert de l'utilisateur.

---
---

# Quatrième passe — 2026-11-05 · **clôture**

## Verdict : ✅ CONFORME

**Les cinq lignes sont faites, et chacune est méritée.** J'ai remesuré les cinq commandes, rejoué six mutations — dont celle dont l'affirmation s'était révélée fausse la dernière fois —, relu les 38 cartes dans les deux langues, et vérifié que le modèle est bien choisi sur `zone.what` et non seulement que la phrase a changé.

**Rien ne s'oppose plus à la clôture** : aucune phrase fausse, aucune règle non tenue, aucun test qui mente, aucune commande rouge. Ce qui reste est écrit plus bas comme **notes pour plus tard**, nommément, et ne tient pas cette story ouverte.

---

## Les mesures — les quatre jeux

| Commande | 1<sup>re</sup> passe | 2<sup>e</sup> | 3<sup>e</sup> | Annoncé | **Mesuré par moi** | |
|---|---|---|---|---|---|---|
| `npm test` | 2449 · 0 | 2454 · 0 | 2458 · 0 | 2460 · 0 | **65 fichiers · 2460 tests · 0 échec** | ✅ |
| coverage — Stmts | 4143 | 4153 | 4159 | 4160 | **100 % (4160/4160)** | ✅ |
| — **Branches** | 2874 | 2886 | 2893 | 2895 | **100 % (2895/2895)** | ✅ **+2, couvertes** |
| — Funcs | 706 | 709 | 711 | 711 | **100 % (711/711)** | ✅ |
| — Lines | 3517 | 3525 | 3530 | 3531 | **100 % (3531/3531)** | ✅ |
| `typecheck` *(+ `:web`)* · `:engine` | 0 | 0 | 0 | 0 | **0 erreur · 0 erreur** | ✅ |
| `lint` | 0 | 0 | 0 | 0 | **0 erreur, 0 avertissement** | ✅ |
| `check-cards` | 38 ok | 38 ok | 38 ok | 38 ok | **`no problem in 38 cards`** | ✅ |

**Quatre passes, quatre jeux de mesures, pas un seul écart.** Le seuil à 100 % n'a jamais été contourné : le dénominateur de branches a monté à chaque fois — 2874 → 2886 → 2893 → 2895.

---

## Les mutations de cette passe

Toutes restaurées depuis des copies hors dépôt, `sha256sum -c` → **Réussi** sur les trois fichiers.

| Ce que j'ai cassé | **Mes rouges** | Le test nommé qui tombe |
|---|---|---|
| **le recours des durées** — `turns ≥ 5` recompte les prises de main | **1, et une seule** | *« still says something for a duration no card prints yet »* ✅ **il rougit SEUL** |
| **la préposition se relit sur le centre** au lieu de `zone.what` — le défaut d'origine, remis | **5** | *« touches the ZONE… »* · *« names the centre first… »* · *« elides before the centre… »* ✅ |
| **le centre se nomme sur `zone.what`** au lieu du centre | **5** | les trois mêmes ✅ |
| l'anglais remet les deux relatives de Nécrose *(ma réserve 22)* | **2** | *« reads Nécrose in English without piling two relatives »* ✅ |
| la zone emploie le nom **avec article** au lieu du nom nu | **10** | sept tests nommés ✅ |

**Le point qui comptait le plus : la mutation du recours ne fait rougir qu'un test, et c'est le sien.** C'était l'affirmation qui s'était révélée fausse à la troisième passe — *« je dis l'avoir changé et lui avoir donné un test »*, et il n'y avait aucun test. Cette fois il existe *(`text.test.ts:732`, sur `turns` 5 et 7)*, il porte son commentaire d'origine, et il tombe seul.

---

## Les quatre phrases, lues comme un joueur

**Le constat 21 est réglé, et à la bonne place.** La cause que j'avais nommée — *« le modèle est choisi sur ce qu'est le centre, jamais sur ce que la zone touche »* — est corrigée **en séparant les deux questions**, et ça se lit dans le code, pas seulement dans la sortie :

```ts
const middle  = say(pen, centre === SQUARE ? 'zone.centre.square' : 'zone.centre.unit', …);
const touches = zone.what === SQUARE ? 'square' : 'unit';   // ← text.ts:544
```

Le **centre** dit comment on le nomme, **ce qui est touché** dit la préposition. Mes deux mutations croisées le confirment : échanger l'une pour l'autre fait rougir trois tests nommés dans les deux sens.

| | Ce que ça donne | Ça se lit ? |
|---|---|---|
| **Animation** | *« Chaque case libre et qui porte des bois **parmi** cette case et ses voisines se lève en Animation. »* | ✅ **oui.** « parmi X et ses voisines » est un groupe de lieu propre, et le faux-chemin a disparu |
| **Écorce** | *« Donne un jeton d'armure à chaque unité amie **sur** cette case et sur ses voisines. »* | ✅ **limpide** — une unité se tient **sur** une case |
| **Awaken** | *« Each square that is empty and carrying a wood **among** that square and its neighbours rises as Awaken. »* | ✅ **oui**, et c'est là que le gain est le plus net : *« carrying a wood **on** that square »* se lisait comme la position du bois, *« among »* ne peut pas |
| **Bark** | *« …to each friendly unit **on** that square and **on** its neighbours. »* | ✅ |

**Et le problème n'a pas été déplacé une fois de plus** : la Futaie en profite sans qu'on l'ait touchée — *« Chaque case libre **parmi** la case de ce minion et ses voisines »* —, et le modèle à forme, qui donnait l'illisible *« chaque case sur cette case et en croix à portée 2 »*, dit maintenant *« parmi cette case et les cases en croix à portée 2 »*.

---

## Les cinq lignes que j'avais demandées

| # | Tenue ? | Ce que j'ai vérifié |
|---|---|---|
| **1 — un modèle de zone pour ce qui touche des cases** *(constat 21)* | ✅ | les quatre phrases ci-dessus, **et la lecture sur `zone.what`** à `text.ts:544`, éprouvée par deux mutations croisées |
| **2 — un test pour `turns ≥ 5`**, et le constat écrit *(constat 23)* | ✅ | le test existe, il porte `5` et `7`, **il rougit seul**. Et le compte rendu l'écrit maintenant sans le diluer : *« j'ai annoncé un test, il n'existait pas »* |
| **3 — une assertion nommée pour Nécrose en anglais** *(constat 22)* | ✅ | *« reads Nécrose in English without piling two relatives »* — 2 rouges sous ma mutation, dont celui-là |
| **4 — la citation périmée, et `bare` au glossaire** *(constat 24)* | ✅ | `language.md:338` dit *« ses **quatre** formes »* et liste `says · again · bare · many · gender`. Et la citation du compte rendu est corrigée **et datée** — *« Ligne mise à jour le 2026-11-04 »* —, ce que `story-workflow.md` demande |
| **5 — relancer les cinq commandes, et vérifier que les fiches ne bougent que là où on voulait** | ✅ | les cinq vertes ; **les 38 cartes relues dans les deux langues**, et seules l'Animation, l'Écorce et la Futaie ont changé. Les trente-cinq autres sont mot pour mot ce qu'elles étaient |
| *en plus* — l'extrait du document de référence | ✅ | les **onze** lignes de fiche que `Docs/moteur/lire-une-carte.md` cite sont **identiques** à `cards.fr.txt`, vérifiées par comparaison et non à l'œil |

---

## Ce qui reste — **des notes pour plus tard, rien qui s'oppose à la clôture**

Aucune de ces trois lignes n'est une phrase fausse, une règle non tenue ni un test qui mente. Je les écris pour qu'elles ne se perdent pas, **pas** pour tenir la story ouverte.

| Note | Où | Pour quand |
|---|---|---|
| **`complete.test.ts` exige que `says`, `again` et `many` ne soient pas vides, mais pas `bare`** — la quatrième forme, ajoutée à la troisième passe. Le compilateur exige le **champ** *(c'est un `Record` fermé)* ; seule une chaîne **vide** passerait, et la fiche la verrait. Et `bare` est éprouvé par dix tests nommés | `packages/card-text/src/complete.test.ts` | **une ligne**, à prendre au prochain passage dans ce fichier |
| **« Summon Cycle on that square that is empty »** — deux `that` de suite en anglais. Grammatical et compris, mais pas joli. C'est la composition de `target.same` et d'un `must`, donc ça touchera toute carte qui renvoie à une case avec condition | `en.ts` — `target.same` | **[story 4.1.6.1](./STORY-4.1.6.1-les-phrases-a-l-ecran.md)**, quand les phrases passeront à l'écran et qu'on les relira en situation |
| **L'Animation reste la phrase la plus longue** — 15 mots avant son verbe, et *« libre et qui porte des bois »* coordonne un adjectif avec une relative. Elle **se lit**, et c'est le critère ; elle ne se lit pas *bien* | `fr.ts` · `en.ts` | **une story de langue**, le jour où on relira les 38 avec un joueur. ⚠️ **Et la redite informe** : la condition du choix porte sur la case cliquée, celle de la zone sur chaque case touchée — je m'étais trompé en seconde passe en la croyant inutile |

---

## Ce que cette story a produit, et qui mérite d'être dit

- **Un paquet à zéro dépendance** qui tourne au terminal, dans le navigateur et demain sur le serveur, avec un test qui l'épingle et qui attrape vraiment quelque chose.
- **Aucune phrase du jeu dans le code** : deux langues complètes en ICU MessageFormat écrit à la main, qui ne casse jamais, et que l'internationalisation du reste du jeu chargera telle quelle.
- **Les 38 cartes rendues et commitées dans les deux langues**, relues à chaque passe — c'est ce qui a trouvé la moitié des défauts, et c'était la bonne idée de la story.
- **Une leçon qui dépasse cette story**, et c'est le développeur qui l'a formulée : *« une branche qu'aucune carte ne joue est la seule que personne n'aurait lue »*. Elle vaut pour tout recours de table dans ce dépôt.
- **Quatre passes de relecture, quatre jeux de mesures honnêtes.** Il n'a jamais gonflé un chiffre, et il a reconnu par écrit ses trois affirmations fausses — la décision qu'il n'avait pas cherchée, la raison qu'il n'avait pas vérifiée, le test qu'il avait annoncé sans l'écrire. C'est ce qui a rendu chaque passe plus courte que la précédente.

---

## Hygiène, quatrième passe

- **Rien n'est commité, l'index est vide**, aucun fichier temporaire laissé. Les six mutations sont restaurées, `sha256sum -c` → **Réussi** sur `fr.ts`, `en.ts` et `text.ts`.
- **Aucune partie créée, aucun serveur lancé.**
- ⚠️ **Les deux parties de `packages/simulation/matches/` sont toujours là, et personne n'y a touché** — `2026-11-03T08-30-38-807Z` et `2026-11-03T08-32-02-375Z`. Le seul fait établi reste l'horodatage : **09:30 et 09:32**, cinquante minutes avant le premier fichier de `packages/card-text/`, et rien dans cette story n'écrit dans `matches/`. **Elles ne viennent pas de ce travail.** À qui elles sont n'est pas prouvé, et **c'est à l'utilisateur de trancher** : le dossier est le sien.
- **`STORY-4.1.6.1` reste ⏳ À VALIDER** : le second lot n'est pas codé et il attend le feu vert de l'utilisateur. Je n'y touche pas.
