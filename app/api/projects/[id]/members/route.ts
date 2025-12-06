import { NextRequest } from "next/server";
import { projectService } from "@/services/project.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { validate, idSchema } from "@/lib/utils/validation";
import { z } from "zod";

const addMemberSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["OWNER", "EDITOR", "VIEWER"]),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const body = await request.json();
    const validated = validate(addMemberSchema, body);

    await projectService.addMember({
      projectId: id,
      ...validated,
    });

    return successResponse(null, "Member added successfully", 201);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

