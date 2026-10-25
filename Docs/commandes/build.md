# `npm run build` — fabriquer la version de production

```bash
npm run build
```

Compile l'application Next.js telle qu'elle sera servie en ligne. La commande affiche, page par page, celles qui sont fabriquées à l'avance et celles qui seront calculées à la demande.

## Elle vérifie aussi les types

`next build` lance TypeScript sur toute l'application avant de compiler. **Un build qui passe est donc aussi un `typecheck:web` qui passe** — mais l'inverse n'est pas vrai : le build vérifie des choses de plus, comme les images et les routes.

## Quand la lancer

**Avant de proposer qu'une story de l'epic 4 soit terminée.** Les tests ne compilent pas l'application : une page peut être verte aux tests et refuser de se construire.

## Les erreurs

| Ce qu'on tape | Ce que la commande répond |
|---|---|
| `npm run build` avec une faute de type dans une page | le chemin du fichier, la ligne, et `Failed to type check.` |
