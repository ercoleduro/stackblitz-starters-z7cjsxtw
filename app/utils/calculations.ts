import {
  TFICalculatorState,
  YeastPredictorState,
  WaterTempAlert,
  getWaterTempAlert,
  RecipeIngredient,
  Ingredient,
  Recipe,
  NutritionInfo,
  RecipeNutrition,
  FRICTION_VALUES,
  UNIT_TO_GRAMS,
  FLOUR_KEYWORDS,
} from '../types';

// Generate unique IDs
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// TFI Calculator
export function calculateWaterTemp(state: TFICalculatorState): number {
  const {
    method,
    desiredTFI,
    ambientTemp,
    flourTemp,
    prefermentTemp,
    frictionType,
    customFriction,
    previousTFI,
    previousWaterTemp,
  } = state;

  // Get friction value
  let friction = 0;
  if (frictionType === 'custom' && customFriction) {
    friction = customFriction;
  } else if (frictionType === 'calculate' && previousTFI && previousWaterTemp) {
    // Calculate friction from previous data
    friction = previousWaterTemp + ambientTemp + flourTemp - previousTFI;
  } else {
    friction = FRICTION_VALUES[frictionType] || 0;
  }

  // Calculate water temperature
  if (method === 'direct') {
    return desiredTFI * 3 - ambientTemp - flourTemp - friction;
  } else {
    // Indirect method with preferment
    const prefermentContrib = prefermentTemp || 0;
    return desiredTFI * 3 - ambientTemp - flourTemp - prefermentContrib - friction;
  }
}

// Calculate actual friction
export function calculateFriction(
  previousWaterTemp: number,
  ambientTemp: number,
  flourTemp: number,
  actualTFI: number
): number {
  return previousWaterTemp + ambientTemp + flourTemp - actualTFI;
}

// Yeast Predictor Calculator
export function calculateYeast(
  totalFlour: number,
  hydration: number,
  state: YeastPredictorState
): { freshYeast: number; dryYeast: number; isValid: boolean } {
  const { hours, ambientTemp, minThreshold, maxThreshold } = state;

  // Formula: Lievito Fresco = (FarinaTotale × 24) / Idratazione / Ore / Temperatura
  const tempFactor = ambientTemp / 25; // Normalize to 25°C
  const freshYeast = (totalFlour * 24) / (hydration * hours * tempFactor);

  // Clamp to thresholds
  const clampedYeast = Math.min(Math.max(freshYeast, minThreshold), maxThreshold);

  return {
    freshYeast: clampedYeast,
    dryYeast: clampedYeast / 3,
    isValid: freshYeast >= minThreshold && freshYeast <= maxThreshold,
  };
}

// Proportional Scaling
export function scaleIngredientsProportionally(
  ingredients: RecipeIngredient[],
  guideIngredientId: string,
  originalQuantity: number,
  newQuantity: number
): RecipeIngredient[] {
  if (originalQuantity === 0) return ingredients;

  const scaleFactor = newQuantity / originalQuantity;

  return ingredients.map((ing) => ({
    ...ing,
    quantity: ing.quantity * scaleFactor,
  }));
}

// Panetti Calculator
export function calculatePanetti(
  ingredients: RecipeIngredient[],
  numberOfPanetti: number,
  weightPerPanetto: number
): RecipeIngredient[] {
  const totalWeight = numberOfPanetti * weightPerPanetto;

  // Calculate current weight of included ingredients
  const currentWeight = ingredients
    .filter((ing) => ing.includeInWeight)
    .reduce((sum, ing) => sum + ing.quantity, 0);

  if (currentWeight === 0) return ingredients;

  const scaleFactor = totalWeight / currentWeight;

  return ingredients.map((ing) => ({
    ...ing,
    quantity: ing.quantity * scaleFactor,
  }));
}

