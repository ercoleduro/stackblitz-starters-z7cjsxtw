'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBakeryStore, RecipesByBook } from './store';
import { useAuth } from './contexts/AuthContext';
import { BottomNav } from './components/BottomNav';
import { Sidebar } from './components/Sidebar';
import { PantryPage } from './components/PantryPage';
import { PrefermentsPage } from './components/PrefermentsPage';
import { RecipesPage } from './components/RecipesPage';
import { HistoryPage } from './components/HistoryPage';
import { SavedPage } from './components/SavedPage';
import {
  fetchIngredients,
  fetchPreferments,
  fetchRecipes,
  fetchSavedRecipes,
  fetchHistory,
} from './lib/dataSync';

export default function Home() {
  const { activeTab, activeBook, loadData } = useBakeryStore();
  const { user } = useAuth();

  // iOS viewport height fix
  useEffect(() => {
    const setVH = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    setVH();
    window.addEventListener('resize', setVH);
    return () => window.removeEventListener('resize', setVH);
  }, []);

  // Register service worker for PWA
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      });
    }
  }, []);

  // Apply theme class based on active book
  useEffect(() => {
    document.documentElement.setAttribute('data-book', activeBook);
  }, [activeBook]);

  // Load data from Supabase when user is authenticated
  useEffect(() => {
    if (!user) return;

    const loadFromSupabase = async () => {
      try {
        const [ingredients, preferments, recipes, savedRecipes, history] = await Promise.all([
          fetchIngredients(),
          fetchPreferments(),
          fetchRecipes(),
          fetchSavedRecipes(),
          fetchHistory(),
        ]);

        const emptyRecipes: RecipesByBook = {
          lievitati: [],
          antipasti: [],
          primi: [],
          secondi: [],
          contorni: [],
          dolci: [],
          panini: [],
          semilavorati: [],
          fit: [],
        };

        loadData({
          ingredients,
          preferments,
          recipes: { ...emptyRecipes, ...recipes },
          savedRecipes,
          history,
        });
      } catch (error) {
        console.error('Error loading data from Supabase:', error);
      }
    };

    loadFromSupabase();
  }, [user, loadData]);

  return (
    <main
      className="min-h-screen safe-area-top"
      style={{
        background: 'var(--background)',
        minHeight: 'calc(var(--vh, 1vh) * 100)',
      }}
    >
      {/* Sidebar overlay and drawer */}
      <Sidebar />

      {/* Main content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeTab}-${activeBook}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="pb-20"
        >
          {activeTab === 'pantry' && <PantryPage />}
          {activeTab === 'preferments' && activeBook === 'lievitati' && <PrefermentsPage />}
          {activeTab === 'recipes' && <RecipesPage />}
          {activeTab === 'history' && <HistoryPage />}
          {activeTab === 'saved' && <SavedPage />}
        </motion.div>
      </AnimatePresence>

      <BottomNav />
    </main>
  );
}
