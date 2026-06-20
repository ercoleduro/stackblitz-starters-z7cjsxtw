'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  SparklesIcon,
  CalculatorIcon,
  FireIcon,
  PlayIcon,
  PlusIcon,
  TrashIcon,
  BookmarkIcon,
  CheckIcon,
  PencilIcon,
  DocumentDuplicateIcon,
} from '@heroicons/react/24/outline';
import { useBakeryStore } from '../../store';
import {
  Recipe,
  RecipeIngredient,
  RecipeStep,
  YeastPredictorState,
  TFICalculatorState,
  PanettiCalculatorState,
  RecipeCategory,
  FrictionType,
  DEFAULT_STEPS_LIEVITATI,
  STEP_VOLUME_KEYWORDS,
  HistorySession,
  Preferment,
  FLOUR_KEYWORDS,
} from '../../types';
import { IngredientsList, PanettiIngredientRow } from './BaseRecipeForm';
import { RecipeNutritionDisplay } from './NutritionDisplay';
import {
  generateId,
  scaleIngredientsProportionally,
  calculatePanetti,
  calculateYeast,
  calculateWaterTemp,
  getWaterTempAlert,
  formatNumber,
  calculateFullNutrition,
  calculateBakersPercentages,
} from '../../utils/calculations';

// Accordion wrapper
function AccordionItem({
  id,
  title,
  icon,
  isOpen,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  icon: React.ReactNode;
  isOpen: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => onToggle(id)}
        className="w-full flex items-center justify-between p-4 text-left"
        style={{ background: isOpen ? 'var(--accent)' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-medium" style={{ color: 'var(--text)' }}>{title}</span>
        </div>
        {isOpen ? <ChevronUpIcon className="w-5 h-5" /> : <ChevronDownIcon className="w-5 h-5" />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Yeast Predictor
function YeastPredictor({
  totalFlour,
  hydration,
  onApply,
}: {
  totalFlour: number;
  hydration: number;
  onApply: (freshYeast: number) => void;
}) {
  const [state, setState] = useState<YeastPredictorState>({
    hours: 8,
    ambientTemp: 25,
    minThreshold: 0.5,
    maxThreshold: 2,
  });

  const result = calculateYeast(totalFlour, hydration, state);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Ore Lievitazione</label>
          <input type="number" value={state.hours} onChange={(e) => setState({ ...state, hours: Number(e.target.value) })} className="input w-full" />
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Temp. Ambiente: {state.ambientTemp}°C</label>
          <input type="range" min={15} max={35} value={state.ambientTemp} onChange={(e) => setState({ ...state, ambientTemp: Number(e.target.value) })} className="w-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Soglia Min. (%)</label>
          <input type="number" step={0.1} value={state.minThreshold} onChange={(e) => setState({ ...state, minThreshold: Number(e.target.value) })} className="input w-full" />
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Soglia Max. (%)</label>
          <input type="number" step={0.1} value={state.maxThreshold} onChange={(e) => setState({ ...state, maxThreshold: Number(e.target.value) })} className="input w-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 rounded-lg" style={{ background: 'var(--accent)' }}>
        <div>
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Lievito Fresco</span>
          <p className="font-bold text-xl">{formatNumber(result.freshYeast, 2)} g</p>
        </div>
        <div>
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Lievito Secco</span>
          <p className="font-bold text-xl">{formatNumber(result.dryYeast, 2)} g</p>
        </div>
      </div>

      {!result.isValid && <p className="text-sm" style={{ color: 'var(--warning)' }}>Risultato limitato alle soglie</p>}
      <button onClick={() => onApply(result.freshYeast)} className="btn btn-primary w-full">Applica alla Sessione</button>
    </div>
  );
}

// TFI Calculator
function TFIGFCalculator() {
  const [state, setState] = useState<TFICalculatorState>({
    method: 'direct',
    desiredTFI: 24,
    ambientTemp: 22,
    flourTemp: 20,
    prefermentTemp: 25,
    frictionType: 'spirale',
    customFriction: 10,
    previousTFI: 28,
    previousWaterTemp: 20,
  });

  const waterTemp = calculateWaterTemp(state);
  const waterTempAlert = getWaterTempAlert(waterTemp);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button onClick={() => setState({ ...state, method: 'direct' })} className={`flex-1 py-2 rounded-lg text-sm font-medium ${state.method === 'direct' ? 'btn-primary' : 'btn-secondary'}`}>Diretto</button>
        <button onClick={() => setState({ ...state, method: 'indirect' })} className={`flex-1 py-2 rounded-lg text-sm font-medium ${state.method === 'indirect' ? 'btn-primary' : 'btn-secondary'}`}>Indiretto</button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>TFI Desiderata</label>
          <input type="number" value={state.desiredTFI} onChange={(e) => setState({ ...state, desiredTFI: Number(e.target.value) })} className="input w-full" />
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Temp. Ambiente (°C)</label>
          <input type="number" value={state.ambientTemp} onChange={(e) => setState({ ...state, ambientTemp: Number(e.target.value) })} className="input w-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Temp. Farina (°C)</label>
          <input type="number" value={state.flourTemp} onChange={(e) => setState({ ...state, flourTemp: Number(e.target.value) })} className="input w-full" />
        </div>
        {state.method === 'indirect' && (
          <div>
            <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Temp. Prefermento (°C)</label>
            <input type="number" value={state.prefermentTemp} onChange={(e) => setState({ ...state, prefermentTemp: Number(e.target.value) })} className="input w-full" />
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Attrito Impastatrice</label>
        <select value={state.frictionType} onChange={(e) => setState({ ...state, frictionType: e.target.value as FrictionType })} className="input select w-full">
          <option value="hand">A mano (+1.5)</option>
          <option value="tuffanti">Bracci Tuffanti (+6.5)</option>
          <option value="spirale">Spirale (+9)</option>
          <option value="planetaria">Planetaria (+13)</option>
          <option value="custom">Personalizzato</option>
        </select>
      </div>

      {state.frictionType === 'custom' && (
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Attrito Personalizzato</label>
          <input type="number" step={0.1} value={state.customFriction} onChange={(e) => setState({ ...state, customFriction: Number(e.target.value) })} className="input w-full" />
        </div>
      )}

      <div className={`p-4 rounded-lg ${waterTempAlert.color === 'red' ? 'temp-critical' : waterTempAlert.color === 'orange' ? 'temp-warning' : waterTempAlert.color === 'blue' ? 'temp-info' : 'temp-normal'}`}>
        <span className="text-sm">Temperatura Acqua</span>
        <p className="font-bold text-2xl">{formatNumber(waterTemp)}°C</p>
        <p className="text-sm mt-1">{waterTempAlert.message}</p>
      </div>
    </div>
  );
}

// Panetti Calculator — runtime only, includes includeInWeight toggles
function PanettiCalculator({
  ingredients,
  onApply,
}: {
  ingredients: RecipeIngredient[];
  onApply: (scaledIngredients: RecipeIngredient[]) => void;
}) {
  const [state, setState] = useState<PanettiCalculatorState>({
    numberOfPanetti: 4,
    weightPerPanetto: 250,
  });
  // Runtime includeInWeight state — initialized with all true
  const [weightFlags, setWeightFlags] = useState<boolean[]>(() =>
    ingredients.map((i) => i.includeInWeight !== false)
  );

  if (ingredients.length === 0) {
    return <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Aggiungi ingredienti per usare il calcolatore.</p>;
  }

  const runtimeIngredients = ingredients.map((ing, idx) => ({
    ...ing,
    includeInWeight: weightFlags[idx] ?? true,
  }));

  const totalWeight = state.numberOfPanetti * state.weightPerPanetto;
  const currentWeight = runtimeIngredients
    .filter((i) => i.includeInWeight)
    .reduce((sum, i) => sum + i.quantity, 0);

  const toggleFlag = (index: number) => {
    setWeightFlags((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Numero Panetti</label>
          <input type="number" value={state.numberOfPanetti} onChange={(e) => setState({ ...state, numberOfPanetti: Number(e.target.value) })} className="input w-full" />
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Peso per Panetto (g)</label>
          <input type="number" value={state.weightPerPanetto} onChange={(e) => setState({ ...state, weightPerPanetto: Number(e.target.value) })} className="input w-full" />
        </div>
      </div>

      {/* Runtime includeInWeight toggles */}
      <div className="card p-3">
        <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
          Ingredienti conteggiati nel peso totale
        </p>
        {runtimeIngredients.map((ing, idx) => (
          <PanettiIngredientRow key={idx} ingredient={ing} onToggle={() => toggleFlag(idx)} />
        ))}
      </div>

      <div className="p-3 rounded-lg" style={{ background: 'var(--accent)' }}>
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Peso Totale Target</span>
        <p className="font-bold text-xl">{formatNumber(totalWeight)} g</p>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Attuale (ingredienti attivi): {formatNumber(currentWeight)} g
        </span>
      </div>

      <button
        onClick={() => {
          const scaled = calculatePanetti(runtimeIngredients, state.numberOfPanetti, state.weightPerPanetto);
          onApply(scaled);
        }}
        className="btn btn-primary w-full"
      >
        Ridimensiona Sessione
      </button>
    </div>
  );
}

// Proportional Calculator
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

  if (ingredients.length < 2) {
    return <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Servono almeno 2 ingredienti.</p>;
  }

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
  };

  const handleApply = () => {
    if (!guideIngredientId || originalQuantity <= 0 || newQuantity <= 0) return;

    const scaleFactor = newQuantity / originalQuantity;
    const scaled = ingredients.map((ing) => ({
      ...ing,
      quantity: Math.round(ing.quantity * scaleFactor * 100) / 100,
    }));
    onApply(scaled);
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Ingrediente Guida</label>
        <select
          value={guideIngredientId}
          onChange={handleGuideSelect}
          className="input select w-full"
        >
          <option value="">Seleziona...</option>
          {ingredients.map((ing, idx) => (
            <option key={idx} value={ing.ingredientId || ing.ingredientName}>
              {ing.ingredientName} ({formatNumber(ing.quantity)} {ing.unit})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Quantità Attuale</label>
          <input
            type="number"
            value={originalQuantity}
            onChange={(e) => setOriginalQuantity(Number(e.target.value) || 0)}
            className="input w-full"
            min="0"
            step="0.1"
          />
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>Nuova Quantità</label>
          <input
            type="number"
            value={newQuantity}
            onChange={(e) => setNewQuantity(Number(e.target.value) || 0)}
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
  );
}

// Editable Steps Component for Lievitati
function EditableSteps({
  steps,
  onStepsChange,
}: {
  steps: RecipeStep[];
  onStepsChange: (steps: RecipeStep[]) => void;
}) {
  const updateStep = (index: number, updates: Partial<RecipeStep>) => {
    const newSteps = [...steps];
    newSteps[index] = { ...newSteps[index], ...updates };
    onStepsChange(newSteps);
  };

  const addStep = () => {
    onStepsChange([...steps, { id: generateId(), name: 'Nuovo Step', completed: false }]);
  };

  const removeStep = (index: number) => {
    if (steps.length > 1) onStepsChange(steps.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {steps.map((step, index) => {
        const showVolumeField = STEP_VOLUME_KEYWORDS.some((k) => step.name.toLowerCase().includes(k));

        return (
          <motion.div
            key={step.id}
            layout
            className={`card p-3 ${step.completed ? 'border-l-4 border-green-500' : ''}`}
          >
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
                className={`flex-1 bg-transparent font-medium outline-none ${step.completed ? 'line-through opacity-50' : ''}`}
                style={{ color: 'var(--text)' }}
              />
              <button onClick={() => removeStep(index)} className="p-1 rounded hover:bg-red-50" disabled={steps.length <= 1}>
                <TrashIcon className="w-4 h-4 text-red-400" />
              </button>
            </div>

            {/* Step fields for Lievitati */}
            <div className="mt-3 ml-9 space-y-2">
              {/* Duration/Time */}
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  Tempo Step (opzionale)
                </label>
                <input
                  type="text"
                  value={step.duration || ''}
                  onChange={(e) => updateStep(index, { duration: e.target.value })}
                  placeholder="Es. 20 min, 1h, 2h 30m..."
                  className="input text-sm w-full py-1.5"
                />
              </div>

              {/* Temperature */}
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  Temperatura Impasto (opzionale)
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    step="0.1"
                    value={step.temp ?? ''}
                    onChange={(e) => updateStep(index, { temp: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="Es. 24"
                    className="input text-sm flex-1 py-1.5"
                  />
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>°C</span>
                </div>
              </div>

              {/* Volume % - only for fermentation steps */}
              {showVolumeField && (
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                    % Aumento Volume (opzionale)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={step.volumeIncrease ?? ''}
                    onChange={(e) => updateStep(index, { volumeIncrease: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="Es. 50, 100, 150..."
                    className="input text-sm w-full py-1.5"
                  />
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  Note Step (opzionali)
                </label>
                <textarea
                  value={step.notes || ''}
                  onChange={(e) => updateStep(index, { notes: e.target.value })}
                  placeholder="Note per questo step..."
                  rows={2}
                  className="input text-sm w-full resize-none py-1.5"
                />
              </div>
            </div>
          </motion.div>
        );
      })}
      <button onClick={addStep} className="btn btn-secondary w-full text-sm py-2 mt-2">
        <PlusIcon className="w-4 h-4" /> Aggiungi Step
      </button>
    </div>
  );
}

// Edit panel for base recipe
function LievitatiEditPanel({
  recipe,
  onSave,
  onCancel,
}: {
  recipe: Recipe;
  onSave: (updates: Partial<Recipe>) => void;
  onCancel: () => void;
}) {
  const { preferments } = useBakeryStore();
  const [title, setTitle] = useState(recipe.title);
  const [instructions, setInstructions] = useState(recipe.instructions);
  const [notes, setNotes] = useState(recipe.notes || '');
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>(recipe.ingredients);
  const [prefermentId, setPrefermentId] = useState<string | undefined>(recipe.prefermentId);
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

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Titolo *</label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="input w-full" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Prefermento Predefinito</label>
        <select value={prefermentId || ''} onChange={(e) => setPrefermentId(e.target.value || undefined)} className="input select w-full">
          <option value="">Nessuno</option>
          {preferments.map((pref) => (
            <option key={pref.id} value={pref.id}>{pref.name}</option>
          ))}
        </select>
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
          Selezionabile al momento della preparazione
        </p>
      </div>
      <IngredientsList
        ingredients={recipeIngredients}
        onUpdate={updateIngredient}
        onAdd={addIngredient}
        onRemove={removeIngredient}
        bookType="lievitati"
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
        <button
          onClick={() => {
            if (!title.trim()) return;
            onSave({ title: title.trim(), instructions, notes, ingredients: recipeIngredients, prefermentId, steps });
          }}
          className="btn btn-primary flex-1"
          disabled={!title.trim()}
        >
          Salva Modifiche
        </button>
      </div>
    </div>
  );
}

function calculateHydration(ingredients: RecipeIngredient[]): number {
  const water = ingredients.find((i) => i.ingredientName.toLowerCase().includes('acqua') || i.ingredientName.toLowerCase().includes('water'));
  const flour = ingredients.find((i) => i.ingredientName.toLowerCase().includes('farina') || i.ingredientName.toLowerCase().includes('flour'));
  if (!water || !flour || flour.quantity === 0) return 0;
  return (water.quantity / flour.quantity) * 100;
}

// Lievitati Recipe Detail View
export function LievitatiRecipeDetailView({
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
  const { preferments, saveRecipe, unsaveRecipe, savedRecipes, updateRecipe, addHistorySession, ingredients: pantryIngredients, getAllRecipes } = useBakeryStore();
  // Runtime state — calculators and step progress, never mutates base recipe
  const [runtimeIngredients, setRuntimeIngredients] = useState<RecipeIngredient[]>(recipe.ingredients);
  const [runtimeSteps, setRuntimeSteps] = useState<RecipeStep[]>(recipe.steps || []);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyNotes, setHistoryNotes] = useState('');
  const [prefermentPercentage, setPrefermentPercentage] = useState<number>(20);

  // Runtime preferment selection - NOT from saved recipe
  const [selectedPrefermentId, setSelectedPrefermentId] = useState<string | null>(null);
  const selectedPreferment = preferments.find((p) => p.id === selectedPrefermentId) || null;

  const isSaved = savedRecipes.some((r) => r.id === recipe.id);

  const totalWeight = recipe.ingredients.reduce((sum, i) => sum + i.quantity, 0);

  // Calculate total flour using all flour keywords
  const totalFlour = useMemo(() => {
    return recipe.ingredients
      .filter((i) => FLOUR_KEYWORDS.some((k) => i.ingredientName.toLowerCase().includes(k)))
      .reduce((sum, i) => sum + i.quantity, 0);
  }, [recipe.ingredients]);

  // Calculate baker's percentages for all ingredients (Lievitati only)
  const ingredientsWithPercentages = useMemo(() => {
    return calculateBakersPercentages(recipe.ingredients);
  }, [recipe.ingredients]);

  const hydration = calculateHydration(recipe.ingredients);

  const toggleAccordion = useCallback((id: string) => {
    setOpenAccordion((prev) => (prev === id ? null : id));
  }, []);

  const handleSaveEdits = (updates: Partial<Recipe>) => {
    const updated = { ...recipe, ...updates };
    updateRecipe(recipe.id, updated);
    onSave(updated);
    setRuntimeIngredients(updated.ingredients);
    setRuntimeSteps(updated.steps || []);
    setEditMode(false);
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
      prefermentSnapshot: selectedPreferment || undefined,
      prefermentPercentage: selectedPreferment ? prefermentPercentage : undefined,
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

  // Calculate preferment contribution
  const getPrefermentContribution = (ingredientName: string): { fromPreferment: number; toAdd: number; total: number } | null => {
    if (!selectedPreferment) return null;

    const matchingPrefIng = selectedPreferment.ingredients.find((pi) =>
      pi.ingredientName.toLowerCase().includes(ingredientName.toLowerCase()) ||
      (ingredientName.toLowerCase().includes('farina') && pi.ingredientName.toLowerCase().includes('farina')) ||
      (ingredientName.toLowerCase().includes('flour') && pi.ingredientName.toLowerCase().includes('flour')) ||
      (ingredientName.toLowerCase().includes('acqua') && pi.ingredientName.toLowerCase().includes('acqua')) ||
      (ingredientName.toLowerCase().includes('water') && pi.ingredientName.toLowerCase().includes('water')) ||
      (ingredientName.toLowerCase().includes('lievito') && pi.ingredientName.toLowerCase().includes('lievito'))
    );

    if (!matchingPrefIng) return null;

    const prefPercentRatio = prefermentPercentage / 100;
    const fromPreferment = matchingPrefIng.quantity * prefPercentRatio;

    return {
      fromPreferment: Math.round(fromPreferment * 100) / 100,
      toAdd: Math.round((matchingPrefIng.quantity - fromPreferment) * 100) / 100,
      total: matchingPrefIng.quantity,
    };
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
            <BookmarkIcon className="w-5 h-5" />
          </button>
          <button
            onClick={() => setEditMode(!editMode)}
            className="p-2 rounded-full"
            style={{
              background: editMode ? 'var(--primary)' : 'var(--accent)',
              color: editMode ? 'white' : 'var(--text)',
            }}
          >
            <PencilIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-4">
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--text)' }}>{recipe.title}</h1>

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
              <LievitatiEditPanel
                recipe={recipe}
                onSave={handleSaveEdits}
                onCancel={() => setEditMode(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {!editMode && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="card p-3 text-center">
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Ingredienti</span>
                <p className="font-bold text-lg">{recipe.ingredients.length}</p>
              </div>
              <div className="card p-3 text-center">
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Peso Tot.</span>
                <p className="font-bold text-lg">{formatNumber(totalWeight)} g</p>
              </div>
              <div className="card p-3 text-center">
                <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Idratazione</span>
                <p className="font-bold text-lg">{formatNumber(hydration)}%</p>
              </div>
            </div>

            {/* Base Recipe Ingredients - Always visible with baker's percentages */}
            <div className="mb-4">
              <button
                onClick={() => toggleAccordion('ingredients')}
                className="collapse-trigger w-full"
              >
                <span className="font-medium">Ricetta Base</span>
                {openAccordion === 'ingredients' ? (
                  <ChevronUpIcon className="w-5 h-5" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5" />
                )}
              </button>
              <AnimatePresence>
                {openAccordion === 'ingredients' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="card p-4 mt-2">
                      {/* Header row */}
                      <div className="flex justify-between items-center py-2 border-b text-xs font-semibold" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                        <span className="flex-1">Ingrediente</span>
                        <span className="w-20 text-center">Grammi</span>
                        <span className="w-16 text-right">%</span>
                      </div>
                      {/* Ingredient rows */}
                      {ingredientsWithPercentages.map((ing, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center py-2 border-b last:border-0"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <span className="font-medium flex-1">{ing.ingredientName}</span>
                          <span className="w-20 text-center font-semibold" style={{ color: 'var(--text-muted)' }}>
                            {formatNumber(ing.quantity)}
                          </span>
                          <span className="w-16 text-right">
                            <span className="text-sm px-2 py-0.5 rounded" style={{ background: 'var(--accent)', color: 'var(--text)' }}>
                              {ing.percentageOnFlour !== undefined ? formatNumber(ing.percentageOnFlour, 1) : '-'}
                            </span>
                          </span>
                        </div>
                      ))}
                      {/* Total flour note */}
                      <div className="mt-3 pt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        Farina totale: {formatNumber(totalFlour)}g = 100%
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Nutrition Display */}
            <RecipeNutritionDisplay ingredients={recipe.ingredients} recipeId={recipe.id} />

            {/* Runtime Preferment Selection */}
            <div className="card p-4 mb-4">
              <h3 className="font-bold mb-3" style={{ color: 'var(--text)' }}>
                Usa Prefermento (opzionale)
              </h3>
              <select
                value={selectedPrefermentId || ''}
                onChange={(e) => setSelectedPrefermentId(e.target.value || null)}
                className="input select w-full mb-3"
              >
                <option value="">Nessuno</option>
                {preferments.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>

              {selectedPreferment && (
                <>
                  <div className="mb-3">
                    <label className="block text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                      Percentuale Prefermento: {prefermentPercentage}%
                    </label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={prefermentPercentage}
                      onChange={(e) => setPrefermentPercentage(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      <span>10%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  {/* Preferment breakdown table */}
                  <div className="p-3 rounded-lg" style={{ background: 'var(--accent)' }}>
                    <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
                      Ripartizione Ingredienti Prefermento
                    </p>
                    <div className="text-sm space-y-1">
                      {selectedPreferment.ingredients.map((pi, idx) => {
                        const contribution = getPrefermentContribution(pi.ingredientName);
                        if (!contribution) return null;
                        return (
                          <div key={idx} className="flex justify-between items-center py-1 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                            <span>{pi.ingredientName}</span>
                            <div className="text-right">
                              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                Tot: {formatNumber(contribution.total)}g
                              </span>
                              <span className="mx-1">|</span>
                              <span className="text-xs" style={{ color: 'var(--primary)' }}>
                                Da Pref: {formatNumber(contribution.fromPreferment)}g
                              </span>
                              <span className="mx-1">|</span>
                              <span className="text-xs" style={{ color: 'var(--secondary)' }}>
                                Da Agg: {formatNumber(contribution.toAdd)}g
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Calculators — all runtime, never mutate base recipe */}
            <div className="space-y-2 mb-4">
              <AccordionItem
                id="proporzionale"
                title="Calcolatore Proporzionale"
                icon={<span>⚖️</span>}
                isOpen={openAccordion === 'proporzionale'}
                onToggle={toggleAccordion}
              >
                <ProportionalCalculator ingredients={runtimeIngredients} onApply={setRuntimeIngredients} />
                {runtimeIngredients !== recipe.ingredients && (
                  <button
                    onClick={() => setRuntimeIngredients(recipe.ingredients)}
                    className="btn btn-secondary w-full text-sm py-2 mt-3"
                  >
                    Ripristina Originale
                  </button>
                )}
              </AccordionItem>

              <AccordionItem
                id="panetti"
                title="Calcolatore Panetti"
                icon={<CalculatorIcon className="w-5 h-5" style={{ color: 'var(--secondary)' }} />}
                isOpen={openAccordion === 'panetti'}
                onToggle={toggleAccordion}
              >
                <PanettiCalculator ingredients={runtimeIngredients} onApply={setRuntimeIngredients} />
              </AccordionItem>

              <AccordionItem
                id="lievito"
                title="Calcolatore Lievito"
                icon={<SparklesIcon className="w-5 h-5" style={{ color: 'var(--secondary)' }} />}
                isOpen={openAccordion === 'lievito'}
                onToggle={toggleAccordion}
              >
                <YeastPredictor
                  totalFlour={recipe.ingredients.find((i) => i.ingredientName.toLowerCase().includes('farina'))?.quantity || 500}
                  hydration={hydration}
                  onApply={(yeast) => {
                    const existingYeast = runtimeIngredients.findIndex((i) =>
                      i.ingredientName.toLowerCase().includes('lievito')
                    );
                    if (existingYeast >= 0) {
                      const next = [...runtimeIngredients];
                      next[existingYeast] = { ...next[existingYeast], quantity: yeast };
                      setRuntimeIngredients(next);
                    }
                  }}
                />
              </AccordionItem>

              <AccordionItem
                id="tfi"
                title="Calcolatore TFI"
                icon={<FireIcon className="w-5 h-5" style={{ color: 'var(--secondary)' }} />}
                isOpen={openAccordion === 'tfi'}
                onToggle={toggleAccordion}
              >
                <TFIGFCalculator />
              </AccordionItem>
            </div>

            {/* Runtime scaled result if calculators were used */}
            {runtimeIngredients !== recipe.ingredients && (
              <div className="card p-4 mb-4">
                <h4 className="font-semibold mb-2" style={{ color: 'var(--text)' }}>
                  Quantità Sessione Corrente
                </h4>
                {/* Calculate percentages for runtime ingredients */}
                {(() => {
                  const runtimeWithPct = calculateBakersPercentages(runtimeIngredients);
                  const runtimeTotalFlour = runtimeIngredients
                    .filter((i) => FLOUR_KEYWORDS.some((k) => i.ingredientName.toLowerCase().includes(k)))
                    .reduce((sum, i) => sum + i.quantity, 0);
                  return (
                    <>
                      {/* Header row */}
                      <div className="flex justify-between items-center py-2 border-b text-xs font-semibold" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                        <span className="flex-1">Ingrediente</span>
                        <span className="w-20 text-center">Grammi</span>
                        <span className="w-16 text-right">%</span>
                      </div>
                      {/* Ingredient rows */}
                      {runtimeWithPct.map((ing, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center py-2 border-b last:border-0"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <span className="font-medium flex-1">{ing.ingredientName}</span>
                          <span className="w-20 text-center font-semibold" style={{ color: 'var(--primary)' }}>
                            {formatNumber(ing.quantity)}
                          </span>
                          <span className="w-16 text-right">
                            <span className="text-sm px-2 py-0.5 rounded" style={{ background: 'var(--accent)', color: 'var(--text)' }}>
                              {ing.percentageOnFlour !== undefined ? formatNumber(ing.percentageOnFlour, 1) : '-'}
                            </span>
                          </span>
                        </div>
                      ))}
                      <div className="mt-3 pt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        Farina totale: {formatNumber(runtimeTotalFlour)}g = 100%
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {/* Steps */}
            <div className="card p-4 mb-4">
              <h3 className="font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--text)' }}>
                <PlayIcon className="w-5 h-5" /> La Mia Ricetta
              </h3>
              <EditableSteps
                steps={runtimeSteps}
                onStepsChange={setRuntimeSteps}
              />
            </div>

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
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{recipe.notes}</p>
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
              <TrashIcon className="w-5 h-5" /> Elimina Ricetta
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

                  {selectedPreferment && (
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                        Prefermento: {selectedPreferment.name} ({prefermentPercentage}%)
                      </label>
                    </div>
                  )}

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
                      <p>Idratazione: {formatNumber(hydration)}%</p>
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

// Lievitati Recipe Modal (create)
export function LievitatiRecipeModal({
  recipe,
  onClose,
  onSave,
}: {
  recipe?: Recipe | null;
  onClose: () => void;
  onSave: (data: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => void;
}) {
  const { preferments } = useBakeryStore();
  const [title, setTitle] = useState(recipe?.title || '');
  const [instructions, setInstructions] = useState(recipe?.instructions || '');
  const [notes, setNotes] = useState(recipe?.notes || '');
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>(recipe?.ingredients || []);
  const [prefermentId, setPrefermentId] = useState<string | undefined>(recipe?.prefermentId);
  const [steps, setSteps] = useState<RecipeStep[]>(
    recipe?.steps || DEFAULT_STEPS_LIEVITATI.map((s) => ({ ...s, id: generateId() }))
  );

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      category: 'bread',
      bookType: 'lievitati',
      instructions,
      notes,
      ingredients: recipeIngredients,
      prefermentId: prefermentId || undefined,
      steps,
    });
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
              {recipe ? 'Modifica Ricetta' : 'Nuova Ricetta Lievitati'}
            </h2>
            <button onClick={onClose} className="p-2 rounded-full" style={{ background: 'var(--accent)' }}>
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Titolo *</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Es. Pizza Napoletana" className="input w-full" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Prefermento (opzionale)</label>
              <select value={prefermentId || ''} onChange={(e) => setPrefermentId(e.target.value || undefined)} className="input select w-full">
                <option value="">Nessuno</option>
                {preferments.map((pref) => (
                  <option key={pref.id} value={pref.id}>{pref.name}</option>
                ))}
              </select>
            </div>

            <IngredientsList
              ingredients={recipeIngredients}
              onUpdate={updateIngredient}
              onAdd={addIngredient}
              onRemove={removeIngredient}
              bookType="lievitati"
              currentRecipeId={recipe?.id}
            />

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Steps</label>
              <EditableSteps steps={steps} onStepsChange={setSteps} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Procedimento</label>
              <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Descrivi il procedimento..." rows={4} className="input w-full resize-none" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>Note</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Note aggiuntive..." rows={2} className="input w-full resize-none" />
            </div>
          </div>

          <div className="flex gap-3 mt-6 sticky bottom-0 pt-4" style={{ background: 'var(--surface)' }}>
            <button onClick={onClose} className="btn btn-secondary flex-1">Annulla</button>
            <button onClick={handleSave} className="btn btn-primary flex-1" disabled={!title.trim()}>Salva</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
