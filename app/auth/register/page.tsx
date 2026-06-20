'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { EnvelopeIcon, LockClosedIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { Ingredient, Preferment, Recipe, HistorySession } from '../../types';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [migrationStatus, setMigrationStatus] = useState<string | null>(null);

  const { signUp } = useAuth();
  const router = useRouter();

  const migrateLocalStorageData = async (userId: string) => {
    setMigrating(true);
    setMigrationStatus('Verificando dati locali...');

    try {
      // Check if user already migrated
      const { data: migrationRecord } = await supabase
        .from('user_migration_status')
        .select('has_migrated')
        .eq('user_id', userId)
        .maybeSingle();

      if (migrationRecord?.has_migrated) {
        setMigrationStatus('Dati giá migrati in precedenza.');
        setMigrating(false);
        return;
      }

      // Read localStorage data
      const storedData = localStorage.getItem('bakery-storage');
      if (!storedData) {
        setMigrationStatus('Nessun dato locale da migrare.');
        // Mark as migrated even if no data
        await supabase.from('user_migration_status').upsert({
          user_id: userId,
          has_migrated: true,
          migrated_at: new Date().toISOString(),
        });
        setMigrating(false);
        return;
      }

      const parsed = JSON.parse(storedData);
      const state = parsed?.state;

      if (!state) {
        setMigrationStatus('Nessun dato valido da migrare.');
        setMigrating(false);
        return;
      }

      setMigrationStatus('Migrando ingredienti...');
      // Migrate ingredients
      if (state.ingredients && Array.isArray(state.ingredients) && state.ingredients.length > 0) {
        const ingredientsToInsert = state.ingredients.map((ing: Ingredient) => ({
          user_id: userId,
          name: ing.name,
          description: ing.description,
          nutrition: ing.nutrition || null,
          created_at: new Date(ing.createdAt).toISOString(),
          updated_at: new Date(ing.updatedAt).toISOString(),
        }));
        await supabase.from('ingredients').insert(ingredientsToInsert);
      }

      setMigrationStatus('Migrando prefermenti...');
      // Migrate preferments
      if (state.preferments && Array.isArray(state.preferments) && state.preferments.length > 0) {
        const prefermentsToInsert = state.preferments.map((pref: Preferment) => ({
          user_id: userId,
          name: pref.name,
          ingredients: pref.ingredients,
          notes: pref.notes,
          created_at: new Date(pref.createdAt).toISOString(),
          updated_at: new Date(pref.updatedAt).toISOString(),
        }));
        await supabase.from('preferments').insert(prefermentsToInsert);
      }

      setMigrationStatus('Migrando ricette...');
      // Migrate recipes from all books
      const allRecipes: Recipe[] = [];
      if (state.recipes && typeof state.recipes === 'object') {
        Object.entries(state.recipes).forEach(([bookType, recipes]) => {
          if (Array.isArray(recipes)) {
            allRecipes.push(...recipes);
          }
        });
      }

      if (allRecipes.length > 0) {
        const recipesToInsert = allRecipes.map((recipe: Recipe) => ({
          id: recipe.id,
          user_id: userId,
          title: recipe.title,
          category: recipe.category,
          book_type: recipe.bookType,
          ingredients: recipe.ingredients,
          instructions: recipe.instructions || '',
          notes: recipe.notes,
          preferment_id: recipe.prefermentId,
          preferment_percentage: recipe.prefermentPercentage,
          photos: recipe.photos,
          steps: recipe.steps,
          created_at: new Date(recipe.createdAt).toISOString(),
          updated_at: new Date(recipe.updatedAt).toISOString(),
        }));
        await supabase.from('recipes').insert(recipesToInsert);
      }

      setMigrationStatus('Migrando cronologia...');
      // Migrate history sessions
      if (state.history && Array.isArray(state.history) && state.history.length > 0) {
        const historyToInsert = state.history.map((session: HistorySession) => ({
          id: session.id,
          user_id: userId,
          date: session.date,
          book_type: session.bookType,
          recipe_id: session.recipeId,
          recipe_snapshot: session.recipeSnapshot,
          preferment_snapshot: session.prefermentSnapshot,
          preferment_percentage: session.prefermentPercentage,
          final_ingredients: session.finalIngredients,
          yeast_params: session.yeastParams,
          nutrition_snapshot: session.nutritionSnapshot,
          notes: session.notes,
          production_notes: session.productionNotes,
          steps_progress: session.stepsProgress,
          photos: session.photos,
          start_time: session.startTime,
          end_time: session.endTime,
          is_completed: session.isCompleted,
          created_at: new Date(session.createdAt).toISOString(),
          updated_at: new Date(session.updatedAt).toISOString(),
        }));
        await supabase.from('history_sessions').insert(historyToInsert);
      }

      setMigrationStatus('Migrando ricette salvate...');
      // Migrate saved recipes (links)
      if (state.savedRecipes && Array.isArray(state.savedRecipes) && state.savedRecipes.length > 0) {
        const savedToInsert = state.savedRecipes.map((recipe: Recipe) => ({
          user_id: userId,
          recipe_id: recipe.id,
        }));
        await supabase.from('saved_recipes').insert(savedToInsert);
      }

      // Mark as migrated
      await supabase.from('user_migration_status').upsert({
        user_id: userId,
        has_migrated: true,
        migrated_at: new Date().toISOString(),
      });

      setMigrationStatus('Migrazione completata con successo!');

      // Clear localStorage after successful migration
      setTimeout(() => {
        localStorage.removeItem('bakery-storage');
        setMigrationStatus('Dati locali rimossi dopo migrazione.');
      }, 1000);

    } catch (err) {
      console.error('Migration error:', err);
      setMigrationStatus('Errore durante la migrazione. Contatta il supporto.');
    }
    setMigrating(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Le password non coincidono');
      return;
    }

    if (password.length < 6) {
      setError('La password deve avere almeno 6 caratteri');
      return;
    }

    setLoading(true);

    const { data, error } = await signUp(email, password);

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // If signup successful, migrate localStorage data
    if (data.user) {
      await migrateLocalStorageData(data.user.id);
      router.push('/');
    } else {
      // User needs to confirm email
      setError('Registrazione completata! Verifica la tua email per accedere.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--background)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="card p-8">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <span className="text-5xl">🍞</span>
            <h1 className="text-2xl font-bold mt-4" style={{ color: 'var(--text)' }}>
              Crea un Account
            </h1>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              Registrati per salvare le tue ricette nel cloud
            </p>
          </div>

          {/* Migration notice */}
          <div className="mb-6 p-3 rounded-lg text-sm" style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}>
            <p className="font-medium">I tuoi dati locali verranno migrati automaticamente!</p>
            <p className="mt-1">Le ricette salvate nel browser saranno trasferite al tuo nuovo account.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Email
              </label>
              <div className="relative">
                <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="la-tua-email@esempio.com"
                  required
                  className="input w-full pl-10"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Password (minimo 6 caratteri)
              </label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Scegli una password sicura"
                  required
                  minLength={6}
                  className="input w-full pl-10 pr-10"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                  ) : (
                    <EyeIcon className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Conferma Password
              </label>
              <div className="relative">
                <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ripeti la password"
                  required
                  className="input w-full pl-10"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 rounded-lg text-sm"
                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#DC2626' }}
              >
                {error}
              </motion.div>
            )}

            {/* Migration Status */}
            {migrationStatus && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 rounded-lg text-sm"
                style={{ background: 'var(--accent)', color: 'var(--text)' }}
              >
                {migrationStatus}
              </motion.div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || migrating}
              className="btn btn-primary w-full py-3"
            >
              {loading || migrating ? 'Registrazione in corso...' : 'Registrati'}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 pt-6 text-center" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Hai giá un account?{' '}
              <Link href="/auth/login" className="font-medium hover:underline" style={{ color: 'var(--primary)' }}>
                Accedi
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
