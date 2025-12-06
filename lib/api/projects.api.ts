import apiClient from "./client";
import type {
  CreateProjectInput,
  UpdateProjectInput,
  CreateProjectMemberInput,
  CreateIntegrationInput,
  CreateCategoryInput,
  PaginationParams,
  FilterParams,
} from "../types/api";

export const projectsApi = {
  // Get all projects
  getProjects: async (params?: PaginationParams & FilterParams) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.pageSize) queryParams.append("pageSize", params.pageSize.toString());
    if (params?.search) queryParams.append("search", params.search);
    if (params?.type) queryParams.append("type", params.type);
    if (params?.status) queryParams.append("status", params.status);
    if (params?.categoryId) queryParams.append("categoryId", params.categoryId);
    if (params?.organizationId) queryParams.append("organizationId", params.organizationId);

    return apiClient.get(`/api/projects?${queryParams.toString()}`);
  },

  // Get project by ID
  getProjectById: async (id: string) => {
    return apiClient.get(`/api/projects/${id}`);
  },

  // Create project
  createProject: async (data: CreateProjectInput) => {
    return apiClient.post("/api/projects", data);
  },

  // Update project
  updateProject: async (id: string, data: UpdateProjectInput) => {
    return apiClient.patch(`/api/projects/${id}`, data);
  },

  // Delete project
  deleteProject: async (id: string) => {
    return apiClient.delete(`/api/projects/${id}`);
  },

  // Add member
  addMember: async (projectId: string, data: Omit<CreateProjectMemberInput, "projectId">) => {
    return apiClient.post(`/api/projects/${projectId}/members`, data);
  },

  // Update member role
  updateMemberRole: async (projectId: string, userId: string, role: string) => {
    return apiClient.patch(`/api/projects/${projectId}/members/${userId}`, { role });
  },

  // Remove member
  removeMember: async (projectId: string, userId: string) => {
    return apiClient.delete(`/api/projects/${projectId}/members/${userId}`);
  },

  // Add integration
  addIntegration: async (projectId: string, data: Omit<CreateIntegrationInput, "projectId">) => {
    return apiClient.post(`/api/projects/${projectId}/integrations`, data);
  },

  // Remove integration
  removeIntegration: async (projectId: string, integrationId: string) => {
    return apiClient.delete(`/api/projects/${projectId}/integrations/${integrationId}`);
  },
};

export const categoriesApi = {
  // Get all categories
  getCategories: async (organizationId?: string) => {
    const queryParams = organizationId ? `?organizationId=${organizationId}` : "";
    return apiClient.get(`/api/categories${queryParams}`);
  },

  // Create category
  createCategory: async (data: CreateCategoryInput) => {
    return apiClient.post("/api/categories", data);
  },

  // Update category
  updateCategory: async (id: string, data: Partial<CreateCategoryInput>) => {
    return apiClient.patch(`/api/categories/${id}`, data);
  },

  // Delete category
  deleteCategory: async (id: string) => {
    return apiClient.delete(`/api/categories/${id}`);
  },
};

