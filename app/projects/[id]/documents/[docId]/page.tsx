"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  useDocument,
  useUpdateDocument,
  useDocuments,
} from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Save,
  MessageSquare,
  History,
  Eye,
  Code,
  Share,
} from "lucide-react";
import { DocumentEditor } from "@/components/documents/document-editor";
import { DocumentEditorEnhanced } from "@/components/documents/document-editor-enhanced";
import { DocumentChat } from "@/components/documents/document-chat";
import { DocumentVisuals } from "@/components/documents/document-visuals";
import { DocumentHistory } from "@/components/documents/document-history";
import { DocumentSidebar } from "@/components/documents/document-sidebar";
import { AIInsightsPanel } from "@/components/documents/ai-insights-panel";
import { Input } from "@/components/ui/input";
import type { SidebarItem } from "@/types";

export default function DocumentPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const docId = params.docId as string;
  const { data: document, isLoading } = useDocument(docId);
  const updateDocument = useUpdateDocument();
  const { data: documentsData } = useDocuments(projectId);

  const [activeTab, setActiveTab] = useState("edit");
  const [content, setContent] = useState("");
  const [sidebarItems, setSidebarItems] = useState<SidebarItem[]>([]);
  const [hasSidebar, setHasSidebar] = useState(false);
  const [hasThreePanel, setHasThreePanel] = useState(false);
  const [templateRules, setTemplateRules] = useState<any[]>([]);
  const [canvasData, setCanvasData] = useState<any>(null);

  // All refs must be declared before any conditional returns
  const hasInitializedSidebar = useRef(false);
  const isSavingRef = useRef(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedDataRef = useRef<string | null>(null);

  // All callbacks must be declared before any conditional returns
  const handleCanvasChange = useCallback(
    (data: any) => {
      // Prevent infinite loops - don't update if we're already saving
      if (isSavingRef.current) {
        return;
      }

      // Check if data actually changed
      const dataString = JSON.stringify(data);
      if (lastSavedDataRef.current === dataString) {
        return; // Data hasn't changed, skip update
      }

      setCanvasData(data);

      // Debounce auto-save to prevent too many API calls
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(() => {
        // Check again before saving
        if (isSavingRef.current || lastSavedDataRef.current === dataString) {
          return;
        }

        isSavingRef.current = true;
        lastSavedDataRef.current = dataString;

        updateDocument.mutate(
          {
            id: docId,
            data: {
              canvasData: dataString,
            },
          },
          {
            onSettled: () => {
              isSavingRef.current = false;
            },
            onError: () => {
              // Reset on error so we can retry
              lastSavedDataRef.current = null;
            },
          }
        );
      }, 2000); // Debounce for 2 seconds to reduce API calls
    },
    [docId, updateDocument]
  );

  // Handle different response structures
  const documents = Array.isArray(documentsData?.data)
    ? documentsData.data
    : Array.isArray(documentsData)
    ? documentsData
    : [];

  useEffect(() => {
    if (document) {
      setContent(document.content || "");

      // Get template snapshot from document or template directly
      const templateSnapshot = (document as any).templateSnapshot;
      const template = (document as any).template;

      // Get rules from snapshot (if snapshot) or template (if linked)
      let rules: any[] = [];
      if (templateSnapshot?.rules) {
        rules = Array.isArray(templateSnapshot.rules)
          ? templateSnapshot.rules
          : JSON.parse(templateSnapshot.rules as any);
      } else if (template?.rules) {
        rules = template.rules;
      }

      setTemplateRules(rules);

      // Check if template has sidebar-navigation rule
      const docHasSidebar =
        rules.some(
          (rule: any) =>
            (rule.type === "SIDEBAR_NAVIGATION" ||
              rule.type === "sidebar-navigation") &&
            rule.enabled
        ) || false;

      // Check if template has three-panel layout
      const docHasThreePanel =
        rules.some(
          (rule: any) =>
            (rule.type === "THREE_PANEL" || rule.type === "three-panel") &&
            rule.enabled
        ) || false;

      setHasSidebar(docHasSidebar);
      setHasThreePanel(docHasThreePanel);

      // Load canvas data if exists
      const docCanvasData = (document as any).canvasData;
      if (docCanvasData) {
        try {
          const parsed =
            typeof docCanvasData === "string"
              ? JSON.parse(docCanvasData)
              : docCanvasData;

          // Normalize canvas data to ensure proper structure
          if (parsed && parsed.appState) {
            parsed.appState = {
              ...parsed.appState,
              // Ensure collaborators is an array or undefined
              collaborators:
                Array.isArray(parsed.appState.collaborators) ||
                parsed.appState.collaborators === undefined
                  ? parsed.appState.collaborators
                  : [],
            };
          }

          setCanvasData(parsed);
        } catch (e) {
          // Invalid JSON, ignore
        }
      }

      // Get sidebar items from document's sidebarItems relation or sidebarStructure
      const docSidebarItems =
        (document as any).sidebarItems || (document as any).sidebarStructure;
      if (
        docSidebarItems &&
        Array.isArray(docSidebarItems) &&
        docSidebarItems.length > 0
      ) {
        // Only update if the items have actually changed to prevent loops
        const mappedItems = docSidebarItems.map((item: any) => ({
          id: item.id || item.sectionId || String(item.order),
          title: item.title,
          type: item.type?.toLowerCase() || "section",
          sectionId: item.sectionId,
          order: item.order || 0,
          parentId: item.parentId,
        }));

        // Check if items are different before updating
        const itemsChanged =
          mappedItems.length !== sidebarItems.length ||
          mappedItems.some((item, index) => {
            const existing = sidebarItems[index];
            return (
              !existing ||
              item.id !== existing.id ||
              item.title !== existing.title
            );
          });

        if (itemsChanged) {
          setSidebarItems(mappedItems);
        }
        hasInitializedSidebar.current = true;
      } else if (
        docHasSidebar &&
        !hasInitializedSidebar.current &&
        sidebarItems.length === 0
      ) {
        // Only create default structure once, on initial load, if no items exist
        const defaultItems: SidebarItem[] = [
          {
            id: "1",
            title: "Overview",
            type: "section",
            sectionId: "overview",
            order: 0,
            parentId: null,
          },
        ];
        setSidebarItems(defaultItems);
        hasInitializedSidebar.current = true;
        // Save the default structure to the document (only once)
        // Use setTimeout to prevent immediate re-render
        setTimeout(() => {
          updateDocument.mutate({
            id: docId,
            data: { sidebarStructure: defaultItems },
          });
        }, 0);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [document?.id, docId]); // Only depend on document ID to prevent loops

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Document not found</p>
          <Button
            onClick={() => router.push(`/projects/${projectId}`)}
            className="mt-4"
          >
            Back to Project
          </Button>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    updateDocument.mutate({
      id: docId,
      data: {
        content,
        sidebarStructure: sidebarItems,
        canvasData: canvasData ? JSON.stringify(canvasData) : undefined,
      },
    });
  };

  const handleAddSidebarItem = (item: Omit<SidebarItem, "id" | "order">) => {
    const newItem: SidebarItem = {
      ...item,
      id: Date.now().toString(),
      order: sidebarItems.filter((i) => i.parentId === item.parentId).length,
    };
    const updated = [...sidebarItems, newItem];
    setSidebarItems(updated);
    // Auto-save sidebar structure
    // The mutation will invalidate queries, but we've protected against loops in useEffect
    updateDocument.mutate({
      id: docId,
      data: { sidebarStructure: updated },
    });
  };

  const handleUpdateSidebarItem = (
    id: string,
    updates: Partial<SidebarItem>
  ) => {
    const updated = sidebarItems.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    setSidebarItems(updated);
    // Auto-save sidebar structure
    updateDocument.mutate({
      id: docId,
      data: { sidebarStructure: updated },
    });
  };

  const handleDeleteSidebarItem = (id: string) => {
    const updated = sidebarItems.filter((item) => item.id !== id);
    setSidebarItems(updated);
    // Auto-save sidebar structure
    updateDocument.mutate({
      id: docId,
      data: { sidebarStructure: updated },
    });
  };

  // Mock AI insights data
  const missingDocs = [
    {
      id: "1",
      type: "missing" as const,
      title: "Add API authentication examples",
      completed: true,
    },
    {
      id: "2",
      type: "missing" as const,
      title: "Include error handling patterns",
      completed: true,
    },
  ];
  const requiredUpdates = [
    {
      id: "1",
      type: "update" as const,
      title: "Update deployment instructions for v2.0",
      completed: true,
    },
  ];
  const suggestions = [
    {
      id: "1",
      type: "suggestion" as const,
      title: "Add code examples for common use cases",
      completed: true,
    },
    {
      id: "2",
      type: "suggestion" as const,
      title: "Include troubleshooting section",
      completed: true,
    },
  ];

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Bar */}
      <div className="border-b bg-background">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Project
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4 mr-1" />
              Preview
            </Button>
            <Button variant="ghost" size="sm">
              <Code className="h-4 w-4 mr-1" />
              Code
            </Button>
            <Button variant="ghost" size="sm">
              Publish
            </Button>
            <Button variant="ghost" size="sm">
              <Share className="h-4 w-4 mr-1" />
              Share
            </Button>
          </div>
          <div className="flex-1 max-w-xs mx-4">
            <Input placeholder="Search..." className="h-8" />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Only show if template has sidebar-navigation rule */}
        {hasSidebar && (
          <DocumentSidebar
            projectId={projectId}
            currentDocumentId={docId}
            sidebarItems={sidebarItems}
            onAddItem={handleAddSidebarItem}
            onUpdateItem={handleUpdateSidebarItem}
            onDeleteItem={handleDeleteSidebarItem}
          />
        )}

        {/* Center Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="border-b px-4 py-2 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">{document.title}</h1>
              <p className="text-sm text-muted-foreground">
                Version {(document as any).version || 1}
              </p>
            </div>
            <Button
              onClick={handleSave}
              size="sm"
              disabled={updateDocument.isPending}
            >
              <Save className="mr-2 h-4 w-4" />
              {updateDocument.isPending ? "Saving..." : "Save"}
            </Button>
          </div>

          <div className="flex-1 overflow-hidden">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="h-full flex flex-col"
            >
              <div className="border-b px-4">
                <TabsList>
                  <TabsTrigger value="edit">Edit</TabsTrigger>
                  <TabsTrigger value="chat">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Chat
                  </TabsTrigger>
                  <TabsTrigger value="visuals">Visuals</TabsTrigger>
                  <TabsTrigger value="history">
                    <History className="mr-2 h-4 w-4" />
                    History
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 overflow-hidden">
                <TabsContent value="edit" className="h-full m-0 p-0">
                  <DocumentEditorEnhanced
                    content={content}
                    onChange={setContent}
                    document={document as any}
                    templateRules={templateRules}
                    onCanvasChange={handleCanvasChange}
                    canvasData={canvasData}
                  />
                </TabsContent>

                <TabsContent value="chat" className="h-full m-0">
                  <DocumentChat documentId={docId} />
                </TabsContent>

                <TabsContent value="visuals" className="h-full m-0">
                  <DocumentVisuals documentId={docId} />
                </TabsContent>

                <TabsContent value="history" className="h-full m-0">
                  <DocumentHistory documentId={docId} />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>

        {/* Right Sidebar - AI Insights - Only show if template has three-panel rule */}
        {hasThreePanel && (
          <AIInsightsPanel
            missingDocs={missingDocs}
            requiredUpdates={requiredUpdates}
            suggestions={suggestions}
          />
        )}
      </div>
    </div>
  );
}
