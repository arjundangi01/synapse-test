"use client";

import { useState } from "react";
import { useComplianceReports, useGenerateComplianceReport, useUpdateIssueResolution } from "@/hooks/use-compliance";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, XCircle, RefreshCw } from "lucide-react";

interface ComplianceReportProps {
  projectId: string;
}

export function ComplianceReport({ projectId }: ComplianceReportProps) {
  const { data: reportsData } = useComplianceReports(projectId);
  const generateReport = useGenerateComplianceReport();
  const updateIssue = useUpdateIssueResolution();
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const reports = reportsData || [];
  const report = selectedReportId
    ? reports.find((r: any) => r.id === selectedReportId)
    : reports[0] || null;

  const handleGenerateReport = async () => {
    try {
      const result = await generateReport.mutateAsync({
        projectId,
        generatedBy: "system",
      });
      if (result) {
        setSelectedReportId(result.id);
      }
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleUpdateIssue = async (issueId: string, resolved: boolean) => {
    try {
      await updateIssue.mutateAsync({ issueId, resolved });
    } catch (error) {
      // Error handled by hook
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLIANT":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "NON_COMPLIANT":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "PENDING":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
      case "HIGH":
        return "destructive";
      case "MEDIUM":
        return "default";
      case "LOW":
        return "secondary";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Compliance Report</h2>
          <p className="text-muted-foreground">
            Check if your project follows organization-level practices
          </p>
        </div>
        <Button onClick={handleGenerateReport} disabled={generateReport.isPending}>
          <RefreshCw className={`mr-2 h-4 w-4 ${generateReport.isPending ? "animate-spin" : ""}`} />
          {generateReport.isPending ? "Generating..." : "Generate Report"}
        </Button>
      </div>

      {!report ? (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No compliance report yet</h3>
            <p className="text-muted-foreground mb-4">
              Generate a compliance report to check if your project follows organization practices
            </p>
            <Button onClick={handleGenerateReport} disabled={isGenerating}>
              <RefreshCw className={`mr-2 h-4 w-4 ${isGenerating ? "animate-spin" : ""}`} />
              Generate Report
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                <CardTitle>Report Status</CardTitle>
                <div className="flex items-center gap-2">
                  {getStatusIcon(report.status)}
                  <span className="capitalize font-semibold">{report.status.toLowerCase().replace(/_/g, " ")}</span>
                </div>
              </div>
              <CardDescription>
                Generated on {new Date(report.generatedAt).toLocaleString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Summary</p>
                  <div className="flex gap-4">
                    <div>
                      <p className="text-2xl font-bold text-red-500">
                        {report.issues.filter((i) => !i.resolved).length}
                      </p>
                      <p className="text-sm text-muted-foreground">Open Issues</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-green-500">
                        {report.issues.filter((i) => i.resolved).length}
                      </p>
                      <p className="text-sm text-muted-foreground">Resolved</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {report.issues.length}
                      </p>
                      <p className="text-sm text-muted-foreground">Total Issues</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Issues</h3>
            {report.issues.map((issue) => (
              <Card key={issue.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{issue.title}</CardTitle>
                        <Badge variant={getSeverityColor(issue.severity)}>
                          {issue.severity}
                        </Badge>
                        <Badge variant="outline" className="capitalize">
                          {issue.type.toLowerCase()}
                        </Badge>
                      </div>
                      <CardDescription>{issue.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {issue.location && (
                    <div>
                      <p className="text-sm font-medium mb-1">Location</p>
                      <p className="text-sm text-muted-foreground">{issue.location}</p>
                    </div>
                  )}
                  {issue.suggestedFix && (
                    <div>
                      <p className="text-sm font-medium mb-1">Suggested Fix</p>
                      <p className="text-sm text-muted-foreground">{issue.suggestedFix}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Button
                      variant={issue.resolved ? "outline" : "default"}
                      size="sm"
                      onClick={() => handleUpdateIssue(issue.id, !issue.resolved)}
                      disabled={updateIssue.isPending}
                    >
                      {issue.resolved ? "Mark as Unresolved" : "Mark as Resolved"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

