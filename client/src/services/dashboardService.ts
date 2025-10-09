import axios from "../utils/axios";
import type { ApiResponse } from "../types";

interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  totalProducts: number;
  totalPosts: number;
  totalEvents: number;
  totalUrls: number;
  recentTasks: Array<{
    _id: string;
    title: string;
    status: string;
    dueDate?: string;
  }>;
}

export const dashboardService = {
  async getStats(): Promise<ApiResponse<DashboardStats>> {
    const response = await axios.get("/dashboard/stats");
    return response.data;
  },
};
