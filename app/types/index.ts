// Recipe Book Types
export type RecipeCategoryBook =
  | 'lievitati'
  | 'antipasti'
  | 'primi'
  | 'secondi'
  | 'contorni'
  | 'dolci'
  | 'panini'
  | 'semilavorati'
  | 'fit';

export interface RecipeBookTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
}

export const BOOK_THEMES: Record<RecipeCategoryBook, RecipeBookTheme> = {
  lievitati: {
    primary: '#D4A574',
    secondary: '#8B6914',
    accent: '#F5E6D3',
    background: '#FDF8F3',
    surface: '#FFFFFF',
    text: '#4A3728',
    textMuted: '#8B7355',
    border: '#E5D5C3',
  },
  antipasti: {
    primary: '#708238',
    secondary: '#556B2F',
    accent: '#E8F0D8',
    background: '#F8FAF5',
    surface: '#FFFFFF',
    text: '#3D4A2D',
    textMuted: '#6B7B5A',
    border: '#D4E4C4',
  },
  primi: {
    primary: '#C94C4C',
    secondary: '#A33D3D',
    accent: '#FDE8E8',
    background: '#FFFAF8',
    surface: '#FFFFFF',
    text: '#5A2828',
    textMuted: '#9A6060',
    border: '#F0D4D4',
  },
  secondi: {
    primary: '#8B4513',
    secondary: '#6B3410',
    accent: '#F5E6D8',
    background: '#FAF8F5',
    surface: '#FFFFFF',
    text: '#4A2B15',
    textMuted: '#8B7060',
    border: '#E5D5C8',
  },
  contorni: {
    primary: '#4A9B6F',
    secondary: '#2D7A52',
    accent: '#E6F5EE',
    background: '#F4FBF7',
    surface: '#FFFFFF',
    text: '#1A4D35',
    textMuted: '#5A8A70',
    border: '#C3E8D5',
  },
  dolci: {
    primary: '#E8A4C9',
    secondary: '#D4919F',
    accent: '#FDF6F0',
    background: '#FFFBF7',
    surface: '#FFFFFF',
    text: '#5D3A4A',
    textMuted: '#9D7A8A',
    border: '#F5E0E8',
  },
  panini: {
    primary: '#C97A3A',
    secondary: '#A85E25',
    accent: '#FDF0E3',
    background: '#FFFAF5',
    surface: '#FFFFFF',
    text: '#4A2E14',
    textMuted: '#8B6845',
    border: '#EDD9C0',
  },
  semilavorati: {
    primary: '#6B7280',
    secondary: '#4B5563',
    accent: '#F3F4F6',
    background: '#FAFAFA',
    surface: '#FFFFFF',
    text: '#374151',
    textMuted: '#6B7280',
    border: '#E5E7EB',
  },
  fit: {
    primary: '#059669',
    secondary: '#047857',
    accent: '#ECFDF5',
    background: '#F0FDF4',
    surface: '#FFFFFF',
    text: '#065F46',
    textMuted: '#6B8E7A',
    border: '#D1FAE5',
  },
};

export const RECIPE_BOOKS: { id: RecipeCategoryBook; name: string; icon: string }[] = [
  { id: 'lievitati', name: 'Lievitati', icon: '🍞' },
  { id: 'antipasti', name: 'Antipasti', icon: '🥗' },
  { id: 'primi', name: 'Primi', icon: '🍝' },
  { id: 'secondi', name: 'Secondi', icon: '🍖' },
  { id: 'contorni', name: 'Contorni', icon: '🥦' },
  { id: 'dolci', name: 'Dolci', icon: '🍰' },
  { id: 'panini', name: 'Panini', icon: '🥪' },
  { id: 'semilavorati', name: 'Semilavorati', icon: '🧀' },
  { id: 'fit', name: 'Fit', icon: '🥑' },
];

