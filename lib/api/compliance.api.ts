import apiClient from "./client";
import type { CreateComplianceReportInput } from "../types/api";

export const complianceApi = {
  // Get compliance reports by project
  getReportsByProject: async (projectId: string) => {
    return apiClient.get(`/api/projects/${projectId}/compliance`);
  },

  // Generate compliance report
  generateReport: async (projectId: string, data?: { generatedBy?: string }) => {
    return apiClient.post(`/api/projects/${projectId}/compliance`, data || {});
  },

  // Update issue resolution
  updateIssueResolution: async (issueId: string, resolved: boolean) => {
    return apiClient.patch(`/api/compliance/issues/${issueId}`, { resolved });
  },
};

