'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { useBakeryStore } from '../store';
import { Ingredient, NutritionInfo } from '../types';
import { TopBar } from './TopBar';
import { formatNumber } from '../utils/calculations';

function NutritionInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: number | undefined;
  onChange: (val: number | undefined) => void;
  placeholder?: string;
}) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '') {
      onChange(undefined);
    } else {
      const num = parseFloat(val);
      if (!isNaN(num) && num >= 0) {
        onChange(num);
      }
    }
  };

  return (
    <div>
      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
        {label}
      </label>
      <input
        type="number"
        step="0.1"
        min="0"
        value={value ?? ''}
        onChange={handleChange}
        placeholder={placeholder}
        className="input w-full text-sm py-2"
      />
    </div>
  );
}

function IngredientModal({
  ingredient,
  onClose,
  onSave,
}: {
  ingredient?: Ingredient | null;
  onClose: () => void;
  onSave: (data: Omit<Ingredient, 'id' | 'createdAt' | 'updatedAt'>) => void;
}) {
  const [name, setName] = useState(ingredient?.name || '');
  const [description, setDescription] = useState(ingredient?.description || '');
  const [nutrition, setNutrition] = useState<NutritionInfo>(ingredient?.nutrition || {});
  const [showNutrition, setShowNutrition] = useState(!!ingredient?.nutrition);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      nutrition: showNutrition ? nutrition : undefined,
    });
    onClose();
  };

  const updateNutrition = (key: keyof NutritionInfo, value: number | undefined) => {
    setNutrition((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="modal-content overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
              {ingredient ? 'Modifica Ingrediente' : 'Nuovo Ingrediente'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100"
              style={{ background: 'var(--accent)' }}
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Nome *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Es. Farina Tipo 1"
                className="input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Descrizione
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Breve descrizione"
                className="input w-full"
              />
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <button
                onClick={() => setShowNutrition(!showNutrition)}
                className="w-full flex items-center justify-between py-2"
              >
                <span className="font-medium" style={{ color: 'var(--text)' }}>
                  Valori Nutrizionali (per 100g)
                </span>
                {showNutrition ? (
                  <ChevronUpIcon className="w-5 h-5" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5" />
                )}
              </button>

              <AnimatePresence>
                {showNutrition && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-2 gap-3 pt-3">
                      <NutritionInput
                        label="Calorie (kcal)"
                        value={nutrition.kcal}
                        onChange={(v) => updateNutrition('kcal', v)}
                        placeholder="0"
                      />
                      <NutritionInput
                        label="Carboidrati (g)"
                        value={nutrition.carbs}
                        onChange={(v) => updateNutrition('carbs', v)}
                        placeholder="0"
                      />
                      <NutritionInput
                        label="di cui Zuccheri (g)"
                        value={nutrition.sugars}
                        onChange={(v) => updateNutrition('sugars', v)}
                        placeholder="0"
                      />
                      <NutritionInput
                        label="Proteine (g)"
                        value={nutrition.proteins}
                        onChange={(v) => updateNutrition('proteins', v)}
                        placeholder="0"
                      />
                      <NutritionInput
                        label="Grassi (g)"
                        value={nutrition.fats}
                        onChange={(v) => updateNutrition('fats', v)}
                        placeholder="0"
                      />
                      <NutritionInput
                        label="di cui Saturi (g)"
                        value={nutrition.saturates}
                        onChange={(v) => updateNutrition('saturates', v)}
                        placeholder="0"
                      />
                      <NutritionInput
                        label="Fibre (g)"
                        value={nutrition.fiber}
                        onChange={(v) => updateNutrition('fiber', v)}
                        placeholder="0"
                      />
                      <NutritionInput
                        label="Sale (g)"
                        value={nutrition.salt}
                        onChange={(v) => updateNutrition('salt', v)}
                        placeholder="0"
                      />
                    </div>
                    <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
                      Tutti i campi sono opzionali
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex gap-3 mt-6 sticky bottom-0 pt-4" style={{ background: 'var(--surface)' }}>
            <button onClick={onClose} className="btn btn-secondary flex-1">
              Annulla
            </button>
            <button
              onClick={handleSave}
              className="btn btn-primary flex-1"
              disabled={!name.trim()}
            >
              Salva
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function PantryPage() {
  const { ingredients, addIngredient, updateIngredient, deleteIngredient } = useBakeryStore();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filteredIngredients = ingredients.filter(
    (ing) =>
      ing.name.toLowerCase().includes(search.toLowerCase()) ||
      ing.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = (data: Omit<Ingredient, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingIngredient) {
      updateIngredient(editingIngredient.id, data);
    } else {
      addIngredient(data);
    }
    setEditingIngredient(null);
  };

  return (
    <div className="min-h-screen pt-14">
      <TopBar showNewButton={false} />

      <div className="p-4">
        <p className="text-center text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
          Dispensa globale condivisa tra tutti i ricettari
        </p>

        <div className="search-bar mb-4">
          <MagnifyingGlassIcon className="w-5 h-5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca ingrediente..."
            className="input w-full"
          />
        </div>

        <AnimatePresence>
          {filteredIngredients.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="empty-state"
            >
              <span className="text-4xl mb-4 opacity-50"></span>
              <p className="text-lg font-medium">
                {search ? 'Nessun risultato' : 'Nessun ingrediente'}
              </p>
              <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                {search
                  ? 'Prova con una ricerca diversa'
                  : 'Tocca il pulsante + per aggiungere'}
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {filteredIngredients.map((ingredient, index) => (
                <motion.div
                  key={ingredient.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="card p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold" style={{ color: 'var(--text)' }}>
                        {ingredient.name}
                      </h3>
                      {ingredient.description && (
                        <p className="text-sm mt-1" style={{ color: 'var(--text-light)' }}>
                          {ingredient.description}
                        </p>
                      )}
                      {ingredient.nutrition && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {ingredient.nutrition.kcal && (
                            <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'var(--accent)' }}>
                              {ingredient.nutrition.kcal} kcal
                            </span>
                          )}
                          {ingredient.nutrition.proteins && (
                            <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'var(--accent)' }}>
                              P: {ingredient.nutrition.proteins}g
                            </span>
                          )}
                          {ingredient.nutrition.carbs && (
                            <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'var(--accent)' }}>
                              C: {ingredient.nutrition.carbs}g
                            </span>
                          )}
                          {ingredient.nutrition.fats && (
                            <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'var(--accent)' }}>
                              F: {ingredient.nutrition.fats}g
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingIngredient(ingredient);
                          setShowModal(true);
                        }}
                        className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        style={{ background: 'var(--accent)' }}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(ingredient.id)}
                        className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                        style={{ background: 'rgba(211, 47, 47, 0.1)' }}
                      >
                        <TrashIcon className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {deleteConfirm === ingredient.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 pt-3 border-t"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                          Eliminare {ingredient.name}?
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="btn btn-secondary text-sm py-2 px-4 flex-1"
                          >
                            Annulla
                          </button>
                          <button
                            onClick={() => {
                              deleteIngredient(ingredient.id);
                              setDeleteConfirm(null);
                            }}
                            className="btn btn-danger text-sm py-2 px-4 flex-1"
                          >
                            Elimina
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={() => {
          setEditingIngredient(null);
          setShowModal(true);
        }}
        className="fab"
      >
        <PlusIcon className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {showModal && (
          <IngredientModal
            ingredient={editingIngredient}
            onClose={() => {
              setShowModal(false);
              setEditingIngredient(null);
            }}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
