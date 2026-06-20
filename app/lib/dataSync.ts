import { supabase } from './supabase';
import { Ingredient, Preferment, Recipe, HistorySession, RecipeIngredient, RecipeStep, NutritionInfo, RecipeNutrition } from '../types';

// Helper to convert timestamp to ISO string
const toISO = (ts: number) => new Date(ts).toISOString();

// Helper to convert ISO string to timestamp
const toTS = (iso: string) => new Date(iso).getTime();

// Parse nutrition from JSONB
const parseNutrition = (nutrition: unknown): NutritionInfo | undefined => {
  if (!nutrition || typeof nutrition !== 'object') return undefined;
  return nutrition as NutritionInfo;
};

// ========== INGREDIENTS ==========

export async function fetchIngredients(): Promise<Ingredient[]> {
  const { data, error } = await supabase
    .from('ingredients')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching ingredients:', error);
    return [];
  }

  return (data || []).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description || undefined,
    nutrition: parseNutrition(row.nutrition),
    createdAt: toTS(row.created_at),
    updatedAt: toTS(row.updated_at),
  }));
}

export async function addIngredient(ingredient: Omit<Ingredient, 'id' | 'createdAt' | 'updatedAt'>): Promise<Ingredient | null> {
  const { data, error } = await supabase
    .from('ingredients')
    .insert({
      name: ingredient.name,
      description: ingredient.description || null,
      nutrition: ingredient.nutrition || null,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error adding ingredient:', error);
    return null;
  }

  if (!data) return null;

  return {
    id: data.id,
    name: data.name,
    description: data.description || undefined,
    nutrition: parseNutrition(data.nutrition),
    createdAt: toTS(data.created_at),
    updatedAt: toTS(data.updated_at),
  };
}

export async function updateIngredient(id: string, updates: Partial<Ingredient>): Promise<boolean> {
  const updateData: Record<string, unknown> = {};

  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.description !== undefined) updateData.description = updates.description || null;
  if (updates.nutrition !== undefined) updateData.nutrition = updates.nutrition || null;
  updateData.updated_at = new Date().toISOString();

  const { error } = await supabase
    .from('ingredients')
    .update(updateData)
    .eq('id', id);

  if (error) {
    console.error('Error updating ingredient:', error);
    return false;
  }

  return true;
}

export async function deleteIngredient(id: string): Promise<boolean> {
  const { error } = await supabase.from('ingredients').delete().eq('id', id);

  if (error) {
    console.error('Error deleting ingredient:', error);
    return false;
  }

  return true;
}

// ========== PREFERMENTS ==========

export async function fetchPreferments(): Promise<Preferment[]> {
  const { data, error } = await supabase
    .from('preferments')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching preferments:', error);
    return [];
  }

  return (data || []).map((row) => ({
    id: row.id,
    name: row.name,
    ingredients: (row.ingredients as RecipeIngredient[]) || [],
    notes: row.notes || undefined,
    createdAt: toTS(row.created_at),
    updatedAt: toTS(row.updated_at),
  }));
}

export async function addPreferment(preferment: Omit<Preferment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Preferment | null> {
  const { data, error } = await supabase
    .from('preferments')
    .insert({
      name: preferment.name,
      ingredients: preferment.ingredients,
      notes: preferment.notes || null,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error adding preferment:', error);
    return null;
  }

  if (!data) return null;

  return {
    id: data.id,
    name: data.name,
    ingredients: (data.ingredients as RecipeIngredient[]) || [],
    notes: data.notes || undefined,
    createdAt: toTS(data.created_at),
    updatedAt: toTS(data.updated_at),
  };
}

export async function updatePreferment(id: string, updates: Partial<Preferment>): Promise<boolean> {
  const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };

  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.ingredients !== undefined) updateData.ingredients = updates.ingredients;
  if (updates.notes !== undefined) updateData.notes = updates.notes || null;

  const { error } = await supabase
    .from('preferments')
    .update(updateData)
    .eq('id', id);

  if (error) {
    console.error('Error updating preferment:', error);
    return false;
  }

  return true;
}

export async function deletePreferment(id: string): Promise<boolean> {
  const { error } = await supabase.from('preferments').delete().eq('id', id);

  if (error) {
    console.error('Error deleting preferment:', error);
    return false;
  }

  return true;
}

// ========== RECIPES ==========

export async function fetchRecipes(): Promise<Record<string, Recipe[]>> {
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching recipes:', error);
    return {};
  }

  const recipesByBook: Record<string, Recipe[]> = {
    lievitati: [],
    antipasti: [],
    primi: [],
    secondi: [],
    contorni: [],
    dolci: [],
    panini: [],
    semilavorati: [],
    fit: [],
  };

  (data || []).forEach((row) => {
    const recipe: Recipe = {
      id: row.id,
      title: row.title,
      category: row.category,
      bookType: row.book_type,
      ingredients: (row.ingredients as RecipeIngredient[]) || [],
      instructions: row.instructions || '',
      notes: row.notes || undefined,
      prefermentId: row.preferment_id || undefined,
      prefermentPercentage: row.preferment_percentage || undefined,
      photos: (row.photos as string[]) || undefined,
      steps: (row.steps as RecipeStep[]) || undefined,
      createdAt: toTS(row.created_at),
      updatedAt: toTS(row.updated_at),
    };

    const bookType = row.book_type;
    if (recipesByBook[bookType]) {
      recipesByBook[bookType].push(recipe);
    }
  });

  return recipesByBook;
}

