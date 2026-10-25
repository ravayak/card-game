# `npm run typecheck:web` — vérifier les types de l'application seule

```bash
npm run typecheck:web
```

Passe TypeScript sur `apps/web`, et sur rien d'autre.

## Pourquoi elle existe à côté de `npm run typecheck`

**L'application ne se vérifie pas avec les mêmes réglages que le reste du dépôt.** Elle voit le navigateur (`dom`) et le JSX ; le moteur et les scripts ne voient ni l'un ni l'autre, et c'est voulu — c'est tout le sujet de [`typecheck-engine.md`](typecheck-engine.md). Deux mondes, deux fichiers de réglages, donc deux passes.

`npm run typecheck` lance les deux à la suite : c'est elle qu'on utilise normalement. Celle-ci sert quand on travaille dans l'application et qu'on veut une réponse en deux secondes au lieu de dix.

## Elle n'assouplit rien

`apps/web/tsconfig.json` **hérite de `tsconfig.base.json` sans rien désactiver** : l'application est vérifiée exactement aussi sévèrement que le moteur et les scripts. Elle ajoute seulement ce dont elle a besoin en plus — le navigateur (`dom`) et le JSX.

*(La première version de cette story avait assoupli quatre options — `noUnusedLocals`, `noUnusedParameters`, `exactOptionalPropertyTypes` et `verbatimModuleSyntax` — en supposant que les fichiers du modèle Supabase ne les respectaient pas. **C'était faux, et mesuré comme tel à la relecture** : les quatre rétablies, `npm run build` et `npm run typecheck:web` passent sans une erreur. Elles sont donc toutes revenues.)*
