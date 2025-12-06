import { create } from "zustand"
import type { Document, DocumentVersion, ChatMessage } from "@/types"

interface DocumentStore {
  documents: Document[]
  selectedDocument: Document | null
  chatMessages: Record<string, ChatMessage[]>
  isLoading: boolean
  error: string | null

  // Actions
  setDocuments: (documents: Document[]) => void
  addDocument: (document: Document) => void
  updateDocument: (id: string, updates: Partial<Document>) => void
  deleteDocument: (id: string) => void
  setSelectedDocument: (document: Document | null) => void
  addChatMessage: (documentId: string, message: ChatMessage) => void
  setChatMessages: (documentId: string, messages: ChatMessage[]) => void
  addDocumentVersion: (documentId: string, version: DocumentVersion) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useDocumentStore = create<DocumentStore>((set) => ({
  documents: [],
  selectedDocument: null,
  chatMessages: {},
  isLoading: false,
  error: null,

  setDocuments: (documents) => set({ documents }),
  addDocument: (document) => set((state) => ({ documents: [...state.documents, document] })),
  updateDocument: (id, updates) =>
    set((state) => ({
      documents: state.documents.map((d) => (d.id === id ? { ...d, ...updates, version: d.version + 1 } : d)),
    })),
  deleteDocument: (id) =>
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
      selectedDocument: state.selectedDocument?.id === id ? null : state.selectedDocument,
    })),
  setSelectedDocument: (document) => set({ selectedDocument: document }),
  addChatMessage: (documentId, message) =>
    set((state) => ({
      chatMessages: {
        ...state.chatMessages,
        [documentId]: [...(state.chatMessages[documentId] || []), message],
      },
    })),
  setChatMessages: (documentId, messages) =>
    set((state) => ({
      chatMessages: {
        ...state.chatMessages,
        [documentId]: messages,
      },
    })),
  addDocumentVersion: (documentId, version) =>
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === documentId
          ? {
              ...d,
              history: [...(d.history || []), version],
            }
          : d
      ),
    })),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}))

