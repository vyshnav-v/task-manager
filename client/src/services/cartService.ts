import axios from "../utils/axios";
import type { CartItem, ApiResponse } from "../types";

export const cartService = {
  async getCart(): Promise<ApiResponse<CartItem[]>> {
    const response = await axios.get("/cart");
    return response.data;
  },

  async addToCart(
    productId: string,
    quantity: number
  ): Promise<ApiResponse<CartItem>> {
    const response = await axios.post("/cart", {
      productId,
      quantity,
    });
    return response.data;
  },

  async updateCartItem(
    itemId: string,
    quantity: number
  ): Promise<ApiResponse<CartItem>> {
    const response = await axios.put(`/cart/${itemId}`, { quantity });
    return response.data;
  },

  async removeFromCart(itemId: string): Promise<ApiResponse<null>> {
    const response = await axios.delete(`/cart/${itemId}`);
    return response.data;
  },

  async clearCart(): Promise<ApiResponse<null>> {
    const response = await axios.delete("/cart");
    return response.data;
  },
};
