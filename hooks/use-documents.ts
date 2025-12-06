import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { documentsApi } from "@/lib/api/documents.api";
import { useToast } from "@/hooks/use-toast";
import type {
  CreateDocumentInput,
  UpdateDocumentInput,
  CreateChatMessageInput,
  CreateVisualDocInput,
} from "@/lib/types/api";

// Query keys
export const documentKeys = {
  all: ["documents"] as const,
  lists: () => [...documentKeys.all, "list"] as const,
  list: (projectId: string, filters?: Record<string, any>) =>
    [...documentKeys.lists(), projectId, filters] as const,
  details: () => [...documentKeys.all, "detail"] as const,
  detail: (id: string) => [...documentKeys.details(), id] as const,
  chat: (id: string) => [...documentKeys.detail(id), "chat"] as const,
  visuals: (id: string) => [...documentKeys.detail(id), "visuals"] as const,
  versions: (id: string) => [...documentKeys.detail(id), "versions"] as const,
};

// Documents hooks
export function useDocuments(projectId: string | null, filters?: Record<string, any>) {
  return useQuery({
    queryKey: documentKeys.list(projectId!, filters),
    queryFn: () => documentsApi.getDocumentsByProject(projectId!, filters),
    select: (response) => response.data,
    enabled: !!projectId,
  });
}

export function useDocument(id: string | null) {
  return useQuery({
    queryKey: documentKeys.detail(id!),
    queryFn: () => documentsApi.getDocumentById(id!),
    select: (response) => response.data,
    enabled: !!id,
  });
}

export function useCreateDocument() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: Omit<CreateDocumentInput, "projectId"> }) =>
      documentsApi.createDocument(projectId, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.list(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Document created successfully",
      });
      return response.data;
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateDocument() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDocumentInput }) =>
      documentsApi.updateDocument(id, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Document updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: string) => documentsApi.deleteDocument(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Document deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useChatMessages(documentId: string | null) {
  return useQuery({
    queryKey: documentKeys.chat(documentId!),
    queryFn: () => documentsApi.getChatMessages(documentId!),
    select: (response) => response.data,
    enabled: !!documentId,
  });
}

export function useAddChatMessage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ documentId, data }: { documentId: string; data: Omit<CreateChatMessageInput, "documentId"> }) =>
      documentsApi.addChatMessage(documentId, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.chat(variables.documentId) });
      toast({
        title: "Success",
        description: response.message || "Message sent successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useVisualDocs(documentId: string | null) {
  return useQuery({
    queryKey: documentKeys.visuals(documentId!),
    queryFn: () => documentsApi.getVisualDocs(documentId!),
    select: (response) => response.data,
    enabled: !!documentId,
  });
}

export function useCreateVisualDoc() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ documentId, data }: { documentId: string; data: Omit<CreateVisualDocInput, "documentId"> }) =>
      documentsApi.createVisualDoc(documentId, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.visuals(variables.documentId) });
      toast({
        title: "Success",
        description: response.message || "Visual documentation generated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDocumentVersions(documentId: string | null) {
  return useQuery({
    queryKey: documentKeys.versions(documentId!),
    queryFn: () => documentsApi.getDocumentVersions(documentId!),
    select: (response) => response.data,
    enabled: !!documentId,
  });
}

