# EPIC-02 — Les règles de partie

## Statut : ✅ **DONE** — le 2026-09-22

**Les huit stories sont terminées et relues.** 802 tests, couverture **100 %** *(1116 instructions · 680 branches · 194 fonctions · 1004 lignes, sur `packages/` et `scripts/`)*, les deux vérifications de types vertes, le moteur toujours sans une seule dépendance. Une partie se joue de bout en bout par `play(match, action)` : l'installation avec l'enchère d'initiative et le mulligan, le tour avec ses cristaux et sa pioche, le déplacement et l'attaque, les crochets du Voleur et du Guerrier, la sanction et le mat lus à la fin de chaque tour, la pendule à zéro et la nulle par inaction ; et tous les chiffres viennent de `packages/rules/default.json`.

**Le critère de fin, honnêtement.** Il disait : *« la partie type du PRD §11 se rejoue en test, du déploiement au mat au tour 12 »*.

| Le critère | Ce qu'il en est |
|---|---|
| **Le déploiement du §11** | rejoué *(2.4 : `setup`, l'enchère, la main de départ)* |
| **Le tour 12, le mat** | rejoué à l'octet près *(2.6 : `end-of-turn.test.ts`, et la commande `play` dans `board-views.test.ts`)* |
| **Les tours 1 à 11** | **pas rejoués, et ils ne peuvent pas l'être ici** : le tour 6 demande le Clignotement, une carte. Les cartes sont l'Epic 3, qui **hérite de ce critère** |
| un héros en échec qui a une issue et ne la prend pas **meurt à la fin de son tour** | tenu *(2.6, la sanction — d'où que vienne l'échec, PRD §4.6)* |
| un héros sans aucune issue est **mat à la fin du tour adverse** et ne joue pas | tenu *(2.6)* |
| **§5.2** — mat pour tout héros, **pas pour le Voleur** | tenu *(2.5 : le Voleur échange sa place avec sa garde en h6 ; 2.6 : les cinq autres classes sont matées)* |

**Deux choses trouvées en la fermant** : la mesure de couverture ne regardait que `packages/*/src/`, si bien qu'un paquet de données passait à côté — corrigé à la relecture de la 2.8, et ça a découvert un vrai trou *(l'armure qu'une carte imprime n'était posée que par la commande en sous-processus)* · et le critère de fin ci-dessus, qui demandait la partie du §11 de bout en bout, ne peut pas être tenu sans les cartes : il passe à l'Epic 3.

**Ce qui a été tranché en chemin**, et que l'epic ne prévoyait pas : personne ne bouge en tuant, une unité ne se déplace qu'une fois par tour, un minion met le héros en échec sans le tuer *(2.3)* · le déploiement est caché, l'initiative s'enchérit en cristaux gris gardés, 18 pour commencer *(2.4)* · la pendule et la nulle à 50 tours remplacent la limite de tours et la victoire aux points *(2.7)* · le camp est un réglage, le plateau ne l'est pas, l'accélération des cristaux viendra des cartes *(2.8)*.

## Objectif

Faire tourner une partie complète : deux joueurs, chacun son tour, jusqu'au mat. Toujours sans interface.

## Ce qui est dedans

- L'état d'une partie et le **journal des événements** : une action entre, des événements sortent, un nouvel état est produit. Rien n'est modifié sur place.
- Le tour : **tu gagnes un cristal et tu choisis sa couleur**, puis **tes cristaux dépensés redeviennent disponibles** — deux choses distinctes, et au plafond de 10 les cristaux reviennent sans qu'on en gagne ni qu'on en consacre — pioche, avertissement si le héros est en échec, **2 activations libres**, fin de tour.
- Le déplacement (en points) et l'attaque (**une activation, une cible, une mort**).
- L'**installation** avant la partie — un stock de cristaux gris, perdu ensuite — et les cartes gardées en main.
- Les **crochets de classe** : les traits de héros branchés comme des crochets, sans `if` dans le moteur — deux à la 2.5, le Voleur et le Guerrier ; les autres viendront avec ce qu'ils touchent *(le mur du Mage, la poussée du Chasseur : leurs cartes, Epic 3)*.
- **Le mat et la sanction** : les deux moments — à la fin du tour de l'attaquant on **lit la position** *(en échec, aucune case de fuite → mat)*, à la fin du tour du défenseur on sanctionne l'échec qu'il n'a pas résolu. *(Corrigé le 2026-09-12 : cette ligne disait « la recherche de résolutions ». Il n'y a pas de recherche — au tour de l'attaquant le défenseur est passif, voir l'ADR-11 réécrit.)*
- La fin de partie — **mat, mort du héros, abandon** *(`Docs/PRD.md` §4.6)* — et, depuis le 2026-09-21, **la pendule à zéro** *(le moteur en reçoit le verdict)* et **la nulle par inaction** *(50 tours pleins sans attaque, comme aux échecs)*. *(Cette ligne disait « la limite de tours » : abandonnée avec la victoire aux points.)*
- La **configuration injectée** : tous les chiffres réglables, rien en dur.

## Ce qui n'y est pas

Les cartes (Epic 3, hors les cartes factices nécessaires aux tests) · l'interface · le réseau · les **objets de case** (cristal à ramasser, piège), qui viendront avec leur conception.

## Ce dont elle dépend

L'Epic 1 terminée. Décisions : ADR-02, 04, 11, 14, **17**.

## Comment on sait que c'est fini

La partie type du [PRD §11](../../Docs/PRD.md) se rejoue en test, du déploiement au mat au tour 12, et le moteur produit le même résultat. Et : un héros en échec qui a une issue et ne la prend pas meurt en fin de son tour ; un héros sans aucune issue est déclaré mat à la fin du tour adverse et ne joue pas.

**Plus un critère hérité de l'Epic 1** *(déplacé le 2026-09-12)* : la position du [PRD §5.2](../../Docs/PRD.md) — héros en h5, ses gardes en g5 et h6, l'ennemi en h1, f6 et f3 — est un **mat pour tout héros**, et **pas pour le Voleur**, à qui il reste h6 parce qu'il échange sa place avec sa garde. C'est le crochet de classe de la story 2.5. L'Epic 1 ne pouvait pas le prouver : elle ne connaît aucune classe.

## Stories

- **2.1** — L'état de partie, les actions, le journal d'événements
- **2.2** — Le tour : cristaux, consécration, pioche, activations
- **2.3** — Déplacement et attaque
- **2.4** — Le déploiement, l'enchère d'initiative et la main de départ
- **2.5** — Les crochets de classe
- **2.6** — Le mat, et la sanction en fin de tour
- **2.7** — La fin de partie
- **2.8** — La configuration injectée
