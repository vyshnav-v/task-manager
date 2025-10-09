import axios from "../utils/axios";
import type { Task, CreateTaskInput, ApiResponse } from "../types";

export const taskService = {
  async getTasks(filters?: {
    status?: string;
    priority?: string;
    category?: string;
  }): Promise<ApiResponse<Task[]>> {
    const response = await axios.get("/tasks", { params: filters });
    return response.data;
  },

  async getTask(id: string): Promise<ApiResponse<Task>> {
    const response = await axios.get(`/tasks/${id}`);
    return response.data;
  },

  async createTask(task: CreateTaskInput): Promise<ApiResponse<Task>> {
    const response = await axios.post("/tasks", task);
    return response.data;
  },

  async updateTask(
    id: string,
    task: Partial<CreateTaskInput>
  ): Promise<ApiResponse<Task>> {
    const response = await axios.put(`/tasks/${id}`, task);
    return response.data;
  },

  async deleteTask(id: string): Promise<ApiResponse<null>> {
    const response = await axios.delete(`/tasks/${id}`);
    return response.data;
  },
};