export async function addRecipe(book: string, recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt' | 'bookType'>): Promise<Recipe | null> {
  const { data, error } = await supabase
    .from('recipes')
    .insert({
      title: recipe.title,
      category: recipe.category,
      book_type: book,
      ingredients: recipe.ingredients,
      instructions: recipe.instructions || '',
      notes: recipe.notes || null,
      preferment_id: recipe.prefermentId || null,
      preferment_percentage: recipe.prefermentPercentage || null,
      photos: recipe.photos || null,
      steps: recipe.steps || null,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error adding recipe:', error);
    return null;
  }

  if (!data) return null;

  return {
    id: data.id,
    title: data.title,
    category: data.category,
    bookType: data.book_type,
    ingredients: (data.ingredients as RecipeIngredient[]) || [],
    instructions: data.instructions || '',
    notes: data.notes || undefined,
    prefermentId: data.preferment_id || undefined,
    prefermentPercentage: data.preferment_percentage || undefined,
    photos: (data.photos as string[]) || undefined,
    steps: (data.steps as RecipeStep[]) || undefined,
    createdAt: toTS(data.created_at),
    updatedAt: toTS(data.updated_at),
  };
}

export async function updateRecipe(id: string, updates: Partial<Recipe>): Promise<boolean> {
  const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };

  if (updates.title !== undefined) updateData.title = updates.title;
  if (updates.category !== undefined) updateData.category = updates.category;
  if (updates.bookType !== undefined) updateData.book_type = updates.bookType;
  if (updates.ingredients !== undefined) updateData.ingredients = updates.ingredients;
  if (updates.instructions !== undefined) updateData.instructions = updates.instructions;
  if (updates.notes !== undefined) updateData.notes = updates.notes || null;
  if (updates.prefermentId !== undefined) updateData.preferment_id = updates.prefermentId || null;
  if (updates.prefermentPercentage !== undefined) updateData.preferment_percentage = updates.prefermentPercentage || null;
  if (updates.photos !== undefined) updateData.photos = updates.photos || null;
  if (updates.steps !== undefined) updateData.steps = updates.steps || null;

  const { error } = await supabase
    .from('recipes')
    .update(updateData)
    .eq('id', id);

  if (error) {
    console.error('Error updating recipe:', error);
    return false;
  }

  return true;
}

export async function deleteRecipe(id: string): Promise<boolean> {
  const { error } = await supabase.from('recipes').delete().eq('id', id);

  if (error) {
    console.error('Error deleting recipe:', error);
    return false;
  }

  return true;
}

// ========== SAVED RECIPES ==========

export async function fetchSavedRecipes(): Promise<Recipe[]> {
  const { data: savedData, error: savedError } = await supabase
    .from('saved_recipes')
    .select('recipe_id');

  if (savedError || !savedData) {
    console.error('Error fetching saved recipe IDs:', savedError);
    return [];
  }

  const recipeIds = savedData.map((row) => row.recipe_id);
  if (recipeIds.length === 0) return [];

  const { data: recipesData, error: recipesError } = await supabase
    .from('recipes')
    .select('*')
    .in('id', recipeIds);

  if (recipesError || !recipesData) {
    console.error('Error fetching saved recipes:', recipesError);
    return [];
  }

  return recipesData.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    bookType: row.book_type,
    ingredients: (row.ingredients as RecipeIngredient[]) || [],
    instructions: row.instructions || '',
    notes: row.notes || undefined,
    prefermentId: row.preferment_id || undefined,
    prefermentPercentage: row.preferment_percentage || undefined,
    photos: (row.photos as string[]) || undefined,
    steps: (row.steps as RecipeStep[]) || undefined,
    createdAt: toTS(row.created_at),
    updatedAt: toTS(row.updated_at),
  }));
}

export async function saveRecipe(recipeId: string): Promise<boolean> {
  const { error } = await supabase
    .from('saved_recipes')
    .insert({ recipe_id: recipeId });

  if (error) {
    console.error('Error saving recipe:', error);
    return false;
  }

  return true;
}

export async function unsaveRecipe(recipeId: string): Promise<boolean> {
  const { error } = await supabase
    .from('saved_recipes')
    .delete()
    .eq('recipe_id', recipeId);

  if (error) {
    console.error('Error unsaving recipe:', error);
    return false;
  }

  return true;
}

// ========== HISTORY SESSIONS ==========

