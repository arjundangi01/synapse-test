import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { complianceApi } from "@/lib/api/compliance.api";
import { useToast } from "@/hooks/use-toast";

// Query keys
export const complianceKeys = {
  all: ["compliance"] as const,
  reports: (projectId: string) => [...complianceKeys.all, "reports", projectId] as const,
  report: (id: string) => [...complianceKeys.all, "report", id] as const,
};

// Compliance hooks
export function useComplianceReports(projectId: string | null) {
  return useQuery({
    queryKey: complianceKeys.reports(projectId!),
    queryFn: () => complianceApi.getReportsByProject(projectId!),
    select: (response) => response.data,
    enabled: !!projectId,
  });
}

export function useGenerateComplianceReport() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ projectId, generatedBy }: { projectId: string; generatedBy?: string }) =>
      complianceApi.generateReport(projectId, { generatedBy }),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.reports(variables.projectId) });
      toast({
        title: "Success",
        description: response.message || "Compliance report generated successfully",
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

export function useUpdateIssueResolution() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ issueId, resolved }: { issueId: string; resolved: boolean }) =>
      complianceApi.updateIssueResolution(issueId, resolved),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: complianceKeys.all });
      toast({
        title: "Success",
        description: response.message || "Issue resolution updated successfully",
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

