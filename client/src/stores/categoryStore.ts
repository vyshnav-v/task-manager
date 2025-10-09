import { create } from "zustand";
import type { Category, CreateCategoryInput } from "../types";
import { categoryService } from "../services/categoryService";

interface CategoryState {
  categories: Category[];
  currentCategory: Category | null;
  isLoading: boolean;
  error: string | null;
  fetchCategories: () => Promise<void>;
  fetchCategory: (id: string) => Promise<void>;
  createCategory: (category: CreateCategoryInput) => Promise<void>;
  updateCategory: (
    id: string,
    category: Partial<CreateCategoryInput>
  ) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useCategoryStore = create<CategoryState>((set) => ({
  categories: [],
  currentCategory: null,
  isLoading: false,
  error: null,

  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await categoryService.getCategories();
      set({ categories: response.data || [], isLoading: false });
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to fetch categories";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchCategory: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await categoryService.getCategory(id);
      set({ currentCategory: response.data || null, isLoading: false });
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to fetch category";
      set({ error: errorMessage, isLoading: false });
    }
  },

  createCategory: async (category) => {
    set({ isLoading: true, error: null });
    try {
      const response = await categoryService.createCategory(category);
      set((state) => ({
        categories: [...state.categories, response.data!],
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to create category";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateCategory: async (id, category) => {
    set({ isLoading: true, error: null });
    try {
      const response = await categoryService.updateCategory(id, category);
      set((state) => ({
        categories: state.categories.map((c) =>
          c._id === id ? response.data! : c
        ),
        currentCategory:
          state.currentCategory?._id === id
            ? response.data!
            : state.currentCategory,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to update category";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deleteCategory: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await categoryService.deleteCategory(id);
      set((state) => ({
        categories: state.categories.filter((c) => c._id !== id),
        currentCategory:
          state.currentCategory?._id === id ? null : state.currentCategory,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to delete category";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
