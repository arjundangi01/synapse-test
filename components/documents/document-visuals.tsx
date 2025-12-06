"use client";

import { useState } from "react";
import { useVisualDocs, useCreateVisualDoc } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RefreshCw, Download } from "lucide-react";

interface DocumentVisualsProps {
  documentId: string;
}

export function DocumentVisuals({ documentId }: DocumentVisualsProps) {
  const { data: visualsData } = useVisualDocs(documentId);
  const createVisual = useCreateVisualDoc();
  const [visualType, setVisualType] = useState<
    "DIAGRAM" | "FLOWCHART" | "ARCHITECTURE" | "SEQUENCE"
  >("FLOWCHART");

  const visuals = visualsData || [];

  const handleGenerate = async () => {
    try {
      const visualData: Record<string, any> = {
        nodes: [
          { id: "1", label: "Start", type: "start" },
          { id: "2", label: "Process", type: "process" },
          { id: "3", label: "Decision", type: "decision" },
          { id: "4", label: "End", type: "end" },
        ],
        edges: [
          { from: "1", to: "2" },
          { from: "2", to: "3" },
          { from: "3", to: "4" },
        ],
      };

      await createVisual.mutateAsync({
        documentId,
        data: {
          type: visualType,
          data: visualData,
          format: "SVG",
        },
      });
    } catch (error) {
      // Error handled by hook
    }
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>AI Visual Documentation</CardTitle>
                <CardDescription>
                  Generate diagrams, flowcharts, and visual representations from
                  your document
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Select
                  value={visualType}
                  onValueChange={(v) => setVisualType(v as any)}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FLOWCHART">Flowchart</SelectItem>
                    <SelectItem value="DIAGRAM">Diagram</SelectItem>
                    <SelectItem value="ARCHITECTURE">Architecture</SelectItem>
                    <SelectItem value="SEQUENCE">Sequence</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleGenerate}
                  disabled={createVisual.isPending}
                >
                  <RefreshCw
                    className={`mr-2 h-4 w-4 ${
                      createVisual.isPending ? "animate-spin" : ""
                    }`}
                  />
                  Generate
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {visuals.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">
                No visuals generated yet. Click &quot;Generate&quot; to create
                visual documentation.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {visuals.map((visual: any) => (
              <Card key={visual.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="capitalize">
                        {visual.type?.toLowerCase() || "Visual"}
                      </CardTitle>
                      <CardDescription>
                        Generated on{" "}
                        {new Date(visual.generatedAt).toLocaleString()}
                      </CardDescription>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted rounded-lg p-8 min-h-[400px] flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-lg font-semibold mb-2">
                        Visual Preview
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {visual.type?.toLowerCase() || "visual"} visualization
                        would be rendered here
                      </p>
                      <p className="text-xs text-muted-foreground mt-4">
                        In production, this would show the actual
                        diagram/flowchart
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
