# Compte rendu — STORY 3.20 · La partie type, jouée de bout en bout

## Statut : ✅ **DONE** — relecture close le 2026-10-21, en deux passes

> **L'état final, mesuré :** `npm test` **1853 tests · 44 fichiers · 0 échec** · `npm run coverage` **100 % — 3277 · 2275 · 485 · 2816** · les deux `typecheck` à **0 erreur** · `npm run check-cards` propre. `sample-game.test.ts` passe de 11 à **16** tests.
>
> **Neuf constats, tous traités, aucun écarté** *(1 bloquant, 4 majeurs, 4 mineurs)*. Deux restes mineurs sont déclarés en fin de rapport, et la ligne *« au mat au tour 12 »* de l'epic appartient à sa clôture.
>
> ## ⚠️ Ce que cette story a appris au projet, et qui vaut plus qu'elle
>
> **Jouer la partie a trouvé TROIS faux tests qu'aucune mesure ne pouvait attraper.** Les trois étaient verts, dans un dépôt à 100 % de couverture, sur un moteur dont chaque règle neuve avait été éprouvée en cassant sa ligne.
>
> | Le faux test | Ce qu'il annonçait | Pourquoi il passait |
> |---|---|---|
> | le mat du PRD §11 | que cette position mate | son héros n'avait **pas de classe** ; le récit fait mater un **Mage**, qui marche de deux cases depuis la 3.17 et s'en échappe par cinq cases |
> | « joue toutes les positions » | que les positions commitées sont jouables | il les jouait avec une **petite liste de cartes propre aux tests**, en ignorant **six** cartes de celle-ci |
> | `turn.test.ts` | que le camp bas ouvre *« comme dans la partie type »* | l'assertion était juste, **le titre faux** : dans le récit c'est le camp **haut** qui ouvre |
>
> **Les trois ont la même forme** — une assertion vraie sur un fait voisin de ce que le titre promet —, celle que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) décrit depuis le 2026-10-19. Mais aucun des trois n'était atteignable en cassant une ligne : **il fallait jouer la partie que le document raconte, et la comparer à ce que le moteur répond.**
>
> **Au commit** : `0.30.0` → **`0.31.0`** *(MINOR — le §11 du PRD décrit désormais des règles que le moteur applique)*.

## En une phrase

La partie d'exemple du PRD est **jouée par le moteur**, du déploiement au mat — et en la jouant on a découvert que **sa position de mat ne matait plus**, parce que le Mage marche de deux cases depuis la story 3.17.

## Les fichiers livrés

| Fichier | Ce qu'il est |
|---|---|
| `packages/cards/sample-game.test.ts` | **neuf tours joués d'un trait**, avec les cartes de `packages/cards/` et les réglages de `packages/rules/default.json` — **16 tests**, en anglais |
| `simulation/positions/sample-game.json` | la position d'après déploiement, commitée : `npm run match -- start-from sample-game` la rejoue, avec les mêmes mains |
| `Docs/PRD.md` §11 | **le récit réécrit** sur ce que le moteur fait vraiment |
| `scripts/saved-match.test.ts` | un changement, expliqué plus bas |

**Aucune ligne du moteur n'a bougé.** Cette story ne corrige rien dans `packages/engine` : elle joue.

## Les mesures

