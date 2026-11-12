# STORY 4.1.6.1 · Les phrases à l'écran

## Statut : ⏳ **À VALIDER** — écrite le 2026-11-03

*Le **second lot** de la [story 4.1.6](./STORY-4.1.6-une-carte-ecrite-en-francais.md). Rien n'est codé, et elle attend que le premier soit relu : on ne met pas des phrases à l'écran avant d'avoir jugé les phrases.*

---

## En une phrase

**Les deux endroits qui montrent aujourd'hui du JSON montrent des phrases françaises, le fichier replié dessous.**

---

## Pourquoi elle est à part

Décidé le 2026-11-03, en relisant la 4.1.6 avant de la coder. Les phrases **se jugent à la lecture d'un fichier** — c'est le critère que l'utilisateur a posé le 2026-10-28 : *« langage humain compréhensible »*. Les lire dans `packages/card-text/cards.fr.txt` avant qu'une ligne d'écran ne soit écrite permet de reprendre une tournure **sans toucher à l'interface**.

Donc : la 4.1.6 livre le lecteur et son fichier. Celle-ci branche les écrans dessus.

---

# Ce qu'on construit

| L'écran | Ce qu'il montre | D'où ça vient |
|---|---|---|
| **`/cards`** — le dépliant d'une carte | les phrases **devant**, le JSON **replié** à un clic | ✅ tranché le 2026-11-03 : `/cards` est un outil de développement, et comparer la phrase à la donnée **à l'œil** est ce qu'on y fait |
| **la fenêtre de `/simulation`** | les phrases, **et le JSON dessous** — déplié | ✅ tranché par l'utilisateur le 2026-10-28 : *« le JSON brut reste-t-il visible sous les phrases ? => dans la simulation oui »* |

**Un seul composant pour les deux**, comme aujourd'hui : la fenêtre de la simulation et le dépliant de `/cards` lisent déjà la même carte *(story 4.1.5)*, et ils doivent continuer — sinon les deux écrans diront deux choses d'une même carte.

---

# Les fichiers

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `apps/web/components/cards/card-json.tsx` | il garde son métier — colorer le JSON — mais il n'est plus ce qu'on voit en premier |
| `apps/web/components/cards/index.tsx` | les phrases devant, le JSON replié |
| `apps/web/components/simulation/in-hand.tsx` | la fenêtre : les phrases, le JSON dessous |
| `apps/web/package.json` | la dépendance `@card/card-text` |

### Probablement neuf

| Fichier | Son rôle |
|---|---|
| `apps/web/components/cards/card-text.tsx` | ce qui **dessine** un `CardText` — les prix, ce que la carte est, les choix numérotés, les effets, et les réactions **indentées** |

---

# Les pièges

1. **Le composant ne recompose aucune phrase.** Il reçoit des phrases entières *(c'est tout le travail de la 4.1.6)* et les met en forme. Un `.join(' ')` ou un `+` sur du texte de carte est l'échec de la story précédente, à l'écran cette fois.
2. **Une carte dont une phrase manque ne casse pas la page.** Le mot anglais s'affiche — c'est le piège 2 de la 4.1.6, et il se vérifie **ici**, dans un navigateur, pas seulement dans un test.
3. **Les tests de la 4.1.5 parlent du JSON.** Ceux qui vérifient qu'un dépliant montre le fichier doivent continuer à passer : le JSON ne disparaît pas, il se replie. Un test qui devient vrai pour une autre raison est un faux test *(cf. [`build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md))*.
4. **L'indentation d'une réaction imbriquée est une donnée, pas une marge CSS inventée** : `cycle` porte deux niveaux, et c'est le `CardText` qui le dit.

---

# Comment on vérifie

```bash
npm test · npm run coverage · npm run typecheck · typecheck:web · lint · build
```

| La ligne cassée | Ce qui doit rougir |
|---|---|
| le dépliant montre le JSON au lieu des phrases | le test du dépliant, **par une phrase française attendue** |
| la fenêtre de la simulation perd son JSON | le test de la fenêtre — l'utilisateur l'a demandé visible |
| les deux écrans lisent deux lecteurs différents | un test qui exige la **même** sortie des deux côtés pour une même carte |
| une réaction imbriquée est aplatie | le test de `cycle` à l'écran |

**Et la recette à la main, qui tranche** : ouvrir `/cards`, lire cinq cartes au hasard et `cycle`, puis ouvrir la même carte depuis la simulation et vérifier que c'est **le même texte**.

---

# Ce qui n'est PAS dans cette story

- **La main du joueur** — c'est la story 4.6.
- **Traduire les boutons et les écrans** — c'est la [4.9](../planning-artifacts/EPIC-04-application-et-plateau.md).
- **Une seconde langue à l'écran**, et le sélecteur qui va avec.

---

## Critère de fin

- `/cards` montre les phrases, le JSON replié ; la simulation montre les phrases **et** le JSON.
- Les deux passent par **le même** composant, et un test l'exige.
- Une carte dont un mot n'a pas de phrase s'affiche quand même, vue dans un navigateur.
- Les mesures sont vertes, couverture à 100 % comprise.
- **Pas de bump** : `/cards` et la simulation sont des outils de développement. Le jour où la main du joueur emploie ce lecteur *(4.6)*, oui.
