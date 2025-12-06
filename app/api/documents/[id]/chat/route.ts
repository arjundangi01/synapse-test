import { NextRequest } from "next/server";
import { documentService } from "@/services/document.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { validate, idSchema } from "@/lib/utils/validation";
import { z } from "zod";

const chatMessageSchema = z.object({
  role: z.enum(["USER", "ASSISTANT"]),
  content: z.string().min(1),
  flags: z.array(z.object({
    type: z.enum(["MISSING_INFO", "OUTDATED", "INACCURATE"]),
    message: z.string(),
    severity: z.enum(["HIGH", "MEDIUM", "LOW"]),
    requiresUpdate: z.boolean(),
  })).optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const messages = await documentService.getChatMessages(id);
    return successResponse(messages);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const body = await request.json();
    const validated = validate(chatMessageSchema, body);

    await documentService.addChatMessage({
      documentId: id,
      ...validated,
    });

    return successResponse(null, "Message added successfully", 201);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

