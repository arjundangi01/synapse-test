import { prisma } from "@/lib/prisma";
import { NotFoundError, ConflictError } from "@/lib/utils/errors";
import type {
  CreateProjectInput,
  UpdateProjectInput,
  ProjectWithRelations,
  CreateProjectMemberInput,
  CreateIntegrationInput,
  CreateCategoryInput,
  PaginationParams,
  FilterParams,
} from "@/lib/types/api";
import type { ProjectType, ProjectStatus, ProjectMemberRole } from "@prisma/client";

export class ProjectService {
  // Get all projects with filters and pagination
  async getProjects(
    params: PaginationParams & FilterParams & { organizationId?: string }
  ): Promise<{ projects: ProjectWithRelations[]; total: number }> {
    const { page = 1, pageSize = 20, search, type, status, categoryId, organizationId } = params;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (organizationId) where.organizationId = organizationId;
    if (type) where.type = type;
    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          category: true,
          members: {
            include: {
              user: true,
            },
          },
          integrations: true,
          _count: {
            select: {
              documents: true,
              members: true,
            },
          },
        },
        orderBy: {
          updatedAt: "desc",
        },
      }),
      prisma.project.count({ where }),
    ]);

    return { projects: projects as ProjectWithRelations[], total };
  }

  // Get project by ID
  async getProjectById(id: string): Promise<ProjectWithRelations> {
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        category: true,
        members: {
          include: {
            user: true,
          },
        },
        integrations: true,
        documents: {
          take: 10,
          orderBy: { updatedAt: "desc" },
        },
        modules: {
          orderBy: { order: "asc" },
        },
        _count: {
          select: {
            documents: true,
            members: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundError("Project", id);
    }

    return project as ProjectWithRelations;
  }

  // Create project
  async createProject(input: CreateProjectInput & { createdById: string }): Promise<ProjectWithRelations> {
    // Verify category exists
    const category = await prisma.projectCategory.findUnique({
      where: { id: input.categoryId },
    });

    if (!category) {
      throw new NotFoundError("Category", input.categoryId);
    }

    const project = await prisma.project.create({
      data: {
        name: input.name,
        description: input.description,
        type: input.type,
        status: input.status || "ACTIVE",
        categoryId: input.categoryId,
        organizationId: input.organizationId,
        createdById: input.createdById,
      },
      include: {
        category: true,
        members: {
          include: {
            user: true,
          },
        },
        integrations: true,
        _count: {
          select: {
            documents: true,
            members: true,
          },
        },
      },
    });

    return project as ProjectWithRelations;
  }

  // Update project
  async updateProject(id: string, input: UpdateProjectInput): Promise<ProjectWithRelations> {
    const project = await this.getProjectById(id);

    if (input.categoryId && input.categoryId !== project.categoryId) {
      const category = await prisma.projectCategory.findUnique({
        where: { id: input.categoryId },
      });
      if (!category) {
        throw new NotFoundError("Category", input.categoryId);
      }
    }

    const updated = await prisma.project.update({
      where: { id },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.description && { description: input.description }),
        ...(input.type && { type: input.type }),
        ...(input.status && { status: input.status }),
        ...(input.categoryId && { categoryId: input.categoryId }),
      },
      include: {
        category: true,
        members: {
          include: {
            user: true,
          },
        },
        integrations: true,
        _count: {
          select: {
            documents: true,
            members: true,
          },
        },
      },
    });

    return updated as ProjectWithRelations;
  }

  // Delete project
  async deleteProject(id: string): Promise<void> {
    const project = await this.getProjectById(id);
    await prisma.project.delete({
      where: { id },
    });
  }

  // Add member to project
  async addMember(input: CreateProjectMemberInput): Promise<void> {
    const project = await this.getProjectById(input.projectId);

    // Check if member already exists
    const existing = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: input.projectId,
          userId: input.userId,
        },
      },
    });

    if (existing) {
      throw new ConflictError("User is already a member of this project");
    }

    await prisma.projectMember.create({
      data: input,
    });
  }

  // Update member role
  async updateMemberRole(projectId: string, userId: string, role: ProjectMemberRole): Promise<void> {
    await prisma.projectMember.update({
      where: {
        projectId_userId: {
          projectId,
          userId,
        },
      },
      data: { role },
    });
  }

  // Remove member from project
  async removeMember(projectId: string, userId: string): Promise<void> {
    await prisma.projectMember.delete({
      where: {
        projectId_userId: {
          projectId,
          userId,
        },
      },
    });
  }

  // Add integration
  async addIntegration(input: CreateIntegrationInput): Promise<void> {
    await this.getProjectById(input.projectId);

    await prisma.projectIntegration.create({
      data: {
        projectId: input.projectId,
        type: input.type as any,
        name: input.name,
        url: input.url,
        config: input.config ? (input.config as any) : null,
      },
    });
  }

  // Remove integration
  async removeIntegration(id: string): Promise<void> {
    await prisma.projectIntegration.delete({
      where: { id },
    });
  }

  // Get categories
  async getCategories(organizationId?: string): Promise<any[]> {
    const where = organizationId ? { organizationId } : {};
    return prisma.projectCategory.findMany({
      where,
      orderBy: { name: "asc" },
    });
  }

  // Create category
  async createCategory(input: CreateCategoryInput): Promise<any> {
    return prisma.projectCategory.create({
      data: input,
    });
  }

  // Update category
  async updateCategory(id: string, input: Partial<CreateCategoryInput>): Promise<any> {
    return prisma.projectCategory.update({
      where: { id },
      data: input,
    });
  }

  // Delete category
  async deleteCategory(id: string): Promise<void> {
    // Check if category is used by any projects
    const projects = await prisma.project.count({
      where: { categoryId: id },
    });

    if (projects > 0) {
      throw new ConflictError("Cannot delete category that is used by projects");
    }

    await prisma.projectCategory.delete({
      where: { id },
    });
  }

  // Business Module Methods
  async getBusinessModules(projectId: string): Promise<any[]> {
    await this.getProjectById(projectId);
    return prisma.businessModule.findMany({
      where: { projectId },
      include: {
        resources: true,
        checklists: {
          include: {
            items: true,
          },
        },
        workflows: {
          include: {
            steps: true,
          },
        },
      },
      orderBy: { order: "asc" },
    });
  }

  async createBusinessModule(projectId: string, input: {
    name: string;
    type: "PLANNING" | "OPERATIONS" | "FINANCE" | "MARKETING" | "HR" | "CUSTOM";
    order?: number;
  }): Promise<any> {
    await this.getProjectById(projectId);

    const maxOrder = await prisma.businessModule.count({
      where: { projectId },
    });

    return prisma.businessModule.create({
      data: {
        projectId,
        name: input.name,
        type: input.type as any,
        order: input.order ?? maxOrder,
      },
      include: {
        resources: true,
        checklists: {
          include: {
            items: true,
          },
        },
        workflows: {
          include: {
            steps: true,
          },
        },
      },
    });
  }

  async updateBusinessModule(id: string, input: {
    name?: string;
    type?: "PLANNING" | "OPERATIONS" | "FINANCE" | "MARKETING" | "HR" | "CUSTOM";
    order?: number;
  }): Promise<any> {
    const module = await prisma.businessModule.findUnique({
      where: { id },
    });

    if (!module) {
      throw new NotFoundError("Business Module", id);
    }

    return prisma.businessModule.update({
      where: { id },
      data: input,
      include: {
        resources: true,
        checklists: {
          include: {
            items: true,
          },
        },
        workflows: {
          include: {
            steps: true,
          },
        },
      },
    });
  }

  async deleteBusinessModule(id: string): Promise<void> {
    const module = await prisma.businessModule.findUnique({
      where: { id },
    });

    if (!module) {
      throw new NotFoundError("Business Module", id);
    }

    await prisma.businessModule.delete({
      where: { id },
    });
  }

  // Module Resource Methods
  async addModuleResource(moduleId: string, input: {
    name: string;
    type: string;
    url: string;
    metadata?: Record<string, any>;
  }): Promise<any> {
    const module = await prisma.businessModule.findUnique({
      where: { id: moduleId },
    });

    if (!module) {
      throw new NotFoundError("Business Module", moduleId);
    }

    return prisma.moduleResource.create({
      data: {
        moduleId,
        name: input.name,
        type: input.type,
        url: input.url,
        metadata: input.metadata || null,
      },
    });
  }

  async updateModuleResource(id: string, input: {
    name?: string;
    type?: string;
    url?: string;
    metadata?: Record<string, any>;
  }): Promise<any> {
    return prisma.moduleResource.update({
      where: { id },
      data: input,
    });
  }

  async deleteModuleResource(id: string): Promise<void> {
    await prisma.moduleResource.delete({
      where: { id },
    });
  }

  // Checklist Methods
  async createChecklist(moduleId: string, input: { title: string }): Promise<any> {
    const module = await prisma.businessModule.findUnique({
      where: { id: moduleId },
    });

    if (!module) {
      throw new NotFoundError("Business Module", moduleId);
    }

    return prisma.checklist.create({
      data: {
        moduleId,
        title: input.title,
      },
      include: {
        items: true,
      },
    });
  }

  async updateChecklist(id: string, input: { title?: string }): Promise<any> {
    return prisma.checklist.update({
      where: { id },
      data: input,
      include: {
        items: true,
      },
    });
  }

  async deleteChecklist(id: string): Promise<void> {
    await prisma.checklist.delete({
      where: { id },
    });
  }

  async addChecklistItem(checklistId: string, input: {
    text: string;
    assignedTo?: string;
    order?: number;
  }): Promise<any> {
    const checklist = await prisma.checklist.findUnique({
      where: { id: checklistId },
    });

    if (!checklist) {
      throw new NotFoundError("Checklist", checklistId);
    }

    const maxOrder = await prisma.checklistItem.count({
      where: { checklistId },
    });

    return prisma.checklistItem.create({
      data: {
        checklistId,
        text: input.text,
        assignedTo: input.assignedTo,
        order: input.order ?? maxOrder,
      },
    });
  }

  async updateChecklistItem(id: string, input: {
    text?: string;
    completed?: boolean;
    assignedTo?: string;
    order?: number;
  }): Promise<any> {
    return prisma.checklistItem.update({
      where: { id },
      data: input,
    });
  }

  async deleteChecklistItem(id: string): Promise<void> {
    await prisma.checklistItem.delete({
      where: { id },
    });
  }

  // Workflow Methods
  async createWorkflow(moduleId: string, input: {
    name: string;
    status?: string;
  }): Promise<any> {
    const module = await prisma.businessModule.findUnique({
      where: { id: moduleId },
    });

    if (!module) {
      throw new NotFoundError("Business Module", moduleId);
    }

    return prisma.workflow.create({
      data: {
        moduleId,
        name: input.name,
        status: input.status || "draft",
      },
      include: {
        steps: true,
      },
    });
  }

  async updateWorkflow(id: string, input: {
    name?: string;
    status?: string;
  }): Promise<any> {
    return prisma.workflow.update({
      where: { id },
      data: input,
      include: {
        steps: true,
      },
    });
  }

  async deleteWorkflow(id: string): Promise<void> {
    await prisma.workflow.delete({
      where: { id },
    });
  }

  async addWorkflowStep(workflowId: string, input: {
    name: string;
    description?: string;
    assignedTo?: string;
    dueDate?: Date;
    order?: number;
  }): Promise<any> {
    const workflow = await prisma.workflow.findUnique({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundError("Workflow", workflowId);
    }

    const maxOrder = await prisma.workflowStep.count({
      where: { workflowId },
    });

    return prisma.workflowStep.create({
      data: {
        workflowId,
        name: input.name,
        description: input.description,
        assignedTo: input.assignedTo,
        dueDate: input.dueDate,
        order: input.order ?? maxOrder,
      },
    });
  }

  async updateWorkflowStep(id: string, input: {
    name?: string;
    description?: string;
    status?: string;
    assignedTo?: string;
    dueDate?: Date;
    order?: number;
  }): Promise<any> {
    return prisma.workflowStep.update({
      where: { id },
      data: input,
    });
  }

  async deleteWorkflowStep(id: string): Promise<void> {
    await prisma.workflowStep.delete({
      where: { id },
    });
  }
}

export const projectService = new ProjectService();

