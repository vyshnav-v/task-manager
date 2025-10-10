import axios from "../utils/axios";
import type { Message, ApiResponse } from "../types";

export const chatService = {
  async getMessages(
    roomId: string,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<Message[]>> {
    const queryString = params
      ? `?page=${params.page || 1}&limit=${params.limit || 50}`
      : "?limit=50"; // Default to 50 most recent messages
    const response = await axios.get(
      `/chat/rooms/${roomId}/messages${queryString}`
    );
    return response.data;
  },

  async sendMessage(data: {
    room: string;
    content: string;
  }): Promise<ApiResponse<Message>> {
    const response = await axios.post("/chat/messages", data);
    return response.data;
  },
};
