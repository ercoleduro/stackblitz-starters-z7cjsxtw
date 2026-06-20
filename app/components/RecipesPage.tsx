'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon, MagnifyingGlassIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { useBakeryStore } from '../store';
import { Recipe, RecipeCategoryBook } from '../types';
import { formatNumber } from '../utils/calculations';
import { LievitatiRecipeModal, LievitatiRecipeDetailView } from './shared/LievitatiRecipeEditor';
import { SimpleRecipeModal, SimpleRecipeDetailView } from './shared/SimpleRecipeEditor';
import { TopBar } from './TopBar';

export function RecipesPage() {
  const {
    activeBook,
    recipes,
    activeRecipeId,
    setActiveRecipeId,
    addRecipe,
    updateRecipe,
    deleteRecipe,
  } = useBakeryStore();
  const [showModal, setShowModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [search, setSearch] = useState('');

  const bookRecipes = recipes[activeBook] || [];
  const activeRecipe = bookRecipes.find((r) => r.id === activeRecipeId);

  const filteredRecipes = bookRecipes.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveLievitati = (data: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingRecipe) {
      updateRecipe(editingRecipe.id, data);
    } else {
      addRecipe('lievitati', data);
    }
    setEditingRecipe(null);
  };

  const handleSaveSimple = (data: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingRecipe) {
      updateRecipe(editingRecipe.id, data);
    } else {
      addRecipe(activeBook, data);
    }
    setEditingRecipe(null);
  };

  // Show recipe detail view if a recipe is selected
  if (activeRecipe) {
    if (activeBook === 'lievitati') {
      return (
        <LievitatiRecipeDetailView
          recipe={activeRecipe}
          onClose={() => setActiveRecipeId(null)}
          onSave={(updated) => updateRecipe(updated.id, updated)}
          onDelete={() => {
            deleteRecipe(activeRecipe.id);
            setActiveRecipeId(null);
          }}
        />
      );
    } else {
      return (
        <SimpleRecipeDetailView
          recipe={activeRecipe}
          onClose={() => setActiveRecipeId(null)}
          onSave={(updated) => updateRecipe(updated.id, updated)}
          onDelete={() => {
            deleteRecipe(activeRecipe.id);
            setActiveRecipeId(null);
          }}
        />
      );
    }
  }

  // Main recipes list view
  return (
    <div className="min-h-screen pt-14">
      <TopBar
        onNewRecipe={() => {
          setEditingRecipe(null);
          setShowModal(true);
        }}
        showNewButton={true}
      />

      <div className="p-4">
        {/* Search */}
        <div className="search-bar mb-4">
          <MagnifyingGlassIcon className="w-5 h-5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca ricetta..."
            className="input w-full"
          />
        </div>

        {/* Recipe List */}
        {filteredRecipes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="empty-state pt-20"
          >
            <BookOpenIcon className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg font-medium">
              {search ? 'Nessun risultato' : 'Nessuna ricetta'}
            </p>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              Tocca il pulsante + per crearne una nuova
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {filteredRecipes.map((recipe, index) => (
              <motion.button
                key={recipe.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setActiveRecipeId(recipe.id)}
                className="card p-4 w-full text-left"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold" style={{ color: 'var(--text)' }}>
                      {recipe.title}
                    </h3>
                    <span className="badge badge-primary mt-1">{recipe.category}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      {recipe.ingredients.length} ingredienti
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {formatNumber(recipe.ingredients.reduce((sum, i) => sum + i.quantity, 0))} g
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Recipe Modal */}
      <AnimatePresence>
        {showModal && (
          activeBook === 'lievitati' ? (
            <LievitatiRecipeModal
              recipe={editingRecipe}
              onClose={() => {
                setShowModal(false);
                setEditingRecipe(null);
              }}
              onSave={handleSaveLievitati}
            />
          ) : (
            <SimpleRecipeModal
              bookType={activeBook}
              recipe={editingRecipe}
              onClose={() => {
                setShowModal(false);
                setEditingRecipe(null);
              }}
              onSave={handleSaveSimple}
            />
          )
        )}
      </AnimatePresence>
    </div>
  );
}