// Nutrition Types (all optional, per 100g)
export interface NutritionInfo {
  kcal?: number;
  carbs?: number;
  sugars?: number;
  proteins?: number;
  fats?: number;
  saturates?: number;
  fiber?: number;
  salt?: number;
}

// Ingredient Types
export interface Ingredient {
  id: string;
  name: string;
  description?: string;
  nutrition?: NutritionInfo;
  createdAt: number;
  updatedAt: number;
}

export type IngredientSourceType = 'pantry' | 'recipe';

export interface RecipeIngredient {
  ingredientId: string;
  ingredientName: string;
  sourceType: IngredientSourceType;
  quantity: number;
  unit: string;
  percentage?: number;
  includeInWeight: boolean;
  percentageOnFlour?: number;
}

// Preferment Types - 100% Custom
export interface Preferment {
  id: string;
  name: string;
  ingredients: RecipeIngredient[];
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

// Legacy types for migration
export type PrefermentType = 'biga' | 'poolish' | 'custom';

export type MaturationType = 'frigo' | 'ta' | 'mixed';

export interface PrefermentCalculation {
  flour: number;
  water: number;
  yeast: number;
  waterTemp: number;
  hydration: number;
  maturationType: MaturationType;
  hours?: {
    frigo?: number;
    ta?: number;
  };
}

// Recipe Types
export type RecipeCategory = 'bread' | 'pizza' | 'focaccia' | 'pastry' | 'other' | 'appetizer' | 'pasta' | 'main' | 'side' | 'healthy' | 'dessert';

export interface Recipe {
  id: string;
  title: string;
  category: RecipeCategory;
  bookType: RecipeCategoryBook;
  ingredients: RecipeIngredient[];
  instructions: string;
  notes?: string;
  prefermentId?: string;
  prefermentPercentage?: number;
  photos?: string[];
  steps?: RecipeStep[];
  createdAt: number;
  updatedAt: number;
}

export interface RecipeStep {
  id: string;
  name: string;
  description?: string;
  time?: number;
  temp?: number;
  completed: boolean;
  notes?: string;
  volumeIncrease?: number;
  // Standard step fields for non-Lievitati recipes
  duration?: string; // e.g., "10 min", "1h", "45 min"
}

// Default step templates for non-Lievitati (standard recipes)
export const DEFAULT_STEPS_STANDARD: Omit<RecipeStep, 'id'>[] = [
  { name: 'Preparazione', completed: false },
  { name: 'Cottura', completed: false },
  { name: 'Impiattamento', completed: false },
];

// Default step templates for Lievitati
export const DEFAULT_STEPS_LIEVITATI: Omit<RecipeStep, 'id'>[] = [
  { name: 'Autolisi', completed: false },
  { name: 'Impasto', completed: false },
  { name: 'Puntata', completed: false },
  { name: 'Pieghe', completed: false },
  { name: 'Appretto', completed: false },
  { name: 'Cottura', completed: false },
];

// Step volume keywords for fermentation tracking
export const STEP_VOLUME_KEYWORDS = ['puntata', 'appretto', 'lievitazione', 'prima lievitazione', 'seconda lievitazione'];

// Flour ingredient keywords for baker's percentage calculation
export const FLOUR_KEYWORDS = ['farina', 'flour', 'semola', 'integrale', 'manitoba', 'tipo 0', 'tipo 1', 'tipo 2', 'tipo 00'];

// Calculator Types
export interface ProportionalCalculatorState {
  guideIngredientId: string;
  originalQuantity: number;
  newQuantity: number;
}

export interface PanettiCalculatorState {
  numberOfPanetti: number;
  weightPerPanetto: number;
}

export interface YeastPredictorState {
  hours: number;
  ambientTemp: number;
  minThreshold: number;
  maxThreshold: number;
}

export interface TFICalculatorState {
  method: 'direct' | 'indirect';
  desiredTFI: number;
  ambientTemp: number;
  flourTemp: number;
  prefermentTemp?: number;
  frictionType: FrictionType;
  customFriction?: number;
  previousTFI?: number;
  previousWaterTemp?: number;
}

export type FrictionType = 'hand' | 'tuffanti' | 'spirale' | 'planetaria' | 'custom' | 'calculate';

export const FRICTION_VALUES: Record<FrictionType, number | null> = {
  hand: 1.5,
  tuffanti: 6.5,
  spirale: 9,
  planetaria: 13,
  custom: null,
  calculate: null,
};

// History Types
export interface HistorySession {
  id: string;
  date: number;
  bookType: RecipeCategoryBook;
  recipeId: string;
  recipeSnapshot: Recipe;
  prefermentSnapshot?: Preferment;
  prefermentPercentage?: number;
  finalIngredients: RecipeIngredient[];
  yeastParams?: YeastPredictorState;
  nutritionSnapshot?: RecipeNutrition;
  notes?: string;
  productionNotes?: string;
  stepsProgress: RecipeStep[];
  photos: string[];
  startTime?: number;
  endTime?: number;
  isCompleted: boolean;
  createdAt: number;
  updatedAt: number;
}

// State Types
export interface AppState {
  activeTab: TabId;
  activeBook: RecipeCategoryBook;
  sidebarOpen: boolean;
  ingredients: Ingredient[];
  preferments: Preferment[];
  recipes: {
    lievitati: Recipe[];
    antipasti: Recipe[];
    primi: Recipe[];
    secondi: Recipe[];
    contorni: Recipe[];
    dolci: Recipe[];
    panini: Recipe[];
    semilavorati: Recipe[];
    fit: Recipe[];
  };
  savedRecipes: Recipe[];
  history: HistorySession[];
  activeRecipeId: string | null;
  activePrefermentId: string | null;
  timerActive: boolean;
  timerEndTime: number | null;
}

export type TabId = 'recipes' | 'preferments' | 'pantry' | 'history' | 'saved';

// Water temperature alerts
export interface WaterTempAlert {
  level: 'critical' | 'warning' | 'info' | 'normal';
  color: string;
  message: string;
}

export function getWaterTempAlert(temp: number): WaterTempAlert {
  if (temp < 0) {
    return { level: 'critical', color: 'red', message: 'Temperatura impossibile! Ricontrolla i valori inseriti.' };
  }
  if (temp >= 0 && temp < 5) {
    return { level: 'warning', color: 'orange', message: 'Usa acqua di frigorifero con ghiaccio.' };
  }
  if (temp >= 5 && temp < 15) {
    return { level: 'info', color: 'blue', message: 'Acqua fredda ideale per lunghe maturazioni.' };
  }
  if (temp >= 15 && temp < 25) {
    return { level: 'normal', color: 'green', message: 'Temperatura ottimale per impasto.' };
  }
  if (temp >= 25 && temp < 35) {
    return { level: 'warning', color: 'orange', message: 'Acqua tiepida, adatta per fermentazioni veloci.' };
  }
  return { level: 'critical', color: 'red', message: 'Temperatura troppo alta! Rischio di surriscaldamento impasto.' };
}

// Books that have advanced features (preferments, calculators)
export const ADVANCED_BOOKS: RecipeCategoryBook[] = ['lievitati'];

// Books that have simple features (only proportional calculator)
export const SIMPLE_BOOKS: RecipeCategoryBook[] = ['antipasti', 'primi', 'secondi', 'contorni', 'dolci', 'panini', 'semilavorati', 'fit'];

// Nutrition summary for recipes
export interface RecipeNutrition {
  totalWeight: number;
  total: NutritionInfo;
  per100g: NutritionInfo;
}

// Common units and their conversion to grams
export const UNIT_TO_GRAMS: Record<string, number> = {
  g: 1,
  gr: 1,
  grammi: 1,
  kg: 1000,
  ml: 1,
  l: 1000,
  lt: 1000,
  pcs: 100, // default assumption for pieces
  pz: 100,
  cucchiaio: 15,
  cucchiai: 15,
  cucchiaino: 5,
  cucchiaini: 5,
};
