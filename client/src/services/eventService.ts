import axios from "../utils/axios";
import type { Event, ApiResponse } from "../types";

export const eventService = {
  async getEvents(): Promise<ApiResponse<Event[]>> {
    const response = await axios.get("/events");
    return response.data;
  },

  async getEvent(id: string): Promise<ApiResponse<Event>> {
    const response = await axios.get(`/events/${id}`);
    return response.data;
  },

  async createEvent(event: {
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
    location?: string;
  }): Promise<ApiResponse<Event>> {
    const response = await axios.post("/events", event);
    return response.data;
  },

  async updateEvent(
    id: string,
    event: Partial<Event>
  ): Promise<ApiResponse<Event>> {
    const response = await axios.put(`/events/${id}`, event);
    return response.data;
  },

  async deleteEvent(id: string): Promise<ApiResponse<null>> {
    const response = await axios.delete(`/events/${id}`);
    return response.data;
  },
};
