// API Request/Response Types

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface FilterParams {
  search?: string;
  type?: string;
  status?: string;
  categoryId?: string;
  organizationId?: string;
}

// Projects
export interface CreateProjectInput {
  name: string;
  description: string;
  type: "TECHNICAL" | "BUSINESS";
  categoryId: string;
  status?: "ACTIVE" | "ARCHIVED" | "COMPLETED";
  organizationId?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  type?: "TECHNICAL" | "BUSINESS";
  categoryId?: string;
  status?: "ACTIVE" | "ARCHIVED" | "COMPLETED";
}

export interface CreateProjectMemberInput {
  projectId: string;
  userId: string;
  role: "OWNER" | "EDITOR" | "VIEWER";
}

export interface CreateIntegrationInput {
  projectId: string;
  type: "GITHUB" | "FIGMA" | "SLACK" | "JIRA";
  name: string;
  url: string;
  config?: Record<string, any>;
}

// Categories
export interface CreateCategoryInput {
  name: string;
  description?: string;
  color?: string;
  organizationId?: string;
}

// Documents
export interface CreateDocumentInput {
  projectId: string;
  title: string;
  content?: string;
  templateId?: string;
  inheritance?: "linked" | "snapshot";
}

export interface UpdateDocumentInput {
  title?: string;
  content?: string;
  sidebarStructure?: any[];
  canvasData?: string; // JSON stringified canvas data
}

export interface CreateSidebarItemInput {
  documentId: string;
  title: string;
  type: "SECTION" | "DOCUMENT" | "FOLDER";
  order?: number;
  parentId?: string | null;
  documentRefId?: string;
  sectionId?: string;
  icon?: string;
}

// Templates
export interface CreateTemplateInput {
  name: string;
  description: string;
  rules: Array<{
    type: string;
    enabled: boolean;
    config?: Record<string, any>;
    priority?: number;
  }>;
  metadata?: {
    tags?: string[];
    category?: string;
    thumbnail?: string;
    preview?: string;
  };
  visibility?: "ORG" | "TEAM" | "PRIVATE";
  isPreset?: boolean;
}

export interface UpdateTemplateInput {
  name?: string;
  description?: string;
  rules?: Array<{
    type: string;
    enabled: boolean;
    config?: Record<string, any>;
    priority?: number;
  }>;
  metadata?: {
    tags?: string[];
    category?: string;
    thumbnail?: string;
    preview?: string;
  };
  visibility?: "ORG" | "TEAM" | "PRIVATE";
  isPreset?: boolean;
}

// Chat
export interface CreateChatMessageInput {
  documentId: string;
  role: "USER" | "ASSISTANT";
  content: string;
  flags?: any[];
}

// Visual Docs
export interface CreateVisualDocInput {
  documentId: string;
  type: "DIAGRAM" | "FLOWCHART" | "ARCHITECTURE" | "SEQUENCE";
  data: Record<string, any>;
  format?: "SVG" | "PNG" | "JSON";
}

// Compliance
export interface CreateComplianceReportInput {
  projectId: string;
  generatedBy?: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  code?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// Prisma types with relations
export type ProjectWithRelations = {
  id: string;
  name: string;
  description: string;
  type: string;
  status: string;
  organizationId?: string | null;
  categoryId: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  category?: any;
  members?: any[];
  integrations?: any[];
  documents?: any[];
  modules?: any[];
  _count?: {
    documents?: number;
    members?: number;
  };
};

export type DocumentWithRelations = {
  id: string;
  projectId: string;
  title: string;
  content: string;
  version: number;
  templateId?: string | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  project?: any;
  template?: any;
  createdBy?: any;
  sections?: any[];
  sidebarItems?: any[];
  templateSnapshot?: any;
  metadata?: any;
  versions?: any[];
  _count?: {
    versions?: number;
    chatMessages?: number;
  };
};

export type TemplateWithRelations = {
  id: string;
  name: string;
  description: string;
  version: number;
  isPreset: boolean;
  visibility: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: any;
  rules?: any[];
  metadata?: any;
};

export type ComplianceReportWithIssues = {
  id: string;
  projectId: string;
  status: string;
  generatedAt: Date;
  generatedBy: string;
  project?: any;
  issues?: Array<{
    id: string;
    reportId: string;
    type: string;
    severity: string;
    title: string;
    description: string;
    location?: string | null;
    suggestedFix?: string | null;
    resolved: boolean;
    resolvedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }>;
};
