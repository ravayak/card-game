# `npm run check-cards`

Lit les fichiers de cartes, les juge avec les réglages de `packages/rules/default.json`, et **liste tout ce qui ne va pas**, une ligne par problème.

```bash
npm run check-cards
```

## Sommaire

- [Ce qu'elle lit](#ce-quelle-lit)
- [Ce qu'elle affiche](#ce-quelle-affiche)
- [Ce qu'elle vérifie](#ce-quelle-vérifie)
- [Pourquoi vérifier les cartes avant de jouer](#pourquoi-vérifier-les-cartes-avant-de-jouer)
- [Tous les messages d'erreur](#tous-les-messages-derreur)

## Ce qu'elle lit

Sans argument, elle lit **les cinq fichiers** de `packages/cards/` : les cartes communes, et les cartes du Chasseur, du Mage, du Prêtre et du Druide. Les trois derniers fichiers sont **incomplets** : ils ne contiennent que les cartes que le moteur sait déjà jouer.

On peut aussi lui donner les fichiers à lire, autant qu'on veut. Pour n'en vérifier qu'un :

```bash
npm run check-cards -- packages/cards/hunter.json
```

## Ce qu'elle affiche

Quand tout va bien, un bloc par fichier :

```
packages/cards/generic.json
check-cards — no problem in 17 cards

packages/cards/hunter.json
check-cards — no problem in 6 cards

packages/cards/mage.json
check-cards — no problem in 7 cards

packages/cards/priest.json
check-cards — no problem in 1 card

packages/cards/druid.json
check-cards — no problem in 7 cards
```

*(Sortie du 2026-10-21.)*

Quand un fichier a des problèmes, elle en écrit un par ligne, avec le nom de la carte, et **sort en code 1**. Voici un fichier de trois cartes fautives :

```
check-cards — 4 problems in 3 cards

  archer        no such key: portee
  archer        its coverage has no range
  ghost-summon  it summons, and prints no unit
  watchtower    it costs 0: a card costs 1 to 10
```

L'archer a deux problèmes pour une seule faute : la clé `portee` est inconnue, donc la clé `range` manque.

**Elle liste tous les problèmes, pas seulement le premier.** Celui qui écrit des cartes veut tout corriger en une fois, et non découvrir les fautes une par une.

## Ce qu'elle vérifie

Deux choses différentes.

- **La forme du fichier.** Une clé inconnue (`portee` au lieu de `range`), une clé obligatoire absente, une valeur du mauvais type, un mot qui n'est pas dans sa liste. **Rien d'autre ne le vérifie** : TypeScript ne signale une clé en trop que dans un objet écrit dans le code, jamais dans un fichier de données importé.
- **Les valeurs.** Un coût hors de l'échelle de 1 à 10, une couleur absente des réglages, une portée au-dessus du plafond quand les réglages en fixent un, un effet qui renvoie à un choix inexistant, une carte qui invoque sans dire quelle unité…

Elle ne vérifie pas qu'une carte est **équilibrée**. Aucun programme ne sait le faire : il faut `Docs/cartes-communes.md` et de vraies parties.

## Pourquoi vérifier les cartes avant de jouer

Le moteur refuse aussi ces cartes, mais **seulement au moment où on les joue**. Il s'arrête alors net, et la partie est perdue. Cette commande trouve les mêmes fautes avant qu'on commence à jouer.

Un test le vérifie phrase par phrase : `packages/engine/src/match/caught-first.test.ts`. Pour chaque phrase avec laquelle le moteur peut s'arrêter devant une carte, il joue une carte qui la provoque, et vérifie que `check-cards` l'aurait refusée avant. Les quelques phrases que le validateur ne peut pas prévoir sont déclarées dans ce test, chacune avec sa raison.

## Tous les messages d'erreur

Ce message ne vient pas d'une ligne de commande mais du contenu d'un fichier. Il est vérifié par `scripts/documented-errors.test.ts`, comme les tableaux des autres commandes.

| Quand | Ce qu'elle dit |
|---|---|
| un fichier de cartes n'est pas du JSON — le plus souvent parce qu'il contient un commentaire | cards.json is not JSON — a comment in a .json file is the usual reason |

Un commentaire est accepté par `tsc` dans un `.json`, mais refusé par Node. ⚠️ Aujourd'hui, la commande imprime cette phrase **suivie de la pile des appels** : elle n'attrape pas l'erreur comme le fait `show-board`.
