'use client';

import { useState, useEffect, useRef } from 'react';
import { useBakeryStore } from '../../store';
import { RecipeIngredient, RecipeCategoryBook, Recipe, IngredientSourceType } from '../../types';
import { XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';
import { formatNumberInput, formatNumber } from '../../utils/calculations';

// Compact unit options
const UNIT_OPTIONS = ['g', 'kg', 'ml', 'l', 'pcs', 'pz', 'cucchiaio', 'cucchiaino'];

// Number input component with improved visibility for mobile
function NumberInput({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: number;
  onChange: (val: number) => void;
  placeholder?: string;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState(value.toString());

  useEffect(() => {
    setDisplayValue(value.toString());
  }, [value]);

  return (
    <input
      type="text"
      inputMode="decimal"
      value={displayValue}
      onChange={(e) => {
        const rawValue = e.target.value;
        if (rawValue === '' || /^(\d*\.?\d*)$/.test(rawValue)) {
          const formatted = formatNumberInput(rawValue);
          setDisplayValue(formatted);
          const num = parseFloat(formatted) || 0;
          onChange(num);
        }
      }}
      onBlur={() => {
        const num = parseFloat(displayValue) || 0;
        setDisplayValue(num.toString());
        onChange(num);
      }}
      placeholder={placeholder || '0'}
      className={className || 'input text-xl font-bold w-full text-center py-4'}
      style={{ minWidth: '80px', fontSize: 'clamp(18px, 5vw, 24px)' }}
    />
  );
}

// Autocomplete dropdown component
function AutocompleteDropdown({
  search,
  onSelect,
  onClose,
  pantryIngredients,
  allRecipes,
  excludeRecipeIds,
}: {
  search: string;
  onSelect: (item: { id: string; name: string; type: IngredientSourceType }) => void;
  onClose: () => void;
  pantryIngredients: { id: string; name: string }[];
  allRecipes: Recipe[];
  excludeRecipeIds: Set<string>;
}) {
  const [typeFilter, setTypeFilter] = useState<'all' | 'pantry' | 'recipes'>('all');

  const searchLower = search.toLowerCase().trim();

  // Filter ingredients
  const filteredIngredients = pantryIngredients.filter((ing) =>
    ing.name.toLowerCase().includes(searchLower)
  );

  // Filter recipes (exclude self and already linked)
  const filteredRecipes = allRecipes.filter(
    (r) =>
      r.title.toLowerCase().includes(searchLower) &&
      !excludeRecipeIds.has(r.id)
  );

  const showIngredients = (typeFilter === 'all' || typeFilter === 'pantry') && filteredIngredients.length > 0;
  const showRecipes = (typeFilter === 'all' || typeFilter === 'recipes') && filteredRecipes.length > 0;

  if (search.length === 0) {
    return (
      <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border z-50 max-h-60 overflow-y-auto" style={{ borderColor: 'var(--border)' }}>
        <div className="p-4 text-center" style={{ color: 'var(--text-muted)' }}>
          Digita per cercare ingredienti o ricette
        </div>
      </div>
    );
  }

  if (!showIngredients && !showRecipes) {
    return (
      <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border z-50 max-h-60 overflow-y-auto" style={{ borderColor: 'var(--border)' }}>
        <div className="p-4 text-center" style={{ color: 'var(--text-muted)' }}>
          Nessun risultato per &ldquo;{search}&rdquo;
        </div>
      </div>
    );
  }

  return (
    <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border z-50 max-h-80 overflow-y-auto" style={{ borderColor: 'var(--border)' }}>
      {/* Filter tabs */}
      <div className="flex border-b sticky top-0 bg-white" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={() => setTypeFilter('all')}
          className={`flex-1 py-2 text-sm font-medium ${
            typeFilter === 'all' ? 'border-b-2' : ''
          }`}
          style={{
            color: typeFilter === 'all' ? 'var(--primary)' : 'var(--text-muted)',
            borderColor: typeFilter === 'all' ? 'var(--primary)' : 'transparent',
          }}
        >
          Tutti
        </button>
        <button
          onClick={() => setTypeFilter('pantry')}
          className={`flex-1 py-2 text-sm font-medium ${
            typeFilter === 'pantry' ? 'border-b-2' : ''
          }`}
          style={{
            color: typeFilter === 'pantry' ? 'var(--primary)' : 'var(--text-muted)',
            borderColor: typeFilter === 'pantry' ? 'var(--primary)' : 'transparent',
          }}
        >
          Ingredienti
        </button>
        <button
          onClick={() => setTypeFilter('recipes')}
          className={`flex-1 py-2 text-sm font-medium ${
            typeFilter === 'recipes' ? 'border-b-2' : ''
          }`}
          style={{
            color: typeFilter === 'recipes' ? 'var(--primary)' : 'var(--text-muted)',
            borderColor: typeFilter === 'recipes' ? 'var(--primary)' : 'transparent',
          }}
        >
          Ricette
        </button>
      </div>

      <div className="p-2">
        {/* Ingredients section */}
        {showIngredients && (
          <>
            {typeFilter === 'all' && (
              <div className="px-2 py-1 text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
                Ingredienti Dispensa
              </div>
            )}
            {filteredIngredients.map((ing) => (
              <button
                key={ing.id}
                onClick={() => onSelect({ id: ing.id, name: ing.name, type: 'pantry' })}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <span style={{ color: 'var(--text)' }}>{ing.name}</span>
              </button>
            ))}
          </>
        )}

        {/* Recipes section */}
        {showRecipes && (
          <>
            {typeFilter === 'all' && (
              <div className="px-2 py-1 text-xs font-semibold uppercase mt-2" style={{ color: 'var(--text-muted)' }}>
                Ricette
              </div>
            )}
            {filteredRecipes.map((recipe) => (
              <button
                key={recipe.id}
                onClick={() => onSelect({ id: recipe.id, name: recipe.title, type: 'recipe' })}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <span style={{ color: 'var(--text)' }}>{recipe.title}</span>
                <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}>
                  Ricetta
                </span>
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

// Improved ingredient input with autocomplete
export function IngredientInput({
  ingredient,
  onUpdate,
  onRemove,
  availableIngredients,
  allRecipes,
  currentRecipeId,
  showPercentage,
  bookType,
}: {
  ingredient: RecipeIngredient;
  onUpdate: (ing: RecipeIngredient) => void;
  onRemove: () => void;
  availableIngredients: { id: string; name: string }[];
  allRecipes: Recipe[];
  currentRecipeId?: string;
  showPercentage?: boolean;
  bookType?: RecipeCategoryBook;
}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const isLievitati = bookType === 'lievitati';

  // Exclude self and any linked recipes from dropdown
  const excludeRecipeIds = new Set<string>();
  if (currentRecipeId) excludeRecipeIds.add(currentRecipeId);

  const handleSelect = (item: { id: string; name: string; type: IngredientSourceType }) => {
    onUpdate({
      ...ingredient,
      ingredientId: item.id,
      ingredientName: item.name,
      sourceType: item.type,
    });
    setSearchValue('');
    setIsSearchOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    setIsSearchOpen(true);
  };

  const handleInputFocus = () => {
    if (searchValue.length > 0 || !ingredient.ingredientId) {
      setIsSearchOpen(true);
    }
  };

  return (
    <div className="card p-3 space-y-2">
      {/* Search/Input row */}
      <div className="flex gap-2 items-start relative">
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            value={isSearchOpen && searchValue ? searchValue : ingredient.ingredientName || searchValue}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onBlur={() => setTimeout(() => setIsSearchOpen(false), 200)}
            placeholder="Cerca ingrediente o ricetta..."
            className="input text-sm w-full"
          />
          {/* Type indicator badge */}
          {ingredient.sourceType === 'recipe' && (
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2 py-0.5 rounded" style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}>
              Ricetta
            </span>
          )}

          {/* Autocomplete dropdown */}
          {isSearchOpen && (
            <AutocompleteDropdown
              search={searchValue || ingredient.ingredientName}
              onSelect={handleSelect}
              onClose={() => setIsSearchOpen(false)}
              pantryIngredients={availableIngredients}
              allRecipes={allRecipes}
              excludeRecipeIds={excludeRecipeIds}
            />
          )}
        </div>
        <button onClick={onRemove} className="p-2 -mr-1">
          <XMarkIcon className="w-5 h-5 text-red-500" />
        </button>
      </div>

      {/* Quantity row - improved visibility for mobile */}
      <div className="flex gap-3 items-end">
        <div className="flex-1 min-w-0">
          <label className="block text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Quantità
          </label>
          <NumberInput
            value={ingredient.quantity}
            onChange={(val) => onUpdate({ ...ingredient, quantity: val })}
            placeholder="0"
          />
        </div>
        <div className="w-20 flex-shrink-0">
          <label className="block text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Unità
          </label>
          <select
            value={ingredient.unit}
            onChange={(e) => onUpdate({ ...ingredient, unit: e.target.value })}
            className="input text-sm w-full py-4 px-2 text-center"
          >
            {UNIT_OPTIONS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Percentage on flour (Lievitati only) */}
      {isLievitati && showPercentage && ingredient.percentageOnFlour !== undefined && (
        <div className="flex justify-end">
          <span
            className="text-xs font-medium px-2 py-1 rounded"
            style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}
          >
            {formatNumber(ingredient.percentageOnFlour, 1)}%
          </span>
        </div>
      )}
    </div>
  );
}

// Shared ingredients list component
export function IngredientsList({
  ingredients,
  onUpdate,
  onAdd,
  onRemove,
  bookType,
  currentRecipeId,
}: {
  ingredients: RecipeIngredient[];
  onUpdate: (index: number, ing: RecipeIngredient) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  bookType?: RecipeCategoryBook;
  currentRecipeId?: string;
}) {
  const { ingredients: pantryIngredients, getAllRecipes } = useBakeryStore();
  const isLievitati = bookType === 'lievitati';
  const allRecipes = getAllRecipes();

  const ingredientsWithPercentages = isLievitati
    ? ingredients.map((ing) => {
        const flour = ingredients.find(
          (i) =>
            i.ingredientName.toLowerCase().includes('farina') ||
            i.ingredientName.toLowerCase().includes('flour')
        );
        if (!flour || flour.quantity === 0) {
          return { ...ing, percentageOnFlour: 0 };
        }
        return { ...ing, percentageOnFlour: (ing.quantity / flour.quantity) * 100 };
      })
    : ingredients;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
          Ingredienti {isLievitati && <span className="text-xs">(farina = 100%)</span>}
        </label>
        <button onClick={onAdd} className="btn btn-secondary text-sm py-1 px-3">
          + Aggiungi
        </button>
      </div>

      {ingredientsWithPercentages.length === 0 ? (
        <div className="card p-6 text-center" style={{ borderColor: 'var(--border)' }}>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Nessun ingrediente. Tocca Aggiungi per iniziare.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {ingredientsWithPercentages.map((ing, index) => (
            <IngredientInput
              key={index}
              ingredient={ing}
              onUpdate={(updated) => onUpdate(index, updated)}
              onRemove={() => onRemove(index)}
              availableIngredients={pantryIngredients.map((i) => ({ id: i.id, name: i.name }))}
              allRecipes={allRecipes}
              currentRecipeId={currentRecipeId}
              showPercentage={true}
              bookType={bookType}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Runtime ingredient row with includeInWeight toggle — used only in panetti calculator
export function PanettiIngredientRow({
  ingredient,
  onToggle,
}: {
  ingredient: RecipeIngredient;
  onToggle: () => void;
}) {
  return (
    <div
      className="flex items-center justify-between py-2 border-b last:border-0"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onToggle}
          className={`w-6 h-6 rounded flex items-center justify-center border-2 transition-colors ${
            ingredient.includeInWeight
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-300 bg-white'
          }`}
        >
          {ingredient.includeInWeight && <CheckIcon className="w-4 h-4" />}
        </button>
        <div>
          <span className="font-medium" style={{ color: 'var(--text)' }}>
            {ingredient.ingredientName}
          </span>
          {ingredient.sourceType === 'recipe' && (
            <span className="ml-2 text-xs px-2 py-0.5 rounded" style={{ background: 'var(--accent)' }}>
              Ricetta
            </span>
          )}
        </div>
      </div>
      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
        {formatNumber(ingredient.quantity)} {ingredient.unit}
      </span>
    </div>
  );
}
