# Le Voleur — *contourner* · *hors MVP, esquisse*

> Une classe a **un trait** et **un pouvoir**, et ce sont deux choses différentes — voir [README.md](README.md#️-un-héros-a-deux-choses-et-il-ne-faut-jamais-les-confondre).

## Son trait — **il échange sa case avec une unité amie voisine**

Au lieu d'avancer d'une case vide, il **prend la place d'un de ses propres minions**, et le minion prend la sienne.

**Ses propres troupes ne le mettent donc jamais en cage.** Un héros ordinaire entouré de ses quatre piquiers est coincé ; lui passe au travers. **Seules les cases contrôlées l'enferment.**

| | |
|---|---|
| **Ce qu'il coûte** | **son pas**, comme tout le monde |
| **Sa limite** | **jamais sur une case contrôlée** — l'échange ne traverse rien, il échange |
| **Codé ?** | **oui** — `swapsWithFriend` |

## Son pouvoir — **il empoisonne**

*(Tranché par l'utilisateur le 2026-10-15.)*

Il empoisonne **une** créature. Elle **meurt au tour d'après** — à son prochain tour à lui — et **le poison perce l'armure** : les jetons ne la sauvent pas.

| | |
|---|---|
| **Ce qu'il coûte** | **une activation**, comme un pas |
| **Combien de cibles** | **une seule** |
| **Quand ça tue** | **à son prochain tour**, pas tout de suite |
| **L'armure** | **percée** — le poison l'ignore, la pièce meurt quel que soit son nombre de jetons |
| **Sa portée** | **ses 8 voisines** *(tranché le 2026-10-15)* |
| **Ce qu'il tient** | **ces 8 cases** — un héros tient exactement ce que son pouvoir atteint |
| **Codé ?** | **oui**, story 3.18 — le changement `dies` tue à sa date, et l'armure n'y peut rien. Le Voleur était le dernier des six à ne tenir aucune case ; il tient maintenant ses huit voisines. ⚠️ **Tuer le Voleur n'annule pas le poison** : la ligne est posée et datée, elle ne retient pas qui l'a posée |

> **Pourquoi le délai est une bonne chose.** Tuer tout de suite serait plus simple, et moins intéressant. Le délai donne à l'adversaire **un tour** : il ne peut pas sauver la pièce, mais il peut s'en servir une dernière fois, ou la faire mourir utilement. C'est une mort qu'on **voit venir** — l'invariant d'anticipation du PRD §7.4, dit en une mécanique.
>
> **Et percer l'armure est ce qui le rend unique.** Tout le reste du jeu passe par les jetons : un coup en retire un, et il faut autant de coups que de jetons. Le Voleur, lui, **contourne** — ce qui est exactement son verbe.

> ### ⏳ Ce qu'il demande au moteur, et que le moteur n'a pas
>
> | Ce qu'il faut | Ce que le moteur en dit |
> |---|---|
> | un changement **qui dure** et porte une date | **il sait** — `hold { change, on, turns }` |
> | ce changement **tue** la pièce à sa date | **il ne sait pas.** Un modificateur qui s'en va ne fait rien ; aucun ne tue |
> | la mort **ignore l'armure** | **il sait** — `kill` ne regarde pas les jetons, seul un **coup** les lit |
>
> C'est le seul des six pouvoirs qui demande une mécanique neuve plutôt qu'une portée.

> ### ✅ Oui, il peut empoisonner un héros
>
> *(Tranché par l'utilisateur le 2026-10-15, avec les cinq autres : « je veux que chaque héros puisse se tuer en prenant le risque de jouer sa pièce ».)*
>
> Un héros empoisonné meurt au tour d'après : l'armure ne le sauve pas, fuir ne le sauve pas. **Mais il faut d'abord l'atteindre**, et le Voleur n'atteint qu'à **une case** — or tout héros ferme les cases autour de lui. Comme le [Guerrier](warrior.md), il doit entrer là où l'autre tient.
>
> ⚠️ **Et contrairement au Guerrier, il n'a pas la charge.** Son trait l'échange avec un ami, **jamais sur une case tenue**. Il lui faut donc que le héros d'en face ait une emprise trouée — un [Chasseur](hunter.md), qui ne tient que 4 cases en ligne. **C'est la question d'équilibre à surveiller pour lui.**

---

## Ses cartes

**Aucune.** Le Voleur est **hors MVP** : ses couleurs ne sont pas décidées, et aucun de ses croisements n'est écrit.

Deux sorts sont esquissés, sans prix ni couleur :

| Sort | Effet esquissé |
|---|---|
| **Substitution** | échange deux pièces à portée 3 |
| **Ordre** | force un minion ennemi à se déplacer d'une case |
