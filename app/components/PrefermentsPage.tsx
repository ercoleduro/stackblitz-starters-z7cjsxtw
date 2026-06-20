'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon,
  BeakerIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useBakeryStore } from '../store';
import { Preferment, RecipeIngredient } from '../types';
import { generateId, formatNumber } from '../utils/calculations';
import { IngredientsList } from './shared/BaseRecipeForm';

function PrefermentModal({
  preferment,
  onClose,
  onSave,
}: {
  preferment?: Preferment | null;
  onClose: () => void;
  onSave: (data: Omit<Preferment, 'id' | 'createdAt' | 'updatedAt'>) => void;
}) {
  const [name, setName] = useState(preferment?.name || '');
  const [notes, setNotes] = useState(preferment?.notes || '');
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>(
    preferment?.ingredients || []
  );

  const addIngredient = () => {
    setIngredients([
      ...ingredients,
      {
        ingredientId: '',
        ingredientName: '',
        sourceType: 'pantry',
        quantity: 0,
        unit: 'g',
        includeInWeight: true,
      },
    ]);
  };

  const updateIngredient = (index: number, ing: RecipeIngredient) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = ing;
    setIngredients(newIngredients);
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      ingredients,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const totalWeight = ingredients
    .filter((i) => i.includeInWeight)
    .reduce((sum, i) => sum + i.quantity, 0);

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
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
              {preferment ? 'Modifica Prefermento' : 'Nuovo Prefermento'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full"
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
                placeholder="Es. Lievito Madre, Biga, Poolish..."
                className="input w-full"
              />
            </div>

            <IngredientsList
              ingredients={ingredients}
              onUpdate={updateIngredient}
              onAdd={addIngredient}
              onRemove={removeIngredient}
            />

            {ingredients.length > 0 && (
              <div className="card p-3 flex justify-between items-center">
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Peso Totale
                </span>
                <span className="font-bold">{formatNumber(totalWeight)} g</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Note
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Note aggiuntive..."
                rows={2}
                className="input w-full resize-none"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6 sticky bottom-0 bg-surface pt-4">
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

function SavedPrefermentCard({
  preferment,
  onEdit,
  onDelete,
}: {
  preferment: Preferment;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const totalWeight = preferment.ingredients
    .filter((i) => i.includeInWeight)
    .reduce((sum, i) => sum + i.quantity, 0);

  return (
    <motion.div layout className="card p-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: 'var(--accent)' }}
          >
            <BeakerIcon className="w-5 h-5" style={{ color: 'var(--secondary)' }} />
          </div>
          <div className="text-left">
            <h3 className="font-semibold" style={{ color: 'var(--text)' }}>
              {preferment.name}
            </h3>
            <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {preferment.ingredients.length} ingredienti - {formatNumber(totalWeight)} g
            </span>
          </div>
        </div>
        {expanded ? (
          <ChevronUpIcon className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
        ) : (
          <ChevronDownIcon className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="space-y-2 mb-4">
              {preferment.ingredients.map((ing, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center py-2 border-b last:border-0"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <span className="font-medium">{ing.ingredientName}</span>
                  <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {formatNumber(ing.quantity)} {ing.unit}
                  </span>
                </div>
              ))}
            </div>

            {preferment.notes && (
              <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                {preferment.notes}
              </p>
            )}

            <div className="flex gap-2">
              <button onClick={onEdit} className="btn btn-secondary flex-1 text-sm py-2">
                <PencilIcon className="w-4 h-4" /> Modifica
              </button>
              <button onClick={onDelete} className="btn btn-danger flex-1 text-sm py-2">
                <TrashIcon className="w-4 h-4" /> Elimina
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function PrefermentsPage() {
  const { preferments, addPreferment, updatePreferment, deletePreferment } = useBakeryStore();
  const [showModal, setShowModal] = useState(false);
  const [editingPreferment, setEditingPreferment] = useState<Preferment | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleSave = (data: Omit<Preferment, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingPreferment) {
      updatePreferment(editingPreferment.id, data);
    } else {
      addPreferment(data);
    }
    setEditingPreferment(null);
  };

  return (
    <div className="min-h-screen pt-14">
      <header className="page-header">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
          Prefermenti
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Crea prefermenti personalizzati per le tue ricette
        </p>
      </header>

      <div className="p-4">
        {preferments.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="empty-state"
          >
            <BeakerIcon className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg font-medium">Nessun prefermento salvato</p>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              Crea prefermenti personalizzati con i tuoi ingredienti
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {preferments.map((pref, index) => (
              <motion.div
                key={pref.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <SavedPrefermentCard
                  preferment={pref}
                  onEdit={() => {
                    setEditingPreferment(pref);
                    setShowModal(true);
                  }}
                  onDelete={() => setDeleteConfirm(pref.id)}
                />

                <AnimatePresence>
                  {deleteConfirm === pref.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="card p-4 mt-2 border-red-200"
                    >
                      <p className="text-sm mb-3" style={{ color: 'var(--text-muted)' }}>
                        Eliminare &ldquo;{pref.name}&rdquo;?
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="btn btn-secondary flex-1 text-sm py-2"
                        >
                          Annulla
                        </button>
                        <button
                          onClick={() => {
                            deletePreferment(pref.id);
                            setDeleteConfirm(null);
                          }}
                          className="btn btn-danger flex-1 text-sm py-2"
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
      </div>

      <button
        onClick={() => {
          setEditingPreferment(null);
          setShowModal(true);
        }}
        className="fab"
      >
        <PlusIcon className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {showModal && (
          <PrefermentModal
            preferment={editingPreferment}
            onClose={() => {
              setShowModal(false);
              setEditingPreferment(null);
            }}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
