import { prisma } from "@/lib/prisma";
import { NotFoundError, ConflictError } from "@/lib/utils/errors";
import {
  processTemplateRules,
  validateTemplateRules,
} from "@/lib/utils/template-rules";
import type {
  CreateTemplateInput,
  UpdateTemplateInput,
  TemplateWithRelations,
  PaginationParams,
  FilterParams,
} from "@/lib/types/api";
import type { TemplateVisibility } from "@prisma/client";

export class TemplateService {
  // Get all templates
  async getTemplates(
    params: PaginationParams &
      FilterParams & { visibility?: TemplateVisibility }
  ): Promise<{ templates: TemplateWithRelations[]; total: number }> {
    const { page = 1, pageSize = 20, search, visibility } = params;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (visibility) where.visibility = visibility;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [templates, total] = await Promise.all([
      prisma.template.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          createdBy: true,
          rules: {
            orderBy: { priority: "asc" },
          },
          metadata: true,
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.template.count({ where }),
    ]);

    return { templates: templates as TemplateWithRelations[], total };
  }

  // Get template by ID
  async getTemplateById(id: string): Promise<TemplateWithRelations> {
    const template = await prisma.template.findUnique({
      where: { id },
      include: {
        createdBy: true,
        rules: {
          orderBy: { priority: "asc" },
        },
        metadata: true,
      },
    });

    if (!template) {
      throw new NotFoundError("Template", id);
    }

    return template as TemplateWithRelations;
  }

  // Create template
  async createTemplate(
    input: CreateTemplateInput & { createdById: string }
  ): Promise<TemplateWithRelations> {
    // Process rules: normalize, deduplicate, and resolve conflicts
    const processedRules = processTemplateRules(input.rules);

    // Validate processed rules
    const validation = validateTemplateRules(processedRules);
    if (!validation.valid) {
      throw new ConflictError(validation.errors.join("; "));
    }

    // Create template
    const template = await prisma.template.create({
      data: {
        name: input.name,
        description: input.description,
        version: 1,
        isPreset: input.isPreset || false,
        visibility: input.visibility || "PRIVATE",
        createdById: input.createdById,
        rules: {
          create: processedRules.map((rule) => ({
            type: rule.type as any,
            enabled: rule.enabled,
            config: rule.config || {},
            priority: rule.priority || 0,
          })),
        },
        metadata: input.metadata
          ? {
              create: {
                tags: input.metadata.tags || [],
                category: input.metadata.category,
                thumbnail: input.metadata.thumbnail,
                preview: input.metadata.preview,
              },
            }
          : undefined,
      },
      include: {
        createdBy: true,
        rules: {
          orderBy: { priority: "asc" },
        },
        metadata: true,
      },
    });

    return template as TemplateWithRelations;
  }

  // Update template
  async updateTemplate(
    id: string,
    input: UpdateTemplateInput
  ): Promise<TemplateWithRelations> {
    const template = await this.getTemplateById(id);

    // Check for rule conflicts if rules are being updated
    if (input.rules) {
      // Process rules: normalize, deduplicate, and resolve conflicts
      const processedRules = processTemplateRules(input.rules);

      // Validate processed rules
      const validation = validateTemplateRules(processedRules);
      if (!validation.valid) {
        throw new ConflictError(validation.errors.join("; "));
      }

      // Delete existing rules
      await prisma.templateRule.deleteMany({
        where: { templateId: id },
      });

      // Create new rules
      await prisma.templateRule.createMany({
        data: processedRules.map((rule) => ({
          templateId: id,
          type: rule.type as any,
          enabled: rule.enabled,
          config: rule.config || {},
          priority: rule.priority || 0,
        })),
      });
    }

    // Update template
    const updated = await prisma.template.update({
      where: { id },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.description && { description: input.description }),
        ...(input.visibility && { visibility: input.visibility }),
        ...(input.isPreset !== undefined && { isPreset: input.isPreset }),
        version: template.version + 1,
      },
    });

    // Update metadata if provided
    if (input.metadata) {
      if (template.metadata) {
        await prisma.templateMetadata.update({
          where: { templateId: id },
          data: {
            tags: input.metadata.tags || [],
            category: input.metadata.category,
            thumbnail: input.metadata.thumbnail,
            preview: input.metadata.preview,
          },
        });
      } else {
        await prisma.templateMetadata.create({
          data: {
            templateId: id,
            tags: input.metadata.tags || [],
            category: input.metadata.category,
            thumbnail: input.metadata.thumbnail,
            preview: input.metadata.preview,
          },
        });
      }
    }

    return this.getTemplateById(id);
  }

  // Delete template
  async deleteTemplate(id: string): Promise<void> {
    const template = await this.getTemplateById(id);

    // Check if template is used by any documents
    const documents = await prisma.document.count({
      where: { templateId: id },
    });

    if (documents > 0) {
      throw new ConflictError(
        "Cannot delete template that is used by documents"
      );
    }

    await prisma.template.delete({
      where: { id },
    });
  }
}

export const templateService = new TemplateService();
