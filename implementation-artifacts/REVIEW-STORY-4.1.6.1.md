# Review — STORY 4.1.6.1 : Les phrases à l'écran

## Statut : ✅ **DONE** — tous les défauts traités le 2026-11-13

**Les dix constats de la passe du 2026-11-12 sont traités, aucun n'est écarté, et j'ai vérifié chacun contre le code.** Le bloquant central — *« il faut que ce soit modulable »* — est maintenant tenu par un test qui **dessine** le sélecteur et lit les codes dans le DOM : casser le lien entre les boutons et `LANGUAGES` fait rougir *« draws one button per language the game declares, and NOTHING else »*, là où l'ancien test donnait **0** ; la moitié « simulation » et le retrait de `cycle` ont chacun les leurs *(3 rouges et 1 rouge, nommément)*.

| | Avant *(relecture du 2026-11-12)* | Après |
|---|---|---|
| `npm test` | 66 fichiers · 2473 tests | **68 fichiers · 2489 tests** · 0 échec |
| `npm run coverage` | 100 % — 4170 / 2905 / 717 / 3538 | **100 %** — 4175 / 2905 / 719 / 3543 |
| mutations sans un seul rouge | **6** sur 11 *(M1a, M1b, M4, M5, M6, M8, M9, M10)* | **1** sur 13, déclarée et expliquée *(M1b-a)* |

*Relu le 2026-11-13, sur le lot non commité. Passe de clôture — la première relecture de ce lot est du 2026-11-12 et avait rendu ❌ NON CONFORME (3 bloquants, 4 majeurs, 3 mineurs).*

---

## Verdict : ✅ CONFORME

**Tout ce que la story promet est maintenant tenu par un test nommé, et les treize lignes du tableau de mutations du développeur sont reproductibles** — je les ai rejouées une par une sur la suite entière, pas sur `apps/web` seul, et chaque test qu'il nomme tombe bien. Un seul point reste à régler, et il n'appartient pas à son travail : un script `dev-3001` est apparu dans le `package.json` de la racine **pendant ma passe**, sans documentation ni mention nulle part *(constat 1)*.

---

## Les mesures

Toutes relancées par moi, après avoir vérifié par `sha256sum -c` que le lot était dans l'état exact où le développeur l'a laissé.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **68 fichiers · 2489 tests · 0 échec** — relevé du JSON de vitest, pas du compte rendu |
| `npm run coverage` | **100 %** — Stmts **4175/4175** · Branches **2905/2905** · Funcs **719/719** · Lines **3543/3543** |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run typecheck:web` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run build` | ✓ · `/cards` en `○ (Static)` · `/simulation` en `ƒ` |
| `npm run check-cards` | `check-cards — no problem in 38 cards` |

**Les six mesures du compte rendu sont exactes au chiffre près**, les quatre nombres de couverture compris.

Et la mesure qui tient le constat 7 : `coverage/coverage-summary.json` montre **`apps/web/lib/language.ts` : 15/15 instructions**. Le fichier est bien **dans** la mesure, ce qui était tout l'objet du constat.

---

## Les treize mutations du compte rendu, rejouées

Chacune appliquée sur le lot, **la suite entière** lancée avec `--reporter=json`, les rouges comptés **par leur nom** dans `assertionResults`, puis le fichier remis en place et vérifié par `sha256sum -c` — vert aux treize fois.

> ⚠️ **Pourquoi mes comptes sont parfois plus hauts que les siens.** Il relève les siens sur `npx vitest run apps/web`, et il le dit à la ligne 72 de son compte rendu. Les miens portent sur les 68 fichiers. Les deux lectures disent la même chose ; la mienne attrape en plus ce qui rougit hors de l'application.

