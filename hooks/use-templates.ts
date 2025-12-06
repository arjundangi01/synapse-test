import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { templatesApi } from "@/lib/api/templates.api";
import { useToast } from "@/hooks/use-toast";
import type { CreateTemplateInput, UpdateTemplateInput } from "@/lib/types/api";

// Query keys
export const templateKeys = {
  all: ["templates"] as const,
  lists: () => [...templateKeys.all, "list"] as const,
  list: (filters?: Record<string, any>) => [...templateKeys.lists(), filters] as const,
  details: () => [...templateKeys.all, "detail"] as const,
  detail: (id: string) => [...templateKeys.details(), id] as const,
};

// Templates hooks
export function useTemplates(filters?: Record<string, any>) {
  return useQuery({
    queryKey: templateKeys.list(filters),
    queryFn: () => templatesApi.getTemplates(filters),
    select: (response) => response.data,
  });
}

export function useTemplate(id: string | null) {
  return useQuery({
    queryKey: templateKeys.detail(id!),
    queryFn: () => templatesApi.getTemplateById(id!),
    select: (response) => response.data,
    enabled: !!id,
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: CreateTemplateInput) => templatesApi.createTemplate(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: templateKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Template created successfully",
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

export function useUpdateTemplate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTemplateInput }) =>
      templatesApi.updateTemplate(id, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: templateKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: templateKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Template updated successfully",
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

export function useDeleteTemplate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: string) => templatesApi.deleteTemplate(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: templateKeys.lists() });
      toast({
        title: "Success",
        description: response.message || "Template deleted successfully",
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

