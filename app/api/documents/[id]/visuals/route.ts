import { NextRequest } from "next/server";
import { documentService } from "@/services/document.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { validate, idSchema } from "@/lib/utils/validation";
import { z } from "zod";

const visualDocSchema = z.object({
  type: z.enum(["DIAGRAM", "FLOWCHART", "ARCHITECTURE", "SEQUENCE"]),
  data: z.record(z.any()),
  format: z.enum(["SVG", "PNG", "JSON"]).optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const visualDocs = await documentService.getVisualDocs(id);
    return successResponse(visualDocs);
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
    const validated = validate(visualDocSchema, body);

    await documentService.createVisualDoc(id, validated);
    return successResponse(null, "Visual documentation created successfully", 201);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

