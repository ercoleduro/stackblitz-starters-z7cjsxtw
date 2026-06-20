import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  Ingredient,
  Preferment,
  Recipe,
  HistorySession,
  TabId,
  RecipeCategoryBook,
} from '../types';
import { generateId } from '../utils/calculations';
import * as dataSync from '../lib/dataSync';

export interface RecipesByBook {
  lievitati: Recipe[];
  antipasti: Recipe[];
  primi: Recipe[];
  secondi: Recipe[];
  contorni: Recipe[];
  dolci: Recipe[];
  panini: Recipe[];
  semilavorati: Recipe[];
  fit: Recipe[];
}

interface BakeryState {
  activeTab: TabId;
  activeBook: RecipeCategoryBook;
  sidebarOpen: boolean;
  ingredients: Ingredient[];
  preferments: Preferment[];
  recipes: RecipesByBook;
  savedRecipes: Recipe[];
  history: HistorySession[];
  activeRecipeId: string | null;
  activePrefermentId: string | null;
  timerEndTime: number | null;
  timerSoundEnabled: boolean;
  dataLoaded: boolean;

  // Navigation actions
  setActiveTab: (tab: TabId) => void;
  setActiveBook: (book: RecipeCategoryBook) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  // Data loading
  loadData: (data: {
    ingredients: Ingredient[];
    preferments: Preferment[];
    recipes: RecipesByBook;
    savedRecipes: Recipe[];
    history: HistorySession[];
  }) => void;

