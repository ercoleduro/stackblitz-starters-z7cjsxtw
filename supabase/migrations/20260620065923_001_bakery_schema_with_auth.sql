/*
# Bakery App Schema with User Authentication

## Overview
This migration creates the complete database schema for the Bakery app with multi-user support.
Each user will only see and manage their own data thanks to Row Level Security (RLS).

## Tables Created

1. **ingredients** - Global pantry ingredients
   - id (uuid, primary key)
   - user_id (uuid, references auth.users, NOT NULL DEFAULT auth.uid())
   - name (text, not null)
   - description (text, nullable)
   - nutrition (jsonb, nullable) - stores kcal, carbs, proteins, etc.
   - created_at (timestamptz)
   - updated_at (timestamptz)

2. **preferments** - preferment recipes (biga, poolish, etc.)
   - id (uuid, primary key)
   - user_id (uuid, references auth.users, NOT NULL DEFAULT auth.uid())
   - name (text, not null)
   - ingredients (jsonb, not null) - array of RecipeIngredient objects
   - notes (text, nullable)
   - created_at (timestamptz)
   - updated_at (timestamptz)

3. **recipes** - All recipes across all books
   - id (uuid, primary key)
   - user_id (uuid, references auth.users, NOT NULL DEFAULT auth.uid())
   - title (text, not null)
   - category (text, not null)
   - book_type (text, not null)
   - ingredients (jsonb, not null) - array of RecipeIngredient objects
   - instructions (text, not null)
   - notes (text, nullable)
   - preferment_id (uuid, nullable)
   - preferment_percentage (integer, nullable)
   - photos (jsonb, nullable) - array of base64 strings
   - steps (jsonb, nullable) - array of RecipeStep objects
   - created_at (timestamptz)
   - updated_at (timestamptz)

4. **history_sessions** - Cooking/baking session history
   - id (uuid, primary key)
   - user_id (uuid, references auth.users, NOT NULL DEFAULT auth.uid())
   - date (bigint, not null)
   - book_type (text, not null)
   - recipe_id (uuid, not null)
   - recipe_snapshot (jsonb, not null) - full recipe copy
   - preferment_snapshot (jsonb, nullable)
   - preferment_percentage (integer, nullable)
   - final_ingredients (jsonb, not null)
   - yeast_params (jsonb, nullable)
   - nutrition_snapshot (jsonb, nullable)
   - notes (text, nullable)
   - production_notes (text, nullable)
   - steps_progress (jsonb, not null)
   - photos (jsonb, not null)
   - start_time (bigint, nullable)
   - end_time (bigint, nullable)
   - is_completed (boolean, default false)
   - created_at (timestamptz)
   - updated_at (timestamptz)

5. **saved_recipes** - User's saved/favorite recipes (links to recipes)
   - id (uuid, primary key)
   - user_id (uuid, references auth.users, NOT NULL DEFAULT auth.uid())
   - recipe_id (uuid, not null)
   - created_at (timestamptz)

## Security
- RLS enabled on ALL tables
- Each table has 4 policies: SELECT, INSERT, UPDATE, DELETE
- All policies restrict access to authenticated users only
- All policies check: auth.uid() = user_id
- user_id columns have DEFAULT auth.uid() for automatic population on insert

## Important Notes
1. Email confirmation is DISABLED for seamless signup flow
2. All timestamps use timestamptz for proper timezone handling
3. JSONB columns store complex nested data (ingredients, steps, nutrition)
4. CASCADE deletes ensure data integrity when users are deleted
5. Indexes on user_id for performant queries
*/

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. INGREDIENTS TABLE (Global Pantry)
CREATE TABLE IF NOT EXISTS ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  nutrition jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ingredients_user_id ON ingredients(user_id);

ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_ingredients" ON ingredients;
CREATE POLICY "select_own_ingredients" ON ingredients FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_ingredients" ON ingredients;
CREATE POLICY "insert_own_ingredients" ON ingredients FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_ingredients" ON ingredients;
CREATE POLICY "update_own_ingredients" ON ingredients FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_ingredients" ON ingredients;
CREATE POLICY "delete_own_ingredients" ON ingredients FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 2. PREFERMENTS TABLE
CREATE TABLE IF NOT EXISTS preferments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  ingredients jsonb NOT NULL DEFAULT '[]',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_preferments_user_id ON preferments(user_id);

