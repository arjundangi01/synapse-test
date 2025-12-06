"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTemplates } from "@/hooks/use-templates";
import { useCreateDocument } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";

export default function NewDocumentPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const { data: templatesData, isLoading: templatesLoading } = useTemplates();
  const createDocument = useCreateDocument();

  // Handle different response structures
  const templates = Array.isArray(templatesData)
    ? templatesData
    : templatesData?.data
    ? templatesData.data
    : [];

  const [formData, setFormData] = useState({
    title: "",
    templateId: "",
    inheritance: "snapshot" as "linked" | "snapshot",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      return;
    }

    try {
      const result = await createDocument.mutateAsync({
        projectId,
        data: {
          title: formData.title,
          content: "",
          templateId:
            formData.templateId && formData.templateId !== "none"
              ? formData.templateId
              : undefined,
          inheritance:
            formData.templateId && formData.templateId !== "none"
              ? formData.inheritance
              : undefined,
        },
      });

      if (result) {
        // The mutation returns response.data from onSuccess
        const document = result as any;
        const documentId =
          document?.id || (typeof result === "string" ? result : null);
        if (documentId) {
          router.push(`/projects/${projectId}/documents/${documentId}`);
        }
      }
    } catch (error) {
      // Error is handled by the hook
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Create New Document</CardTitle>
          <CardDescription>
            Create a new document for this project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Document Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Enter document title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="template">Template (Optional)</Label>
              <Select
                value={formData.templateId ? formData.templateId : "none"}
                onValueChange={(v) =>
                  setFormData({
                    ...formData,
                    templateId: v === "none" ? "" : v,
                  })
                }
                disabled={templatesLoading}
              >
                <SelectTrigger id="template">
                  <SelectValue
                    placeholder={
                      templatesLoading
                        ? "Loading templates..."
                        : "Select a template or leave blank"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Template</SelectItem>
                  {templatesLoading ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      Loading templates...
                    </div>
                  ) : templates.length === 0 ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      No templates available
                    </div>
                  ) : (
                    templates.map((template: any) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {formData.templateId && formData.templateId !== "none" && (
              <div className="space-y-2">
                <Label htmlFor="inheritance">Template Inheritance</Label>
                <Select
                  value={formData.inheritance || undefined}
                  onValueChange={(v) =>
                    setFormData({ ...formData, inheritance: v as any })
                  }
                >
                  <SelectTrigger id="inheritance">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="linked">
                      Linked - Receive template updates
                    </SelectItem>
                    <SelectItem value="snapshot">
                      Snapshot - One-time copy, independent
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  {formData.inheritance === "linked"
                    ? "Document will receive layout/behavior updates when template changes"
                    : "Document gets a one-time copy of template rules and is independent"}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createDocument.isPending}>
                {createDocument.isPending ? "Creating..." : "Create Document"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
