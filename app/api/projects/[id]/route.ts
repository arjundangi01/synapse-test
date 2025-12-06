import { NextRequest } from "next/server";
import { projectService } from "@/services/project.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { validate, idSchema, updateProjectSchema } from "@/lib/utils/validation";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const project = await projectService.getProjectById(id);
    return successResponse(project);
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
    const validated = validate(updateProjectSchema, body);

    const project = await projectService.updateProject(id, validated);
    return successResponse(project, "Project updated successfully");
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
    await projectService.deleteProject(id);
    return successResponse(null, "Project deleted successfully");
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

