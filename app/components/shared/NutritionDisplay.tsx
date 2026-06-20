'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { useBakeryStore } from '../../store';
import { RecipeIngredient, Recipe, RecipeNutrition, NutritionInfo } from '../../types';
import { calculateFullNutrition, calculatePortionNutrition, formatNumber } from '../../utils/calculations';

function NutritionRow({ label, value, unit }: { label: string; value?: number; unit: string }) {
  return (
    <div className="flex justify-between py-1.5 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
      <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>
        {value !== undefined ? formatNumber(value, 1) : '-'} {unit}
      </span>
    </div>
  );
}

function NutritionCard({
  title,
  nutrition,
}: {
  title: string;
  nutrition: NutritionInfo;
}) {
  return (
    <div className="card p-3">
      <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--text)' }}>
        {title}
      </h4>
      <div className="space-y-0">
        <NutritionRow label="Calorie" value={nutrition.kcal} unit="kcal" />
        <NutritionRow label="Carboidrati" value={nutrition.carbs} unit="g" />
        <NutritionRow label="di cui zuccheri" value={nutrition.sugars} unit="g" />
        <NutritionRow label="Proteine" value={nutrition.proteins} unit="g" />
        <NutritionRow label="Grassi" value={nutrition.fats} unit="g" />
        <NutritionRow label="di cui saturi" value={nutrition.saturates} unit="g" />
        <NutritionRow label="Fibre" value={nutrition.fiber} unit="g" />
        <NutritionRow label="Sale" value={nutrition.salt} unit="g" />
      </div>
    </div>
  );
}

// Dynamic portion calculator
function PortionCalculator({
  nutrition,
}: {
  nutrition: RecipeNutrition;
}) {
  const [portionGrams, setPortionGrams] = useState<number>(100);

  const portionNutrition = useMemo(() => {
    return calculatePortionNutrition(nutrition, portionGrams);
  }, [nutrition, portionGrams]);

  const presetPortions = [50, 80, 100, 150, 200, 250];

  return (
    <div className="card p-4">
      <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>
        Calcola Nutrizione per Porzione
      </h4>
      <div className="flex flex-wrap gap-2 mb-3">
        {presetPortions.map((p) => (
          <button
            key={p}
            onClick={() => setPortionGrams(p)}
            className={`text-sm px-3 py-1.5 rounded-full transition-colors ${
              portionGrams === p
                ? 'text-white'
                : ''
            }`}
            style={{
              background: portionGrams === p ? 'var(--primary)' : 'var(--accent)',
              color: portionGrams === p ? 'white' : 'var(--text-muted)',
            }}
          >
            {p}g
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3 mb-4">
        <label className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Grammi personalizzati:
        </label>
        <input
          type="number"
          value={portionGrams}
          onChange={(e) => setPortionGrams(Number(e.target.value) || 0)}
          min="0"
          className="input w-24 text-sm"
        />
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          g
        </span>
      </div>

      <div className="p-3 rounded-lg" style={{ background: 'var(--accent)' }}>
        <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
          Per {portionGrams}g:
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {portionNutrition.kcal !== undefined && (
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Kcal: </span>
              <span className="font-medium">{formatNumber(portionNutrition.kcal, 0)}</span>
            </div>
          )}
          {portionNutrition.carbs !== undefined && (
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Carb: </span>
              <span className="font-medium">{formatNumber(portionNutrition.carbs, 1)}g</span>
            </div>
          )}
          {portionNutrition.proteins !== undefined && (
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Prot: </span>
              <span className="font-medium">{formatNumber(portionNutrition.proteins, 1)}g</span>
            </div>
          )}
          {portionNutrition.fats !== undefined && (
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Grassi: </span>
              <span className="font-medium">{formatNumber(portionNutrition.fats, 1)}g</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Main nutrition display component for recipe view
export function RecipeNutritionDisplay({
  ingredients,
  recipeId,
}: {
  ingredients: RecipeIngredient[];
  recipeId?: string;
}) {
  const { ingredients: pantryIngredients, getAllRecipes } = useBakeryStore();
  const [isExpanded, setIsExpanded] = useState(false);

  const allRecipes = getAllRecipes();

  // Calculate nutrition
  const nutrition = useMemo(() => {
    // Create a set of visited recipe IDs to prevent cycles
    const visited = new Set<string>();
    if (recipeId) visited.add(recipeId);

    return calculateFullNutrition(
      ingredients,
      pantryIngredients,
      allRecipes,
      visited
    );
  }, [ingredients, pantryIngredients, allRecipes, recipeId]);

  // Check if any nutrition data exists
  const hasNutrition = Object.values(nutrition.per100g).some((v) => v !== undefined && v > 0);

  if (!hasNutrition) {
    return null;
  }

  return (
    <div className="mb-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="collapse-trigger w-full"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg"></span>
          <span className="font-medium" style={{ color: 'var(--text)' }}>
            Valori Nutrizionali
          </span>
        </div>
        {isExpanded ? (
          <ChevronUpIcon className="w-5 h-5" />
        ) : (
          <ChevronDownIcon className="w-5 h-5" />
        )}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 space-y-3">
              {/* Stats summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="card p-3 text-center">
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Peso Totale
                  </span>
                  <p className="font-bold text-lg">{formatNumber(nutrition.totalWeight, 0)}g</p>
                </div>
                <div className="card p-3 text-center">
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    kcal Totali
                  </span>
                  <p className="font-bold text-lg">
                    {nutrition.total.kcal ? formatNumber(nutrition.total.kcal, 0) : '-'}
                  </p>
                </div>
              </div>

              {/* Nutrition tables */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <NutritionCard title="Per Intera Ricetta" nutrition={nutrition.total} />
                <NutritionCard title="Per 100g" nutrition={nutrition.per100g} />
              </div>

              {/* Portion calculator */}
              <PortionCalculator nutrition={nutrition} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
