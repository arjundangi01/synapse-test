"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useProject } from "@/hooks/use-projects";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Users, Settings, FileText, CheckCircle2 } from "lucide-react";
import { ProjectDocuments } from "@/components/projects/project-documents";
import { ProjectMembers } from "@/components/projects/project-members";
import { ProjectIntegrations } from "@/components/projects/project-integrations";
import { ComplianceReport } from "@/components/projects/compliance-report";
import { BusinessModules } from "@/components/projects/business-modules";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const { data: project, isLoading } = useProject(projectId);
  const [activeTab, setActiveTab] = useState("overview");

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">Loading project...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Project not found</p>
          <Button onClick={() => router.push("/projects")} className="mt-4">
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  const isTechnical = project.type === "TECHNICAL";
  const isBusiness = project.type === "BUSINESS";

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        onClick={() => router.push("/projects")}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Projects
      </Button>

      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">{project.name}</h1>
            <p className="text-muted-foreground text-lg">{project.description}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
            <Button onClick={() => router.push(`/projects/${projectId}/documents/new`)}>
              <Plus className="mr-2 h-4 w-4" />
              New Document
            </Button>
          </div>
        </div>

        <div className="flex gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <span
              className="px-2 py-1 rounded-full text-white text-xs"
              style={{ backgroundColor: project.category?.color || "#3b82f6" }}
            >
              {project.category?.name || "Uncategorized"}
            </span>
          </span>
          <span className="capitalize">{project.type.toLowerCase()}</span>
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {project._count?.members || project.members?.length || 0} members
          </span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="documents">
            Documents
            {project._count?.documents && project._count.documents > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-primary/10 rounded-full">
                {project._count.documents}
              </span>
            )}
          </TabsTrigger>
          {isBusiness && <TabsTrigger value="modules">Modules</TabsTrigger>}
          {isTechnical && <TabsTrigger value="compliance">Compliance</TabsTrigger>}
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Project Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Type</p>
                  <p className="capitalize">{project.type.toLowerCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Category</p>
                  <p>{project.category?.name || "Uncategorized"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <p className="capitalize">{project.status.toLowerCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Created</p>
                  <p>{new Date(project.createdAt).toLocaleDateString()}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setActiveTab("documents")}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Create Document
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setActiveTab("members")}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Manage Members
                </Button>
                {isTechnical && (
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => setActiveTab("compliance")}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Check Compliance
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents">
          <ProjectDocuments projectId={projectId} />
        </TabsContent>

        {isBusiness && (
          <TabsContent value="modules">
            <BusinessModules projectId={projectId} />
          </TabsContent>
        )}

        {isTechnical && (
          <TabsContent value="compliance">
            <ComplianceReport projectId={projectId} />
          </TabsContent>
        )}

        <TabsContent value="members">
          <ProjectMembers projectId={projectId} />
        </TabsContent>

        <TabsContent value="integrations">
          <ProjectIntegrations projectId={projectId} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

