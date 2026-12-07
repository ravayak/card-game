# STORY 3.8 · Les douze sorts du Chasseur et du Mage

## Statut : ✅ **DONE** — le 2026-10-04

*Écrite le 2026-10-01, validée et ouverte le 2026-10-03, livrée et relue le 2026-10-04. La relecture est close, tous ses défauts traités : [`REVIEW-STORY-3.8.md`](./REVIEW-STORY-3.8.md).*

## En une phrase

Les six sorts du Chasseur et les six du Mage deviennent des données. **Onze des douze se jouent déjà** — mesuré. Le douzième, le **Piège**, demande au moteur quelque chose qu'il ne sait pas faire : poser sur le plateau une chose qui **se déclenche toute seule**.

## Ce que j'ai mesuré avant d'écrire

J'ai écrit les douze cartes de [`Docs/classes.md`](../../Docs/classes/README.md) et je les ai données au validateur.

**Onze passent sans un mot** : `retreat`, `push-back`, `second-wind`, `hunters-eye`, `precision-shot` pour le Chasseur ; `dispel`, `force-wall`, `frost-chains`, `swap`, `bolt`, `blink` pour le Mage. Ce n'est pas un hasard : ces onze ont été écrites comme **données de test** aux stories 3.1 et 3.2, justement pour prouver que le moteur savait les jouer. Elles sortent des fichiers de test pour devenir des cartes.

**Et j'ai trouvé un défaut que le validateur ne voit pas.** Second souffle dit : *« un de tes tireurs pivote et tire gratuitement »*. Joué pour de vrai :

```
sans direction  → la carte passe, et l'archer regarde vers l'EST
                  parce que « est » est écrit sur la carte
avec direction  → refusé
```

**Le joueur ne choisit pas.** La carte tourne toujours le tireur dans la même direction, celle que la carte imprime. C'est le contraire de ce que la story 3.6 a établi pour l'action de tourner et pour un tireur qu'on pose : **c'est le joueur qui dit où**. Second souffle est resté en arrière.

## Ce qu'on construit

### 1. Second souffle : le joueur dit où

L'action de jouer une carte porte déjà une direction depuis la 3.6 — elle sert à poser un tireur. Elle servira aussi à en tourner un :

```ts
{ type: 'playCard', by, card: 'second-wind', choices: [<le tireur>], pay, facing: 'n' }
```

L'effet `face` perd sa direction imprimée : c'est l'action qui l'apporte. Les refus existent déjà et ne changent pas — `noFacingGiven` si la carte en demande une et qu'aucune ne vient, `unknownFacing` si ce n'en est pas une, `nothingToTurn` si la pièce désignée ne lit aucune direction.

**Une carte qui pose un tireur **et** en tourne un autre demanderait deux directions.** Aucune ne le fait, aucune n'est prévue, et le validateur refusera une carte qui essaierait — plutôt que de choisir à sa place.

### 2. Le Piège — une chose sur le plateau qui agit seule

```
 4   .  .  .  .        P   mon Piège, posé sur b3
 3   .  P  .  .        m   un minion ennemi
 2   .  .  .  .
 1   .  m  .  .        le minion monte de b1 vers b3…
     a  b  c  d
```

Quand le minion ennemi **entre** sur b3, **il meurt**, et le piège disparaît avec lui. Personne n'a rien joué à ce moment-là : c'est le déplacement lui-même qui le déclenche.

Trois choses que la carte dit, et qui bornent tout :

- **il ne touche jamais un héros.** Un héros passe dessus sans rien, et le piège reste ;
- **il se pose sur une case vide de son camp.** Il ne surgit pas devant l'ennemi ;
- **il est visible des deux camps** *(ACTÉ le 2026-09-26)*. Le cacher demanderait au moteur de savoir répondre « voilà ce que ce camp voit », ce qu'il ne sait pas faire — et le cacher ne changerait aucune règle.

**Ce que ça demande de neuf.** Le plateau porte aujourd'hui deux choses : des **unités** et du **terrain**. Un piège n'est ni l'un ni l'autre — le terrain est permanent *(PRD §3.1)*, une unité se déplace et contrôle. Il faut donc une troisième chose, et le glossaire a déjà son mot : un **objet de case**, `item`.

