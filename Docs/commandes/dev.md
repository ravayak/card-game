# `npm run dev` — lancer le site en local

```bash
npm run dev
```

Lance l'application Next.js sur **`http://localhost:3000`**. Chaque fichier enregistré recharge la page toute seule ; on laisse la commande tourner dans un terminal et on travaille à côté.

Pour l'arrêter : `Ctrl-C`.

## Sur un autre port

```bash
npm run dev-3001
```

La même chose, sur **`http://localhost:3001`**. Elle sert quand le port 3000 est pris par un autre projet qui tourne à côté, et qu'on veut savoir d'avance où le site va s'ouvrir.

⚠️ **Elle n'est pas nécessaire pour éviter une collision** : `npm run dev` prend le port suivant tout seul quand le 3000 est occupé, et l'annonce. Ce que `dev-3001` ajoute, c'est que le port est **le même à chaque fois** — une adresse qu'on peut mettre en favori.

Pour un autre port encore, rien à ajouter au dépôt :

```bash
PORT=3002 npm run dev
```

### ⚠️ Pourquoi un script, et pas une option

```bash
npm run dev -- -p 3001   # ❌ ne marche pas
```

Il y a **deux `npm` en série** : le script de la racine est lui-même `npm run dev --workspace @card/web`. L'option traverse le premier, et c'est le **second** qui la lit — il prend `-p` pour une de ses propres options et passe `3001` à `next` comme nom de dossier :

```
Invalid project directory provided, no such directory: …/apps/web/3001
```

Le script, lui, pose le `--` au bon étage. *(Écrit le 2026-11-13, après s'être fait prendre.)*

## Ce qu'on voit aujourd'hui *(story 4.1)*

Une page volontairement moche : le plateau **en texte**, la liste des pièces, un bouton, et le numéro de version du jeu. Le vrai plateau — en volume, avec Babylon.js — est la story 4.4.

Au premier tour, le bouton n'est pas *« end turn »* mais une rangée de couleurs : un tour s'ouvre en devant une couleur à ses cristaux, et **rien d'autre ne passe** tant qu'elle n'est pas donnée. La page ne connaît pas cette règle — elle lit la phase que le moteur annonce et propose ce qui va avec.

## D'où vient le numéro de version

Du champ `"version"` du `package.json` **de la racine**, lu au démarrage par `apps/web/next.config.ts` et posé dans `NEXT_PUBLIC_GAME_VERSION`. Il n'est écrit nulle part ailleurs — voir [`.claude/rules/version-bump.md`](../../.claude/rules/version-bump.md).

## ⚠️ Il faut la pile Supabase en marche

```bash
supabase start      # la première fois, elle télécharge ses images Docker
npm run dev
```

**Pourquoi, alors que le jeu n'a pas de comptes.** L'application vient du modèle `with-supabase`, et ce modèle vérifie la session **à chaque requête**, dans `apps/web/proxy.ts`. Sans pile qui réponde, chaque chargement attend que la connexion échoue, et le terminal se remplit de :

```
[TypeError: fetch failed] { [cause]: Error: connect ECONNREFUSED 127.0.0.1:54321 }
```

*(Constaté le 2026-10-25, et c'est ce qui a fait monter la pile dans ce dépôt.)*

### Les clés

`supabase start` les imprime à la fin ; `supabase status` les réaffiche. On les met dans **`apps/web/.env.local`**, qui n'est pas commité :

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<la clé « PUBLISHABLE_KEY » de supabase status>
```

⚠️ **Ne pas inventer ces valeurs.** Une URL qui ne répond pas est **pire** que pas de variable du tout : sans variables, le modèle saute la vérification et la page s'affiche tout de suite ; avec une mauvaise URL, il essaie et attend.

### Arrêter la pile

```bash
supabase stop
```

Elle garde ses données. `supabase stop --no-backup` repart de zéro.

⚠️ **Elle prend les ports 54321 à 54324.** Une autre pile Supabase locale — celle d'ENRProCalc, par exemple — ne peut pas tourner en même temps.

## Les erreurs

| Ce qu'on tape | Ce que la commande répond |
|---|---|
| `npm run dev` avec le port 3000 déjà pris | Next prend le port suivant tout seul et l'annonce : `- Local: http://localhost:3001` |
| `npm run dev` sans `supabase start` | la page s'affiche, mais **lentement**, et le terminal répète `ECONNREFUSED 127.0.0.1:54321` à chaque requête |
| `supabase start` avec une autre pile déjà en marche | `port 54321 is already in use` — il faut arrêter l'autre |