ALTER TABLE preferments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_preferments" ON preferments;
CREATE POLICY "select_own_preferments" ON preferments FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_preferments" ON preferments;
CREATE POLICY "insert_own_preferments" ON preferments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_preferments" ON preferments;
CREATE POLICY "update_own_preferments" ON preferments FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_preferments" ON preferments;
CREATE POLICY "delete_own_preferments" ON preferments FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 3. RECIPES TABLE
CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL,
  book_type text NOT NULL,
  ingredients jsonb NOT NULL DEFAULT '[]',
  instructions text NOT NULL DEFAULT '',
  notes text,
  preferment_id uuid,
  preferment_percentage integer,
  photos jsonb,
  steps jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recipes_user_id ON recipes(user_id);
CREATE INDEX IF NOT EXISTS idx_recipes_book_type ON recipes(book_type);

ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_recipes" ON recipes;
CREATE POLICY "select_own_recipes" ON recipes FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_recipes" ON recipes;
CREATE POLICY "insert_own_recipes" ON recipes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_recipes" ON recipes;
CREATE POLICY "update_own_recipes" ON recipes FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_recipes" ON recipes;
CREATE POLICY "delete_own_recipes" ON recipes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 4. HISTORY_SESSIONS TABLE
CREATE TABLE IF NOT EXISTS history_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  date bigint NOT NULL,
  book_type text NOT NULL,
  recipe_id uuid NOT NULL,
  recipe_snapshot jsonb NOT NULL,
  preferment_snapshot jsonb,
  preferment_percentage integer,
  final_ingredients jsonb NOT NULL DEFAULT '[]',
  yeast_params jsonb,
  nutrition_snapshot jsonb,
  notes text,
  production_notes text,
  steps_progress jsonb NOT NULL DEFAULT '[]',
  photos jsonb NOT NULL DEFAULT '[]',
  start_time bigint,
  end_time bigint,
  is_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_history_sessions_user_id ON history_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_history_sessions_recipe_id ON history_sessions(recipe_id);

ALTER TABLE history_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_history" ON history_sessions;
CREATE POLICY "select_own_history" ON history_sessions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_history" ON history_sessions;
CREATE POLICY "insert_own_history" ON history_sessions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_history" ON history_sessions;
CREATE POLICY "update_own_history" ON history_sessions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_history" ON history_sessions;
CREATE POLICY "delete_own_history" ON history_sessions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 5. SAVED_RECIPES TABLE (junction table for favorites)
CREATE TABLE IF NOT EXISTS saved_recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  recipe_id uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, recipe_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_recipes_user_id ON saved_recipes(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_recipes_recipe_id ON saved_recipes(recipe_id);

ALTER TABLE saved_recipes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_saved" ON saved_recipes;
CREATE POLICY "select_own_saved" ON saved_recipes FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_saved" ON saved_recipes;
CREATE POLICY "insert_own_saved" ON saved_recipes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_saved" ON saved_recipes;
CREATE POLICY "delete_own_saved" ON saved_recipes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 6. USER_MIGRATION_STATUS TABLE (tracks if user migrated localStorage data)
CREATE TABLE IF NOT EXISTS user_migration_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  has_migrated boolean NOT NULL DEFAULT false,
  migrated_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_migration_status_user_id ON user_migration_status(user_id);

ALTER TABLE user_migration_status ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_migration" ON user_migration_status;
CREATE POLICY "select_own_migration" ON user_migration_status FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_migration" ON user_migration_status;
CREATE POLICY "insert_own_migration" ON user_migration_status FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_migration" ON user_migration_status;
CREATE POLICY "update_own_migration" ON user_migration_status FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Function to automatically create migration status for new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_migration_status (user_id, has_migrated)
  VALUES (NEW.id, false);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create migration status on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();