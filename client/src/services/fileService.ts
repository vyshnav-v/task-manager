import axios from "../utils/axios";
import type { ApiResponse } from "../types";

interface FileUpload {
  _id: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
  url: string;
  createdAt: string;
}

export const fileService = {
  async uploadFile(
    file: File,
    metadata?: {
      title?: string;
      description?: string;
    }
  ): Promise<ApiResponse<FileUpload>> {
    const formData = new FormData();
    formData.append("file", file);
    if (metadata?.title) formData.append("title", metadata.title);
    if (metadata?.description)
      formData.append("description", metadata.description);

    const response = await axios.post("/uploads", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  async getFiles(): Promise<ApiResponse<FileUpload[]>> {
    const response = await axios.get("/uploads");
    return response.data;
  },

  async downloadFile(id: string): Promise<Blob> {
    const response = await axios.get(`/uploads/${id}/download`, {
      responseType: "blob",
    });
    return response.data;
  },

  async updateFile(
    id: string,
    metadata: {
      title?: string;
      description?: string;
    }
  ): Promise<ApiResponse<FileUpload>> {
    const response = await axios.put(`/uploads/${id}`, metadata);
    return response.data;
  },

  async deleteFile(id: string): Promise<ApiResponse<null>> {
    const response = await axios.delete(`/uploads/${id}`);
    return response.data;
  },
};
