import { z } from "zod";
import { ValidationError } from "./errors";

// Common validation schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const idSchema = z.object({
  id: z.string().min(1),
});

// Project schemas
export const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().min(1),
  type: z.enum(["TECHNICAL", "BUSINESS"]),
  categoryId: z.string().min(1),
  status: z.enum(["ACTIVE", "ARCHIVED", "COMPLETED"]).optional(),
  organizationId: z.string().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

// Document schemas
export const createDocumentSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(1).max(255),
  content: z.string().optional(),
  templateId: z.string().optional(),
  inheritance: z.enum(["linked", "snapshot"]).optional(),
});

export const updateDocumentSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z.string().optional(),
  sidebarStructure: z.array(z.any()).optional(),
  canvasData: z.string().optional(), // JSON stringified canvas data
});

// Template rule types enum
const TemplateRuleTypeEnum = z.enum([
  "SIDEBAR_NAVIGATION",
  "SPLIT_PANEL",
  "THREE_PANEL",
  "TOC",
  "WRITING_MODE",
  "CANVAS_MODE",
  "MIXED_MODE",
  "STRUCTURED_FORM",
  "VERSION_CONTROL",
  "LOCKING",
  "REVIEW_WORKFLOW",
  "COMPLIANCE_CHECK",
  "TAGGING",
  "CROSS_REFERENCES",
  "REPO_LINKING",
  "DESIGN_EMBED",
  "LIVE_PREVIEW",
  "EXPORT",
  "ACCESSIBILITY",
]);

// Helper function to normalize rule type (convert kebab-case/snake-case to UPPER_SNAKE_CASE)
function normalizeRuleType(type: string): string {
  // If already in correct format, return as is
  if (TemplateRuleTypeEnum.safeParse(type).success) {
    return type;
  }

  // Convert kebab-case or snake-case to UPPER_SNAKE_CASE
  const normalized = type.toUpperCase().replace(/-/g, "_").replace(/ /g, "_");

  // Check if normalized value is valid
  if (TemplateRuleTypeEnum.safeParse(normalized).success) {
    return normalized;
  }

  // Return original if can't normalize
  return type;
}

// Template schemas
export const createTemplateSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().min(1),
  rules: z.array(
    z.object({
      type: z.string().transform(normalizeRuleType).pipe(TemplateRuleTypeEnum),
      enabled: z.boolean(),
      config: z.record(z.any()).optional(),
      priority: z.number().int().min(0).optional(),
    })
  ),
  metadata: z
    .object({
      tags: z.array(z.string()).optional(),
      category: z.string().optional(),
      thumbnail: z.string().optional(),
      preview: z.string().optional(),
    })
    .optional(),
  visibility: z.enum(["ORG", "TEAM", "PRIVATE"]).optional(),
  isPreset: z.boolean().optional(),
});

export const updateTemplateSchema = createTemplateSchema.partial();

// Sidebar item schema
export const createSidebarItemSchema = z.object({
  documentId: z.string().min(1),
  title: z.string().min(1),
  type: z.enum(["DOCUMENT", "SECTION", "FOLDER"]),
  parentId: z.string().nullable().optional(),
  documentRefId: z.string().optional(),
  sectionId: z.string().optional(),
  icon: z.string().optional(),
  order: z.number().int().optional(),
});

// Validation helper
export function validate<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fields: Record<string, string[]> = {};
      error.errors.forEach((err) => {
        const path = err.path.join(".");
        if (!fields[path]) {
          fields[path] = [];
        }
        fields[path].push(err.message);
      });
      throw new ValidationError("Validation failed", fields);
    }
    throw error;
  }
}
