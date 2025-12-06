import { create } from "zustand";
import type { Template, TemplateRule, TemplateRuleType } from "@/types";

interface TemplateStore {
  templates: Template[];
  selectedTemplate: Template | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setTemplates: (templates: Template[]) => void;
  addTemplate: (template: Template) => void;
  updateTemplate: (id: string, updates: Partial<Template>) => void;
  deleteTemplate: (id: string) => void;
  setSelectedTemplate: (template: Template | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getAvailableRules: () => TemplateRule[];
  checkRuleCompatibility: (rules: TemplateRule[]) => {
    compatible: boolean;
    conflicts: string[];
  };
}

const availableRuleTypes: {
  type: TemplateRuleType;
  name: string;
  description: string;
  category: string;
}[] = [
  {
    type: "sidebar-navigation",
    name: "Sidebar Navigation",
    description: "Hierarchical sections with collapsible folders",
    category: "Layout",
  },
  {
    type: "split-panel",
    name: "Split Panel",
    description: "Sidebar + editor layout",
    category: "Layout",
  },
  {
    type: "three-panel",
    name: "Three Panel",
    description: "Sidebar + editor + AI panel",
    category: "Layout",
  },
  {
    type: "toc",
    name: "Table of Contents",
    description: "Floating TOC with sticky headings",
    category: "Layout",
  },
  {
    type: "writing-mode",
    name: "Writing Mode",
    description: "Rich text blocks, headings, code blocks",
    category: "Content",
  },
  {
    type: "canvas-mode",
    name: "Canvas Mode",
    description: "Freehand drawing, diagrams, sticky notes",
    category: "Content",
  },
  {
    type: "mixed-mode",
    name: "Mixed Mode",
    description: "Mix text, code, and drawings",
    category: "Content",
  },
  {
    type: "structured-form",
    name: "Structured Form",
    description: "Enforce fields like title, objectives, criteria",
    category: "Content",
  },
  {
    type: "version-control",
    name: "Version Control",
    description: "Version history, branching, approvals",
    category: "Behavior",
  },
  {
    type: "locking",
    name: "Locking",
    description: "Lock sections from editing for specific roles",
    category: "Behavior",
  },
  {
    type: "review-workflow",
    name: "Review Workflow",
    description: "Require review and approval before publishing",
    category: "Behavior",
  },
  {
    type: "compliance-check",
    name: "Compliance Check",
    description: "Auto-run compliance rules for technical projects",
    category: "Behavior",
  },
  {
    type: "tagging",
    name: "Tagging",
    description: "Auto-apply tags or require tags at creation",
    category: "Search",
  },
  {
    type: "cross-references",
    name: "Cross References",
    description: "Automatic backlinking and related content",
    category: "Search",
  },
  {
    type: "repo-linking",
    name: "Repo Linking",
    description: "Link to GitHub/GitLab repositories",
    category: "Integrations",
  },
  {
    type: "design-embed",
    name: "Design Embed",
    description: "Embed Figma designs and prototypes",
    category: "Integrations",
  },
  {
    type: "live-preview",
    name: "Live Preview",
    description: "Live code and design prototype previews",
    category: "Integrations",
  },
  {
    type: "export",
    name: "Export",
    description: "PDF/HTML export presets, print-friendly layout",
    category: "Rendering",
  },
  {
    type: "accessibility",
    name: "Accessibility",
    description: "WCAG compliance checks",
    category: "Rendering",
  },
];

export const useTemplateStore = create<TemplateStore>((set, get) => ({
  templates: [],
  selectedTemplate: null,
  isLoading: false,
  error: null,

  setTemplates: (templates) => set({ templates }),
  addTemplate: (template) =>
    set((state) => ({ templates: [...state.templates, template] })),
  updateTemplate: (id, updates) =>
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    })),
  deleteTemplate: (id) =>
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
      selectedTemplate:
        state.selectedTemplate?.id === id ? null : state.selectedTemplate,
    })),
  setSelectedTemplate: (template) => set({ selectedTemplate: template }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  getAvailableRules: () => {
    return availableRuleTypes.map((ruleType) => ({
      type: ruleType.type,
      enabled: false,
      config: {},
      priority: 0,
    }));
  },

  checkRuleCompatibility: (rules) => {
    const enabledRules = rules.filter((r) => r.enabled);
    const conflicts: string[] = [];

    // Normalize rule types for comparison
    const normalizeType = (type: string) =>
      type.toUpperCase().replace(/-/g, "_");
    const normalizedRules = enabledRules.map((r) => ({
      ...r,
      normalizedType: normalizeType(r.type),
    }));

    // Check for conflicting layout rules
    const layoutRules = normalizedRules.filter((r) =>
      ["SIDEBAR_NAVIGATION", "SPLIT_PANEL", "THREE_PANEL"].includes(
        r.normalizedType
      )
    );
    if (layoutRules.length > 1) {
      conflicts.push("Multiple layout rules cannot be enabled simultaneously");
    }

    // Check for conflicting content mode rules
    const contentModeRules = normalizedRules.filter((r) =>
      ["WRITING_MODE", "CANVAS_MODE", "MIXED_MODE", "STRUCTURED_FORM"].includes(
        r.normalizedType
      )
    );

    // If both WRITING_MODE and CANVAS_MODE are selected, suggest MIXED_MODE
    const hasWriting = normalizedRules.some(
      (r) => r.normalizedType === "WRITING_MODE"
    );
    const hasCanvas = normalizedRules.some(
      (r) => r.normalizedType === "CANVAS_MODE"
    );
    const hasMixed = normalizedRules.some(
      (r) => r.normalizedType === "MIXED_MODE"
    );

    if (hasWriting && hasCanvas && !hasMixed) {
      // This will be auto-converted, so it's compatible but show info
      // Don't add as conflict - it will be auto-resolved
    } else if (contentModeRules.length > 1 && !hasMixed) {
      conflicts.push(
        "Multiple content mode rules conflict (use mixed-mode to combine)"
      );
    }

    return {
      compatible: conflicts.length === 0,
      conflicts,
    };
  },
}));
