'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PencilIcon,
  CheckIcon,
  TrashIcon,
  PlusIcon,
  CameraIcon,
  DocumentDuplicateIcon,
} from '@heroicons/react/24/outline';
import { useBakeryStore } from '../../store';
import { Recipe, RecipeIngredient, RecipeCategoryBook, RecipeCategory, RecipeStep, DEFAULT_STEPS_STANDARD, HistorySession, RecipeNutrition } from '../../types';
import { IngredientsList } from './BaseRecipeForm';
import { RecipeNutritionDisplay } from './NutritionDisplay';
import { generateId, scaleIngredientsProportionally, formatNumber, calculateFullNutrition, calculateBakersPercentages } from '../../utils/calculations';

// Proportional Calculator — operates on a copy, applies back to caller
function ProportionalCalculator({
  ingredients,
  onApply,
}: {
  ingredients: RecipeIngredient[];
  onApply: (scaledIngredients: RecipeIngredient[]) => void;
}) {
  const [guideIngredientId, setGuideIngredientId] = useState<string>('');
  const [originalQuantity, setOriginalQuantity] = useState<number>(0);
  const [newQuantity, setNewQuantity] = useState<number>(0);
  const [scaledResults, setScaledResults] = useState<RecipeIngredient[] | null>(null);

  if (ingredients.length < 2) return null;

  const handleGuideSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedValue = e.target.value;
    setGuideIngredientId(selectedValue);

    // Find the ingredient by ID or name
    const ing = ingredients.find(
      (i) => (i.ingredientId && i.ingredientId === selectedValue) || i.ingredientName === selectedValue
    );
    if (ing) {
      setOriginalQuantity(ing.quantity);
      setNewQuantity(ing.quantity);
    }
    setScaledResults(null);
  };

  const handleApply = () => {
    if (!guideIngredientId || originalQuantity <= 0 || newQuantity <= 0) return;

    const scaleFactor = newQuantity / originalQuantity;
    const scaled = ingredients.map((ing) => ({
      ...ing,
      quantity: Math.round(ing.quantity * scaleFactor * 100) / 100, // Round to 2 decimals
    }));
    setScaledResults(scaled);
    onApply(scaled);
  };

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg"></span>
        <h4 className="font-bold" style={{ color: 'var(--text)' }}>
          Calcolatore Proporzionale
        </h4>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
            Ingrediente Guida
          </label>
          <select
            value={guideIngredientId}
            onChange={handleGuideSelect}
            className="input select w-full"
          >
            <option value="">Seleziona...</option>
            {ingredients.map((ing, idx) => (
              <option
                key={idx}
                value={ing.ingredientId || ing.ingredientName}
              >
                {ing.ingredientName} ({formatNumber(ing.quantity)} {ing.unit})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
              Quantità Attuale
            </label>
            <input
              type="number"
              value={originalQuantity}
              onChange={(e) => {
                setOriginalQuantity(Number(e.target.value) || 0);
                setScaledResults(null);
              }}
              className="input w-full"
              min="0"
              step="0.1"
            />
          </div>
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
              Nuova Quantità
            </label>
            <input
              type="number"
              value={newQuantity}
              onChange={(e) => {
                setNewQuantity(Number(e.target.value) || 0);
                setScaledResults(null);
              }}
              className="input w-full"
              min="0"
              step="0.1"
            />
          </div>
        </div>

        {guideIngredientId && originalQuantity > 0 && (
          <div className="text-sm p-2 rounded" style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}>
            Fattore di scala: {formatNumber(newQuantity / originalQuantity, 2)}x
          </div>
        )}

        <button
          onClick={handleApply}
          className="btn btn-primary w-full"
          disabled={!guideIngredientId || originalQuantity <= 0 || newQuantity <= 0}
        >
          Calcola e Applica
        </button>
      </div>
    </div>
  );
}

