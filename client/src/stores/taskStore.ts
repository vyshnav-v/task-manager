import { create } from "zustand";
import type { Task, CreateTaskInput } from "../types";
import { taskService } from "../services/taskService";

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    status?: string;
    priority?: string;
    category?: string;
  };
  fetchTasks: () => Promise<void>;
  fetchTask: (id: string) => Promise<void>;
  createTask: (task: CreateTaskInput) => Promise<void>;
  updateTask: (id: string, task: Partial<CreateTaskInput>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  setFilters: (filters: {
    status?: string;
    priority?: string;
    category?: string;
  }) => void;
  clearError: () => void;
  addTask: (task: Task) => void;
  updateTaskInStore: (task: Task) => void;
  removeTask: (taskId: string) => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  currentTask: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await taskService.getTasks(get().filters);
      set({ tasks: response.data || [], isLoading: false });
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to fetch tasks";
      set({ error: errorMessage, isLoading: false });
    }
  },

  fetchTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await taskService.getTask(id);
      set({ currentTask: response.data || null, isLoading: false });
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to fetch task";
      set({ error: errorMessage, isLoading: false });
    }
  },

  createTask: async (task) => {
    set({ isLoading: true, error: null });
    try {
      const response = await taskService.createTask(task);
      set((state) => ({
        tasks: [response.data!, ...state.tasks],
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to create task";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateTask: async (id, task) => {
    set({ isLoading: true, error: null });
    try {
      const response = await taskService.updateTask(id, task);
      set((state) => ({
        tasks: state.tasks.map((t) => (t._id === id ? response.data! : t)),
        currentTask:
          state.currentTask?._id === id ? response.data! : state.currentTask,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to update task";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deleteTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await taskService.deleteTask(id);
      set((state) => ({
        tasks: state.tasks.filter((t) => t._id !== id),
        currentTask: state.currentTask?._id === id ? null : state.currentTask,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to delete task";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  setFilters: (filters) => {
    set({ filters });
    get().fetchTasks();
  },

  clearError: () => set({ error: null }),

  // Real-time methods
  addTask: (task) => {
    set((state) => ({
      tasks: [task, ...state.tasks],
    }));
  },

  updateTaskInStore: (task) => {
    set((state) => ({
      tasks: state.tasks.map((t) => (t._id === task._id ? task : t)),
    }));
  },

  removeTask: (taskId) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t._id !== taskId),
    }));
  },
}));
