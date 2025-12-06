import { NextRequest } from "next/server";
import { projectService } from "@/services/project.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { validate, idSchema } from "@/lib/utils/validation";
import { z } from "zod";

const updateRoleSchema = z.object({
  role: z.enum(["OWNER", "EDITOR", "VIEWER"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; userId: string } }
) {
  try {
    const { id, userId } = validate(idSchema.extend({ userId: z.string() }), params);
    const body = await request.json();
    const validated = validate(updateRoleSchema, body);

    await projectService.updateMemberRole(id, userId, validated.role);
    return successResponse(null, "Member role updated successfully");
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; userId: string } }
) {
  try {
    const { id, userId } = validate(idSchema.extend({ userId: z.string() }), params);
    await projectService.removeMember(id, userId);
    return successResponse(null, "Member removed successfully");
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

