# `npm run typecheck:engine`

Vérifie que le **moteur** — le code des règles du jeu, dans `packages/engine` — pourra tourner partout : dans le navigateur, sur un serveur, dans les tests.

Pour ça, le moteur n'a pas le droit d'écrire dans le terminal, de lire un fichier ou de toucher à une page web : chacune de ces choses n'existe qu'à un seul de ces endroits. La commande vérifie les types du moteur en faisant comme si aucune d'elles n'existait. Si le moteur s'en sert quelque part, elle échoue.

```bash
npm run typecheck:engine
```

## Sommaire

- [Ce qu'elle protège](#ce-quelle-protège)
- [Afficher quelque chose depuis le moteur](#afficher-quelque-chose-depuis-le-moteur)

## Ce qu'elle protège

Le moteur ne doit dépendre de rien ([ADR-02](../architecture.md)). Pour ce compilateur, `console`, `document`, `process` et `fs` n'existent pas. Un `console.log(...)` écrit dans `packages/engine` fait donc échouer la commande :

```
error TS2584: Cannot find name 'console'.
```

[`npm run typecheck`](typecheck.md) ne dirait rien dans ce cas. **C'est cette commande-ci qui empêche le moteur de dépendre de Node.**

## Afficher quelque chose depuis le moteur

Le moteur **renvoie** du texte, il ne l'affiche jamais. C'est à l'écran de jeu, ou à une commande de `scripts/`, de décider quoi en faire.

Pour déboguer, on ajoute dans `packages/engine/src/board/text.ts` une fonction qui renvoie une chaîne, et on l'affiche depuis un fichier de `scripts/`.
