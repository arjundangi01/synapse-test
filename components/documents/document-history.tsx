"use client";

import { useDocumentVersions } from "@/hooks/use-documents";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { History, User, Calendar } from "lucide-react";

interface DocumentHistoryProps {
  documentId: string;
}

export function DocumentHistory({ documentId }: DocumentHistoryProps) {
  const { data: history, isLoading } = useDocumentVersions(documentId);

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Loading history...</p>
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">No version history yet</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Version History
            </CardTitle>
            <CardDescription>
              View and restore previous versions of this document
            </CardDescription>
          </CardHeader>
        </Card>

        {history.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <History className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No version history yet</h3>
              <p className="text-muted-foreground">
                Document versions will appear here as you make changes
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {history
              .sort((a: any, b: any) => b.version - a.version)
              .map((version: any) => (
                <Card key={version.version}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary">v{version.version}</Badge>
                        {version.version === document.version && (
                          <Badge>Current</Badge>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="h-4 w-4" />
                          {version.createdBy || "System"}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {new Date(version.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Restore
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {version.changes && (
                      <div className="mb-4">
                        <p className="text-sm font-medium mb-2">Changes:</p>
                        <p className="text-sm text-muted-foreground">{version.changes}</p>
                      </div>
                    )}
                    <div className="bg-muted rounded-lg p-4 max-h-40 overflow-auto">
                      <div
                        className="prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: version.content }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        )}
      </div>
    </div>
  )
}

