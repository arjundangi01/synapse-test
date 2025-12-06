"use client";

import { useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";

// Dynamically import Excalidraw with proper error handling
const ExcalidrawComponent = dynamic(
  () => import("@excalidraw/excalidraw").then((mod) => mod.Excalidraw),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full w-full min-h-[500px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading canvas...</p>
        </div>
      </div>
    ),
  }
);

interface ExcalidrawWrapperProps {
  onChange?: (elements: any, appState: any, files: any) => void;
  initialData?: {
    elements?: any[];
    appState?: any;
    files?: any;
  };
}

export function ExcalidrawWrapper({
  onChange,
  initialData,
}: ExcalidrawWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);

  // Keep onChange ref updated
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    // Ensure container has proper dimensions - force full height
    if (containerRef.current) {
      const container = containerRef.current;
      const parent = container.parentElement;
      if (parent) {
        // Get parent's height
        const parentHeight = parent.offsetHeight || parent.clientHeight;
        if (parentHeight > 0) {
          container.style.height = `${parentHeight}px`;
        } else {
          // Fallback to viewport height calculation
          container.style.height = "100%";
        }
      } else {
        container.style.height = "100%";
      }
      container.style.width = "100%";
    }
  }, []);

  // Store initial data on mount and don't update it - this prevents infinite loops
  const stableInitialDataRef = useRef<any>(null);
  const hasInitialized = useRef(false);

  // Only initialize once when we first get data
  if (!hasInitialized.current && initialData) {
    stableInitialDataRef.current = {
      elements: Array.isArray(initialData.elements) ? initialData.elements : [],
      appState: initialData.appState
        ? {
            ...initialData.appState,
            collaborators:
              Array.isArray(initialData.appState.collaborators) ||
              initialData.appState.collaborators === undefined
                ? initialData.appState.collaborators
                : [],
          }
        : undefined,
      files: initialData.files || {},
    };
    hasInitialized.current = true;
  }

  // Use stable initial data - never changes after first render
  const normalizedInitialData = stableInitialDataRef.current || undefined;

  // Stable onChange handler that uses ref to prevent re-renders
  const stableOnChange = useCallback(
    (elements: any, appState: any, files: any) => {
      if (onChangeRef.current) {
        onChangeRef.current(elements, appState, files);
      }
    },
    []
  ); // Empty deps - function never changes

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      style={{
        height: "100%",
        width: "100%",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style jsx global>{`
        .excalidraw-wrapper-container {
          height: 100% !important;
          width: 100% !important;
        }
        .excalidraw-wrapper-container > div {
          height: 100% !important;
          width: 100% !important;
        }
        .excalidraw-wrapper-container .excalidraw {
          height: 100% !important;
          width: 100% !important;
        }
        .excalidraw-wrapper-container .excalidraw-wrapper {
          height: 100% !important;
          width: 100% !important;
        }
      `}</style>
      <div
        className="excalidraw-wrapper-container"
        style={{ height: "100%", width: "100%" }}
      >
        <ExcalidrawComponent
          onChange={stableOnChange}
          initialData={normalizedInitialData}
        />
      </div>
    </div>
  );
}
