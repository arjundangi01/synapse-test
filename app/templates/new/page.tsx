"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTemplateStore } from "@/store/use-template-store";
import { useCreateTemplate } from "@/hooks/use-templates";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, AlertCircle, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TemplateRule } from "@/types";

export default function NewTemplatePage() {
  const router = useRouter();
  const { getAvailableRules, checkRuleCompatibility } = useTemplateStore();
  const createTemplate = useCreateTemplate();
  const [step, setStep] = useState<"preset" | "rules" | "metadata">("preset");
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [rules, setRules] = useState<TemplateRule[]>([]);
  const [metadata, setMetadata] = useState({
    name: "",
    description: "",
    tags: [] as string[],
    category: "",
    visibility: "ORG" as "ORG" | "TEAM" | "PRIVATE",
  });
  const [tagInput, setTagInput] = useState("");

  const presets = [
    {
      id: "rfc",
      name: "Engineering RFC",
      description: "Technical proposal template",
    },
    {
      id: "prd",
      name: "Product PRD",
      description: "Product requirements document",
    },
    {
      id: "campaign",
      name: "Marketing Campaign",
      description: "Marketing campaign plan",
    },
    { id: "blank", name: "Blank Template", description: "Start from scratch" },
  ];

  const availableRules = getAvailableRules();

  const handlePresetSelect = (presetId: string) => {
    setSelectedPreset(presetId);
    // Auto-configure rules based on preset
    if (presetId === "rfc") {
      setRules([
        { type: "SIDEBAR_NAVIGATION", enabled: true, config: {}, priority: 1 },
        { type: "WRITING_MODE", enabled: true, config: {}, priority: 2 },
        { type: "VERSION_CONTROL", enabled: true, config: {}, priority: 3 },
      ]);
    } else if (presetId === "prd") {
      setRules([
        { type: "STRUCTURED_FORM", enabled: true, config: {}, priority: 1 },
        { type: "REVIEW_WORKFLOW", enabled: true, config: {}, priority: 2 },
      ]);
    } else if (presetId === "campaign") {
      setRules([
        { type: "MIXED_MODE", enabled: true, config: {}, priority: 1 },
        { type: "TAGGING", enabled: true, config: {}, priority: 2 },
      ]);
    }
    setStep("rules");
  };

  const handleRuleToggle = (ruleType: string) => {
    setRules((prev) => {
      const existing = prev.find((r) => r.type === ruleType);
      if (existing) {
        return prev.map((r) =>
          r.type === ruleType ? { ...r, enabled: !r.enabled } : r
        );
      } else {
        return [
          ...prev,
          {
            type: ruleType as any,
            enabled: true,
            config: {},
            priority: prev.length + 1,
          },
        ];
      }
    });
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !metadata.tags.includes(tagInput.trim())) {
      setMetadata({
        ...metadata,
        tags: [...metadata.tags, tagInput.trim()],
      });
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setMetadata({
      ...metadata,
      tags: metadata.tags.filter((t) => t !== tag),
    });
  };

  const handleSubmit = async () => {
    if (!metadata.name || !metadata.description) {
      return;
    }

    // Process rules before sending - this will normalize, deduplicate, and resolve conflicts
    const { processTemplateRules } = await import("@/lib/utils/template-rules");
    const enabledRules = rules.filter((r) => r.enabled);
    const processedRules = processTemplateRules(enabledRules);

    try {
      const result = await createTemplate.mutateAsync({
        name: metadata.name,
        description: metadata.description,
        rules: processedRules.map((r) => ({
          type: r.type as any,
          enabled: r.enabled,
          config: r.config || {},
          priority: r.priority,
        })),
        metadata: {
          tags: metadata.tags,
          category: metadata.category,
        },
        visibility: metadata.visibility,
        isPreset: false,
      });

      if (result) {
        router.push(`/templates/${result.id}`);
      }
    } catch (error) {
      // Error handled by hook
    }
  };

  const compatibility = checkRuleCompatibility(rules.filter((r) => r.enabled));

  // Check if rules will be auto-converted
  const enabledRules = rules.filter((r) => r.enabled);
  const hasWriting = enabledRules.some(
    (r) => r.type === "WRITING_MODE" || r.type === "writing-mode"
  );
  const hasCanvas = enabledRules.some(
    (r) => r.type === "CANVAS_MODE" || r.type === "canvas-mode"
  );
  const hasMixed = enabledRules.some(
    (r) => r.type === "MIXED_MODE" || r.type === "mixed-mode"
  );
  const willAutoConvert = hasWriting && hasCanvas && !hasMixed;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Templates
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Create New Template</CardTitle>
          <CardDescription>
            Build a reusable document template with configurable rules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={step} onValueChange={(v) => setStep(v as any)}>
            <TabsList className="mb-6">
              <TabsTrigger value="preset">Choose Preset</TabsTrigger>
              <TabsTrigger value="rules">Configure Rules</TabsTrigger>
              <TabsTrigger value="metadata">Metadata</TabsTrigger>
            </TabsList>

            <TabsContent value="preset" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {presets.map((preset) => (
                  <Card
                    key={preset.id}
                    className={`cursor-pointer hover:border-primary transition-colors ${
                      selectedPreset === preset.id ? "border-primary" : ""
                    }`}
                    onClick={() => handlePresetSelect(preset.id)}
                  >
                    <CardHeader>
                      <CardTitle>{preset.name}</CardTitle>
                      <CardDescription>{preset.description}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
              {selectedPreset && (
                <div className="flex justify-end">
                  <Button onClick={() => setStep("rules")}>
                    Continue to Rules
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="rules" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Select Rules</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Choose which capabilities your template should have
                  </p>
                </div>

                {willAutoConvert && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                      <div>
                        <p className="font-medium text-blue-800 dark:text-blue-200">
                          Auto-Conversion Notice
                        </p>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                          Writing Mode and Canvas Mode will be automatically
                          combined into Mixed Mode when you create the template.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {compatibility.conflicts.length > 0 && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                      <div>
                        <p className="font-medium text-yellow-800 dark:text-yellow-200">
                          Rule Conflicts Detected
                        </p>
                        <ul className="list-disc list-inside text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                          {compatibility.conflicts.map((conflict, i) => (
                            <li key={i}>{conflict}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {availableRules.map((rule) => {
                    const isEnabled =
                      rules.find((r) => r.type === rule.type)?.enabled || false;
                    return (
                      <Card
                        key={rule.type}
                        className={`cursor-pointer hover:border-primary transition-colors ${
                          isEnabled ? "border-primary" : ""
                        }`}
                        onClick={() => handleRuleToggle(rule.type)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <Checkbox checked={isEnabled} />
                            <div className="flex-1">
                              <p className="font-medium">
                                {rule.type.replace(/-/g, " ")}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {rule.type === "sidebar-navigation" &&
                                  "Hierarchical sections with collapsible folders"}
                                {rule.type === "writing-mode" &&
                                  "Rich text blocks, headings, code blocks"}
                                {rule.type === "canvas-mode" &&
                                  "Freehand drawing, diagrams, sticky notes"}
                                {rule.type === "mixed-mode" &&
                                  "Mix text, code, and drawings"}
                                {rule.type === "version-control" &&
                                  "Version history, branching, approvals"}
                                {rule.type === "review-workflow" &&
                                  "Require review and approval before publishing"}
                                {rule.type === "compliance-check" &&
                                  "Auto-run compliance rules for technical projects"}
                                {rule.type === "tagging" &&
                                  "Auto-apply tags or require tags at creation"}
                                {rule.type === "cross-references" &&
                                  "Automatic backlinking and related content"}
                                {rule.type === "repo-linking" &&
                                  "Link to GitHub/GitLab repositories"}
                                {rule.type === "design-embed" &&
                                  "Embed Figma designs and prototypes"}
                                {rule.type === "export" &&
                                  "PDF/HTML export presets, print-friendly layout"}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep("preset")}>
                    Back
                  </Button>
                  <Button onClick={() => setStep("metadata")}>
                    Continue to Metadata
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="metadata" className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Template Name *</Label>
                  <Input
                    id="name"
                    value={metadata.name}
                    onChange={(e) =>
                      setMetadata({ ...metadata, name: e.target.value })
                    }
                    placeholder="Enter template name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={metadata.description}
                    onChange={(e) =>
                      setMetadata({ ...metadata, description: e.target.value })
                    }
                    placeholder="Describe your template"
                    rows={4}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={metadata.category}
                      onChange={(e) =>
                        setMetadata({ ...metadata, category: e.target.value })
                      }
                      placeholder="e.g., Technical, Marketing"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="visibility">Visibility</Label>
                    <Select
                      value={metadata.visibility}
                      onValueChange={(v) =>
                        setMetadata({ ...metadata, visibility: v as any })
                      }
                    >
                      <SelectTrigger id="visibility">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ORG">Organization</SelectItem>
                        <SelectItem value="TEAM">Team</SelectItem>
                        <SelectItem value="PRIVATE">Private</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Tags</Label>
                  <div className="flex gap-2">
                    <Input
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        (e.preventDefault(), handleAddTag())
                      }
                      placeholder="Add a tag"
                    />
                    <Button type="button" onClick={handleAddTag}>
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {metadata.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="cursor-pointer"
                        onClick={() => handleRemoveTag(tag)}
                      >
                        {tag} ×
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep("rules")}>
                    Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={createTemplate.isPending}
                  >
                    {createTemplate.isPending
                      ? "Creating..."
                      : "Create Template"}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
