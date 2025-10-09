import axios from "../utils/axios";
import type { ShortUrl, ApiResponse } from "../types";

export const urlService = {
  async getMyUrls(): Promise<ApiResponse<ShortUrl[]>> {
    const response = await axios.get("/urls/my-urls");
    return response.data;
  },

  async createShortUrl(data: {
    originalUrl: string;
    customCode?: string;
  }): Promise<ApiResponse<ShortUrl>> {
    const response = await axios.post("/urls", data);
    return response.data;
  },

  async deleteUrl(id: string): Promise<ApiResponse<null>> {
    const response = await axios.delete(`/urls/${id}`);
    return response.data;
  },
};
