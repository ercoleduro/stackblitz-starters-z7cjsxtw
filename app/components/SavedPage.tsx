'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BookmarkIcon, TrashIcon, ArrowDownOnSquareIcon } from '@heroicons/react/24/outline';
import { useBakeryStore } from '../store';
import { RECIPE_BOOKS } from '../types';
import { formatNumber } from '../utils/calculations';
import { TopBar } from './TopBar';

export function SavedPage() {
  const { savedRecipes, unsaveRecipe, recipes, setActiveRecipeId, setActiveBook } = useBakeryStore();

  const handleLoadRecipe = (recipeId: string, bookType: string) => {
    setActiveBook(bookType as 'lievitati' | 'antipasti' | 'primi' | 'secondi' | 'contorni' | 'dolci' | 'panini' | 'semilavorati' | 'fit');
    setActiveRecipeId(recipeId);
  };

  // Check which recipes are still available
  const availableSaved = savedRecipes.filter((saved) => {
    const bookRecipes = recipes[saved.bookType] || [];
    return bookRecipes.some((r) => r.id === saved.id);
  });

  return (
    <div className="min-h-screen pt-14">
      <TopBar showNewButton={false} />

      <div className="p-4">
        {savedRecipes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="empty-state pt-20"
          >
            <BookmarkIcon className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg font-medium">Nessuna ricetta salvata</p>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              Salva le tue ricette preferite per trovarle qui
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {savedRecipes.map((recipe, index) => {
              const bookRecipes = recipes[recipe.bookType] || [];
              const isAvailable = bookRecipes.some((r) => r.id === recipe.id);
              const bookInfo = RECIPE_BOOKS.find((b) => b.id === recipe.bookType);

              return (
                <motion.div
                  key={recipe.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="card p-4"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => isAvailable && handleLoadRecipe(recipe.id, recipe.bookType)}
                    >
                      <h3 className="font-semibold" style={{ color: 'var(--text)' }}>
                        {recipe.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="badge badge-primary">{recipe.category}</span>
                        {bookInfo && (
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {bookInfo.icon} {bookInfo.name}
                          </span>
                        )}
                      </div>
                      <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                        {recipe.ingredients.length} ingredienti
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {isAvailable ? (
                        <button
                          onClick={() => handleLoadRecipe(recipe.id, recipe.bookType)}
                          className="p-2 rounded-lg"
                          style={{ background: 'var(--accent)' }}
                          title="Carica ricetta"
                        >
                          <ArrowDownOnSquareIcon className="w-5 h-5" />
                        </button>
                      ) : (
                        <span className="text-xs py-2 px-2 rounded" style={{ background: 'rgba(255, 152, 0, 0.1)', color: 'var(--warning)' }}>
                          Non disponibile
                        </span>
                      )}
                      <button
                        onClick={() => unsaveRecipe(recipe.id)}
                        className="p-2 rounded-lg"
                        style={{ background: 'rgba(211, 47, 47, 0.1)' }}
                        title="Rimuovi dai preferiti"
                      >
                        <TrashIcon className="w-5 h-5 text-red-500" />
                      </button>
                    </div>
                  </div>

                  {!isAvailable && (
                    <p className="text-xs mt-2" style={{ color: 'var(--warning)' }}>
                      Questa ricetta è stata eliminata
                    </p>
                  )}

                  {/* Recipe preview */}
                  {isAvailable && (
                    <div className="mt-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                      <div className="flex flex-wrap gap-2">
                        {recipe.ingredients.slice(0, 4).map((ing, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-1 rounded-full"
                            style={{ background: 'var(--accent)', color: 'var(--text-light)' }}
                          >
                            {ing.ingredientName}
                          </span>
                        ))}
                        {recipe.ingredients.length > 4 && (
                          <span
                            className="text-xs px-2 py-1 rounded-full"
                            style={{ background: 'var(--border)', color: 'var(--text-muted)' }}
                          >
                            +{recipe.ingredients.length - 4} altri
                          </span>
                        )}
                      </div>
                      <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                        {formatNumber(recipe.ingredients.reduce((sum, i) => sum + i.quantity, 0))} g totale
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
