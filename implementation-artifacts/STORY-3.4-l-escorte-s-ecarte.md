# STORY 3.4 — L'Escorte s'écarte quand le héros fuit

*Epic : [EPIC-03 — Les cartes](../planning-artifacts/EPIC-03-cartes.md).*
*Dépend de : la 3.3 *(l'Escorte)* et la 2.5 *(le pas du Voleur, qui échange déjà deux places)*. Décisions : ADR-11.*
*Écrite le 2026-09-28.*

## Statut : ✅ **DONE** — relue et acceptée le 2026-09-28, tous les défauts traités

## Ce qu'elle fait, en une phrase

Un héros **en échec** peut échanger sa place avec une de ses Escortes voisines — et **le moteur ne prononce plus le mat** tant qu'une Escorte est à côté de lui sur une case que l'ennemi ne tient pas.

## Un exemple, pour fixer les idées

Le héros du bas est en `h8`, dans le coin. Un archer du haut tient `h8` : il est en échec. Ses deux cases voisines libres, `g8` et `h7`, sont tenues elles aussi. **Avant cette story, c'est mat.**

```
     f    g    h
 8   .    ×    ♚        ♚ = le héros, en échec
 7   .    ×    E        E = son Escorte
                        × = tenue par l'ennemi
```

Son Escorte est en `h7`. Il échange sa place avec elle : **il va en `h7`, elle monte en `h8`**. Il est sorti du coin, et elle prend le tir à sa place — elle mourra probablement au tour suivant, et c'est le prix.

**Le moteur doit donc compter `h7` comme une case de fuite**, sinon il annonce un mat qui n'en est pas un. C'est ça, le vrai travail de la story ; l'échange lui-même, le moteur sait déjà le faire depuis la story 2.5, pour le Voleur.

## La règle, en entier

- **Seulement en échec.** Hors échec, l'Escorte est un corps comme un autre : elle ferme sa case, et le héros ne passe pas. C'est ce qui garde la carte à double tranchant *(`Docs/cartes-communes.md` : trois Escortes autour du héros, et le bunker est la cage)*.
- **Une case voisine, et que l'ennemi ne tient pas.** Si l'ennemi tient aussi la case de l'Escorte, ce n'est pas une sortie — la règle générale s'applique, le héros ne va jamais sur une case tenue.
- **L'échange coûte son pas**, comme n'importe quel déplacement du héros : une activation, et le prix de la case qu'il quitte *(un marais le retient toujours)*.
- **L'Escorte est déplacée, pas activée.** Elle garde son propre pas pour ce tour — exactement comme l'ami du Voleur *(glossaire : « l'ami est déplacé, pas déplacé de son propre chef »)*. Et **une Escorte inerte ou gelée s'écarte quand même** : on ne lui demande pas d'agir, on la pousse.

## Ce qu'on construit

### Un mot de plus sur la carte

```json
{ "id": "escort", "cost": { "generic": 3 },
  "unit": { "coverage": { "shape": "star", "range": 1 }, "speed": 1,
            "followsHero": true, "letsHeroThrough": true } }
```

**Deux mots, pas un.** `followsHero` dit qu'elle avance avec lui ; `letsHeroThrough` dit qu'elle s'écarte quand il fuit. Ce sont deux règles indépendantes, et les mêler ferait qu'une carte qui suit son héros gagnerait **en silence** un pouvoir qui change le mat.

Dans une position d'essai : `/lets-hero-through`.

### Le seul endroit qui compte : les cases de fuite

`escapesOf` *(dans `board/check.ts`)* répond déjà *« où le héros peut-il aller ? »*, et il lit déjà le crochet du Voleur — une ligne qui ajoute les cases de ses amis voisins. On y ajoute les cases de ses **Escortes** voisines, **si le héros est en échec**.

C'est la même fonction qui décide du mat *(ADR-11)* et qui autorise le pas du héros dans `activation.ts` : les deux répondent donc ensemble, sans qu'on puisse les faire divorcer.

### Et « acculé »

`isCornered` dit *« il ne peut aller nulle part, et rien ne le menace encore »*. Il doit compter les Escortes voisines **lui aussi** : sinon il dit « acculé » alors que le tir qui viendrait ouvrirait justement la sortie. Le mot reste juste, sa réponse change.

Et comme « acculé » demande justement que le héros **ne soit pas** en échec, la question s'y pose autrement : *« aurait-il où aller si le coup arrivait ? »*. C'est le même calcul, posé comme si le coup était déjà là.

*(Ce que l'interface fera de « acculé » n'est pas décidé : le moteur fournit le fait, et le PRD §4.4 ne promet plus d'affichage — précisé le 2026-09-28.)*

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Un échange de place, pas une traversée** | Deux pièces ne tiennent pas sur une case. « Traverser » laisserait l'Escorte derrière le héros, ce qui ne veut rien dire |
| **En échec seulement** | Ta décision du 2026-09-28. C'est ce qui garde l'Escorte gênante tant que rien ne menace |
| **Un second mot imprimé** | Suivre et s'écarter sont deux règles. Une carte ne doit pas gagner un pouvoir de mat sans l'imprimer |
| **Dans `escapesOf`, pas ailleurs** | C'est la fonction qui prononce le mat **et** celle qui autorise le pas. Une seconde voie ferait deux vérités, et le moteur se contredirait sur la condition de victoire — c'est exactement le défaut de la relecture de la story 1.8 |
| **L'Escorte garde son pas** | Elle est déplacée, pas activée. Le Voleur a déjà tranché ça |

## Le piège de cette story

**Le mat qui n'en est plus un.** Toutes les positions de mat déjà écrites dans les tests restent valables — aucune ne porte d'Escorte. Mais la story **change la condition de victoire** : c'est le genre de modification où une erreur ne se voit pas, parce que les tests qui passent continuent de passer. Il faut donc une position **conçue pour ça** : mat sans l'Escorte, pas mat avec elle, et mat de nouveau si l'ennemi tient aussi sa case.

**Hors échec, rien ne change.** Si l'Escorte ouvrait sa case en permanence, le héros pourrait échanger à volonté et la carte deviendrait de la protection pure. Un test doit le refuser.

**Le prix de la case quittée.** Un héros embourbé en échec reste mat *(story 2.9)* : s'écarter ne l'exempte pas de payer sa sortie. `canLeave` le dit déjà, et rien ne doit le contourner.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **le mat qui n'en est pas un** | même position, trois fois : sans Escorte → mat · avec Escorte → pas de mat · avec Escorte sur une case tenue → mat |
| **l'échange** | le héros en échec y va, elle prend sa place, les événements le disent |
| **hors échec** | l'Escorte ferme sa case comme n'importe quel corps : le pas est refusé |
| **elle garde son pas** | déplacée, elle peut encore marcher de son propre chef ce tour-ci |
| **inerte ou gelée, elle s'écarte** | on ne lui demande pas d'agir |
| **la boue** | un héros en échec qui ne peut pas payer sa sortie reste mat, Escorte ou non |
| **acculé** | une Escorte voisine suffit à ce que « acculé » ne soit pas annoncé |
| **le mot imprimé** | une garde qui ne l'imprime pas ne laisse pas passer le héros |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Ouvrir la case de l'Escorte hors échec fait tomber la suite.**
- **Ne pas la compter en échec fait tomber la suite** *(un mat serait prononcé à tort)*.
- **Oublier `isCornered` fait tomber la suite.**
- Le glossaire connaît `letsHeroThrough` ; `Docs/cartes-communes.md` et `Docs/PRD.md` §4.3 portent la règle.

## Ce qui n'est pas dedans

- **Revoir l'Escorte au-delà de ça.** Tu as dit qu'elle n'est pas encore bien pensée ; cette story ne fait que ce que tu as demandé — elle s'écarte quand il fuit. Le reste de la carte *(son prix, sa portée, son rôle)* reste à l'usage.
- **Un héros qui échange avec n'importe quel ami** — c'est le Voleur, et c'est son trait de classe.

## À trancher

**Rien**, sauf si le nom `letsHeroThrough` ne te plaît pas.