| # | La ligne cassée | Lui *(apps/web)* | Moi *(suite entière)* | Verdict |
|---|---|---|---|---|
| M1b-a | le sélecteur porte une liste à la main, **identique à aujourd'hui** | 0 | **0** | ✅ conforme — et il l'annonce |
| M1b-b | la même liste, **une langue en moins** | 7 | **7**, les sept qu'il nomme | ✅ |
| M1c | une **troisième langue** dans `LANGUAGES`, sélecteur dérivé | 3 | **5** — ses 3, plus les deux tests de la fiche `cards.de.txt` | ✅ *(l'écart est la différence de périmètre)* |
| M1d | une troisième langue **et** une liste à la main | 3 | **5**, dont ***« draws one button per language the game declares, and NOTHING else »*** | ✅ **c'est le garde-fou de « modulable », et il tombe** |
| M2 | la langue choisie est ignorée sur `/cards` | 1 | **1** — *« reads the cards in the language one picks… »* | ✅ |
| M3 | le fichier cesse de se replier | 1 | **1** — *« shows a card's json once it is unfolded, and not before »* | ✅ *(deux formes essayées, voir ci-dessous)* |
| M4 | `line.depth` → `0` | 1 | **1** — *« rents each line in by its OWN depth, three levels deep on cycle »* | ✅ |
| M5 | la fenêtre de la simulation perd **ses phrases** | 3 | **3**, les trois qu'il nomme | ✅ |
| M6 | la fenêtre perd **son sélecteur** | 1 | **1** — *« switches the language of that card… »* | ✅ |
| M8 | le choix n'est **jamais écrit** dans le navigateur | 3 | **3** | ✅ |
| M9 | le navigateur n'est **jamais relu** | 2 | **2** | ✅ |
| M10 | le **nom** suit la langue, les **phrases** restent en français | 1 | **1** — *« …the sentences, not just the name »* | ✅ **c'est le constat 5, et il est mort** |
| M11 | le `catch` autour du navigateur est retiré | 1 | **1** — *« stays on the starting language when the browser refuses to be read »* | ✅ |

**Le tableau précédent annonçait 3 / 2 / 1 là où j'obtenais 0 / 1 / 1. Celui-ci se reproduit ligne pour ligne.** C'était le constat 4, et c'est le plus important des quatre majeurs : un compte de rouges **est** la preuve du garde-fou.

### Les deux formes de M3, et la seule qui échappe

J'ai cassé le repli du fichier de trois façons, parce que « il ne se replie plus » peut s'écrire de plusieurs mains :

| La forme | Rouges |
|---|---|
| le `Collapsible` est retiré, le JSON revient à nu *(ce que ferait quelqu'un qui défait la story)* | **1** |
| `<Collapsible defaultOpen>` — il s'ouvre tout seul | **1** |
| `<Collapsible open>` — bloqué ouvert, sans rien pour le refermer | **0** |

La troisième n'est pas une faute qu'on écrit : un composant piloté sans son `onOpenChange` est un état mort, que le compilateur accepte et qu'aucune main ne produit. **Les deux formes réalistes rougissent**, donc je compte la ligne comme tenue.

---

## Les dix constats, un par un

| # | Le constat du 2026-11-12 | Ce que j'ai vérifié | |
|---|---|---|---|
| 1 | 🔴 le test de « modulable » se mesurait lui-même et ne regardait pas l'écran | `apps/web/components/cards/__tests__/language.test.tsx` **dessine** `LanguagePicker` et lit `data-language` **dans le DOM** (ligne 57), puis confronte à `LANGUAGES`. L'ancienne comparaison `languagesOffered()` ↔ `LANGUAGES` a disparu ; ce qui reste dans `lib/` est un **test de complétude** aux valeurs écrites à la main (`language.test.ts:46`), et il le dit. **M1d → 3 rouges dont le bon** | ✅ |
| 2 | 🔴 la moitié « simulation » n'était tenue par rien | deux tests neufs dans `screen.test.tsx:911` et `:933` — la fenêtre lit la carte *(nom traduit, prix, la phrase entière du Piège)* et on y bascule la langue. Plus le **test du critère de fin** : `card-text.test.tsx:109` dessine **les deux écrans** et confronte ce qui sort du DOM, retraits compris, avec `toHaveLength(4)` comme cas témoin contre deux listes vides. **M5 → 3 rouges, M6 → 1** | ✅ |
| 3 | 🔴 le retrait de `cycle` n'était éprouvé par rien | `card-text.test.tsx:51` lit les **quatre** lignes avec leur `paddingInlineStart`, et `:69` est le cas témoin sur `bolt`, tout à la surface. J'ai confronté les quatre phrases **et** leurs retraits à `packages/card-text/cards.fr.txt:42-47` : 2/4/4/6 espaces, soit les profondeurs 0/1/1/2. **M4 → 1 rouge** | ✅ |
| 4 | 🟠 le tableau des mutations n'était pas reproductible | refait, treize lignes, **toutes reproduites** *(tableau ci-dessus)*. La limite de M1b-a est écrite noir sur blanc au lieu d'être tue | ✅ |
| 5 | 🟠 *« reads the cards in the language one picks »* n'assurait que le nom | il lit maintenant `Portée rayon 4` → `Reach ray 4` **et** `3 cristaux gris` → `3 grey crystals`, et exige que la phrase française **ait disparu**. **M10 → 1 rouge**, là où il donnait 0 | ✅ |
| 6 | 🟠 la liste `FILES` n'avait pas appris les deux composants neufs | `screen.test.tsx:728-731` les porte, avec la raison en commentaire. Les deux fichiers passent les dix mots interdits, et le cas témoin du fichier voisin — *« still carries its prompts »*, 5 `placeholder=` — tient toujours : la liste est bien **lue** | ✅ |
| 7 | 🟠 la survie du choix vivait dans un `.tsx` non mesuré | `languageFromBrowser()` et `keepLanguage()` sont dans `apps/web/lib/language.ts`, **mesuré 15/15**. Le hook ne garde que l'état de React. Les deux `catch` sont **joués** : M11 → 1 rouge, et `does not fall over when the browser refuses to be written` tient le second | ✅ |
| 8 | 🟡 le piège 2 promettait une vérification qu'un navigateur ne peut pas faire | récrit en tableau dans la story, avec les deux vrais garde-fous nommés — `text.test.ts` pour une carte ou une couleur inconnue, `complete.test.ts` qui **ferme** le seul chemin vers une page cassée. Le critère de fin a suivi | ✅ |
| 9 | 🟡 un `<p>` dans un `<span>` | `index.tsx:57` est un `<div>`, raison en commentaire. Rien d'autre n'imbrique de flux dans une phrase : dans la fenêtre de la simulation, le sélecteur rend un `<span>` de `<button>`, ce qu'un `<p>` accepte | ✅ |
| 10 | 🟡 la story disait *« rien n'est codé »* et sa table ignorait `lib/language.ts` | la phrase est corrigée et datée, le statut est 🔨 EN COURS, et la table porte `lib/language.ts` **et** `components/ui/collapsible.tsx` | ✅ |

**Aucun constat n'a été écarté, et aucune raison d'écartement n'a été écrite** — il n'y en avait pas à vérifier.

---

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `/cards` montre les phrases, le JSON replié | ✅ | M3 sous ses deux formes réalistes → 1 rouge chacune · *« writes the price and what the card is once unfolded, translated »* lit `3 cristaux gris` et `Portée rayon 4` |
| la simulation montre les phrases **et** le JSON | ✅ | M5 → 3 rouges pour les phrases ; le test de la 4.1.5 *« opens the card of a pill, with the json of its file »* tient le JSON, intact et vert |
| Les deux passent par **le même** composant, **et un test l'exige** | ✅ | `card-text.test.tsx:109` — les deux écrans dessinés, le même DOM confronté. **C'est le test qui n'existait pas** |
| Une carte dont un mot n'a pas de phrase s'affiche quand même | ✅ | critère récrit *(constat 8)* et tenu par `text.test.ts` / `complete.test.ts`. J'avais vérifié le cas atteignable à la passe précédente : « 2 cristaux purple » se dessine |
| Les mesures sont vertes, couverture à 100 % comprise | ✅ | tableau des mesures |
| **Pas de bump** | ✅ | `package.json` de la racine toujours en `0.36.0` |

Et la table *« Comment on vérifie »* de la story, qui m'avait donné deux ❌ :

| La ligne cassée que la story annonce | Ce qui rougit |
|---|---|
| le dépliant montre le JSON au lieu des phrases | ✅ 2 rouges |
| la fenêtre de la simulation perd son JSON | ✅ tenu depuis la 4.1.5, vérifié vert |
| les deux écrans lisent deux lecteurs différents | ✅ **1 rouge** — c'était « rien » |
| une réaction imbriquée est aplatie | ✅ **1 rouge** — c'était « rien » |

---

## Les six phrases figées, confrontées aux fiches

Le développeur annonce les avoir confrontées une par une, et avoir trouvé lui-même que celle du Piège était écrite moitié en échappements. **Vérifié, et c'est vrai.**

J'ai cherché chaque chaîne figée dans les fiches commitées avec `grep -F` — donc octet par octet, apostrophe typographique et cédille comprises :

| La phrase figée par un test | Dans la fiche |
|---|---|
| `Portée rayon 4` · `Portée croix 2` · `3 cristaux gris` · `Créature` · `2 cristaux blancs` | ✅ `cards.fr.txt` |
| la phrase entière du Piège *(« Une case libre, dans ton camp, qui ne cache rien… »)* | ✅ `cards.fr.txt:131` et suivantes |
| les **quatre** lignes de *Cycle* | ✅ `cards.fr.txt:44-47` |
| `Reach ray 4` · `3 grey crystals` · `2 white crystals` | ✅ `cards.en.txt` |

**Et plus un seul échappement** : `grep '\\u00\|\\u20'` sur les quatre fichiers de test ne rend rien. Les noms aussi sont les bons — `snare` → « Piège » / « Snare », exactement ce que `cards.fr.txt:131` et `cards.en.txt:131` écrivent.

Sur le fond de la langue, rien à redire : aucune de ces tournures n'a besoin de bouger, et le jour où l'une bougera, c'est la fiche commitée qui le dira dans un diff — les tests de l'écran suivront.

---

## Le clignotement — **une conséquence acceptable, et je la mesure**

Le développeur le signale, personne ne l'avait vu, et il demande un arbitrage. **Je n'ai pas lancé de serveur : le `build` suffit à le prouver**, et c'est une mesure plutôt qu'un coup d'œil.

`/cards` est **pré-fabriquée** (`○ (Static)`). J'ai grepé le HTML que le build écrit :

| Mot cherché dans `apps/web/.next/server/app/cards.html` | Trouvé |
|---|---|
| `Piège` | **1** |
| `Snare` | 0 |
| `Français` · `English` *(les deux boutons)* | 1 · 1 |
| `cristaux gris` · `grey crystals` *(une phrase)* | 0 · 0 |

Donc, pour quelqu'un dont le navigateur a gardé l'anglais :

- **ce qui clignote** : les **noms** des cartes sur les lignes repliées, et le bouton marqué comme actif. Une image, le temps que `useEffect` relise le navigateur ;
- **ce qui ne clignote pas** : les **phrases** — elles ne sont pas dans le HTML pré-fabriqué, puisqu'il faut déplier une carte pour les voir, bien après l'hydratation ;
- **la fenêtre de la simulation ne clignote pas du tout** : elle s'ouvre sur un clic, et la langue est déjà en place.

**Et les trois façons de l'éviter coûtent plus que lui :**

| Le remède | Ce qu'il coûte |
|---|---|
| lire le navigateur dans le `useState` | le serveur écrit « Piège », le premier rendu client écrirait « Snare » : **React se plaint d'une page qui ne correspond pas**, et c'est exactement ce que le commentaire de `language.tsx:41-44` dit avoir évité |
| un cookie, lu sur le serveur | `/cards` cesse d'être `○ (Static)` — on perd une page pré-fabriquée pour un outil local |
| un script bloquant dans l'en-tête *(la méthode de `next-themes`)* | elle marche pour une **classe CSS**, pas pour du **texte** : les noms sont déjà écrits en français dans le HTML, aucun script ne les traduit sans refaire le rendu |

**Verdict : ce n'est pas un défaut.** C'est la conséquence directe de deux choix actés — une page pré-fabriquée, et un choix de langue qui vit dans le navigateur parce que *« la simulation n'aura jamais de compte »*. Pour le **jeu**, la question ne se posera pas : la langue viendra du compte, donc du serveur, donc du premier rendu *(Epic 5)*. Rien à corriger ici ; si l'utilisateur le trouve gênant à l'œil, le remède est le cookie, et il se paie en page dynamique.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `package.json` *(la racine)* | **Un script `dev-3001` est apparu dans le lot pendant ma passe** — le fichier est horodaté `10:13` ce matin, et les deux relevés de `git status` que j'ai pris en ouvrant ne le montraient pas. Il n'est **ni dans le compte rendu, ni dans la story, ni dans `Docs/commandes/`**. ⚠️ Et `.claude/rules/build-test-dev-commands.md` est explicite : *« Toute nouvelle commande ajoutée au `package.json` reçoit son fichier dans `Docs/commandes/`, et sa ligne dans le tableau de son `README.md`, dans le même commit »* | **Ce n'est pas le travail de la story**, et ça ne retire rien aux dix corrections. Mais commité tel quel, le lot enfreint une règle du dépôt. Deux issues : le retirer *(`Docs/commandes/dev.md:61` dit déjà que Next prend le port suivant tout seul quand 3000 est pris — le script ne sert donc à rien)*, ou lui écrire sa ligne. **À trancher avant le commit, pas après** |

**Et c'est le seul.** Les dix constats du 2026-11-12 sont traités ; je n'en ai trouvé aucun nouveau dans le code, les tests ou la story.

### Deux broutilles, qui ne valent pas un constat

1. La table des fichiers de la story décrit `card-text.tsx` comme dessinant *« les choix numérotés »*. Depuis la 4.1.6 **il n'y a plus de choix numérotés** dans ce qu'un joueur lit — *« cible 1 »* est précisément le mot que l'utilisateur a fait retirer le 2026-11-03. La phrase est un reste d'avant la récriture ; elle ne décrit rien de faux à l'écran, juste une ligne de plan qui a vieilli.
2. `useLanguage` garde son état par composant : deux sélecteurs sur **une même page** se diraient deux langues jusqu'au prochain chargement. Aucune page n'en porte deux aujourd'hui *(une sur `/cards`, une dans la fenêtre de la simulation)*, donc rien à faire — à savoir le jour où un troisième écran en voudra un.

---

## Ce qui est bien fait

- **La correction du bloquant central est la bonne, et pas la facile** : le test a changé de **nature** — il est passé de `lib/` au composant, et il lit le DOM au lieu de redemander la liste à la fonction qu'il juge. C'est ce que *« ne jamais tester le code contre lui-même »* demande.
- **La limite est annoncée au lieu d'être tue.** M1b-a reste à 0 rouge, c'est écrit, expliqué, et borné : *« c'est la même garantie qu'un test de complétude, pas plus »*. Un compte rendu qui dit ce que son garde-fou **ne** peut **pas** voir est plus utile qu'un compte rendu qui arrondit.
- **Le tableau refait est reproductible aux treize lignes**, avec son périmètre déclaré. C'était le défaut le plus coûteux de la passe précédente, et il ne se reproduit pas.
- **Le défaut qu'il a trouvé lui-même** — la phrase du Piège à moitié en échappements — est exactement le genre de chose qu'une relecture laisse passer : la chaîne était **juste**, donc verte, mais illisible à l'œil, donc incomparable à la fiche. La faire copier par un script est la bonne réponse.
- **Chaque cas témoin est là** : `bolt` contre `cycle` pour le retrait, `toHaveLength(4)` contre deux listes vides, le français lu **avant** la bascule, `snare` → « Piège » plutôt qu'`archer` → « Archer ».
- **Les deux décisions de l'utilisateur du 2026-11-12 sont dans la story**, datées, citées en entier, et l'erreur corrigée est assumée plutôt qu'effacée.

---

## Ce que je recommande

1. **Trancher le sort de `dev-3001`** *(constat 1)* avant de committer : le retirer, ou lui écrire sa ligne dans `Docs/commandes/README.md` dans le même commit. Rien d'autre ne bloque le commit.
2. *(Facultatif, au prochain passage dans la story)* retoucher *« les choix numérotés »* dans sa table des fichiers.
3. **Rien à faire sur le clignotement** : la mesure est dans ce rapport, et les trois remèdes coûtent plus que lui.

---

*Rien n'a été corrigé, rien n'a été stagé ni commité. Les treize mutations ont été remises en place une par une, chacune suivie d'un `sha256sum -c` **vert** sur les treize fichiers du lot ; `git status` est dans l'état où je l'ai trouvé, au `dev-3001` près, qui n'est pas de moi. Aucune partie n'a été jouée — `packages/simulation/matches/` porte toujours les deux parties de l'utilisateur, datées du 3 novembre, et rien d'autre. **Aucun serveur n'a été lancé** : le clignotement est mesuré sur le HTML que `npm run build` écrit.*
