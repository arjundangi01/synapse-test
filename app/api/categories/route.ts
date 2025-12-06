import { NextRequest } from "next/server";
import { projectService } from "@/services/project.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { z } from "zod";
import { validate } from "@/lib/utils/validation";

const createCategorySchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  color: z.string().optional(),
  organizationId: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const organizationId = searchParams.get("organizationId") || undefined;

    const categories = await projectService.getCategories(organizationId);
    return successResponse(categories);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = validate(createCategorySchema, body);

    const category = await projectService.createCategory(validated);
    return successResponse(category, "Category created successfully", 201);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

