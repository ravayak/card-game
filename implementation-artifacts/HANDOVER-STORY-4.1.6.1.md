# Compte rendu — STORY 4.1.6.1 : Les phrases à l'écran

## Statut : ✅ **DONE** — le 2026-11-13, **clos par la relecture**

*Codé le 2026-11-12, les dix constats de la relecture traités le même jour. **Ce compte rendu a été confronté au code le 2026-11-13** : les six mesures sont exactes au chiffre près, et les treize mutations de son tableau ont été rejouées sur la suite entière et se reproduisent — voir [`REVIEW-STORY-4.1.6.1.md`](./REVIEW-STORY-4.1.6.1.md).*

> ⚠️ **Je ne touche à aucun statut.** La relecture repasse et c'est elle qui clôt — jamais celui qui a corrigé.

---

## En une phrase

**`/cards` et la fenêtre de `/simulation` montrent les phrases du lecteur, dans la langue qu'on choisit au bouton, et le fichier est toujours là — replié sur l'index, déplié dans la simulation.**

---

## Ce que la journée a changé à la story

Elle disait *« des phrases françaises »* et renvoyait le sélecteur à plus tard. L'utilisateur, en la relisant :

> *« ben non les 2 le but étant de pouvoir basculer dans différentes langues … il faut que ce soit modulable, on rajoutera d'autres langues par la suite »*

Et, quand j'ai confondu la simulation avec le jeu :

> *« On doit différencier la simulation du jeu, où le jeu est identifié par un compte. On en est à la simulation […] qui reste un outil de test. »*

**Les deux décisions sont écrites dans la story**, avec leur date et ses mots. Elles changent deux choses :

| | |
|---|---|
| **Le sélecteur est dans cette story**, et il se construit sur `LANGUAGES` | Inscrire `de.ts` dans la liste du jeu fait apparaître le bouton, **sans toucher une ligne d'écran**. C'est ça, et rien d'autre, que « modulable » veut dire |
| **Le choix vit dans le navigateur, et ce n'est pas une solution d'attente** | `/simulation` et `/cards` n'ont pas d'utilisateur — `needsNoAccount` les laisse passer le proxy exprès. Le jeu, lui, lira la langue **du compte** à l'Epic 5, en appelant le même lecteur |

⚠️ **J'avais écrit que `localStorage` « tiendrait jusqu'aux comptes ».** C'était faux, et c'est l'utilisateur qui l'a corrigé : la simulation n'aura **jamais** de compte.

---

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `apps/web/lib/language.ts` | **la décision** : ce que le sélecteur offre, le nom d'une langue, **et le navigateur lu et écrit** — **mesuré** *(la lecture du navigateur y est descendue le 2026-11-12, constat 7)* |
| `apps/web/lib/__tests__/language.test.ts` | 12 tests — les langues offertes, et **la survie du choix au rechargement**, les deux refus du navigateur joués |
| `apps/web/components/cards/language.tsx` | le sélecteur, et l'état de React. **Il ne décide plus rien** |
| **`apps/web/components/cards/__tests__/language.test.tsx`** | 6 tests — **le garde-fou de « modulable », sur le composant** *(neuf le 2026-11-12, constat 1)* |
| **`apps/web/components/cards/__tests__/card-text.test.tsx`** | 3 tests — le **retrait** de `cycle`, et **les deux écrans qui écrivent le même texte** *(neuf le 2026-11-12, constats 2 et 3)* |
| `apps/web/components/cards/card-text.tsx` | ce qui **dessine** un `CardText` — il ne recompose aucune phrase |
| `apps/web/components/ui/collapsible.tsx` | la primitive shadcn du repli |
| `apps/web/components/cards/index.tsx` | les phrases devant, **le fichier replié** dessous |
| `apps/web/components/simulation/in-hand.tsx` | les phrases, **et le fichier déplié** — tranché par l'utilisateur le 2026-10-28 |
| `apps/web/components/cards/__tests__/index.test.tsx` | quatre tests repris, deux ajoutés — dont celui qui lit **une phrase** et plus seulement le nom *(constat 5)* |
| `apps/web/components/simulation/__tests__/screen.test.tsx` | deux tests ajoutés pour la fenêtre, et **la liste `FILES` étendue aux deux composants neufs** *(constat 6)* |
| `apps/web/package.json` · `package-lock.json` | la dépendance `@card/card-text` |
| `implementation-artifacts/STORY-4.1.6.1-…md` | les deux décisions du jour |

---

## Les mesures

*Toutes reprises après la dernière modification.*

| Commande | Résultat |
|---|---|
| `npm test` | **68 fichiers · 2489 tests · 0 échec** |
| `npm run coverage` | **100 %** — 4175 / 2905 / 719 / 3543 |
| `npm run typecheck` · `:engine` · `:web` · `lint` | **0** |
| `npm run build` | ✓, `/cards` toujours en `○ (Static)` |
| `npm run check-cards` | `no problem in 38 cards` |

