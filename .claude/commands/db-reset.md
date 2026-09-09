# Supabase Database Reset

Reset la base de données Supabase locale, régénère les types TypeScript et les copie vers le projet frontend.

## Instructions

Exécute les commandes suivantes dans l'ordre :

1. **Reset de la base de données**
   ```bash
   npx supabase db reset
   ```

2. **Fix Realtime subscription constraint (CLI v2.77.0 bug)**
   The CLI init schema creates a 4-column unique constraint on `realtime.subscription` but Realtime v2.73.2 uses ON CONFLICT with 3 columns. This must be run after every reset.
   ```bash
   docker exec supabase_db_test-backend psql -h 127.0.0.1 -U supabase_admin -d postgres -c "CREATE UNIQUE INDEX IF NOT EXISTS subscription_subscription_id_entity_filters_key ON realtime.subscription (subscription_id, entity, filters);"
   ```

3. **Génération des types TypeScript**
   ```bash
   npx supabase gen types typescript --local > database.types.ts
   ```

Attends la fin de chaque étape avant de passer à la suivante. Le reset de la base peut prendre du temps car il applique toutes les migrations.
