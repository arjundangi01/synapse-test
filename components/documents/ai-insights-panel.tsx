"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  TrendingUp,
  Lightbulb,
  CheckCircle2,
  HelpCircle,
  Moon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface InsightItem {
  id: string;
  type: "missing" | "update" | "suggestion";
  title: string;
  completed: boolean;
}

interface AIInsightsPanelProps {
  missingDocs?: InsightItem[];
  requiredUpdates?: InsightItem[];
  suggestions?: InsightItem[];
}

export function AIInsightsPanel({
  missingDocs = [],
  requiredUpdates = [],
  suggestions = [],
}: AIInsightsPanelProps) {
  const allCompleted = (items: InsightItem[]) =>
    items.every((item) => item.completed);

  return (
    <div className="h-full flex flex-col border-l bg-muted/30">
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-semibold">AI Insights</span>
          <span className="text-xs">⚡</span>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6">
          <Moon className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {missingDocs.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                <CardTitle className="text-sm">Missing Documentation</CardTitle>
              </div>
              <CardDescription className="text-xs">
                {missingDocs.length} item{missingDocs.length !== 1 ? "s" : ""}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {missingDocs.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2 text-sm"
                >
                  <CheckCircle2
                    className={cn(
                      "h-4 w-4 mt-0.5 flex-shrink-0",
                      item.completed
                        ? "text-green-500"
                        : "text-muted-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "flex-1",
                      item.completed && "line-through text-muted-foreground"
                    )}
                  >
                    {item.title}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {requiredUpdates.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-500" />
                <CardTitle className="text-sm">Required Updates</CardTitle>
              </div>
              <CardDescription className="text-xs">
                {requiredUpdates.length} item{requiredUpdates.length !== 1 ? "s" : ""}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {requiredUpdates.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2 text-sm"
                >
                  <CheckCircle2
                    className={cn(
                      "h-4 w-4 mt-0.5 flex-shrink-0",
                      item.completed
                        ? "text-green-500"
                        : "text-muted-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "flex-1",
                      item.completed && "line-through text-muted-foreground"
                    )}
                  >
                    {item.title}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {suggestions.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                <CardTitle className="text-sm">Suggestions</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {suggestions.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2 text-sm"
                >
                  <CheckCircle2
                    className={cn(
                      "h-4 w-4 mt-0.5 flex-shrink-0",
                      item.completed
                        ? "text-green-500"
                        : "text-muted-foreground"
                    )}
                  />
                  <span
                    className={cn(
                      "flex-1",
                      item.completed && "line-through text-muted-foreground"
                    )}
                  >
                    {item.title}
                  </span>
                </div>
              ))}
              <div className="flex justify-end pt-2">
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {missingDocs.length === 0 &&
          requiredUpdates.length === 0 &&
          suggestions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">No insights yet</p>
              <p className="text-xs mt-2">
                AI will provide suggestions as you work
              </p>
            </div>
          )}
      </div>
    </div>
  );
}

