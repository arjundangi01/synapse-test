// Mock data for development and testing
import type { Project, Template, Document, User } from "@/types"

export const mockUsers: User[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    role: "admin",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    role: "member",
  },
]

export const mockProjects: Project[] = [
  {
    id: "1",
    name: "E-commerce Platform",
    description: "Modern e-commerce platform with React and Node.js",
    type: "technical",
    category: {
      id: "1",
      name: "Software Development",
      color: "#3b82f6",
    },
    members: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: "active",
  },
]

export const mockTemplates: Template[] = [
  {
    id: "1",
    name: "Engineering RFC",
    description: "Request for Comments template for technical proposals",
    rules: [
      { type: "sidebar-navigation", enabled: true, config: {}, priority: 1 },
      { type: "writing-mode", enabled: true, config: {}, priority: 2 },
      { type: "version-control", enabled: true, config: {}, priority: 3 },
    ],
    metadata: {
      tags: ["engineering", "rfc", "technical"],
      category: "Technical",
    },
    version: 1,
    isPreset: true,
    visibility: "org",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: "system",
  },
]

export const mockDocuments: Document[] = [
  {
    id: "1",
    projectId: "1",
    title: "Project Overview",
    content: "<h1>Project Overview</h1><p>This is a sample document.</p>",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: "1",
    version: 1,
    metadata: {
      tags: [],
      references: [],
    },
  },
]