```ts
board.itemAt(square)            // ce que la case cache
board.withItem(square, item)    // le poser
board.withoutItem(square)       // il part quand il a servi
```

Un seul objet existera : le piège du Chasseur. Le PRD §3.1 en prévoit un second — celui qui **paralyse** — et c'est pour ça que la chose s'appelle « objet » et pas « piège » : le mot `trap` est déjà réservé à celui-là.

Et le déplacement le lit : quand une unité arrive sur une case, s'il y a là un objet du camp d'en face et que l'unité n'est pas un héros, elle meurt et l'objet s'en va. Un événement le dit, `sprung`.

**La notation doit l'écrire**, puisque les deux camps le voient : une position avec un piège doit se relire à l'identique.

> ⚠️ **Le piège est un déclencheur cousu main, et c'est voulu** *(ajouté le 2026-10-03)*. Il porte **un** événement — un minion ennemi entre sur la case — écrit en dur dans l'objet de case. Ce n'est pas le mécanisme général.
>
> Quatre autres cartes attendent un vrai déclencheur : *Cycle* chez le Druide blanc, *Nécrose* et *Vieille souche* chez le noir, et le piège lui-même le jour où on voudra en écrire un second. Le mécanisme général — **un modificateur qui écoute passer les actions**, comme les 51 râles de Duelyst — est la [story 3.10](./STORY-3.10-le-declencheur.md), au second palier.
>
> **La consigne pour cette story** : le piège est un cas particulier assumé, et il ne doit **rien verrouiller** pour la 3.10. Son événement se nomme et s'isole, de façon qu'un déclencheur général puisse le reprendre plus tard sans réécrire la carte.

## Ce qu'il faut que tu tranches

**1. De quelle couleur sont le Chasseur et le Mage ? — RÉPONDU, et la question est périmée**

Elle l'était déjà en écrivant la story : les couleurs ont été attribuées **carte par carte** le 2026-10-01 et le 2026-10-02, et [`Docs/classes.md`](../../Docs/classes/README.md) les porte. Les douze ne se répartissent pas en deux couleurs mais en **cinq croisements** :

| Croisement | Les cartes |
|---|---|
| **Chasseur blanc** | `push-back` **2**, `snare` **2** |
| **Chasseur bleu** | `retreat` **1**, `second-wind` **2**, `hunters-eye` **2** |
| **Chasseur vert** | `precision-shot` **3** |
| **Mage blanc** | `force-wall` **2**, `frost-chains` **2** |
| **Mage bleu** | `dispel` **1**, `swap` **3**, `bolt` **3**, `blink` **4** |

**Et deux cartes ont changé depuis la mesure du 2026-10-01**, il faut écrire la version d'aujourd'hui :

- **Chaînes de givre** endort pour de bon *(2026-10-03)* : l'unité ne peut pas être activée **et ne contrôle plus aucune case**. C'était `cannotAct` seul, c'est désormais `cannotAct` **et** `controlsNothing`.
- **Dissipation** est passée de 2 à **1**.

**2. Un piège se déclenche-t-il sur une unité qu'on y pousse ?**

La carte dit *« le premier minion ennemi qui y entre »*. Marcher, c'est entrer. Être **poussé** dessus, est-ce entrer ?

- **a)** *(recommandé)* **oui** — et alors Repousser et le Piège se combinent : pousser un minion dans son propre piège est exactement le genre de coup que le kit du Chasseur promet *(« il pousse, il tue de loin, il piège »)*. Téléporter aussi, le jour où une carte téléportera autre chose que son héros.
- **b)** **non**, il ne se déclenche qu'à la marche. Le piège devient une menace qu'on contourne, jamais une combinaison.

