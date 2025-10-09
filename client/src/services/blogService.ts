import axios from "../utils/axios";
import type { Post, ApiResponse } from "../types";

export const blogService = {
  async getPosts(filters?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Post[]>> {
    const response = await axios.get("/posts", { params: filters });
    return response.data;
  },

  async getPost(id: string): Promise<ApiResponse<Post>> {
    const response = await axios.get(`/posts/${id}`);
    return response.data;
  },

  async createPost(post: {
    title: string;
    content: string;
  }): Promise<ApiResponse<Post>> {
    const response = await axios.post("/posts", post);
    return response.data;
  },

  async updatePost(
    id: string,
    post: { title?: string; content?: string }
  ): Promise<ApiResponse<Post>> {
    const response = await axios.put(`/posts/${id}`, post);
    return response.data;
  },

  async deletePost(id: string): Promise<ApiResponse<null>> {
    const response = await axios.delete(`/posts/${id}`);
    return response.data;
  },
};
