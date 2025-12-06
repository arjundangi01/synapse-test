import apiClient from "./client";
import type {
  CreateTemplateInput,
  UpdateTemplateInput,
  PaginationParams,
  FilterParams,
} from "../types/api";

export const templatesApi = {
  // Get all templates
  getTemplates: async (params?: PaginationParams & FilterParams & { visibility?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.pageSize) queryParams.append("pageSize", params.pageSize.toString());
    if (params?.search) queryParams.append("search", params.search);
    if (params?.visibility) queryParams.append("visibility", params.visibility);

    return apiClient.get(`/api/templates?${queryParams.toString()}`);
  },

  // Get template by ID
  getTemplateById: async (id: string) => {
    return apiClient.get(`/api/templates/${id}`);
  },

  // Create template
  createTemplate: async (data: CreateTemplateInput) => {
    return apiClient.post("/api/templates", data);
  },

  // Update template
  updateTemplate: async (id: string, data: UpdateTemplateInput) => {
    return apiClient.patch(`/api/templates/${id}`, data);
  },

  // Delete template
  deleteTemplate: async (id: string) => {
    return apiClient.delete(`/api/templates/${id}`);
  },
};

