"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { createLowlight } from "lowlight";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Code,
  Link as LinkIcon,
  Image as ImageIcon,
  PenTool,
  FileText,
  Layout,
} from "lucide-react";
import { useState, useCallback, useEffect, useRef } from "react";
import type { Document } from "@/types";
import { ExcalidrawWrapper } from "./excalidraw-wrapper";

interface DocumentEditorEnhancedProps {
  content: string;
  onChange: (content: string) => void;
  document: Document;
  templateRules?: Array<{
    type: string;
    enabled: boolean;
    config?: Record<string, any>;
  }>;
  onCanvasChange?: (canvasData: any) => void;
  canvasData?: any;
}

const lowlight = createLowlight();

export function DocumentEditorEnhanced({
  content,
  onChange,
  document,
  templateRules = [],
  onCanvasChange,
  canvasData,
}: DocumentEditorEnhancedProps) {
  const [activeMode, setActiveMode] = useState<"write" | "canvas" | "mixed">(
    "write"
  );
  // Initialize Excalidraw data from props - only set once on mount
  const [excalidrawData, setExcalidrawData] = useState<any>(() => {
    // Only use canvasData on initial mount
    return canvasData || null;
  });
  const [mixedModeTab, setMixedModeTab] = useState<"write" | "canvas" | "both">(
    "both"
  );
  const [splitPosition, setSplitPosition] = useState(50); // 50% split by default
  const [isResizing, setIsResizing] = useState(false);

  // Determine available modes based on template rules
  const hasWritingMode = templateRules.some(
    (r) => (r.type === "WRITING_MODE" || r.type === "writing-mode") && r.enabled
  );
  const hasCanvasMode = templateRules.some(
    (r) => (r.type === "CANVAS_MODE" || r.type === "canvas-mode") && r.enabled
  );
  const hasMixedMode = templateRules.some(
    (r) => (r.type === "MIXED_MODE" || r.type === "mixed-mode") && r.enabled
  );

  // Determine default mode
  const defaultMode = hasMixedMode
    ? "mixed"
    : hasCanvasMode
    ? "canvas"
    : "write";
  const [currentMode, setCurrentMode] = useState<"write" | "canvas" | "mixed">(
    defaultMode
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Start writing your document...",
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "max-w-full rounded-lg",
        },
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[500px] p-8",
      },
    },
  });

  // Use ref to prevent infinite loops
  const onCanvasChangeRef = useRef(onCanvasChange);
  useEffect(() => {
    onCanvasChangeRef.current = onCanvasChange;
  }, [onCanvasChange]);

  const handleExcalidrawChange = useCallback(
    (elements: any, appState: any, files: any) => {
      // Normalize appState to ensure collaborators is properly structured
      const normalizedAppState = appState
        ? {
            ...appState,
            collaborators:
              Array.isArray(appState.collaborators) ||
              appState.collaborators === undefined
                ? appState.collaborators
                : [],
          }
        : undefined;

      const data = {
        elements: Array.isArray(elements) ? elements : [],
        appState: normalizedAppState,
        files: files || {},
        timestamp: Date.now(),
      };

      // Update local state
      setExcalidrawData(data);

      // Call parent callback with ref to prevent re-render loops
      // This callback is debounced in the parent component
      if (onCanvasChangeRef.current) {
        onCanvasChangeRef.current(data);
      }
    },
    [] // Empty deps - function never changes
  );

  if (!editor) {
    return <div className="p-8">Loading editor...</div>;
  }

  const addImage = () => {
    const url = window.prompt("Enter image URL:");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const addLink = () => {
    const url = window.prompt("Enter URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const renderContent = () => {
    if (currentMode === "write") {
      return (
        <div className="h-full flex flex-col">
          <div className="border-b p-4 flex items-center gap-2 flex-wrap">
            <Button
              variant={editor.isActive("bold") ? "default" : "ghost"}
              size="sm"
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <Bold className="h-4 w-4" />
            </Button>
            <Button
              variant={editor.isActive("italic") ? "default" : "ghost"}
              size="sm"
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <Italic className="h-4 w-4" />
            </Button>
            <Button
              variant={
                editor.isActive("heading", { level: 1 }) ? "default" : "ghost"
              }
              size="sm"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 1 }).run()
              }
            >
              <Heading1 className="h-4 w-4" />
            </Button>
            <Button
              variant={
                editor.isActive("heading", { level: 2 }) ? "default" : "ghost"
              }
              size="sm"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
            >
              <Heading2 className="h-4 w-4" />
            </Button>
            <Button
              variant={editor.isActive("bulletList") ? "default" : "ghost"}
              size="sm"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={editor.isActive("orderedList") ? "default" : "ghost"}
              size="sm"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            >
              <ListOrdered className="h-4 w-4" />
            </Button>
            <Button
              variant={editor.isActive("codeBlock") ? "default" : "ghost"}
              size="sm"
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            >
              <Code className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={addLink}>
              <LinkIcon className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={addImage}>
              <ImageIcon className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-auto">
            <EditorContent editor={editor} />
          </div>
        </div>
      );
    }

    if (currentMode === "canvas") {
      return (
        <div className="h-full w-full flex flex-col overflow-hidden">
          <div className="border-b p-2 flex items-center justify-between bg-background">
            <h3 className="font-semibold flex items-center gap-2 text-sm">
              <PenTool className="h-4 w-4" />
              Canvas Mode
            </h3>
            <p className="text-sm text-muted-foreground">
              Draw diagrams, flowcharts, and visual documentation
            </p>
          </div>
          <div className="flex-1 overflow-hidden">
            <ExcalidrawWrapper
              onChange={handleExcalidrawChange}
              initialData={
                excalidrawData
                  ? {
                      elements: excalidrawData.elements || [],
                      appState: excalidrawData.appState || {},
                      files: excalidrawData.files || {},
                    }
                  : undefined
              }
            />
          </div>
        </div>
      );
    }

    // Mixed mode - show both side by side (like erase.io)
    return (
      <div className="h-full w-full flex flex-col">
        {/* Top toolbar with mode switcher */}
        <div className="border-b p-2 flex items-center justify-between bg-background">
          <div className="flex items-center gap-2">
            <Layout className="h-4 w-4" />
            <span className="font-semibold text-sm">Mixed Mode</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant={mixedModeTab === "write" ? "default" : "ghost"}
              size="sm"
              onClick={() => setMixedModeTab("write")}
            >
              <FileText className="h-4 w-4 mr-1" />
              Write
            </Button>
            <Button
              variant={mixedModeTab === "canvas" ? "default" : "ghost"}
              size="sm"
              onClick={() => setMixedModeTab("canvas")}
            >
              <PenTool className="h-4 w-4 mr-1" />
              Canvas
            </Button>
            <Button
              variant={mixedModeTab === "both" ? "default" : "ghost"}
              size="sm"
              onClick={() => setMixedModeTab("both")}
            >
              <Layout className="h-4 w-4 mr-1" />
              Both
            </Button>
          </div>
        </div>

        {/* Content area - side by side or single view */}
        {mixedModeTab === "both" ? (
          <div
            className="flex-1 flex overflow-hidden relative"
            onMouseMove={(e) => {
              if (isResizing) {
                const container = e.currentTarget;
                const rect = container.getBoundingClientRect();
                const newPosition =
                  ((e.clientX - rect.left) / rect.width) * 100;
                setSplitPosition(Math.max(20, Math.min(80, newPosition))); // Limit between 20% and 80%
              }
            }}
            onMouseUp={() => setIsResizing(false)}
            onMouseLeave={() => setIsResizing(false)}
            style={{ cursor: isResizing ? "col-resize" : "default" }}
          >
            {/* Left: Text Editor */}
            <div
              className="border-r flex flex-col overflow-hidden"
              style={{ width: `${splitPosition}%` }}
            >
              <div className="border-b p-2 flex items-center gap-2 flex-wrap bg-muted/30">
                <Button
                  variant={editor.isActive("bold") ? "default" : "ghost"}
                  size="sm"
                  onClick={() => editor.chain().focus().toggleBold().run()}
                >
                  <Bold className="h-4 w-4" />
                </Button>
                <Button
                  variant={editor.isActive("italic") ? "default" : "ghost"}
                  size="sm"
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                >
                  <Italic className="h-4 w-4" />
                </Button>
                <Button
                  variant={
                    editor.isActive("heading", { level: 1 })
                      ? "default"
                      : "ghost"
                  }
                  size="sm"
                  onClick={() =>
                    editor.chain().focus().toggleHeading({ level: 1 }).run()
                  }
                >
                  <Heading1 className="h-4 w-4" />
                </Button>
                <Button
                  variant={
                    editor.isActive("heading", { level: 2 })
                      ? "default"
                      : "ghost"
                  }
                  size="sm"
                  onClick={() =>
                    editor.chain().focus().toggleHeading({ level: 2 }).run()
                  }
                >
                  <Heading2 className="h-4 w-4" />
                </Button>
                <Button
                  variant={editor.isActive("bulletList") ? "default" : "ghost"}
                  size="sm"
                  onClick={() =>
                    editor.chain().focus().toggleBulletList().run()
                  }
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={editor.isActive("orderedList") ? "default" : "ghost"}
                  size="sm"
                  onClick={() =>
                    editor.chain().focus().toggleOrderedList().run()
                  }
                >
                  <ListOrdered className="h-4 w-4" />
                </Button>
                <Button
                  variant={editor.isActive("codeBlock") ? "default" : "ghost"}
                  size="sm"
                  onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                >
                  <Code className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={addLink}>
                  <LinkIcon className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={addImage}>
                  <ImageIcon className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex-1 overflow-auto p-4">
                <EditorContent editor={editor} />
              </div>
            </div>

            {/* Resizable divider */}
            <div
              className="w-1 bg-border hover:bg-primary cursor-col-resize transition-colors relative group"
              onMouseDown={(e) => {
                e.preventDefault();
                setIsResizing(true);
              }}
            >
              <div className="absolute inset-y-0 left-1/2 transform -translate-x-1/2 w-8 flex items-center justify-center">
                <div className="w-1 h-8 bg-muted-foreground/30 group-hover:bg-primary rounded" />
              </div>
            </div>

            {/* Right: Canvas */}
            <div
              className="flex flex-col overflow-hidden"
              style={{ width: `${100 - splitPosition}%` }}
            >
              <ExcalidrawWrapper
                onChange={handleExcalidrawChange}
                initialData={
                  excalidrawData
                    ? {
                        elements: excalidrawData.elements || [],
                        appState: excalidrawData.appState || {},
                        files: excalidrawData.files || {},
                      }
                    : undefined
                }
              />
            </div>
          </div>
        ) : mixedModeTab === "write" ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="border-b p-2 flex items-center gap-2 flex-wrap">
              <Button
                variant={editor.isActive("bold") ? "default" : "ghost"}
                size="sm"
                onClick={() => editor.chain().focus().toggleBold().run()}
              >
                <Bold className="h-4 w-4" />
              </Button>
              <Button
                variant={editor.isActive("italic") ? "default" : "ghost"}
                size="sm"
                onClick={() => editor.chain().focus().toggleItalic().run()}
              >
                <Italic className="h-4 w-4" />
              </Button>
              <Button
                variant={
                  editor.isActive("heading", { level: 1 }) ? "default" : "ghost"
                }
                size="sm"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 1 }).run()
                }
              >
                <Heading1 className="h-4 w-4" />
              </Button>
              <Button
                variant={
                  editor.isActive("heading", { level: 2 }) ? "default" : "ghost"
                }
                size="sm"
                onClick={() =>
                  editor.chain().focus().toggleHeading({ level: 2 }).run()
                }
              >
                <Heading2 className="h-4 w-4" />
              </Button>
              <Button
                variant={editor.isActive("bulletList") ? "default" : "ghost"}
                size="sm"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={editor.isActive("orderedList") ? "default" : "ghost"}
                size="sm"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
              >
                <ListOrdered className="h-4 w-4" />
              </Button>
              <Button
                variant={editor.isActive("codeBlock") ? "default" : "ghost"}
                size="sm"
                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              >
                <Code className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={addLink}>
                <LinkIcon className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={addImage}>
                <ImageIcon className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <EditorContent editor={editor} />
            </div>
          </div>
        ) : (
          // Canvas only view
          <div className="flex-1 overflow-hidden">
            <ExcalidrawWrapper
              onChange={handleExcalidrawChange}
              initialData={
                excalidrawData
                  ? {
                      elements: excalidrawData.elements || [],
                      appState: excalidrawData.appState || {},
                      files: excalidrawData.files || {},
                    }
                  : undefined
              }
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Mode Selector - Only show if multiple modes are available */}
      {(hasCanvasMode || hasMixedMode) && (
        <div className="border-b p-2 flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Mode:</span>
          {hasWritingMode && (
            <Button
              variant={currentMode === "write" ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentMode("write")}
            >
              <FileText className="h-4 w-4 mr-2" />
              Write
            </Button>
          )}
          {hasCanvasMode && (
            <Button
              variant={currentMode === "canvas" ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentMode("canvas")}
            >
              <PenTool className="h-4 w-4 mr-2" />
              Canvas
            </Button>
          )}
          {hasMixedMode && (
            <Button
              variant={currentMode === "mixed" ? "default" : "outline"}
              size="sm"
              onClick={() => setCurrentMode("mixed")}
            >
              <Layout className="h-4 w-4 mr-2" />
              Mixed
            </Button>
          )}
        </div>
      )}
      <div className="flex-1 overflow-hidden">{renderContent()}</div>
    </div>
  );
}
