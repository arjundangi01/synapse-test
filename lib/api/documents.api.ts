import apiClient from "./client";
import type {
  CreateDocumentInput,
  UpdateDocumentInput,
  CreateSidebarItemInput,
  CreateChatMessageInput,
  CreateVisualDocInput,
  PaginationParams,
} from "../types/api";

export const documentsApi = {
  // Get documents by project
  getDocumentsByProject: async (projectId: string, params?: PaginationParams) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.pageSize) queryParams.append("pageSize", params.pageSize.toString());

    return apiClient.get(`/api/projects/${projectId}/documents?${queryParams.toString()}`);
  },

  // Get document by ID
  getDocumentById: async (id: string) => {
    return apiClient.get(`/api/documents/${id}`);
  },

  // Create document
  createDocument: async (projectId: string, data: Omit<CreateDocumentInput, "projectId">) => {
    return apiClient.post(`/api/projects/${projectId}/documents`, data);
  },

  // Update document
  updateDocument: async (id: string, data: UpdateDocumentInput) => {
    return apiClient.patch(`/api/documents/${id}`, data);
  },

  // Delete document
  deleteDocument: async (id: string) => {
    return apiClient.delete(`/api/documents/${id}`);
  },

  // Get chat messages
  getChatMessages: async (documentId: string) => {
    return apiClient.get(`/api/documents/${documentId}/chat`);
  },

  // Add chat message
  addChatMessage: async (documentId: string, data: Omit<CreateChatMessageInput, "documentId">) => {
    return apiClient.post(`/api/documents/${documentId}/chat`, data);
  },

  // Get visual docs
  getVisualDocs: async (documentId: string) => {
    return apiClient.get(`/api/documents/${documentId}/visuals`);
  },

  // Create visual doc
  createVisualDoc: async (documentId: string, data: Omit<CreateVisualDocInput, "documentId">) => {
    return apiClient.post(`/api/documents/${documentId}/visuals`, data);
  },

  // Get document versions
  getDocumentVersions: async (documentId: string) => {
    return apiClient.get(`/api/documents/${documentId}/versions`);
  },
};

