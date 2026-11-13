# STORY 4.1.6.1 · Les phrases à l'écran

## Statut : ✅ **DONE** — le 2026-11-13, **clos par la relecture**

*Validée le 2026-11-12, le sélecteur de langue y étant entré ; codée le même jour ; les dix constats de la relecture traités, **vérifiés un par un** le 2026-11-13 — voir [`REVIEW-STORY-4.1.6.1.md`](./REVIEW-STORY-4.1.6.1.md).*

*Le **second lot** de la [story 4.1.6](./STORY-4.1.6-une-carte-ecrite-en-francais.md) : on ne met pas des phrases à l'écran avant d'avoir jugé les phrases, donc celle-ci a attendu que le premier lot soit relu.*

*⚠️ **Cette ligne disait « rien n'est codé » sous un statut 🔨 EN COURS** — corrigé le 2026-11-12, relecture, constat 10.*

---

## En une phrase

**Les deux endroits qui montrent aujourd'hui du JSON montrent des phrases, dans la langue qu'on choisit au bouton, le fichier replié dessous.**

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

# ⛔ LE SÉLECTEUR DE LANGUE EST DANS CETTE STORY — tranché le 2026-11-12

> *La story disait « des phrases françaises » et renvoyait le sélecteur à plus tard. L'utilisateur, en relisant :*
>
> > *« ben non les 2 le but étant de pouvoir basculer dans différentes langues … il faut que ce soit modulable, on rajoutera d'autres langues par la suite »*

**Les deux écrans portent un sélecteur**, et il n'est pas un bouton `fr / en` écrit à la main.

## Ce que « modulable » veut dire, concrètement

| La règle | Pourquoi |
|---|---|
| **Le sélecteur se construit sur `LANGUAGES`**, jamais sur une liste écrite dans un composant | Ajouter `de.ts` et l'inscrire dans `LANGUAGES` **fait apparaître le bouton**, sans toucher une ligne d'écran. C'est ça, et rien d'autre, qui rend la chose modulable |
| **Un test l'exige** : le sélecteur offre **exactement** les langues que le jeu déclare | Sinon la troisième langue arrivera et personne ne verra qu'elle manque à l'écran. C'est le même garde-fou que le test de complétude du dictionnaire |
| **Le nom affiché d'une langue vient de la plateforme** — `Intl.DisplayNames` sur son `locale` | « Français », « English », « Deutsch » : personne n'a à les écrire, et une langue neuve est nommée toute seule. Le dictionnaire n'a pas à porter son propre nom |

⚠️ **Et le paquet ne choisit toujours pas.** `cardText(card, words)` exige sa langue : c'est **l'écran** qui décide, et c'est précisément ce que la relecture du 2026-11-03 avait exigé qu'on cesse de promettre ailleurs *(constat 7)*.

## ⚠️ Où le choix est gardé — **et la simulation n'est pas le jeu**

*Tranché le 2026-11-12, après que j'ai confondu les deux. Les mots de l'utilisateur :*

> *« On doit différencier la simulation du jeu, où le jeu est identifié par un compte. On en est à la simulation […] la simulation qui reste un outil de test principalement, qu'on doit pouvoir jouer en local avec le moteur du jeu et afficher les cartes etc, du jeu proprement dit. »*

**La simulation n'aura jamais de compte.** Ce n'est pas une opinion : `needsNoAccount` y met déjà `/simulation` et `/cards` exprès *(4.1.1, élargi à la 4.1.5)*, parce que ce sont des outils sur les fichiers du disque et qu'ils n'ont pas d'utilisateur.

| | La simulation | Le jeu |
|---|---|---|
| qui s'en sert | l'auteur du jeu, en local | un joueur, **identifié par un compte** |
| d'où vient la langue | **le navigateur** | **le compte**, en base — Epic 5 |

⚠️ **Ce n'est donc pas une solution d'attente**, et j'avais écrit le contraire : pour un outil sans utilisateur, le navigateur **est** la bonne réponse, définitivement. Il n'y aura personne à reconnaître.

**Ce que les deux partagent, et c'est tout l'intérêt** : le même lecteur. `cardText(carte, langue)` et les fichiers de langue serviront au jeu comme à la simulation — seul l'endroit d'où vient la langue diffère.

**Un seul choix pour les deux écrans**, qui survit au rechargement. **La langue de départ est le français** — ✅ confirmé par l'utilisateur le 2026-11-12 : *« Ok pour français langue de départ, je suis français »*.

## ⚠️ Et ceci n'est pas l'écran de jeu

> *« le but ici n'est pas de créer l'écran de jeu mais de mettre en place un système de langue en fonction du joueur pour plus tard. Pour l'instant on affiche certes anglais / français mais on voudra rajouter d'autres langues au choix plus tard »*

Ce qu'on livre ici est **la tuyauterie**, pas la vitrine. Ce qui doit survivre à cette story, c'est qu'une langue de plus soit **une donnée de plus**, et rien d'autre.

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
| **`apps/web/lib/language.ts`** | **ce qui décide** : les langues offertes, le nom de chacune, le choix lu et écrit dans le navigateur. **Là parce que `lib/` est mesuré** *(ajouté à cette table le 2026-11-12, constat 10 ; la lecture du navigateur y est descendue au constat 7)* |
| `apps/web/components/cards/language.tsx` | **le sélecteur**, construit sur `LANGUAGES`, et l'état de React. Il ne décide rien |
| `apps/web/components/cards/card-text.tsx` | ce qui **dessine** un `CardText` — les prix, ce que la carte est, les choix numérotés, les effets, et les réactions **indentées** |
| `apps/web/components/ui/collapsible.tsx` | la primitive shadcn du dépliant « le fichier » |

---

# Les pièges

1. **Le composant ne recompose aucune phrase.** Il reçoit des phrases entières *(c'est tout le travail de la 4.1.6)* et les met en forme. Un `.join(' ')` ou un `+` sur du texte de carte est l'échec de la story précédente, à l'écran cette fois.
2. **Une carte dont une phrase manque ne casse pas la page**, et ce n'est **pas** le navigateur qui le prouve — ⚠️ *corrigé le 2026-11-12, relecture, constat 8 : cette ligne promettait une vérification qu'un navigateur ne peut pas faire.*

   | Ce qui manque | Ce qui se passe | Qui le tient |
   |---|---|---|
   | une **carte** absente du dictionnaire, ou une **couleur** inconnue | la page se dessine, avec le mot de la carte tel quel — « 2 cristaux purple » | `packages/card-text/src/text.test.ts` |
   | un **mot du moteur** absent du dictionnaire | là, `fill` casse, et la page tomberait | **`complete.test.ts` l'interdit** : un dictionnaire incomplet n'entre pas dans le jeu |

   Autrement dit le seul chemin vers une page cassée est **fermé en amont**, et aucun clic ne peut y mener.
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

---

## Critère de fin

- `/cards` montre les phrases, le JSON replié ; la simulation montre les phrases **et** le JSON.
- Les deux passent par **le même** composant, et un test l'exige.
- Une carte dont un mot n'a pas de phrase s'affiche quand même — tenu par `text.test.ts` et `complete.test.ts`, pas par un coup d'œil *(voir le piège 2)*.
- Les mesures sont vertes, couverture à 100 % comprise.
- **Pas de bump** : `/cards` et la simulation sont des outils de développement. Le jour où la main du joueur emploie ce lecteur *(4.6)*, oui.
