import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/lib/utils/errors";
import type {
  CreateDocumentInput,
  UpdateDocumentInput,
  DocumentWithRelations,
  CreateSidebarItemInput,
  CreateChatMessageInput,
  CreateVisualDocInput,
  PaginationParams,
} from "@/lib/types/api";
import type {
  ChatMessageRole,
  ChatFlagType,
  ChatFlagSeverity,
  VisualDocType,
  VisualDocFormat,
} from "@prisma/client";

export class DocumentService {
  // Get documents by project
  async getDocumentsByProject(
    projectId: string,
    params?: PaginationParams
  ): Promise<{ documents: DocumentWithRelations[]; total: number }> {
    const { page = 1, pageSize = 20 } = params || {};
    const skip = (page - 1) * pageSize;

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where: { projectId },
        skip,
        take: pageSize,
        include: {
          project: true,
          template: {
            include: {
              rules: true,
            },
          },
          createdBy: true,
          templateSnapshot: true,
          metadata: true,
          _count: {
            select: {
              versions: true,
              chatMessages: true,
            },
          },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.document.count({ where: { projectId } }),
    ]);

    return { documents: documents as DocumentWithRelations[], total };
  }

  // Get document by ID
  async getDocumentById(id: string): Promise<DocumentWithRelations> {
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        project: true,
        template: {
          include: {
            rules: true,
          },
        },
        createdBy: true,
        sections: {
          orderBy: { order: "asc" },
        },
        sidebarItems: {
          orderBy: { order: "asc" },
        },
        templateSnapshot: true,
        metadata: true,
        versions: {
          orderBy: { version: "desc" },
          take: 10,
        },
        _count: {
          select: {
            versions: true,
            chatMessages: true,
          },
        },
      },
    });

    if (!document) {
      throw new NotFoundError("Document", id);
    }

    return document as DocumentWithRelations;
  }

  // Create document
  async createDocument(
    input: CreateDocumentInput & { createdById: string }
  ): Promise<DocumentWithRelations> {
    // Verify project exists
    const project = await prisma.project.findUnique({
      where: { id: input.projectId },
    });

    if (!project) {
      throw new NotFoundError("Project", input.projectId);
    }

    // Get template if provided (for snapshot creation)
    let template = null;
    if (input.templateId) {
      template = await prisma.template.findUnique({
        where: { id: input.templateId },
        include: { rules: true },
      });

      if (!template) {
        throw new NotFoundError("Template", input.templateId);
      }
    }

    // Create document first
    const document = await prisma.document.create({
      data: {
        projectId: input.projectId,
        title: input.title,
        content: input.content || "",
        templateId: input.templateId,
        createdById: input.createdById,
        version: 1,
      },
      include: {
        project: true,
        template: {
          include: {
            rules: true,
          },
        },
        createdBy: true,
        _count: {
          select: {
            versions: true,
            chatMessages: true,
          },
        },
      },
    });

    // Create template snapshot only if inheritance is 'snapshot' and template exists
    if (input.templateId && template && input.inheritance === "snapshot") {
      await prisma.templateSnapshot.create({
        data: {
          documentId: document.id,
          templateId: template.id,
          version: template.version,
          rules: template.rules.map((r) => ({
            type: r.type,
            enabled: r.enabled,
            config: r.config,
            priority: r.priority,
          })),
        },
      });
    }

    // Apply template rules to document
    if (input.templateId && template) {
      const enabledRules = template.rules.filter((r) => r.enabled);

      // Initialize sidebar if template has sidebar-navigation rule
      const hasSidebar = enabledRules.some(
        (r) => r.type === "SIDEBAR_NAVIGATION" && r.enabled
      );

      if (hasSidebar) {
        // Get sidebar config from rule
        const sidebarRule = enabledRules.find(
          (r) => r.type === "SIDEBAR_NAVIGATION"
        );
        const sidebarConfig = (sidebarRule?.config as any) || {};
        const defaultItems = sidebarConfig.defaultItems || [
          { title: "Overview", type: "SECTION", sectionId: "overview" },
        ];

        // Create sidebar items based on config
        for (let i = 0; i < defaultItems.length; i++) {
          const item = defaultItems[i];
          await prisma.sidebarItem.create({
            data: {
              documentId: document.id,
              title: item.title,
              type: item.type || "SECTION",
              sectionId: item.sectionId,
              documentRefId: item.documentRefId,
              order: item.order ?? i,
              parentId: item.parentId || null,
              icon: item.icon,
            },
          });
        }
      }

      // Initialize document sections if structured form or sections are needed
      const hasStructuredForm = enabledRules.some(
        (r) => r.type === "STRUCTURED_FORM" && r.enabled
      );

      if (hasStructuredForm) {
        const structuredRule = enabledRules.find(
          (r) => r.type === "STRUCTURED_FORM"
        );
        const formConfig = (structuredRule?.config as any) || {};
        const defaultSections = formConfig.sections || [
          { title: "Introduction", content: "" },
          { title: "Details", content: "" },
          { title: "Conclusion", content: "" },
        ];

        for (let i = 0; i < defaultSections.length; i++) {
          const section = defaultSections[i];
          await prisma.documentSection.create({
            data: {
              documentId: document.id,
              title: section.title,
              content: section.content || "",
              order: section.order ?? i,
              parentId: section.parentId || null,
            },
          });
        }
      }
    }

    return this.getDocumentById(document.id);
  }

  // Update document
  async updateDocument(
    id: string,
    input: UpdateDocumentInput
  ): Promise<DocumentWithRelations> {
    const document = await this.getDocumentById(id);

    // Create version snapshot before update
    await prisma.documentVersion.create({
      data: {
        documentId: id,
        version: document.version,
        content: document.content,
        createdById: document.createdById,
      },
    });

    // Update document
    const updated = await prisma.document.update({
      where: { id },
      data: {
        ...(input.title && { title: input.title }),
        ...(input.content !== undefined && { content: input.content }),
        ...(input.canvasData && { canvasData: JSON.parse(input.canvasData) }),
        version: document.version + 1,
      },
    });

    // Update sidebar items if provided
    if (input.sidebarStructure) {
      // Delete existing sidebar items
      await prisma.sidebarItem.deleteMany({
        where: { documentId: id },
      });

      // Create new sidebar items
      await prisma.sidebarItem.createMany({
        data: input.sidebarStructure.map((item, index) => ({
          documentId: id,
          title: item.title,
          type: item.type,
          parentId: item.parentId,
          documentRefId: item.documentRefId,
          sectionId: item.sectionId,
          icon: item.icon,
          order: item.order ?? index,
        })),
      });
    }

    return this.getDocumentById(id);
  }

  // Delete document
  async deleteDocument(id: string): Promise<void> {
    await this.getDocumentById(id);
    await prisma.document.delete({
      where: { id },
    });
  }

  // Add sidebar item
  async addSidebarItem(input: CreateSidebarItemInput): Promise<void> {
    await this.getDocumentById(input.documentId);

    const maxOrder = await prisma.sidebarItem.count({
      where: {
        documentId: input.documentId,
        parentId: input.parentId || null,
      },
    });

    await prisma.sidebarItem.create({
      data: {
        ...input,
        order: input.order ?? maxOrder,
        parentId: input.parentId || null,
      },
    });
  }

  // Update sidebar item
  async updateSidebarItem(
    id: string,
    updates: Partial<CreateSidebarItemInput>
  ): Promise<void> {
    await prisma.sidebarItem.update({
      where: { id },
      data: updates,
    });
  }

  // Delete sidebar item
  async deleteSidebarItem(id: string): Promise<void> {
    await prisma.sidebarItem.delete({
      where: { id },
    });
  }

  // Add chat message
  async addChatMessage(input: CreateChatMessageInput): Promise<void> {
    await this.getDocumentById(input.documentId);

    const message = await prisma.chatMessage.create({
      data: {
        documentId: input.documentId,
        role: input.role,
        content: input.content,
      },
    });

    // Add flags if provided
    if (input.flags && input.flags.length > 0) {
      await prisma.chatFlag.createMany({
        data: input.flags.map((flag) => ({
          messageId: message.id,
          type: flag.type,
          message: flag.message,
          severity: flag.severity,
          requiresUpdate: flag.requiresUpdate,
        })),
      });
    }
  }

  // Get chat messages
  async getChatMessages(documentId: string): Promise<any[]> {
    return prisma.chatMessage.findMany({
      where: { documentId },
      include: {
        flags: true,
      },
      orderBy: { timestamp: "asc" },
    });
  }

  // Create visual documentation
  async createVisualDoc(input: CreateVisualDocInput): Promise<void> {
    await this.getDocumentById(input.documentId);

    await prisma.visualDocumentation.create({
      data: {
        documentId: input.documentId,
        type: input.type,
        data: input.data,
        format: input.format || "SVG",
      },
    });
  }

  // Get visual docs
  async getVisualDocs(documentId: string): Promise<any[]> {
    return prisma.visualDocumentation.findMany({
      where: { documentId },
      orderBy: { generatedAt: "desc" },
    });
  }

  // Get document versions
  async getDocumentVersions(documentId: string): Promise<any[]> {
    return prisma.documentVersion.findMany({
      where: { documentId },
      orderBy: { version: "desc" },
    });
  }

  // Document Section Methods
  async getDocumentSections(documentId: string): Promise<any[]> {
    await this.getDocumentById(documentId);
    return prisma.documentSection.findMany({
      where: { documentId },
      orderBy: { order: "asc" },
    });
  }

  async createDocumentSection(
    documentId: string,
    input: {
      title: string;
      content: string;
      order?: number;
      parentId?: string;
    }
  ): Promise<any> {
    await this.getDocumentById(documentId);

    const maxOrder = await prisma.documentSection.count({
      where: {
        documentId,
        parentId: input.parentId || null,
      },
    });

    return prisma.documentSection.create({
      data: {
        documentId,
        title: input.title,
        content: input.content,
        order: input.order ?? maxOrder,
        parentId: input.parentId || null,
      },
    });
  }

  async updateDocumentSection(
    id: string,
    input: {
      title?: string;
      content?: string;
      order?: number;
      parentId?: string;
    }
  ): Promise<any> {
    return prisma.documentSection.update({
      where: { id },
      data: input,
    });
  }

  async deleteDocumentSection(id: string): Promise<void> {
    await prisma.documentSection.delete({
      where: { id },
    });
  }
}

export const documentService = new DocumentService();
