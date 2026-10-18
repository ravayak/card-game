# Le Mage — *il change les pièces de place, la sienne comprise* · **PROPOSITION**

> Une classe a **un trait** et **un pouvoir**, et ce sont deux choses différentes — voir [README.md](README.md#️-un-héros-a-deux-choses-et-il-ne-faut-jamais-les-confondre).

## Son trait — **il se téléporte jusqu'à 2 cases**

*(Tranché par l'utilisateur le 2026-10-15. Il **remplace** l'ancien trait — « il traverse ses propres murs » — qui est retiré.)*

**Tout le monde marche d'une case. Lui ne marche pas : il se téléporte**, jusqu'à **2 cases**, dans n'importe quelle direction. Rien de ce qui est entre les deux ne le concerne — il n'y passe pas, il y arrive.

| | |
|---|---|
| **Ce qu'il coûte** | **son pas** — une activation, comme le déplacement de n'importe qui. Il ne marche pas en plus : **c'est sa façon de se déplacer** |
| **Jusqu'où** | **2 cases** |
| **Où il peut arriver** | une case **libre**, et **non tenue** par l'adversaire — la règle de tout le monde, un héros ne finit jamais son pas sur une case tenue |
| **Codé ?** | **oui**, story 3.17 — `stepsUpTo: 2` et `groundNeverHolds`. *(Le saut n'a pas de crochet à lui : un pas de héros est de la pure géométrie, où rien n'est en chemin par construction.)* Mesuré : encerclé par ses huit propres corps, il a **16 sorties** là où tout autre héros en a zéro, et il sort d'un marais en **un** tour contre trois |

> ### Pourquoi 2 et pas 3 — c'est le mat qui tranche
>
> *(Mesuré le 2026-10-15.)*
>
> **Le mat, c'est fermer les cases où le héros peut fuir.** Un héros qui se téléporte en a beaucoup plus que les autres :
>
> ```
>                      au centre      au bord      dans un coin
> marche d'1 case          8             5             3
> téléporte à 2           24            14             8
> téléporte à 3           48            27            15
> ```
>
> **À 3, il est pratiquement immatable** : il faudrait fermer 48 cases sur 64. **À 2, l'arc du jeu tient encore** — on ne le coince pas au centre, on l'**accule**, et dans un coin il retombe à 8 cases de fuite, ce qu'un héros ordinaire a en plein champ. Il vit la même partie que les autres, avec un tour d'avance.

> ### ⛔ Et ça tue sa propre carte, le Clignotement
>
> **`Clignotement`, 4 bleu** : *« ton héros se téléporte sur une case libre et non contrôlée à 3 cases »*. Le trait fait la même chose, **gratuitement**, et la carte n'offre qu'une case de plus.
>
> Personne ne paiera quatre cristaux bleus pour ça. ⏳ **La carte doit changer ou disparaître**, et c'est une décision à part. La piste la plus simple : elle devient ce que le trait **ne sait pas faire** — se poser sur une case **tenue**, ce qu'aucun héros ne peut sauf le Guerrier qui charge.

> ### ⛔ Et ça casse le calcul du mat, qui est le cœur du moteur
>
> `escapesOf` lit **les huit voisines du héros**, point. Un Mage qui se téléporte serait donc déclaré **mat alors qu'il peut partir** — un faux résultat sur la condition de victoire, pas un réglage.
>
> ⏳ **Les cases de fuite devront demander « où ce héros peut-il aller ? »** au lieu de regarder ses voisines. C'est le morceau de moteur le plus sensible du projet, et c'est ce trait qui l'ouvre.

> **Ce que le retrait de l'ancien trait entraîne** *(le 2026-10-15)* : plus personne ne traverse un sol muré. Le **Mur de force** coupe le plateau pour tout le monde, son lanceur compris — ce qui le rend plus dangereux à poser, et c'est cohérent avec une carte qui ne dure que deux prises de main. ⚠️ Mais le Mage, lui, **s'en moque** : il se téléporte par-dessus.

## Son pouvoir — **il lance un projectile magique**

Un sort de base, le coup ordinaire du Mage. Ce n'est pas lui qui porte sa force : **le Mage n'est pas là pour frapper, il est là pour déplacer les pièces.**

| | |
|---|---|
| **Ce qu'il coûte** | **une activation**, comme un pas |
| **Sa forme** | **une étoile de portée 2 — 16 cases** *(tranché le 2026-10-15)* |
| **Ce qu'il tient** | **ces 16 cases** — un héros tient exactement ce que son pouvoir atteint |

⚠️ **Il n'a rien à viser, et c'est ce qui le sépare du [Chasseur](hunter.md).** Le Chasseur tire **loin dans une seule direction** et paie une activation pour tourner ; le Mage touche **partout, moins loin**, et ne tourne jamais.
| **Codé ?** | **oui**, story 3.13 — une étoile de 2, seize cases |

---

## Ses cartes

Ses sorts se rangent en **quatre croisements** *(attribués le 2026-10-01)*.

### Mage blanc — il arrête ce qui vient

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Mur de force** `force-wall` | 2 blanc | Une case vide adjacente à une de tes unités devient **infranchissable et opaque** pendant **deux prises de main** — ton tour et celui d'en face *(ACTÉ le 2026-09-26 : « 2 tours » se lit ainsi, et pas « deux tours pleins », qui en ferait quatre)* : personne n'y entre, aucun rayon ne la traverse. ⚠️ **Plus personne ne le traverse, son lanceur compris** *(le 2026-10-15 : l'ancien trait du Mage est retiré)* — mais le Mage **se téléporte par-dessus**. **Le mur peut être rasé avant sa date** *(3.9)* — et alors **ce qu'il recouvrait est de nouveau là, tout de suite** *(ACTÉ le 2026-10-09)* : posé sur une colline puis rasé, la colline revient au moment où le mur est détruit, et le changement qui devait la rendre s'en va avec le mur. **Le mur recouvre le terrain, il ne le détruit pas** *(ACTÉ le 2026-09-27)* : une carte qui ne dure pas ne doit pas effacer un élément permanent du plateau |
| **Chaînes de givre** `frost-chains` | 2 blanc | Une unité ennemie est **endormie** jusqu'au prochain tour adverse : elle ne peut pas être activée **et elle ne contrôle plus aucune case** *(ACTÉ le 2026-10-03 — la carte gardait son contrôle depuis le 2026-09-27, ce n'était pas l'intention)*. Sur le **héros** adverse, c'est une carte de mat : un héros endormi et en échec ne peut pas partir |

### Mage bleu — il n'est jamais là où on le frappe

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Dissipation** `dispel` | 1 bleu | Annule le contrôle d'une unité ennemie jusqu'à la fin de ton tour *(passée de 2 à 1 le 2026-10-03 : les Chaînes de givre font ça **et** endorment, pour 2)* |
| **Permutation** `swap` | 3 bleu | Échange les positions de **deux de tes unités**, n'importe où sur le plateau |
| **Clignotement** `blink` | 4 bleu | Ton héros se téléporte sur une case **libre et non contrôlée** à 3 cases. ⛔ **Condamnée le 2026-10-15** : le trait du Mage fait la même chose gratuitement. Elle reste en données tant que le trait n'est pas codé, et le **Double** ci-dessous la remplacera |
| **Foudre** `bolt` | 3 bleu | Tue une unité à portée 4, **sans ligne de vue** |

> ### ⏳ Le Double — la carte qui remplace le Clignotement
>
> *(Imaginée par l'utilisateur le 2026-10-15. **Elle n'est pas écrite en JSON et ne peut pas l'être** — voir ce qu'elle exige, plus bas.)*
>
> **Le héros se dédouble.** Une seconde pièce apparaît, identique à lui, **pour le reste de la partie**. Elle tient les mêmes cases que lui et menace comme lui.
>
> **Ce n'est pas un second héros** : la tuer ne fait rien perdre.
>
> **Les deux pièces sont posées sur le plateau et l'adversaire les voit** — rien n'est invisible. Ce qu'il ne sait pas, c'est **laquelle des deux est le vrai héros**. Et il ne le saura qu'en en frappant une.
>
> ```
> il VOIT       deux pièces identiques, en c4 et en f6
> il ignore     laquelle des deux est le héros
> ```
>
> | | |
> |---|---|
> | **Ce qu'elle donne** | deux pièces à l'image du héros, **jusqu'à la fin de la partie** |
> | **Ce qu'on perd en la tuant** | **rien** — le leurre n'est pas un héros |
> | **Comment l'adversaire la perce** | **en frappant.** Un coup, et il sait. C'est le contre, et il coûte une activation |
> | **Son prix** | ⏳ **à trancher** |
>
> **Pourquoi elle est forte, en une phrase** : pour mater, il faut fermer les cases de fuite **du vrai** héros. Qui ne sait pas lequel c'est doit les fermer **deux fois**.
>
> #### ⛔ Ce qu'elle exige, et que le projet n'a pas
>
> | Ce qu'il faut | État |
> |---|---|
> | **Une pièce qui ment sur ce qu'elle est** | rien de tel n'existe |
> | **Une position qui n'est pas la même pour les deux camps** | c'est le sujet de la story [3.14](../../implementation-artifacts/STORY-3.14-les-objets-caches.md), où **rien n'est tranché** |
> | **Le PRD §3.1 dit le contraire** : tout ce qui est sur le plateau est vu des deux camps | il faudrait une **exception écrite**, pas un glissement |
>
> ⚠️ **Le moteur, lui, n'a presque rien à apprendre** : il sait lequel est le vrai, il calcule la vérité, et le mat reste juste. **C'est l'écran qui doit mentir** — et c'est exactement ce que la 3.14 décrit comme son vrai coût : *« la notation, le rejeu et les commandes, pas la règle »*.
>
> **Donc cette carte attend la 3.14**, et la 3.14 attend une décision : veut-on de l'information cachée dans ce jeu ?

> **La Foudre est bleue pour l'instant** *(ACTÉ le 2026-10-02)*. Le **Mage rouge** aura ses propres sorts de feu — mur de flammes, boule de feu — et on ne veut pas lui donner un troisième sort de dégâts par-dessus. Le bleu la prend : frapper à travers les murs, c'est tuer de là où l'on ne peut pas être touché.

### Mage noir — l'alchimiste · *idée notée le 2026-10-03*

**Il élève des hordes et les lâche.** L'image est **Saroumane** du *Seigneur des anneaux* : on ne combat pas soi-même, on fabrique une armée dans ses caves et on la déverse.

*Aucune carte encore.* Ce qui est posé, c'est le genre du croisement **Mage × noir** — comme Prêtre noir donne le nécromancien.

Il fabriquera des corps en nombre, comme le Druide vert, et **ce n'est pas un problème** : deux classes ont le droit d'exploiter la même mécanique *(tranché le 2026-10-03)*. Ce qui les sépare est l'ADR-17 — aucune **carte** partagée — pas l'interdiction d'un thème.

### Mage rouge — il brûle ce qui le gêne

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Incendie** `wildfire` | 1 rouge | Détruit **un bois** à portée 4. Ne touche ni une montagne, ni un marais, ni une forteresse |

*Reste à écrire : le mur de flammes, la boule de feu.*

> **C'est la première carte rouge du jeu** *(3.16, le 2026-10-12)*, et elle fait entrer la couleur dans les réglages. Le rouge était nommé dans les documents depuis le début et tenu hors de `rules.colors` par une condition écrite le 2026-10-04 : *une couleur dont aucune carte ne se sert ne fait rien*. L'Incendie la remplit.
>
> **Et brûler est le verbe du rouge** — PRD §9, *« Rouge — brûler : détruire, et c'est tout »*. Elle avait d'abord été proposée en blanc pour éviter d'ouvrir la couleur ; l'utilisateur l'a écartée en une phrase le 2026-10-12.

---

## Notes de conception

- **Clignotement** est bordé comme l'exige l'invariant n°1 : distance plafonnée, case d'arrivée libre et non contrôlée. On le contre en **couvrant son anneau d'arrivée**. À 4 cristaux pour une seule case de fuite, il ne se joue pas deux fois par partie sans y consacrer son économie.
- **Mur de force** doit être posé **adjacent à une de tes unités** : le mur a donc « marché » jusque-là, il ne surgit pas de nulle part.
- **Chaînes de givre** est la carte à surveiller du kit, et elle fait deux choses : elle prive l'adversaire de l'unité qui portait son plan, **et elle ouvre le passage** — l'unité endormie ne tient plus rien. Dans un jeu à une activation par tour, endormir la bonne pièce vaut presque un tour.