---

## Les mutations — **mesurées, une par une, et le fichier rendu intact**

⚠️ **Mon tableau précédent annonçait 3 / 2 / 1 rouges. Les vrais comptes étaient 0 / 1 / 1.** La relecture l'a relevé *(constat 4)*, et le premier chiffre était le pire des trois : il faisait croire qu'un garde-fou existait là où il n'y en avait aucun. Celui-ci est relevé de la sortie de `npx vitest run apps/web --reporter=json`, mutation par mutation, chacune suivie d'un `sha256sum -c` **vert**.

| # | La ligne cassée | Rouges | Le(s) test(s) qui tombe(nt), nommément |
|---|---|---|---|
| **M1b-a** | le sélecteur porte une liste écrite à la main, **identique à aujourd'hui** | **0** | — *(voir la limite ci-dessous)* |
| **M1b-b** | la même liste, **une langue en moins** | **7** | *« draws one button per language the game declares, and NOTHING else »* · *« writes each language's own name »* · *« marks the language in use as pressed »* · *« hands the chosen code back »* · *« starts in French, writes the pick… »* · *« switches the language of that card… »* · *« reads the cards in the language one picks »* |
| **M1c** | une **troisième langue** entre dans `LANGUAGES`, le sélecteur reste dérivé | **3** | *« names each language in that language, and a language added to the game breaks this line »* · *« is French again when it kept a language the game no longer has »* · *« writes each language's own name on its button »* |
| **M1d** | une troisième langue **et** une liste à la main dans le sélecteur | **3** | dont ***« draws one button per language the game declares, and NOTHING else »*** — **c'est le scénario que « modulable » doit attraper, et il est attrapé** |
| **M2** | la langue choisie est ignorée sur `/cards` | **1** | *« reads the cards in the language one picks — the sentences, not just the name »* |
| **M3** | le fichier cesse de se replier | **1** | *« shows a card's json once it is unfolded, and not before »* |
| **M4** | `line.depth` → `0` (réaction imbriquée aplatie) | **1** | *« rents each line in by its OWN depth, three levels deep on cycle »* |
| **M5** | la fenêtre de la simulation perd **toutes ses phrases** | **3** | *« reads the card of a pill for a player, sentences and all »* · *« switches the language of that card… »* · *« writes the very same sentences, with the very same indents »* |
| **M6** | la fenêtre perd **son sélecteur** | **1** | *« switches the language of that card without leaving the window »* |
| **M8** | le choix n'est **jamais écrit** dans le navigateur | **3** | *« reads back the language that was kept »* · *« writes under the shared key »* · *« starts in French, writes the pick in the browser, and reads it back once remounted »* |
| **M9** | le navigateur n'est **jamais relu** | **2** | *« reads back the language that was kept »* · *« starts in French, writes the pick… »* |
| **M10** | le **nom** suit la langue, les **phrases** restent en français | **1** | *« reads the cards in the language one picks — the sentences, not just the name »* |
| **M11** | le `catch` autour du navigateur est retiré | **1** | *« stays on the starting language when the browser refuses to be read »* |

### ⚠️ La limite, et je ne la cache pas

**M1b-a reste à 0 rouge** : une liste recopiée à la main qui est **juste aujourd'hui** ne fait rougir rien, et **aucun test ne peut la voir** — il faudrait ajouter une langue au jeu depuis un test, donc fabriquer un faux jeu.

Ce que le garde-fou tient, c'est **le jour d'après** : M1c et M1d le mesurent. Une langue qui entre dans `LANGUAGES` fait échouer la liste écrite à la main *(M1d)* **et** force quelqu'un à venir écrire son nom *(M1c)*. C'est la garantie d'un test de complétude, ni plus ni moins, et c'est ce que je prétends — pas davantage.

---

## Les quatre tests de la 4.1.5 que j'ai repris, et pourquoi

C'était le piège 3 de la story, et il s'est produit. Aucun n'est devenu vrai pour une autre raison :

| Le test | Ce qui a changé |
|---|---|
| *« shows a card's json once it is unfolded »* | **deux plis** maintenant : le dépliant, puis « le fichier ». Le test clique les deux. Le JSON n'a pas disparu |
| *« keeps two cards of the SAME section open at once »* · *« …one section open while another »* | la ligne se nomme **dans la langue** : `archer` → `Archer`, `snare` → `Piège` |
| *« writes a card's price and what it is on its folded line »* | ⚠️ **Ce test ne pouvait plus être vrai** : le prix et le type sont descendus dans le dépliant. Je l'ai **coupé en deux** — un pour le nom sur la ligne repliée, un pour le prix traduit une fois ouvert. Et le premier emploie **`snare` → « Piège »**, dont le nom n'est pas l'identifiant : sinon il passerait aussi sans traduction |

---

## Les dix constats de la relecture, un par un

