"use client";

import { useParams, useRouter } from "next/navigation";
import { useTemplate } from "@/hooks/use-templates";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Star, Settings, Copy } from "lucide-react";

export default function TemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.id as string;
  const { data: template, isLoading } = useTemplate(templateId);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">Loading template...</div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Template not found</p>
          <Button onClick={() => router.push("/templates")} className="mt-4">
            Back to Templates
          </Button>
        </div>
      </div>
    );
  }

  type TemplateRule = {
    type: string;
    enabled: boolean;
    config?: Record<string, any>;
    priority?: number;
  };

  const allRules = (template.rules || []) as TemplateRule[];
  const enabledRules = allRules.filter((r) => r.enabled);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Button
        variant="ghost"
        onClick={() => router.push("/templates")}
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Templates
      </Button>

      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              {template.name}
              {template.isPreset && (
                <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
              )}
            </h1>
            <p className="text-muted-foreground text-lg">
              {template.description}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button>
              <Copy className="mr-2 h-4 w-4" />
              Use Template
            </Button>
          </div>
        </div>

        <div className="flex gap-4 text-sm text-muted-foreground">
          <span className="capitalize">
            {template.visibility.toLowerCase()}
          </span>
          <span>Version {template.version}</span>
          <span>
            Created {new Date(template.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Template Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Name</p>
                  <p className="font-medium">{template.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Description
                  </p>
                  <p>{template.description}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Category</p>
                  <p>{template.metadata?.category || "Uncategorized"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Visibility
                  </p>
                  <p className="capitalize">
                    {template.visibility.toLowerCase()}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {template.metadata?.tags &&
                  template.metadata.tags.length > 0 ? (
                    template.metadata.tags.map((tag: string) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No tags</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Rules Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {enabledRules.map((rule) => (
                  <div key={rule.type} className="p-3 border rounded-lg">
                    <p className="font-medium text-sm">
                      {rule.type.replace(/_/g, " ")}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Priority: {rule.priority ?? 0}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Enabled Rules</CardTitle>
              <CardDescription>
                {enabledRules.length} rule(s) are currently enabled
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {enabledRules.map((rule) => (
                  <div key={rule.type} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">
                          {rule.type.replace(/_/g, " ")}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Priority: {rule.priority ?? 0}
                        </p>
                        {rule.config && Object.keys(rule.config).length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs font-medium">
                              Configuration:
                            </p>
                            <pre className="text-xs bg-muted p-2 rounded mt-1">
                              {JSON.stringify(rule.config, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview">
          <Card>
            <CardHeader>
              <CardTitle>Template Preview</CardTitle>
              <CardDescription>
                Preview how documents created from this template will look
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted rounded-lg p-8 min-h-[400px] flex items-center justify-center">
                <div className="text-center">
                  <p className="text-lg font-semibold mb-2">Template Preview</p>
                  <p className="text-sm text-muted-foreground">
                    This would show a live preview of the template layout
                  </p>
                  <p className="text-xs text-muted-foreground mt-4">
                    Preview would render based on enabled rules:{" "}
                    {enabledRules.map((r) => r.type).join(", ")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