  // Ingredient actions (global pantry) - now async
  addIngredient: (ingredient: Omit<Ingredient, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateIngredient: (id: string, updates: Partial<Ingredient>) => Promise<void>;
  deleteIngredient: (id: string) => Promise<void>;

  // Preferment actions (only for lievitati)
  addPreferment: (preferment: Omit<Preferment, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updatePreferment: (id: string, updates: Partial<Preferment>) => Promise<void>;
  deletePreferment: (id: string) => void;
  setActivePrefermentId: (id: string | null) => void;

  // Recipe actions
  addRecipe: (book: RecipeCategoryBook, recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt' | 'bookType'>) => Promise<void>;
  updateRecipe: (id: string, updates: Partial<Recipe>) => Promise<void>;
  deleteRecipe: (id: string) => void;
  setActiveRecipeId: (id: string | null) => void;
  duplicateRecipe: (id: string) => void;

  // Get recipes for current book
  getCurrentBookRecipes: () => Recipe[];
  getRecipeById: (id: string) => Recipe | undefined;

  // Saved Recipe actions
  saveRecipe: (recipeId: string) => void;
  unsaveRecipe: (recipeId: string) => void;

  // History actions
  addHistorySession: (session: Omit<HistorySession, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateHistorySession: (id: string, updates: Partial<HistorySession>) => Promise<void>;
  deleteHistorySession: (id: string) => void;

  // Timer actions
  setTimerEndTime: (time: number | null) => void;
  setTimerSoundEnabled: (enabled: boolean) => void;

  // Get all recipes across all books
  getAllRecipes: () => Recipe[];
}

const ALL_BOOKS: RecipeCategoryBook[] = [
  'lievitati', 'antipasti', 'primi', 'secondi', 'contorni', 'dolci', 'panini', 'semilavorati', 'fit',
];

const emptyRecipesByBook: RecipesByBook = {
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

export const useBakeryStore = create<BakeryState>()(
  persist(
    (set, get) => ({
      activeTab: 'recipes',
      activeBook: 'lievitati',
      sidebarOpen: false,
      ingredients: [],
      preferments: [],
      recipes: emptyRecipesByBook,
      savedRecipes: [],
      history: [],
      activeRecipeId: null,
      activePrefermentId: null,
      timerEndTime: null,
      timerSoundEnabled: true,
      dataLoaded: false,

      setActiveTab: (tab) => set({ activeTab: tab }),
      setActiveBook: (book) => set({ activeBook: book, activeRecipeId: null, sidebarOpen: false }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      loadData: (data) => set({
        ingredients: data.ingredients,
        preferments: data.preferments,
        recipes: { ...emptyRecipesByBook, ...data.recipes },
        savedRecipes: data.savedRecipes,
        history: data.history,
        dataLoaded: true,
      }),

      getAllRecipes: () => Object.values(get().recipes).flat(),

      addIngredient: async (ingredient) => {
        const newIngredient = await dataSync.addIngredient(ingredient);
        if (newIngredient) {
          set((state) => ({
            ingredients: [...state.ingredients, newIngredient],
          }));
        }
      },

      updateIngredient: async (id, updates) => {
        const success = await dataSync.updateIngredient(id, updates);
        if (success) {
          set((state) => ({
            ingredients: state.ingredients.map((ing) =>
              ing.id === id ? { ...ing, ...updates, updatedAt: Date.now() } : ing
            ),
          }));
        }
      },

      deleteIngredient: async (id) => {
        const success = await dataSync.deleteIngredient(id);
        if (success) {
          set((state) => ({
            ingredients: state.ingredients.filter((ing) => ing.id !== id),
          }));
        }
      },

      addPreferment: async (preferment) => {
        const newPreferment = await dataSync.addPreferment(preferment);
        if (newPreferment) {
          set((state) => ({
            preferments: [...state.preferments, newPreferment],
          }));
        }
      },

      updatePreferment: async (id, updates) => {
        const success = await dataSync.updatePreferment(id, updates);
        if (success) {
          set((state) => ({
            preferments: state.preferments.map((pref) =>
              pref.id === id ? { ...pref, ...updates, updatedAt: Date.now() } : pref
            ),
          }));
        }
      },

      deletePreferment: async (id) => {
        const success = await dataSync.deletePreferment(id);
        if (success) {
          set((state) => ({
            preferments: state.preferments.filter((pref) => pref.id !== id),
          }));
        }
      },

      setActivePrefermentId: (id) => set({ activePrefermentId: id }),

      addRecipe: async (book, recipe) => {
        const newRecipe = await dataSync.addRecipe(book, recipe);
        if (newRecipe) {
          set((state) => ({
            recipes: {
              ...state.recipes,
              [book]: [...(state.recipes[book] || []), newRecipe],
            },
          }));
        }
      },

      updateRecipe: async (id, updates) => {
        const success = await dataSync.updateRecipe(id, updates);
        if (success) {
          set((state) => {
            const newRecipes = { ...state.recipes };
            for (const book of ALL_BOOKS) {
              if (newRecipes[book]) {
                newRecipes[book] = newRecipes[book].map((rec) =>
                  rec.id === id ? { ...rec, ...updates, updatedAt: Date.now() } : rec
                );
              }
            }
            const newSavedRecipes = state.savedRecipes.map((rec) =>
              rec.id === id ? { ...rec, ...updates, updatedAt: Date.now() } : rec
            );
            return { recipes: newRecipes, savedRecipes: newSavedRecipes };
          });
        }
      },

      deleteRecipe: async (id) => {
        const success = await dataSync.deleteRecipe(id);
        if (success) {
          set((state) => {
            const newRecipes = { ...state.recipes };
            for (const book of ALL_BOOKS) {
              if (newRecipes[book]) {
                newRecipes[book] = newRecipes[book].filter((rec) => rec.id !== id);
              }
            }
            return {
              recipes: newRecipes,
              savedRecipes: state.savedRecipes.filter((rec) => rec.id !== id),
            };
          });
        }
      },

      setActiveRecipeId: (id) => set({ activeRecipeId: id }),

      duplicateRecipe: async (id) => {
        const allRecipes = Object.values(get().recipes).flat();
        const recipe = allRecipes.find((r) => r.id === id);
        if (recipe) {
          const bookType = recipe.bookType as RecipeCategoryBook;
          const newRecipe = await dataSync.addRecipe(bookType, {
            title: `${recipe.title} (Copia)`,
            category: recipe.category,
            ingredients: recipe.ingredients,
            instructions: recipe.instructions,
            notes: recipe.notes,
            prefermentId: recipe.prefermentId,
            prefermentPercentage: recipe.prefermentPercentage,
            photos: recipe.photos,
            steps: recipe.steps,
          });
          if (newRecipe) {
            set((state) => ({
              recipes: {
                ...state.recipes,
                [bookType]: [...(state.recipes[bookType] || []), newRecipe],
              },
            }));
          }
        }
      },

      getCurrentBookRecipes: () => {
        const state = get();
        return state.recipes[state.activeBook] || [];
      },

      getRecipeById: (id) => {
        const allRecipes = Object.values(get().recipes).flat();
        return allRecipes.find((r) => r.id === id);
      },

      saveRecipe: async (recipeId) => {
        const success = await dataSync.saveRecipe(recipeId);
        if (success) {
          const allRecipes = Object.values(get().recipes).flat();
          const recipe = allRecipes.find((r) => r.id === recipeId);
          if (recipe && !get().savedRecipes.find((r) => r.id === recipeId)) {
            set((state) => ({
              savedRecipes: [...state.savedRecipes, recipe],
            }));
          }
        }
      },

      unsaveRecipe: async (recipeId) => {
        const success = await dataSync.unsaveRecipe(recipeId);
        if (success) {
          set((state) => ({
            savedRecipes: state.savedRecipes.filter((rec) => rec.id !== recipeId),
          }));
        }
      },

      addHistorySession: async (session) => {
        const newSession = await dataSync.addHistorySession(session);
        if (newSession) {
          set((state) => ({
            history: [...state.history, newSession],
          }));
        }
      },

      updateHistorySession: async (id, updates) => {
        const success = await dataSync.updateHistorySession(id, updates);
        if (success) {
          set((state) => ({
            history: state.history.map((sess) =>
              sess.id === id ? { ...sess, ...updates, updatedAt: Date.now() } : sess
            ),
          }));
        }
      },

      deleteHistorySession: async (id) => {
        const success = await dataSync.deleteHistorySession(id);
        if (success) {
          set((state) => ({
            history: state.history.filter((sess) => sess.id !== id),
          }));
        }
      },

      setTimerEndTime: (time) => set({ timerEndTime: time }),
      setTimerSoundEnabled: (enabled) => set({ timerSoundEnabled: enabled }),
    }),
    {
      name: 'bakery-storage-session',
      storage: createJSONStorage(() => sessionStorage),
      version: 1,
      partialize: (state) => ({
        // Only persist session-level state, not data
        timerSoundEnabled: state.timerSoundEnabled,
        activeBook: state.activeBook,
      }),
    }
  )
);