| # | Constat | Ce que j'en ai fait |
|---|---|---|
| 1 | 🔴 le test de « modulable » se mesurait lui-même, et ne regardait pas l'écran | **Supprimé.** Il comparait `languagesOffered()` à `LANGUAGES` — deux écritures de la même liste. Le garde-fou est maintenant `components/cards/__tests__/language.test.tsx`, qui **dessine** le sélecteur et lit les codes **dans le DOM** (`data-language`). Mesuré : M1d → 3 rouges, dont celui-là nommément |
| 2 | 🔴 toute la moitié « simulation » n'était tenue par rien | **Deux tests dans `screen.test.tsx`** : la fenêtre lit la carte pour un joueur *(phrase entière, recopiée du fichier rendu)*, et on y bascule la langue. Plus le test du **critère de fin** : les deux écrans, la même carte, **le même DOM** |
| 3 | 🔴 le retrait de `cycle` n'était éprouvé par rien | **Test du retrait des quatre lignes**, avec son cas témoin *(`bolt`, tout à la surface)*. M4 → 1 rouge |
| 4 | 🟠 le tableau des mutations n'était pas reproductible | **Refait en entier**, treize lignes, relevées de la sortie JSON de vitest. Et la limite de M1b-a écrite noir sur blanc |
| 5 | 🟠 *« reads the cards in the language one picks »* n'assurait que le nom | **Il lit une phrase** — `Portée rayon 4` → `Reach ray 4`, et le prix traduit avec. M10 → 1 rouge |
| 6 | 🟠 la liste `FILES` n'avait pas appris les deux composants neufs | **Ajoutés**, avec la raison dans un commentaire : c'est l'érosion exacte contre laquelle ce test prévient |
| 7 | 🟠 la survie du choix vivait dans un `.tsx` non mesuré | **`languageFromBrowser()` et `keepLanguage()` sont descendus dans `lib/language.ts`.** Le hook ne garde que l'état de React. Les deux `catch` sont **joués** maintenant *(M11)*, et la survie au rechargement est tenue des deux côtés *(M8, M9)* |
| 8 | 🟡 le piège 2 promettait une vérification qu'un navigateur ne peut pas faire | **Récrit dans la story**, avec le vrai garde-fou nommé : `text.test.ts` pour une carte ou une couleur inconnue, `complete.test.ts` qui **interdit** le seul cas qui casserait la page |
| 9 | 🟡 un `<p>` dans un `<span>` | `<div>`, avec la raison en commentaire |
| 10 | 🟡 la story disait *« rien n'est codé »* et sa table ignorait `lib/language.ts` | **Corrigés tous les deux** |

**Aucun constat n'est écarté.**

---

## Ce que je demande au relecteur de regarder

1. **Le test coupé en deux** *(déjà jugé honnête à la passe précédente)*, pour mémoire : c'est le seul endroit où j'ai changé le sens d'un test existant.
2. **Le clignotement.** Le hook lit le navigateur après le montage : la page s'affiche une fraction de seconde en français avant de reprendre la langue gardée. **C'est voulu** — lire au premier rendu donnerait deux pages différentes du serveur et du navigateur — mais **personne ne l'a encore vu de ses yeux**.
3. **Les phrases que mes nouveaux tests attendent.** Je les ai **recopiées des fichiers rendus** `cards.fr.txt` / `cards.en.txt`, pas écrites de mémoire — j'en avais d'ailleurs inventé deux fausses au premier jet, et les tests sont tombés.

   ✅ **Confrontées une par une aux fiches le 2026-11-13** : les six phrases et prix figés — `Portée rayon 4` / `Reach ray 4`, `3 cristaux gris` / `3 grey crystals`, `2 cristaux blancs` / `2 white crystals`, les quatre lignes de *Cycle*, la phrase du Piège — sont **toutes** présentes dans les fiches, au caractère près.

   ⚠️ **Et la phrase du Piège a été récrite** : elle était écrite moitié en échappements `\u2019` / `\u00e7`, moitié en accents bruts. Juste, mais illisible à l'œil — donc incomparable à la fiche, alors que c'est tout l'intérêt. Elle est maintenant **copiée de `cards.fr.txt` telle quelle**, par un script, pas à la main.

   Ce qui reste au relecteur : juger si l'une de ces tournures devrait encore bouger — un test qui fige une phrase fige aussi une décision de langue.

---

## Ce qui n'a pas été fait

- ⚠️ **La recette à la main, dans un navigateur.** La story la demande, et c'est elle qui tranche. **Je n'ai lancé aucun serveur** : l'utilisateur m'a repris le 2026-10-31 pour l'avoir fait sans qu'on me le demande. Il reste donc à ouvrir les deux écrans, basculer la langue, et vérifier de ses yeux.
- **Une troisième langue.** La structure la porte, et c'est **mesuré** : M1c et M1d montrent ce qui rougit le jour où on en déclare une.
- **Aucun bump de version** — `/cards` et `/simulation` sont des outils, pas ce que voit le joueur.
- **Rien n'est commité**, l'index est vide.
