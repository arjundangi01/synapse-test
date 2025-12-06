import { create } from "zustand"
import type { Project, ProjectCategory, ProjectType } from "@/types"

interface ProjectStore {
  projects: Project[]
  categories: ProjectCategory[]
  selectedProject: Project | null
  isLoading: boolean
  error: string | null

  // Actions
  setProjects: (projects: Project[]) => void
  addProject: (project: Project) => void
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void
  setSelectedProject: (project: Project | null) => void
  setCategories: (categories: ProjectCategory[]) => void
  addCategory: (category: ProjectCategory) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useProjectStore = create<ProjectStore>((set) => ({
  projects: [],
  categories: [
    { id: "1", name: "Software Development", color: "#3b82f6" },
    { id: "2", name: "Employee Onboarding", color: "#10b981" },
    { id: "3", name: "Brand Campaign", color: "#f59e0b" },
    { id: "4", name: "Process Optimization", color: "#8b5cf6" },
    { id: "5", name: "Audit & Compliance", color: "#ef4444" },
    { id: "6", name: "Product Design", color: "#ec4899" },
  ],
  selectedProject: null,
  isLoading: false,
  error: null,

  setProjects: (projects) => set({ projects }),
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  updateProject: (id, updates) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  deleteProject: (id) =>
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      selectedProject: state.selectedProject?.id === id ? null : state.selectedProject,
    })),
  setSelectedProject: (project) => set({ selectedProject: project }),
  setCategories: (categories) => set({ categories }),
  addCategory: (category) => set((state) => ({ categories: [...state.categories, category] })),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}))

