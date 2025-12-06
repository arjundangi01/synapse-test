import { NextRequest } from "next/server";
import { templateService } from "@/services/template.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { validate, idSchema, updateTemplateSchema } from "@/lib/utils/validation";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const template = await templateService.getTemplateById(id);
    return successResponse(template);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const body = await request.json();
    const validated = validate(updateTemplateSchema, body);

    const template = await templateService.updateTemplate(id, validated);
    return successResponse(template, "Template updated successfully");
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    await templateService.deleteTemplate(id);
    return successResponse(null, "Template deleted successfully");
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

