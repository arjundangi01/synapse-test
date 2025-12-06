"use client";

import { useState, useRef, useEffect } from "react";
import { useChatMessages, useAddChatMessage } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Send, AlertCircle, Info } from "lucide-react";

interface DocumentChatProps {
  documentId: string;
}

export function DocumentChat({ documentId }: DocumentChatProps) {
  const { data: messagesData } = useChatMessages(documentId);
  const addMessage = useAddChatMessage();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = messagesData || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || addMessage.isPending) return;

    const userInput = input;
    setInput("");

    try {
      // Add user message
      await addMessage.mutateAsync({
        documentId,
        data: {
          role: "USER",
          content: userInput,
        },
      });

      // Simulate AI response (in production, this would call an AI service)
      setTimeout(async () => {
        const flags: any[] = [];
        let response = "";

        // Mock AI logic
        response = `I found information about "${userInput}" in the document. Here's what I know...`;

        // Add AI response
        await addMessage.mutateAsync({
          documentId,
          data: {
            role: "ASSISTANT",
            content: response,
            flags: flags.length > 0 ? flags : undefined,
          },
        });
      }, 1500);
    } catch (error) {
      // Error handled by hook
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Info className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Start a conversation</h3>
              <p className="text-muted-foreground">
                Ask questions about this document or request information
              </p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <Card
                className={`max-w-[80%] ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                <CardContent className="p-4">
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  {message.flags && message.flags.length > 0 && (
                    <div className="mt-3 space-y-2 pt-3 border-t">
                      {message.flags.map((flag: any, i: number) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 text-sm"
                        >
                          <AlertCircle className="h-4 w-4 mt-0.5" />
                          <div>
                            <Badge
                              variant={
                                flag.severity === "HIGH" ? "destructive" : "secondary"
                              }
                              className="mb-1"
                            >
                              {flag.type.replace(/_/g, " ").toLowerCase()}
                            </Badge>
                            <p className="mt-1">{flag.message}</p>
                            {flag.requiresUpdate && (
                              <p className="text-xs mt-1 opacity-75">
                                ⚠️ Required Update
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-xs opacity-70 mt-2">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </p>
                </CardContent>
              </Card>
            </div>
          ))
        )}
        {addMessage.isPending && (
          <div className="flex justify-start">
            <Card className="bg-muted">
              <CardContent className="p-4">
                <p>Thinking...</p>
              </CardContent>
            </Card>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t p-4">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask a question about this document..."
            disabled={addMessage.isPending || !input.trim()}
          />
          <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

