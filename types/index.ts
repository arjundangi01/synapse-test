// User and Organization Types
export interface User {
  id: string
  name: string
  email: string
  role: "admin" | "member" | "viewer"
  avatar?: string
}

export interface Organization {
  id: string
  name: string
  members: User[]
}

// Project Types
export type ProjectType = "technical" | "business"
export type ProjectCategory = {
  id: string
  name: string
  description?: string
  color?: string
}

export interface Project {
  id: string
  name: string
  description: string
  type: ProjectType
  category: ProjectCategory
  members: ProjectMember[]
  createdAt: string
  updatedAt: string
  status: "active" | "archived" | "completed"
  integrations?: ProjectIntegration[]
}

export interface ProjectMember {
  userId: string
  role: "owner" | "editor" | "viewer"
  addedAt: string
}

export interface ProjectIntegration {
  type: "github" | "figma" | "gitlab" | "bitbucket" | "other"
  name: string
  url: string
  config?: Record<string, any>
}

// Document Types
export interface DocumentSection {
  id: string
  title: string
  content: string
  order: number
  parentId?: string
  children?: DocumentSection[]
}

export interface Document {
  id: string
  projectId: string
  title: string
  content: string
  templateId?: string
  templateSnapshot?: TemplateSnapshot
  createdAt: string
  updatedAt: string
  createdBy: string
  version: number
  history?: DocumentVersion[]
  metadata?: DocumentMetadata
  sections?: DocumentSection[]
  sidebarStructure?: SidebarItem[]
}

export interface SidebarItem {
  id: string
  title: string
  type: "document" | "section" | "folder"
  documentId?: string
  sectionId?: string
  order: number
  parentId?: string | null
  children?: SidebarItem[]
  icon?: string
}

export interface DocumentVersion {
  version: number
  content: string
  createdAt: string
  createdBy: string
  changes?: string
}

export interface DocumentMetadata {
  tags: string[]
  references: string[]
  lastReviewed?: string
  complianceStatus?: "compliant" | "non-compliant" | "pending"
}

// Template Types
export interface Template {
  id: string
  name: string
  description: string
  rules: TemplateRule[]
  metadata: TemplateMetadata
  version: number
  isPreset: boolean
  visibility: "org" | "team" | "private"
  createdAt: string
  updatedAt: string
  createdBy: string
}

export interface TemplateMetadata {
  tags: string[]
  category?: string
  thumbnail?: string
  preview?: string
}

export interface TemplateSnapshot {
  templateId: string
  version: number
  rules: TemplateRule[]
  createdAt: string
}

export type TemplateRuleType =
  | "sidebar-navigation"
  | "split-panel"
  | "three-panel"
  | "toc"
  | "writing-mode"
  | "canvas-mode"
  | "mixed-mode"
  | "structured-form"
  | "version-control"
  | "locking"
  | "review-workflow"
  | "compliance-check"
  | "tagging"
  | "cross-references"
  | "repo-linking"
  | "design-embed"
  | "live-preview"
  | "export"
  | "accessibility"

export interface TemplateRule {
  type: TemplateRuleType
  enabled: boolean
  config: Record<string, any>
  priority: number
}

// Business Project Module Types
export interface BusinessModule {
  id: string
  projectId: string
  name: string
  type: "planning" | "operations" | "finance" | "marketing" | "hr" | "custom"
  documents: string[]
  resources: ModuleResource[]
  checklists: Checklist[]
  workflows: Workflow[]
  order: number
}

export interface ModuleResource {
  id: string
  name: string
  type: "file" | "link" | "embed"
  url: string
  metadata?: Record<string, any>
}

export interface Checklist {
  id: string
  title: string
  items: ChecklistItem[]
}

export interface ChecklistItem {
  id: string
  text: string
  completed: boolean
  assignedTo?: string
}

export interface Workflow {
  id: string
  name: string
  steps: WorkflowStep[]
  status: "draft" | "active" | "completed"
}

export interface WorkflowStep {
  id: string
  name: string
  description: string
  status: "pending" | "in-progress" | "completed"
  assignedTo?: string
  dueDate?: string
}

// Compliance Types
export interface ComplianceReport {
  id: string
  projectId: string
  status: "compliant" | "non-compliant" | "pending"
  issues: ComplianceIssue[]
  generatedAt: string
  generatedBy: "system" | string
}

export interface ComplianceIssue {
  id: string
  type: "missing" | "violation" | "outdated"
  severity: "critical" | "high" | "medium" | "low"
  title: string
  description: string
  location?: string
  suggestedFix?: string
  resolved: boolean
  resolvedAt?: string
}

// Chat Types
export interface ChatMessage {
  id: string
  documentId: string
  role: "user" | "assistant"
  content: string
  timestamp: string
  flags?: ChatFlag[]
}

export interface ChatFlag {
  type: "missing-info" | "outdated" | "inaccurate"
  message: string
  severity: "high" | "medium" | "low"
  requiresUpdate: boolean
}

// AI Visual Documentation Types
export interface VisualDocumentation {
  id: string
  documentId: string
  type: "diagram" | "flowchart" | "architecture" | "sequence"
  data: any
  generatedAt: string
  format: "svg" | "png" | "json"
}

