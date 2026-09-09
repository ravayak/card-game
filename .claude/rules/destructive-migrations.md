# Migrations destructives — demander avant d'écrire

> ⚠️ **Quand cette règle s'applique.** À partir de l'**Epic 5**, dès que la base porte des données réelles. Aujourd'hui il n'y a ni base ni production : la règle est là pour le jour où il y en aura une.
> Les exemples et l'incident cités viennent du projet **ENRProCalc** : cas réels, conservés comme preuve. Les chemins mentionnés n'existent pas dans ce dépôt.

La prod n'est **plus vide**. Toute migration qui modifie ou efface des données existantes peut détruire du contenu utilisateur **irréversiblement**. Cette règle complète ``supabase.md`` et la mémoire `feedback_new_migrations_in_prod`.

## Définition : opération destructive

Toute opération dans une migration qui **modifie ou supprime des données existantes** :

- `UPDATE` sur des rows déjà créées par l'application (pas créées par la migration elle-même)
- `DELETE` / `TRUNCATE`
- `DROP COLUMN` / `DROP TABLE`
- `ALTER COLUMN` qui change un type incompatible (texte → enum sans cast safe, etc.)
- `ALTER COLUMN ... DROP NOT NULL` ou inverse quand des données existent
- `RENAME` quand on a déjà des usages distribués (front, fonctions PG, autres migrations)
- Suppression d'un trigger qui maintenait une invariant sur les données
- Reset de colonnes jsonb à `NULL` ou à des valeurs partielles

Les opérations **NON destructives** :
- `CREATE TABLE` / `CREATE INDEX` (sans contraintes qui pourraient échouer sur des rows existantes)
- `ADD COLUMN ... DEFAULT ... NOT NULL` (les rows existantes héritent du DEFAULT, pas de perte)
- `CREATE OR REPLACE FUNCTION` / `CREATE OR REPLACE TRIGGER`
- Backfill **enrichissant** (= ajoute des sous-clés / colonnes manquantes sans écraser les valeurs existantes)

## Règle

**Avant d'écrire toute opération destructive dans une migration, présenter explicitement à l'utilisateur :**

1. **Qu'est-ce qui change** : quelle table / colonne, quelle structure avant / après.
2. **Les alternatives non destructives** : il y en a presque toujours au moins une (fallback front, backfill enrichi qui préserve, conserver l'ancien et ajouter le nouveau, etc.).
3. **L'impact concret** sur les données existantes (rows touchées, données perdues, comment c'était utilisé).
4. **Recommander** un choix mais laisser trancher l'utilisateur.

Ne **jamais** prendre la décision unilatéralement « pour simplifier » ou « pour partir de zéro propre ». La prod n'est pas un terrain de jeu local.

## Cas typiques

### Changement de structure jsonb

Quand une migration étend ou modifie la structure d'une colonne jsonb existante, **NE PAS** reset à NULL ou à une valeur partielle. Toujours :

- **A.** Laisser tel quel et gérer le fallback côté front (typer tous les nouveaux champs comme `?: T | undefined`).
- **B.** Backfill enrichi : itérer sur les rows existantes et y ajouter les sous-clés manquantes avec leurs valeurs par défaut, **sans** écraser ce qui existe.
- **C.** Si on doit vraiment vider, **présenter ce choix explicitement** avec ce qui sera perdu.

### Rename de colonne / table

Une migration `ALTER ... RENAME` non committée peut être réécrite en place (cf. `feedback_new_migrations_in_prod`). Mais si la column / table est déjà en prod, **on ne renomme pas** : on ADD COLUMN nouveau nom, on backfill, on DROP COLUMN ancien à terme — ou on garde l'ancien nom.

### Drop d'un trigger qui maintenait des données

Avant de `DROP TRIGGER` qui maintenait une cohérence (par exemple un trigger de snapshot), **demander** :
- Les données qu'il maintenait restent-elles utiles ?
- Faut-il migrer la responsabilité ailleurs (RPC, autre trigger) ?
- Faut-il backfill ou laisser les rows existantes en l'état ?

## Pourquoi

L'incident `20260606170000` : j'ai écrit `UPDATE public.installation SET simulation_inputs_snapshot = NULL WHERE simulation_inputs_snapshot IS NOT NULL;` pour « partir propre » lors d'un changement de structure jsonb. Le user a push en prod. Toutes les rows backfillées par la migration Phase 4 précédente ont été effacées. Aucune validation explicite n'avait été demandée. Trois alternatives non destructives existaient (fallback front, backfill enrichi, conserver). Ce n'est jamais à l'agent de prendre ce choix tout seul.

## Checklist avant chaque migration

- [ ] La migration contient-elle une opération destructive (cf. liste ci-dessus) ?
- [ ] Si oui, ai-je présenté à l'utilisateur les alternatives + l'impact + ma recommandation ?
- [ ] Ai-je reçu son OK explicite sur la destruction des données concernées ?
- [ ] Si la destruction est confirmée, ai-je documenté **dans la migration** ce qui est détruit et pourquoi (commentaire SQL en tête de fichier) ?
