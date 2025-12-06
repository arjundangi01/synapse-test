"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCreateProject, useCategories, useCreateCategory } from "@/hooks/use-projects";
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
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";

export default function NewProjectPage() {
  const router = useRouter();
  const createProject = useCreateProject();
  const { data: categoriesData, isLoading: categoriesLoading, error: categoriesError } = useCategories();
  const createCategory = useCreateCategory();
  
  // Handle different response structures
  const categories = Array.isArray(categoriesData) 
    ? categoriesData 
    : categoriesData?.data 
    ? categoriesData.data 
    : [];
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "TECHNICAL" as "TECHNICAL" | "BUSINESS",
    categoryId: "",
    status: "ACTIVE" as "ACTIVE" | "ARCHIVED" | "COMPLETED",
  });
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);

  useEffect(() => {
    if (categories.length > 0 && !formData.categoryId) {
      setFormData((prev) => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [categories, formData.categoryId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.description || !formData.categoryId) {
      return;
    }

    try {
      const result = await createProject.mutateAsync({
        name: formData.name,
        description: formData.description,
        type: formData.type,
        categoryId: formData.categoryId,
        status: formData.status,
      });

      if (result) {
        router.push(`/projects/${result.id}`);
      }
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    try {
      const result = await createCategory.mutateAsync({
        name: newCategoryName,
        color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
      });

      if (result) {
        // The mutation returns response.data from onSuccess
        const categoryId = result?.id || (typeof result === 'string' ? result : null);
        if (categoryId) {
          setFormData({ ...formData, categoryId });
        }
        setNewCategoryName("");
        setShowNewCategory(false);
      }
    } catch (error) {
      // Error is handled by the hook
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Projects
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Create New Project</CardTitle>
          <CardDescription>
            Set up a new project for your organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Enter project name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe your project"
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Project Type *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) =>
                      setFormData({ ...formData, type: v as "TECHNICAL" | "BUSINESS" })
                    }
                  >
                    <SelectTrigger id="type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TECHNICAL">Technical</SelectItem>
                      <SelectItem value="BUSINESS">Business</SelectItem>
                    </SelectContent>
                  </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <div className="flex gap-2">
                  <Select
                    value={formData.categoryId || undefined}
                    onValueChange={(v) =>
                      setFormData({ ...formData, categoryId: v })
                    }
                    disabled={categoriesLoading}
                  >
                    <SelectTrigger id="category" className="flex-1">
                      <SelectValue 
                        placeholder={
                          categoriesLoading 
                            ? "Loading categories..." 
                            : categories.length === 0
                            ? "No categories available"
                            : "Select category"
                        } 
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {categoriesLoading ? (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          Loading categories...
                        </div>
                      ) : categories.length === 0 ? (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No categories available. Click + to create one.
                        </div>
                      ) : (
                        categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowNewCategory(!showNewCategory)}
                    title="Create new category"
                  >
                    +
                  </Button>
                </div>
                {showNewCategory && (
                  <div className="flex gap-2 mt-2">
                    <Input
                      placeholder="New category name"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleAddCategory()
                      }
                    />
                    <Button 
                      type="button" 
                      onClick={handleAddCategory}
                      disabled={!newCategoryName.trim() || createCategory.isPending}
                    >
                      {createCategory.isPending ? "Adding..." : "Add"}
                    </Button>
                  </div>
                )}
                {categoriesError && (
                  <p className="text-sm text-destructive">
                    Error loading categories. Please try again.
                  </p>
                )}
                {!categoriesLoading && categories.length === 0 && !showNewCategory && (
                  <p className="text-sm text-muted-foreground">
                    No categories available. Click + to create one.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createProject.isPending}>
                {createProject.isPending ? "Creating..." : "Create Project"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