// Format time remaining
export function formatTimeRemaining(endTime: number): string {
  const remaining = endTime - Date.now();
  if (remaining <= 0) return '00:00:00';

  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Format number
export function formatNumber(num: number, decimals: number = 1): string {
  return num.toFixed(decimals);
}

// Format number input (remove leading zeros)
export function formatNumberInput(value: string): string {
  return value.replace(/^0+(?=\d)/, '');
}

// Calculate ingredient percentages based on total flour (100%) - for Lievitati
export function calculateBakersPercentages(ingredients: RecipeIngredient[]): RecipeIngredient[] {
  // Find ALL flour ingredients using keywords
  const flourIngredients = ingredients.filter((i) =>
    FLOUR_KEYWORDS.some((keyword) => i.ingredientName.toLowerCase().includes(keyword))
  );

  // Sum total flour
  const totalFlour = flourIngredients.reduce((sum, i) => sum + i.quantity, 0);

  if (totalFlour === 0) {
    return ingredients.map((i) => ({ ...i, percentageOnFlour: undefined }));
  }

  return ingredients.map((ing) => ({
    ...ing,
    percentageOnFlour: (ing.quantity / totalFlour) * 100,
  }));
}

// Legacy function for backward compatibility
export function calculateIngredientPercentages(ingredients: RecipeIngredient[]): RecipeIngredient[] {
  return calculateBakersPercentages(ingredients);
}

// Calculate adjusted ingredients when preferment is used
export function calculateIngredientsWithPreferment(
  ingredients: RecipeIngredient[],
  prefermentFlour: number,
  prefermentWater: number,
  prefermentYeast: number
): RecipeIngredient[] {
  return ingredients.map((ing) => {
    const name = ing.ingredientName.toLowerCase();

    // Subtract preferment ingredients from base recipe
    if (name.includes('farina') || name.includes('flour')) {
      return { ...ing, quantity: Math.max(0, ing.quantity - prefermentFlour) };
    }
    if (name.includes('acqua') || name.includes('water')) {
      return { ...ing, quantity: Math.max(0, ing.quantity - prefermentWater) };
    }
    if (name.includes('lievito') || name.includes('yeast')) {
      return { ...ing, quantity: Math.max(0, ing.quantity - prefermentYeast) };
    }

    return ing;
  });
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export { getWaterTempAlert };
export type { WaterTempAlert };

// Convert quantity to grams based on unit
export function convertToGrams(quantity: number, unit: string): number {
  const normalizedUnit = unit.toLowerCase().trim();
  const factor = UNIT_TO_GRAMS[normalizedUnit] || 1;
  return quantity * factor;
}

// Calculate nutrition for a single ingredient
export function calculateIngredientNutrition(
  ingredient: RecipeIngredient,
  pantryIngredient?: Ingredient,
  linkedRecipe?: Recipe,
  allRecipes?: Recipe[],
  visitedRecipes?: Set<string>
): NutritionInfo {
  // Prevent circular dependencies
  const visited = visitedRecipes || new Set<string>();

  if (ingredient.sourceType === 'recipe' && linkedRecipe) {
    if (visited.has(linkedRecipe.id)) {
      return {};
    }
    visited.add(linkedRecipe.id);
    // Recursively calculate nutrition for linked recipe
    const recipeNutrition = calculateRecipeNutrition(linkedRecipe, allRecipes || [], visited);
    const grams = convertToGrams(ingredient.quantity, ingredient.unit);
    const nutritionPer100g = recipeNutrition.per100g;
    const scaleFactor = grams / 100;
    return {
      kcal: nutritionPer100g.kcal ? nutritionPer100g.kcal * scaleFactor : undefined,
      carbs: nutritionPer100g.carbs ? nutritionPer100g.carbs * scaleFactor : undefined,
      sugars: nutritionPer100g.sugars ? nutritionPer100g.sugars * scaleFactor : undefined,
      proteins: nutritionPer100g.proteins ? nutritionPer100g.proteins * scaleFactor : undefined,
      fats: nutritionPer100g.fats ? nutritionPer100g.fats * scaleFactor : undefined,
      saturates: nutritionPer100g.saturates ? nutritionPer100g.saturates * scaleFactor : undefined,
      fiber: nutritionPer100g.fiber ? nutritionPer100g.fiber * scaleFactor : undefined,
      salt: nutritionPer100g.salt ? nutritionPer100g.salt * scaleFactor : undefined,
    };
  }

  if (!pantryIngredient?.nutrition) {
    return {};
  }

  const grams = convertToGrams(ingredient.quantity, ingredient.unit);
  const nutrition = pantryIngredient.nutrition;
  const scaleFactor = grams / 100;

  return {
    kcal: nutrition.kcal ? nutrition.kcal * scaleFactor : undefined,
    carbs: nutrition.carbs ? nutrition.carbs * scaleFactor : undefined,
    sugars: nutrition.sugars ? nutrition.sugars * scaleFactor : undefined,
    proteins: nutrition.proteins ? nutrition.proteins * scaleFactor : undefined,
    fats: nutrition.fats ? nutrition.fats * scaleFactor : undefined,
    saturates: nutrition.saturates ? nutrition.saturates * scaleFactor : undefined,
    fiber: nutrition.fiber ? nutrition.fiber * scaleFactor : undefined,
    salt: nutrition.salt ? nutrition.salt * scaleFactor : undefined,
  };
}

// Calculate total nutrition for a recipe
export function calculateRecipeNutrition(
  recipe: Recipe,
  allRecipes: Recipe[],
  visitedRecipes?: Set<string>
): RecipeNutrition {
  const visited = visitedRecipes || new Set<string>();
  visited.add(recipe.id);

  let totalWeight = 0;
  const total: Required<NutritionInfo> = {
    kcal: 0,
    carbs: 0,
    sugars: 0,
    proteins: 0,
    fats: 0,
    saturates: 0,
    fiber: 0,
    salt: 0,
  };

  // Need pantry ingredients - will be passed at call site
  // This is a placeholder that returns zero values
  return {
    totalWeight,
    total: {},
    per100g: {},
  };
}

// Full nutrition calculation with pantry access
export function calculateFullNutrition(
  ingredients: RecipeIngredient[],
  pantryIngredients: Ingredient[],
  allRecipes: Recipe[],
  visitedRecipes?: Set<string>
): RecipeNutrition {
  const visited = visitedRecipes || new Set<string>();
  let totalWeight = 0;
  const total: Required<NutritionInfo> = {
    kcal: 0,
    carbs: 0,
    sugars: 0,
    proteins: 0,
    fats: 0,
    saturates: 0,
    fiber: 0,
    salt: 0,
  };

  for (const ing of ingredients) {
    const grams = convertToGrams(ing.quantity, ing.unit);
    totalWeight += grams;

    if (ing.sourceType === 'recipe') {
      const linkedRecipe = allRecipes.find((r) => r.id === ing.ingredientId);
      if (linkedRecipe && !visited.has(linkedRecipe.id)) {
        visited.add(linkedRecipe.id);
        const linkedNutrition = calculateFullNutrition(
          linkedRecipe.ingredients,
          pantryIngredients,
          allRecipes,
          visited
        );
        const nutritionPer100g = linkedNutrition.per100g;
        const scaleFactor = grams / 100;

        total.kcal += nutritionPer100g.kcal ? nutritionPer100g.kcal * scaleFactor : 0;
        total.carbs += nutritionPer100g.carbs ? nutritionPer100g.carbs * scaleFactor : 0;
        total.sugars += nutritionPer100g.sugars ? nutritionPer100g.sugars * scaleFactor : 0;
        total.proteins += nutritionPer100g.proteins ? nutritionPer100g.proteins * scaleFactor : 0;
        total.fats += nutritionPer100g.fats ? nutritionPer100g.fats * scaleFactor : 0;
        total.saturates += nutritionPer100g.saturates ? nutritionPer100g.saturates * scaleFactor : 0;
        total.fiber += nutritionPer100g.fiber ? nutritionPer100g.fiber * scaleFactor : 0;
        total.salt += nutritionPer100g.salt ? nutritionPer100g.salt * scaleFactor : 0;
      }
    } else {
      const pantryItem = pantryIngredients.find((p) => p.id === ing.ingredientId);
      if (pantryItem?.nutrition) {
        const nutrition = pantryItem.nutrition;
        const scaleFactor = grams / 100;

        total.kcal += nutrition.kcal ? nutrition.kcal * scaleFactor : 0;
        total.carbs += nutrition.carbs ? nutrition.carbs * scaleFactor : 0;
        total.sugars += nutrition.sugars ? nutrition.sugars * scaleFactor : 0;
        total.proteins += nutrition.proteins ? nutrition.proteins * scaleFactor : 0;
        total.fats += nutrition.fats ? nutrition.fats * scaleFactor : 0;
        total.saturates += nutrition.saturates ? nutrition.saturates * scaleFactor : 0;
        total.fiber += nutrition.fiber ? nutrition.fiber * scaleFactor : 0;
        total.salt += nutrition.salt ? nutrition.salt * scaleFactor : 0;
      }
    }
  }

  const per100g: NutritionInfo = totalWeight > 0 ? {
    kcal: total.kcal > 0 ? (total.kcal / totalWeight) * 100 : undefined,
    carbs: total.carbs > 0 ? (total.carbs / totalWeight) * 100 : undefined,
    sugars: total.sugars > 0 ? (total.sugars / totalWeight) * 100 : undefined,
    proteins: total.proteins > 0 ? (total.proteins / totalWeight) * 100 : undefined,
    fats: total.fats > 0 ? (total.fats / totalWeight) * 100 : undefined,
    saturates: total.saturates > 0 ? (total.saturates / totalWeight) * 100 : undefined,
    fiber: total.fiber > 0 ? (total.fiber / totalWeight) * 100 : undefined,
    salt: total.salt > 0 ? (total.salt / totalWeight) * 100 : undefined,
  } : {};

  return {
    totalWeight,
    total,
    per100g,
  };
}

// Calculate nutrition for a specific portion
export function calculatePortionNutrition(
  recipeNutrition: RecipeNutrition,
  portionGrams: number
): NutritionInfo {
  const per100g = recipeNutrition.per100g;
  const scaleFactor = portionGrams / 100;

  return {
    kcal: per100g.kcal ? per100g.kcal * scaleFactor : undefined,
    carbs: per100g.carbs ? per100g.carbs * scaleFactor : undefined,
    sugars: per100g.sugars ? per100g.sugars * scaleFactor : undefined,
    proteins: per100g.proteins ? per100g.proteins * scaleFactor : undefined,
    fats: per100g.fats ? per100g.fats * scaleFactor : undefined,
    saturates: per100g.saturates ? per100g.saturates * scaleFactor : undefined,
    fiber: per100g.fiber ? per100g.fiber * scaleFactor : undefined,
    salt: per100g.salt ? per100g.salt * scaleFactor : undefined,
  };
}