> **Codé en (a)** — *entrer, c'est entrer, quelle qu'en soit la raison* **(le 2026-10-03, faute d'arbitrage explicite ; la story était validée avec sa recommandation)**. Un seul endroit du code décide, donc basculer en (b) coûte une ligne.

**3. Un minion à moi qui marche sur mon propre piège ?**

La carte dit **ennemi**, donc il ne se passe rien. Je propose que **le piège reste** : il attend toujours son premier minion ennemi. À confirmer, parce que l'inverse se défend — un piège qu'on déclenche soi-même et qui est perdu.

> **Codé ainsi** — *le piège ignore les siens et reste en place* **(le 2026-10-03, même raison)**.

## Les pièges de cette story

**Onze cartes qui « passent le validateur » ne sont pas onze cartes jouées.** C'est la leçon de la 3.6, et elle vient d'être reconfirmée ici : les douze passent, et Second souffle ne fait pas ce que sa carte dit. **Chaque sort doit être joué, et ce que le document promet doit être lu sur le plateau.**

**Le piège qui tue un héros.** Si le contrôle du rôle est mal écrit, un piège tue un héros — et une carte jouée depuis la main aurait coûté la partie, ce que `Docs/classes.md` interdit en toutes lettres : *« une carte jouée depuis la main peut coûter du matériel, jamais la partie »*. C'est le premier test, et il doit mordre.

**Le piège qui se déclenche au mauvais moment.** Une unité arrive sur une case de dix façons : elle marche, elle est poussée, elle est téléportée, elle échange sa place, elle suit son héros, elle s'écarte pour lui. Chacune doit être décidée et écrite, pas découverte.

**Une chose de plus sur le plateau.** `Board` porte aujourd'hui les unités et le terrain, et **tout** le reste du moteur lit ce plateau. Ajouter un troisième habitant touche la notation, le rendu texte, la copie du plateau — et chacun doit le porter sans rien perdre. L'aller-retour de la notation est le garde-fou.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **les douze passent le validateur** | avec les réglages de `packages/rules/default.json`, et leurs couleurs |
| **les identifiants et les prix, lus dans le document** | comme pour les cartes communes : le test lit `Docs/classes.md`, il ne recopie pas |
| **chaque sort, joué** | douze cas, et ce que le document promet lu sur le plateau — Retraite s'éloigne de tous les ennemis, Repousser pousse un héros, Dissipation fait taire une unité un tour, le Mur de force recouvre une colline et la rend ensuite, Chaînes de givre mate un héros en échec, Clignotement refuse une case tenue |
| **Second souffle** | le joueur choisit la direction · sans direction, refusé · la carte ne l'impose plus |
| **le piège** | il tue le premier minion ennemi qui entre, et disparaît · **il ne touche jamais un héros**, et il reste · il se pose dans son camp, sur une case vide · un minion à soi ne le déclenche pas · poussé dessus, selon ce que tu auras tranché |
| **les dix façons d'arriver sur une case** | chacune est jouée, et dit si le piège part ou non |
| **la notation** | une position avec un piège se relit à l'identique, et le camp du piège survit à l'aller-retour |
| **la commande** | `npm run show-board` montre un piège, et `play` en déclenche un |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **`npm run check-cards` sort en 0** sur les cartes communes **et** sur les deux kits.
- **Chacun des douze sorts est joué par un test**, pas seulement validé.
- **Un piège ne tue jamais un héros**, et un test le dit.
- Le glossaire connaît l'objet de case, le piège et l'événement ; `Docs/classes.md` porte les couleurs décidées ; `Docs/commandes.md` documente ce que la commande montre de neuf.

## Ce qui n'est pas dedans

- **La Reine** — son pouvoir n'existe toujours pas.
- **Les kits du Prêtre et du Druide** — le second palier, PRD §13.
- **Les créatures de classe.** Le premier palier ne retient que des sorts *(`Docs/classes.md`)*.
- **Cacher le piège.** Il est visible des deux camps, et le rendre invisible demande au moteur de savoir dire ce qu'un camp voit — ce qui est un autre sujet, et pas une règle de jeu.
- **Le terrain du plateau** *(forêt, marais, colline…)* — la story 3.9.
- **Équilibrer les douze.** Les prix sont ceux du document, et `Docs/classes.md` dit lui-même que l'équilibrage n'est pas le moment.
