import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/lib/utils/errors";
import type {
  CreateComplianceReportInput,
  ComplianceReportWithIssues,
} from "@/lib/types/api";
import type { ComplianceStatus, ComplianceIssueType, ComplianceIssueSeverity } from "@prisma/client";

export class ComplianceService {
  // Generate compliance report
  async generateReport(input: CreateComplianceReportInput): Promise<ComplianceReportWithIssues> {
    // Verify project exists
    const project = await prisma.project.findUnique({
      where: { id: input.projectId },
    });

    if (!project) {
      throw new NotFoundError("Project", input.projectId);
    }

    // Mock compliance checking logic
    // In production, this would analyze the project and documents
    const issues = [
      {
        type: "MISSING" as ComplianceIssueType,
        severity: "HIGH" as ComplianceIssueSeverity,
        title: "Missing Code Review Process",
        description: "The project does not have a documented code review process",
        location: "Documentation",
        suggestedFix: "Add a section describing the code review workflow and requirements",
        resolved: false,
      },
      {
        type: "VIOLATION" as ComplianceIssueType,
        severity: "MEDIUM" as ComplianceIssueSeverity,
        title: "Inconsistent Naming Conventions",
        description: "Code uses mixed naming conventions (camelCase and snake_case)",
        location: "src/components/",
        suggestedFix: "Standardize to camelCase for JavaScript/TypeScript files",
        resolved: false,
      },
    ];

    // Create report
    const report = await prisma.complianceReport.create({
      data: {
        projectId: input.projectId,
        status: issues.length > 0 ? "NON_COMPLIANT" : "COMPLIANT",
        generatedBy: input.generatedBy || "system",
        issues: {
          create: issues,
        },
      },
      include: {
        project: true,
        issues: true,
      },
    });

    return report as ComplianceReportWithIssues;
  }

  // Get compliance report
  async getReport(id: string): Promise<ComplianceReportWithIssues> {
    const report = await prisma.complianceReport.findUnique({
      where: { id },
      include: {
        project: true,
        issues: {
          orderBy: [
            { severity: "asc" },
            { createdAt: "desc" },
          ],
        },
      },
    });

    if (!report) {
      throw new NotFoundError("Compliance Report", id);
    }

    return report as ComplianceReportWithIssues;
  }

  // Get reports by project
  async getReportsByProject(projectId: string): Promise<ComplianceReportWithIssues[]> {
    return prisma.complianceReport.findMany({
      where: { projectId },
      include: {
        project: true,
        issues: true,
      },
      orderBy: { generatedAt: "desc" },
    }) as Promise<ComplianceReportWithIssues[]>;
  }

  // Update issue resolution
  async updateIssueResolution(issueId: string, resolved: boolean): Promise<void> {
    await prisma.complianceIssue.update({
      where: { id: issueId },
      data: {
        resolved,
        resolvedAt: resolved ? new Date() : null,
      },
    });
  }
}

export const complianceService = new ComplianceService();

