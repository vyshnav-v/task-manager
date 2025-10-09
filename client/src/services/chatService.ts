import axios from "../utils/axios";
import type { Message, ApiResponse } from "../types";

export const chatService = {
  async getMessages(roomId: string): Promise<ApiResponse<Message[]>> {
    const response = await axios.get(`/chat/rooms/${roomId}/messages`);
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