| La commande | Ce qu'elle a répondu |
|---|---|
| `npm test` | **1853 tests, 44 fichiers, zéro échec** *(1837 avant la story)* |
| `npm run coverage` | **100 %** — 3277 instructions · 2275 branches · 485 fonctions · 2816 lignes *(inchangé : aucune source neuve)* |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run check-cards` | aucun problème |
| `npm run match -- start-from sample-game` | la position se charge, et les deux mains sont celles du tour 1 |

## 🔴 Ce que la partie a révélé

**La position de mat du récit ne mate plus un Mage.** Mesuré, les deux cas côte à côte :

| La position du récit, mot pour mot — héros en h5, mêlée en f5, archer en h2 | Cases de fuite |
|---|---|
| le héros est **sans classe** | **0** → mat |
| le héros est un **Mage** | **5** — f3, g3, f7, g7, h7 |

Le Mage marche de deux cases depuis la story 3.17, et le pas d'un héros est de la pure géométrie : il saute par-dessus tout. Il lui faut un carré de cinq sur cinq fermé, pas huit voisines.

⚠️ **Et le test qui rejouait ce mat passe pour une seule raison : il emploie un héros sans classe** *(`end-of-turn.test.ts`, `h5:hero@upper/move-1/hero`)*. Le récit, lui, fait mater un Mage.

**La divergence date du 2026-10-18**, jour de la story 3.17 qui a donné son second pas au Mage — **trois jours**, pas « des mois » comme je l'avais écrit. Ce qui compte n'est pas la durée mais que **rien ne pouvait l'attraper** : couverture à 100 %, mutations tuées, test vert. Il a fallu jouer la partie.

### Le mat qui marche

```
Mage en g8 · hallebardier en g7 + archer en e4   →  0 fuite  →  MAT
Mage en g8 · hallebardier en g7, sans l'archer   →  3 fuites (e6 e7 e8)
```

Le bord du plateau coupe le carré de fuite à onze cases : le hallebardier en ferme huit, et **l'archer ferme les trois dernières depuis e4 — la case d'où il avait donné le premier échec au tour 4, et dont il n'a plus bougé.**

## Les quatre autres choses corrigées

| | Avant | Après |
|---|---|---|
| **le budget** | A dépensait 9 cristaux, le récit disait *« budget épuisé »* | **18 sur 18**, dont trois cartes gardées en main |
| **le Clignotement** | le récit ne disait rien de sa couleur | il coûte **4 bleus** : B consacre en bleu dès le tour 1 |
| **le nombre de tours** | 12 | **9** |
| **les forteresses** | inconnues du récit | **deux tirées au sort**, ici f3 et d6 |

## Ce que j'ai vérifié moi-même, et comment

### En jouant, et c'est là que tout a été trouvé

Rien de ce qui précède n'a été déduit : la partie a été jouée coup par coup contre le moteur, et chaque obstacle est apparu en la jouant.

- **Le Clignotement refusé.** Première tentative, B consacrait du blanc : `notEnoughCrystals`, la carte ne part pas — et comme B restait en échec à la fin de son tour, **son héros est mort de la sanction**, `{"winner":"lower","because":"heroDied"}`. C'est le moteur qui a appris la couleur de la carte, pas moi.
- **Le mat qui ne venait pas.** La position du récit, montée case pour case, a répondu `inCheck` et pas `checkmate`. C'est en demandant les cases de fuite que le trait du Mage est apparu.
- **Un coup refusé `outOfReach`** : j'avais écrit le contre-coup de B comme un déplacement sur une case occupée au lieu d'une attaque.

### Le cas témoin, en trois temps

Le test ne se contente pas de constater le mat : il prouve **pourquoi** il tient. La position d'origine mate un héros sans classe ; elle ne mate pas un Mage, et les cinq cases sont nommées ; et le mat joué tombe à trois fuites si on retire l'archer.

## Ce que la première relecture a trouvé, et ce que j'en ai fait

Neuf constats. **Aucun écarté.**

| # | Le constat | Ce que j'ai fait |
|---|---|---|
| 1 🔴 | `sample-game.test.ts` était **le seul des 44 fichiers de test du dépôt écrit en français** — 3 `describe`, 11 `it`, tous les commentaires — plus six lignes françaises dans `scripts/saved-match.test.ts`. C'est la règle la plus ancienne du projet | **réécrit en entier en anglais**, les deux fichiers. Ne restent que deux **citations** en français, marquées comme telles — ce que le dépôt fait déjà ailleurs |
| 2 🟠 | *« les mêmes mains »* était faux : la commande rend 4 cartes à A, la partie lui en donne 7, et un fichier de situation n'a aucune clé pour une main | la phrase est corrigée **dans le PRD**, et elle dit maintenant le pourquoi : le fichier porte le plateau et les deux pioches, **pas les mains**. Et un test neuf épingle les deux mains réelles, dont les sept de A |
| 3 🟠 | **rien ne reliait le JSON commité au test** : déplacer une pièce dedans ne rougissait pas | le test **lit le fichier** et confronte sa position, son camp d'ouverture, sa graine et ses deux pioches à ce que le déploiement produit. **Mesuré : une pièce déplacée → 1 test rouge**, nommément |
| 4 🟠 | le `full-replay` promis par la story n'existait pas, et l'écart n'était pas déclaré | **déclaré dans la story** : `npm run replay -- full` écrit dans `matches/`, qui est ignoré par git, donc le fichier ne resterait pas. Ce qui tient la partie est le test |
| 5 🟠 | le §11 réécrit avait **perdu deux règles actées** — la main de 4 et le mulligan — et ses pioches faisaient 8 cartes contre *« ACTÉ … deck de 30 »* : `deckEmpty` dès le tour 5 | les deux règles sont **remises dans le récit**, les pioches passent à **trente**, et un test épingle qu'**aucun `deckEmpty` n'est dit** de toute la partie |
| 🟡 | *« depuis des mois »* était faux | **trois jours** : la divergence date du 2026-10-18, jour de la story 3.17. Corrigé dans les deux documents |
| 🟡 | six endroits renvoyaient encore à un *« tour 12 du §11 »* qui n'existe plus | les cinq **vivants** sont repris — `turn.test.ts`, `end-of-turn.test.ts`, `text.test.ts`, `board-views.test.ts`, `Docs/commandes.md`. Les renvois des vieilles stories sont des archives et restent |
| 🟡 | la décision de l'utilisateur sur `cards.json` | elle **est** dans la story, sous son titre, avec ses mots. Elle n'est pas dans le PRD parce que ce n'est pas une règle de jeu : sa place est `Docs/moteur/simulation.md`, où elle est aussi |

### Un faux test de plus, que le relecteur a trouvé et pas moi

Le test que j'ai corrigé — *« plays every file of simulation/positions/ »* — **ne prouvait rien du tout** avant. Avec sa petite liste de cartes, il « jouait » `sample-game.json` **en ignorant six de ses cartes**. J'avais écrit qu'il attrapait le cas pour la mauvaise raison ; c'est pire que ça. **J'en ai fermé deux, pas un.**

### Et une correction que le relecteur m'a faite

`turn.test.ts` s'intitulait *« opens with the lower camp — what the sample game of PRD 11 does »*. **C'est faux, et ça l'a toujours été** : dans le récit, c'est le camp **haut** qui garde plus de cristaux et qui ouvre. L'assertion, elle, est juste — `OPENING_SIDE` est le camp bas **à égalité**. Le titre est corrigé.

## Les écarts par rapport à la story

**Un seul, et il est de forme.** La story disait que je garderais la situation de départ dans `simulation/positions/prd-11.json`. Le nom a été refusé par un test déjà en place — *« nommé d'après ce qu'il contient, pas d'après un compteur : pas de chiffres »* —, et le fichier s'appelle `sample-game.json`.

## Ce sur quoi je demande au relecteur d'insister

1. ✅ **Le changement dans `scripts/saved-match.test.ts` est ratifié** *(2026-10-21)*. Je l'avais signalé comme un arbitrage qui n'était pas de moi à prendre ; l'utilisateur a tranché **« le test a raison »**, et la règle de la 3.8.2 n'est pas contredite mais **précisée** : on retire librement une carte dont aucune position n'a besoin, pas une dont une position commitée dépend. Écrit aux deux endroits où la règle vit — `Docs/moteur/simulation.md` et l'en-tête du fichier de test —, et dans la story avec ses mots.

2. **Les coups de B sont un récit, pas un optimum.** B se fait mater ; un défenseur parfait jouerait autrement. La story le dit, mais ça mérite d'être pesé : ce que le test prouve est qu'**une** partie de cette forme finit par un mat, pas que le mat est forcé.

3. **Les neuf tours au lieu de douze.** Le récit annonçait douze. Je n'ai pas cherché à l'y ramener en ajoutant des coups creux — la partie fait ce qu'elle fait. Si le chiffre comptait pour une raison que j'ignore, c'est à revoir.

4. **Le vieux test de `end-of-turn.test.ts` n'a pas été touché.** Il épingle un mat qui est juste — pour un héros sans classe. Je ne l'ai ni corrigé ni supprimé : il reste vrai. Mais son commentaire dit *« PRD 11, turn 12 »*, et ce n'est plus la partie type.

## Ce qui n'a pas été fait

- **Le commentaire de `end-of-turn.test.ts` qui renvoie au PRD §11** est maintenant faux de nom, vrai de contenu — voir le point 4.
- **L'Epic 3 n'est pas close** : son document n'a pas été mis à jour, et c'est à faire une fois cette relecture passée.
