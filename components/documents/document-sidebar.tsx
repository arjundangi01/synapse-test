"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  ChevronRight,
  ChevronDown,
  FileText,
  Folder,
  Plus,
  Search,
  MoreVertical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SidebarItem } from "@/types";

interface DocumentSidebarProps {
  projectId: string;
  currentDocumentId: string;
  sidebarItems: SidebarItem[];
  onAddItem: (item: Omit<SidebarItem, "id" | "order">) => void;
  onUpdateItem: (id: string, updates: Partial<SidebarItem>) => void;
  onDeleteItem: (id: string) => void;
  onReorder?: (items: SidebarItem[]) => void;
}

export function DocumentSidebar({
  projectId,
  currentDocumentId,
  sidebarItems,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: DocumentSidebarProps) {
  const router = useRouter();
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newItemType, setNewItemType] = useState<
    "section" | "document" | "folder"
  >("section");
  const [newItemTitle, setNewItemTitle] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const buildTree = (
    items: SidebarItem[],
    parentId: string | null = null
  ): SidebarItem[] => {
    return items
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        ...item,
        children: buildTree(items, item.id),
      }))
      .sort((a, b) => a.order - b.order);
  };

  const tree = buildTree(sidebarItems);

  const filteredTree = searchQuery
    ? tree.filter((item) => searchInTree(item, searchQuery.toLowerCase()))
    : tree;

  function searchInTree(item: SidebarItem, query: string): boolean {
    if (item.title.toLowerCase().includes(query)) return true;
    if (item.children) {
      return item.children.some((child) => searchInTree(child, query));
    }
    return false;
  }

  const handleAddItem = () => {
    if (!newItemTitle.trim()) return;

    const maxOrder = sidebarItems
      .filter((item) => item.parentId === parentId)
      .reduce((max, item) => Math.max(max, item.order), -1);

    onAddItem({
      title: newItemTitle,
      type: newItemType,
      parentId: parentId || undefined,
    });

    setNewItemTitle("");
    setParentId(null);
    setIsAddDialogOpen(false);
  };

  const handleItemClick = (item: SidebarItem) => {
    if (item.type === "folder") {
      toggleExpand(item.id);
    } else if (item.type === "document" && item.documentId) {
      router.push(`/projects/${projectId}/documents/${item.documentId}`);
    } else if (item.type === "section" && item.sectionId) {
      // Scroll to section in current document
      const element = document.getElementById(`section-${item.sectionId}`);
      element?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderItem = (item: SidebarItem, level: number = 0) => {
    const isExpanded = expandedItems.has(item.id);
    const hasChildren = item.children && item.children.length > 0;
    const isActive = item.documentId === currentDocumentId;

    return (
      <div key={item.id}>
        <div
          className={cn(
            "flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer hover:bg-accent group",
            isActive && "bg-accent",
            level > 0 && "ml-4"
          )}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => handleItemClick(item)}
        >
          {item.type === "folder" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(item.id);
              }}
              className="p-0.5 hover:bg-background rounded"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          )}
          {item.type === "folder" ? (
            <Folder className="h-4 w-4 text-muted-foreground" />
          ) : (
            <FileText className="h-4 w-4 text-muted-foreground" />
          )}
          <span className="flex-1 text-sm truncate">{item.title}</span>
          <div className="opacity-0 group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={(e) => {
                e.stopPropagation();
                setParentId(item.id);
                setIsAddDialogOpen(true);
              }}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>
        {hasChildren && isExpanded && (
          <div className="ml-2">
            {item.children!.map((child) => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col border-r bg-muted/30">
      <div className="p-4 border-b space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Workspace</h2>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Item</DialogTitle>
                <DialogDescription>
                  Add a new section, document, or folder to the sidebar
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <select
                    id="type"
                    value={newItemType}
                    onChange={(e) =>
                      setNewItemType(
                        e.target.value as "section" | "document" | "folder"
                      )
                    }
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                  >
                    <option value="section">Section</option>
                    <option value="document">Document</option>
                    <option value="folder">Folder</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    placeholder="Enter title"
                    onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
                  />
                </div>
                {parentId && (
                  <p className="text-sm text-muted-foreground">
                    Will be added under:{" "}
                    {sidebarItems.find((i) => i.id === parentId)?.title}
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleAddItem}>Add</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search docs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>
      <div className="flex-1 overflow-auto p-2">
        {filteredTree.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No items yet</p>
            <p className="text-xs mt-2">Add items to organize your workspace</p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredTree.map((item) => renderItem(item))}
          </div>
        )}
      </div>
      <div className="p-4 border-t text-xs text-muted-foreground">
        <p>{sidebarItems.length} items</p>
      </div>
    </div>
  );
}
