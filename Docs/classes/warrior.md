# Le Guerrier — *tenir* · *hors MVP, esquisse*

> Une classe a **un trait** et **un pouvoir**, et ce sont deux choses différentes — voir [README.md](README.md#️-un-héros-a-deux-choses-et-il-ne-faut-jamais-les-confondre).

## Son trait — **il charge**

**Seul héros qui peut terminer son pas sur une case contrôlée.** Les autres ne peuvent pas y mettre les pieds — c'est la définition même d'une case contrôlée (PRD §4.1). Lui, si.

Il entre donc **volontairement en échec**, et il doit le résoudre dans le tour.

| | |
|---|---|
| **Ce qu'il coûte** | **son pas**, comme tout le monde — **et ce pas emmène son coup** *(tranché le 2026-10-15, voir ci-dessous)* |
| **Trait secondaire** | **immunisé au déplacement forcé** — on ne le pousse pas, on ne le téléporte pas, on ne l'échange pas |
| **Codé ?** | **oui**, entièrement, depuis la story 3.17 — `endsOnControlled` pour le droit d'entrer, `chargeCarriesItsBlow` pour le coup qui vient avec. Avant elle, charger ne servait qu'à mourir : il entrait, son tour s'arrêtait, il était en échec, il mourait |

> ### ✅ Charger et frapper ne coûtent qu'une seule activation
>
> *(Tranché par l'utilisateur le 2026-10-15, après qu'une mesure a montré que la charge ne servait qu'à mourir.)*
>
> **Le défaut.** Il y a **une activation par tour** (PRD §8.2). Le Guerrier qui chargeait sur une case tenue avait donc fini son tour : plus rien pour frapper ni pour repartir. Et la fin de son propre tour est sans appel — *en échec à la fin de son tour, le héros meurt*. Le crochet le disait lui-même : *« he is still in check there »*.
>
> ```
> avant   il charge  ->  son tour s'arrête  ->  il est en échec  ->  il meurt
> après   il charge ET frappe  ->  dans le même geste, pour une activation
> ```
>
> ⚠️ **C'est donc le TRAIT qui s'étend, pas le pouvoir.** La charge reste ce qu'elle a toujours été : le droit de finir son pas sur une case tenue. Ce qui change, c'est qu'**elle emmène son coup avec elle** — le pas et le coup se paient ensemble, et pour lui seul. C'est le premier trait du jeu qui touche à ce qu'une activation achète.
>
> **Pourquoi c'était devenu obligatoire.** Depuis que **le héros tient ce que son pouvoir atteint** *(le 2026-10-15)*, personne ne laisse le Guerrier approcher : sa portée est 1, et tout héros ferme les cases autour de lui. **La charge est sa seule entrée** — sans elle, il est le seul des six à ne pouvoir tuer aucun héros.
>
> **Il reste exposé**, et c'est le marché : il a frappé, mais il se tient sur une case tenue, et le tour suivant commence. Le risque est là ; la mort bête n'y est plus.
>
> ⚠️ **Ça ne touche ni la sanction ni le mat** — seulement ce qu'une activation achète. C'est pour ça que cette piste a été préférée à « il survit un tour », qui aurait mis une exception dans `end-of-turn.ts`, le cœur du mat.

## Son pouvoir — **il balaie, et frappe deux créatures d'un coup**

*(Tranché par l'utilisateur le 2026-10-15.)*

Il frappe au contact, **à très courte distance** — mais son coup ne touche pas une case : il **balaie**, et **deux créatures encaissent en même temps**.

⚠️ **Il ne « tue » pas deux créatures : il les FRAPPE.** C'est un coup ordinaire, porté deux fois à la fois. Donc, comme tout coup du jeu *(PRD §6.2)* : une pièce **sans armure meurt**, une pièce **avec armure perd un jeton** et reste debout. Là où le Chasseur atteint loin et le Mage atteint partout, le Guerrier atteint **tout près et en nombre**.

| | |
|---|---|
| **Ce qu'il coûte** | **une activation**, comme un pas |
| **Sa forme** | **deux de ses huit voisines, qu'il choisit** |
| **Ce qu'il fait** | **un coup sur chacune** — sans armure elles meurent, avec armure elles perdent **un** jeton |
| **Et s'il n'y a qu'une cible ?** | **il en frappe une, et c'est tout.** « Deux créatures » se lit « jusqu'à deux » |
| **Ce qu'il tient** | **ses 8 voisines** — un héros tient exactement ce que son pouvoir atteint |
| **Codé ?** | **oui**, story 3.13 — et repris le 2026-10-17 : **le joueur ne clique qu'une cible**, le moteur tire la seconde parmi les ennemis à portée, **le héros compris**. `also` a disparu de l'action : un second clic voudrait dire une case allumée dont le coup n'est pas parti, donc un mode *(voir [`Docs/interface.md`](../interface.md))* |

> ### ⏳ À prévoir — un coup qui emporte plus d'un jeton d'armure
>
> *(Demandé par l'utilisateur le 2026-10-15, et ce n'est pas pour cette story.)*
>
> **Aujourd'hui un coup retire exactement un jeton, toujours, pour tout le monde.** L'armure compte des coups encaissés, jamais des dégâts *(PRD §6.2)*. Il faudra pouvoir dire qu'une pièce **frappe plus fort contre l'armure** — le Guerrier d'office, ou une pièce **buffée** par une carte ou par une créature amie.
>
> Ce que ça demande au moteur, en une ligne : **un coup porte un nombre**, qui vaut 1 partout aujourd'hui. Rien de plus — mais ça traverse `attack`, l'armure, et tout ce qui donne un bonus.
>
> ⚠️ **Et ça ne doit pas rouvrir les points de vie.** Ce qui empêche l'armure de redevenir une barre de vie, c'est qu'**encaisser ne rend rien** : un coup à 2 jetons reste un coup, il ne devient pas « 2 dégâts ».

> ⚠️ **C'est le pouvoir qui coûte le plus cher au moteur.** Les cinq autres changent **la portée** d'un coup, ce que le moteur sait déjà lire. Celui-là change **le nombre de morts**, et l'action d'attaque ne porte qu'une cible.
>
> **Il y a un précédent tout près** : la **zone** des cartes, livrée aux stories 3.11 et 3.16 — une forme et une portée autour d'une case. Elle dit déjà *« ces cases-là, toutes à la fois »*. Mais elle vit sur un **effet de carte**, pas sur l'action d'attaque, et `kill` n'en porte pas.
>
> ⚠️ **Et la zone ne convient pas ici, parce que le Guerrier CHOISIT ses deux cases.** Une zone est une forme : elle prend tout ce qu'elle couvre, le joueur ne désigne que son centre. Ici le joueur désigne **les deux victimes**. Ce qu'il faut est donc plus simple qu'une zone — une attaque qui porte **deux cibles au lieu d'une** — et c'est tout.

> **Pourquoi il en tue une quand il n'y en a qu'une** *(tranché le 2026-10-15)*. Exiger deux victimes rendrait le Guerrier incapable d'achever un héros adverse **isolé** — et un héros isolé est exactement la position que tout le jeu cherche à créer. Il perdrait `heroDied`, une des cinq fins de partie.

---

## Ses cartes

**Aucune.** Le Guerrier est **hors MVP** : ses couleurs ne sont pas décidées, et aucun de ses croisements n'est écrit.

Ce qui est noté : ses sorts tourneront autour de l'**armure** (PRD §6.1), du **blocage** et de la **provocation**.

> **Pourquoi ses couleurs ne sont pas décidées** — même raison que pour le Chasseur et le Mage : rien dans cette esquisse ne tranche entre les cinq philosophies. Ce qui est posé, en revanche, ce sont trois de ses croisements *(voir [README.md](README.md#chaque-classe-a-un-jeu-de-cartes-par-couleur))* : Guerrier + blanc donne **le défenseur**, + noir **le chevalier noir**, + rouge **le berserker**.
