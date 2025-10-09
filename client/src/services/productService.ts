import axios from "../utils/axios";
import type { Product, ApiResponse } from "../types";

export const productService = {
  async getProducts(filters?: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Product[]>> {
    const response = await axios.get("/products", { params: filters });
    return response.data;
  },

  async getProduct(id: string): Promise<ApiResponse<Product>> {
    const response = await axios.get(`/products/${id}`);
    return response.data;
  },

  async createProduct(
    product: Partial<Product>
  ): Promise<ApiResponse<Product>> {
    const response = await axios.post("/products", product);
    return response.data;
  },

  async updateProduct(
    id: string,
    product: Partial<Product>
  ): Promise<ApiResponse<Product>> {
    const response = await axios.put(`/products/${id}`, product);
    return response.data;
  },

  async deleteProduct(id: string): Promise<ApiResponse<null>> {
    const response = await axios.delete(`/products/${id}`);
    return response.data;
  },
};
