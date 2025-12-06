import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi, categoriesApi } from "@/lib/api/projects.api";
import { useToast } from "@/hooks/use-toast";
import type {
  CreateProjectInput,
  UpdateProjectInput,
  CreateProjectMemberInput,
  CreateIntegrationInput,
  CreateCategoryInput,
} from "@/lib/types/api";

// Query keys
export const projectKeys = {
  all: ["projects"] as const,
  lists: () => [...projectKeys.all, "list"] as const,
  list: (filters?: Record<string, any>) => [...projectKeys.lists(), filters] as const,
  details: () => [...projectKeys.all, "detail"] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
  members: (id: string) => [...projectKeys.detail(id), "members"] as const,
  documents: (id: string) => [...projectKeys.detail(id), "documents"] as const,
};

export const categoryKeys = {
  all: ["categories"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
  list: (organizationId?: string) => [...categoryKeys.lists(), organizationId] as const,
};

// Projects hooks
export function useProjects(filters?: Record<string, any>) {
  return useQuery({
    queryKey: projectKeys.list(filters),
    queryFn: () => projectsApi.getProjects(filters),
    select: (response) => response.data,
  });
}

export function useProject(id: string | null) {
  return useQuery({
    queryKey: projectKeys.detail(id!),
    queryFn: () => projectsApi.getProjectById(id!),
    select: (response) => response.data,
    enabled: !!id,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: CreateProjectInput) => projectsApi.createProject(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Project created successfully",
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

export function useUpdateProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProjectInput }) =>
      projectsApi.updateProject(id, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Project updated successfully",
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

export function useDeleteProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: string) => projectsApi.deleteProject(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Project deleted successfully",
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

export function useAddProjectMember() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: Omit<CreateProjectMemberInput, "projectId"> }) =>
      projectsApi.addMember(projectId, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.members(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
      toast({
        title: "Success",
        description: response.message || "Member added successfully",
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

export function useUpdateProjectMemberRole() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, userId, role }: { projectId: string; userId: string; role: string }) =>
      projectsApi.updateMemberRole(projectId, userId, role),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.members(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
      toast({
        title: "Success",
        description: response.message || "Member role updated successfully",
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

export function useRemoveProjectMember() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, userId }: { projectId: string; userId: string }) =>
      projectsApi.removeMember(projectId, userId),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.members(variables.projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) });
      toast({
        title: "Success",
        description: response.message || "Member removed successfully",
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

// Categories hooks
export function useCategories(organizationId?: string) {
  return useQuery({
    queryKey: categoryKeys.list(organizationId),
    queryFn: () => categoriesApi.getCategories(organizationId),
    select: (response) => {
      // Handle different response structures
      if (Array.isArray(response)) {
        return response;
      }
      if (response?.data) {
        return Array.isArray(response.data) ? response.data : [];
      }
      return [];
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: CreateCategoryInput) => categoriesApi.createCategory(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Category created successfully",
      });
      // Return the category data for use in components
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