// Step card for the execution view
function SimpleStepCard({
  step,
  onComplete,
  onUpdate,
}: {
  step: RecipeStep;
  onComplete: () => void;
  onUpdate: (updates: Partial<RecipeStep>) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div layout className={`card p-4 ${step.completed ? 'step-card completed' : 'step-card'}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onComplete();
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
              step.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'
            }`}
          >
            {step.completed && (
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
          <div className="text-left">
            <span className={`font-medium ${step.completed ? 'line-through opacity-50' : ''}`}>
              {step.name}
            </span>
            {step.duration && (
              <span className="ml-2 text-xs px-2 py-0.5 rounded" style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}>
                {step.duration}
              </span>
            )}
          </div>
        </div>
        {expanded ? <ChevronUpIcon className="w-5 h-5" /> : <ChevronDownIcon className="w-5 h-5" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t space-y-3"
            style={{ borderColor: 'var(--border)' }}
          >
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                Durata (opzionale)
              </label>
              <input
                type="text"
                value={step.duration || ''}
                onChange={(e) => onUpdate({ duration: e.target.value })}
                placeholder="Es. 10 min, 45 min, 1h..."
                className="input w-full"
              />
            </div>

            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                Note Step (opzionale)
              </label>
              <textarea
                value={step.notes || ''}
                onChange={(e) => onUpdate({ notes: e.target.value })}
                placeholder="Aggiungi note o dettagli opzionali..."
                rows={2}
                className="input w-full resize-none"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Editable step list used inside the modal and edit panel
function EditableSteps({
  steps,
  onStepsChange,
}: {
  steps: RecipeStep[];
  onStepsChange: (steps: RecipeStep[]) => void;
}) {
  const updateStep = (index: number, updates: Partial<RecipeStep>) => {
    const next = [...steps];
    next[index] = { ...next[index], ...updates };
    onStepsChange(next);
  };

  const addStep = () => {
    onStepsChange([...steps, { id: generateId(), name: 'Nuovo Step', completed: false }]);
  };

  const removeStep = (index: number) => {
    if (steps.length > 1) onStepsChange(steps.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      {steps.map((step, index) => (
        <motion.div key={step.id} layout className="card p-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateStep(index, { completed: !step.completed })}
              className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${
                step.completed ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'
              }`}
            >
              {step.completed && <CheckIcon className="w-4 h-4" />}
            </button>
            <input
              type="text"
              value={step.name}
              onChange={(e) => updateStep(index, { name: e.target.value })}
              className={`flex-1 bg-transparent font-medium outline-none ${
                step.completed ? 'line-through opacity-50' : ''
              }`}
              style={{ color: 'var(--text)' }}
            />
            <button
              onClick={() => removeStep(index)}
              className="p-1 rounded hover:bg-red-50"
              disabled={steps.length <= 1}
            >
              <TrashIcon className="w-4 h-4 text-red-400" />
            </button>
          </div>

          {/* Duration input */}
          <div className="mt-2 ml-9">
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={step.duration || ''}
                onChange={(e) => updateStep(index, { duration: e.target.value })}
                placeholder="Durata (es. 10 min)"
                className="flex-1 text-sm bg-transparent outline-none px-2 py-1 rounded"
                style={{ color: 'var(--text-muted)', background: 'var(--accent)' }}
              />
            </div>
          </div>

          {/* Notes input */}
          <div className="mt-2 ml-9">
            <textarea
              value={step.notes || ''}
              onChange={(e) => updateStep(index, { notes: e.target.value })}
              placeholder="Note opzionali..."
              rows={1}
              className="w-full text-sm bg-transparent outline-none resize-none"
              style={{ color: 'var(--text-muted)' }}
            />
          </div>
        </motion.div>
      ))}
      <button onClick={addStep} className="btn btn-secondary w-full text-sm py-2 mt-2">
        <PlusIcon className="w-4 h-4" /> Aggiungi Step
      </button>
    </div>
  );
}

// Simple Recipe Modal (create / full edit)
export function SimpleRecipeModal({
  bookType,
  recipe,
  onClose,
  onSave,
}: {
  bookType: RecipeCategoryBook;
  recipe?: Recipe | null;
  onClose: () => void;
  onSave: (data: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => void;
}) {
  const [title, setTitle] = useState(recipe?.title || '');
  const [instructions, setInstructions] = useState(recipe?.instructions || '');
  const [notes, setNotes] = useState(recipe?.notes || '');
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>(
    recipe?.ingredients || []
  );
  const [steps, setSteps] = useState<RecipeStep[]>(
    recipe?.steps || DEFAULT_STEPS_STANDARD.map((s) => ({ ...s, id: generateId() }))
  );

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), category: 'other', bookType, instructions, notes, ingredients: recipeIngredients, steps });
    onClose();
  };

  const addIngredient = () => {
    setRecipeIngredients([
      ...recipeIngredients,
      { ingredientId: '', ingredientName: '', sourceType: 'pantry', quantity: 0, unit: 'g', includeInWeight: true },
    ]);
  };

  const updateIngredient = (index: number, ing: RecipeIngredient) => {
    const next = [...recipeIngredients];
    next[index] = ing;
    setRecipeIngredients(next);
  };

  const removeIngredient = (index: number) => {
    setRecipeIngredients(recipeIngredients.filter((_, i) => i !== index));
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
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
              {recipe ? 'Modifica Ricetta' : 'Nuova Ricetta'}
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
                Titolo *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es. Pasta al Pomodoro"
                className="input w-full"
              />
            </div>

            <IngredientsList
              ingredients={recipeIngredients}
              onUpdate={updateIngredient}
              onAdd={addIngredient}
              onRemove={removeIngredient}
              currentRecipeId={recipe?.id}
            />

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Steps
              </label>
              <EditableSteps steps={steps} onStepsChange={setSteps} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                Procedimento
              </label>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Descrivi il procedimento..."
                rows={4}
                className="input w-full resize-none"
              />
            </div>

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

          <div className="flex gap-3 mt-6 sticky bottom-0 pt-4" style={{ background: 'var(--surface)' }}>
            <button onClick={onClose} className="btn btn-secondary flex-1">
              Annulla
            </button>
            <button onClick={handleSave} className="btn btn-primary flex-1" disabled={!title.trim()}>
              Salva
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Edit panel shown inline inside the detail view
function EditPanel({
  recipe,
  onSave,
  onCancel,
}: {
  recipe: Recipe;
  onSave: (updates: Partial<Recipe>) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(recipe.title);
  const [instructions, setInstructions] = useState(recipe.instructions);
  const [notes, setNotes] = useState(recipe.notes || '');
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>(recipe.ingredients);
  const [steps, setSteps] = useState<RecipeStep[]>(recipe.steps || []);

  const addIngredient = () => {
    setRecipeIngredients([
      ...recipeIngredients,
      { ingredientId: '', ingredientName: '', sourceType: 'pantry', quantity: 0, unit: 'g', includeInWeight: true },
    ]);
  };

  const updateIngredient = (index: number, ing: RecipeIngredient) => {
    const next = [...recipeIngredients];
    next[index] = ing;
    setRecipeIngredients(next);
  };

  const removeIngredient = (index: number) => {
    setRecipeIngredients(recipeIngredients.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), instructions, notes, ingredients: recipeIngredients, steps });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Titolo *</label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="input w-full" />
      </div>

      <IngredientsList
        ingredients={recipeIngredients}
        onUpdate={updateIngredient}
        onAdd={addIngredient}
        onRemove={removeIngredient}
        currentRecipeId={recipe.id}
      />

      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Steps</label>
        <EditableSteps steps={steps} onStepsChange={setSteps} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Procedimento</label>
        <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={4} className="input w-full resize-none" />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Note</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="input w-full resize-none" />
      </div>

      <div className="flex gap-3">
        <button onClick={onCancel} className="btn btn-secondary flex-1">Annulla</button>
        <button onClick={handleSave} className="btn btn-primary flex-1" disabled={!title.trim()}>Salva Modifiche</button>
      </div>
    </div>
  );
}

// Simple Recipe Detail View
export function SimpleRecipeDetailView({
  recipe,
  onClose,
  onSave,
  onDelete,
}: {
  recipe: Recipe;
  onClose: () => void;
  onSave: (recipe: Recipe) => void;
  onDelete: () => void;
}) {
  const { saveRecipe, unsaveRecipe, savedRecipes, addHistorySession, ingredients: pantryIngredients, getAllRecipes } = useBakeryStore();
  // Runtime state for calculators and step progress — never mutates the base recipe
  const [runtimeIngredients, setRuntimeIngredients] = useState<RecipeIngredient[]>(recipe.ingredients);
  const [runtimeSteps, setRuntimeSteps] = useState<RecipeStep[]>(recipe.steps || []);
  const [editMode, setEditMode] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({baseRecipe: true});
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyNotes, setHistoryNotes] = useState('');

  const isSaved = savedRecipes.some((r) => r.id === recipe.id);

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Calculate nutrition for current runtime ingredients
  const currentNutrition = useMemo(() => {
    return calculateFullNutrition(runtimeIngredients, pantryIngredients, getAllRecipes(), new Set([recipe.id]));
  }, [runtimeIngredients, pantryIngredients, getAllRecipes, recipe.id]);

  // Save to history function
  const handleSaveToHistory = () => {
    const session: Omit<HistorySession, 'id' | 'createdAt' | 'updatedAt'> = {
      date: Date.now(),
      bookType: recipe.bookType,
      recipeId: recipe.id,
      recipeSnapshot: { ...recipe },
      finalIngredients: [...runtimeIngredients],
      nutritionSnapshot: currentNutrition,
      notes: historyNotes,
      stepsProgress: [...runtimeSteps],
      photos: [],
      startTime: Date.now(),
      isCompleted: false,
    };

    addHistorySession(session);
    setShowHistoryModal(false);
    setHistoryNotes('');
  };

  const handleSaveEdits = (updates: Partial<Recipe>) => {
    const updated = { ...recipe, ...updates };
    onSave(updated);
    setRuntimeIngredients(updated.ingredients);
    setRuntimeSteps(updated.steps || []);
    setEditMode(false);
  };

  return (
    <div className="min-h-screen pb-20 pt-14">
      <div
        className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14"
        style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <button onClick={onClose} className="flex items-center gap-2">
          <ChevronDownIcon className="w-5 h-5 rotate-90" />
          <span className="text-sm">Indietro</span>
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => (isSaved ? unsaveRecipe(recipe.id) : saveRecipe(recipe.id))}
            className="p-2 rounded-full"
            style={{ background: 'var(--accent)', color: isSaved ? '#F59E0B' : 'var(--text-muted)' }}
          >
            <span className="text-lg">{isSaved ? '★' : '☆'}</span>
          </button>
          <button
            onClick={() => setEditMode(!editMode)}
            className="p-2 rounded-full"
            style={{ background: editMode ? 'var(--primary)' : 'var(--accent)', color: editMode ? 'white' : 'var(--text)' }}
          >
            <PencilIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-4 pt-2">
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>
          {recipe.title}
        </h1>

        {/* Edit mode */}
        <AnimatePresence>
          {editMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="card p-4 mb-4 overflow-hidden"
            >
              <h3 className="font-bold mb-4" style={{ color: 'var(--primary)' }}>Modifica Ricetta Base</h3>
              <EditPanel recipe={recipe} onSave={handleSaveEdits} onCancel={() => setEditMode(false)} />
            </motion.div>
          )}
        </AnimatePresence>

        {!editMode && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="card p-3 text-center">
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Ingredienti</span>
                <p className="font-bold text-lg">{recipe.ingredients.length}</p>
              </div>
              <div className="card p-3 text-center">
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Peso Tot.</span>
                <p className="font-bold text-lg">
                  {formatNumber(recipe.ingredients.reduce((sum, i) => sum + i.quantity, 0))} g
                </p>
              </div>
            </div>

            {/* Base Recipe Ingredients - Always visible */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('baseRecipe')}
                className="collapse-trigger w-full"
              >
                <span className="font-medium">Ricetta Base</span>
                {expandedSections.baseRecipe ? (
                  <ChevronUpIcon className="w-5 h-5" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5" />
                )}
              </button>
              <AnimatePresence>
                {(expandedSections.baseRecipe !== false || expandedSections.baseRecipe === undefined) !== false && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="card p-4 mt-2">
                      <div className="space-y-2">
                        {recipe.ingredients.map((ing, index) => (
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
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Nutrition Display */}
            <RecipeNutritionDisplay ingredients={recipe.ingredients} recipeId={recipe.id} />

            {/* Proportional Calculator — uses runtimeIngredients, never saves to base */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('calculator')}
                className="collapse-trigger w-full"
              >
                <span className="font-medium">Calcolatore Proporzionale</span>
                {expandedSections.calculator ? (
                  <ChevronUpIcon className="w-5 h-5" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5" />
                )}
              </button>
              {expandedSections.calculator && (
                <div className="mt-2 space-y-3">
                  <ProportionalCalculator
                    ingredients={runtimeIngredients}
                    onApply={setRuntimeIngredients}
                  />
                  {runtimeIngredients !== recipe.ingredients && (
                    <div className="card p-4">
                      <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                        Quantità Ricalcolate
                      </h4>
                      {runtimeIngredients.map((ing, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center py-2 border-b last:border-0"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <span className="font-medium">{ing.ingredientName}</span>
                          <span className="font-semibold" style={{ color: 'var(--primary)' }}>
                            {formatNumber(ing.quantity)} {ing.unit}
                          </span>
                        </div>
                      ))}
                      <button
                        onClick={() => setRuntimeIngredients(recipe.ingredients)}
                        className="btn btn-secondary w-full text-sm py-2 mt-3"
                      >
                        Ripristina Originale
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Steps */}
            {runtimeSteps.length > 0 && (
              <div className="card p-4 mb-4">
                <h3 className="font-bold mb-3" style={{ color: 'var(--text)' }}>
                  Steps
                </h3>
                <div className="space-y-2">
                  {runtimeSteps.map((step, index) => (
                    <SimpleStepCard
                      key={step.id}
                      step={step}
                      onComplete={() => {
                        const next = [...runtimeSteps];
                        next[index] = { ...next[index], completed: !next[index].completed };
                        setRuntimeSteps(next);
                      }}
                      onUpdate={(updates) => {
                        const next = [...runtimeSteps];
                        next[index] = { ...next[index], ...updates };
                        setRuntimeSteps(next);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Instructions */}
            {recipe.instructions && (
              <div className="card p-4 mb-4">
                <h3 className="font-bold mb-2" style={{ color: 'var(--text)' }}>Procedimento</h3>
                <p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text-muted)' }}>
                  {recipe.instructions}
                </p>
              </div>
            )}

            {/* Notes */}
            {recipe.notes && (
              <div className="card p-4 mb-4">
                <h3 className="font-bold mb-2" style={{ color: 'var(--text)' }}>Note</h3>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  {recipe.notes}
                </p>
              </div>
            )}

            {/* Save to History Button */}
            <button
              onClick={() => setShowHistoryModal(true)}
              className="btn btn-primary w-full mt-4"
            >
              <DocumentDuplicateIcon className="w-5 h-5" /> Salva nello Storico
            </button>

            <button onClick={onDelete} className="btn btn-danger w-full mt-6">
              Elimina Ricetta
            </button>
          </>
        )}
      </div>

      {/* History Save Modal */}
      <AnimatePresence>
        {showHistoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setShowHistoryModal(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
                    Salva Sessione nello Storico
                  </h2>
                  <button
                    onClick={() => setShowHistoryModal(false)}
                    className="p-2 rounded-full"
                    style={{ background: 'var(--accent)' }}
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                      Data: {new Date().toLocaleDateString('it-IT')}
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                      Note Produzione (opzionali)
                    </label>
                    <textarea
                      value={historyNotes}
                      onChange={(e) => setHistoryNotes(e.target.value)}
                      placeholder="Risultati, osservazioni, varianti..."
                      rows={3}
                      className="input w-full resize-none"
                    />
                  </div>

                  {/* Current state summary */}
                  <div className="card p-3">
                    <p className="text-sm font-medium mb-2">Riepilogo:</p>
                    <div className="text-sm space-y-1" style={{ color: 'var(--text-muted)' }}>
                      <p>Ingredienti: {runtimeIngredients.length}</p>
                      <p>Peso totale: {formatNumber(runtimeIngredients.reduce((s, i) => s + i.quantity, 0))}g</p>
                      <p>Steps completati: {runtimeSteps.filter(s => s.completed).length}/{runtimeSteps.length}</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowHistoryModal(false)}
                      className="btn btn-secondary flex-1"
                    >
                      Annulla
                    </button>
                    <button
                      onClick={handleSaveToHistory}
                      className="btn btn-primary flex-1"
                    >
                      Salva
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