export async function fetchHistory(): Promise<HistorySession[]> {
  const { data, error } = await supabase
    .from('history_sessions')
    .select('*')
    .order('date', { ascending: false });

  if (error) {
    console.error('Error fetching history:', error);
    return [];
  }

  return (data || []).map((row) => ({
    id: row.id,
    date: row.date,
    bookType: row.book_type,
    recipeId: row.recipe_id,
    recipeSnapshot: row.recipe_snapshot as Recipe,
    prefermentSnapshot: row.preferment_snapshot as Preferment | undefined,
    prefermentPercentage: row.preferment_percentage || undefined,
    finalIngredients: (row.final_ingredients as RecipeIngredient[]) || [],
    yeastParams: row.yeast_params as any,
    nutritionSnapshot: row.nutrition_snapshot as RecipeNutrition | undefined,
    notes: row.notes || undefined,
    productionNotes: row.production_notes || undefined,
    stepsProgress: (row.steps_progress as RecipeStep[]) || [],
    photos: (row.photos as string[]) || [],
    startTime: row.start_time || undefined,
    endTime: row.end_time || undefined,
    isCompleted: row.is_completed || false,
    createdAt: toTS(row.created_at),
    updatedAt: toTS(row.updated_at),
  }));
}

export async function addHistorySession(session: Omit<HistorySession, 'id' | 'createdAt' | 'updatedAt'>): Promise<HistorySession | null> {
  const { data, error } = await supabase
    .from('history_sessions')
    .insert({
      date: session.date,
      book_type: session.bookType,
      recipe_id: session.recipeId,
      recipe_snapshot: session.recipeSnapshot,
      preferment_snapshot: session.prefermentSnapshot || null,
      preferment_percentage: session.prefermentPercentage || null,
      final_ingredients: session.finalIngredients,
      yeast_params: session.yeastParams || null,
      nutrition_snapshot: session.nutritionSnapshot || null,
      notes: session.notes || null,
      production_notes: session.productionNotes || null,
      steps_progress: session.stepsProgress,
      photos: session.photos,
      start_time: session.startTime || null,
      end_time: session.endTime || null,
      is_completed: session.isCompleted || false,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error adding history session:', error);
    return null;
  }

  if (!data) return null;

  return {
    id: data.id,
    date: data.date,
    bookType: data.book_type,
    recipeId: data.recipe_id,
    recipeSnapshot: data.recipe_snapshot as Recipe,
    prefermentSnapshot: data.preferment_snapshot as Preferment | undefined,
    prefermentPercentage: data.preferment_percentage || undefined,
    finalIngredients: (data.final_ingredients as RecipeIngredient[]) || [],
    yeastParams: data.yeast_params as any,
    nutritionSnapshot: data.nutrition_snapshot as RecipeNutrition | undefined,
    notes: data.notes || undefined,
    productionNotes: data.production_notes || undefined,
    stepsProgress: (data.steps_progress as RecipeStep[]) || [],
    photos: (data.photos as string[]) || [],
    startTime: data.start_time || undefined,
    endTime: data.end_time || undefined,
    isCompleted: data.is_completed || false,
    createdAt: toTS(data.created_at),
    updatedAt: toTS(data.updated_at),
  };
}

export async function updateHistorySession(id: string, updates: Partial<HistorySession>): Promise<boolean> {
  const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };

  if (updates.date !== undefined) updateData.date = updates.date;
  if (updates.bookType !== undefined) updateData.book_type = updates.bookType;
  if (updates.recipeId !== undefined) updateData.recipe_id = updates.recipeId;
  if (updates.recipeSnapshot !== undefined) updateData.recipe_snapshot = updates.recipeSnapshot;
  if (updates.prefermentSnapshot !== undefined) updateData.preferment_snapshot = updates.prefermentSnapshot || null;
  if (updates.prefermentPercentage !== undefined) updateData.preferment_percentage = updates.prefermentPercentage || null;
  if (updates.finalIngredients !== undefined) updateData.final_ingredients = updates.finalIngredients;
  if (updates.yeastParams !== undefined) updateData.yeast_params = updates.yeastParams || null;
  if (updates.nutritionSnapshot !== undefined) updateData.nutrition_snapshot = updates.nutritionSnapshot || null;
  if (updates.notes !== undefined) updateData.notes = updates.notes || null;
  if (updates.productionNotes !== undefined) updateData.production_notes = updates.productionNotes || null;
  if (updates.stepsProgress !== undefined) updateData.steps_progress = updates.stepsProgress;
  if (updates.photos !== undefined) updateData.photos = updates.photos;
  if (updates.startTime !== undefined) updateData.start_time = updates.startTime || null;
  if (updates.endTime !== undefined) updateData.end_time = updates.endTime || null;
  if (updates.isCompleted !== undefined) updateData.is_completed = updates.isCompleted;

  const { error } = await supabase
    .from('history_sessions')
    .update(updateData)
    .eq('id', id);

  if (error) {
    console.error('Error updating history session:', error);
    return false;
  }

  return true;
}

export async function deleteHistorySession(id: string): Promise<boolean> {
  const { error } = await supabase.from('history_sessions').delete().eq('id', id);

  if (error) {
    console.error('Error deleting history session:', error);
    return false;
  }

  return true;
}
