import { NextRequest } from "next/server";
import { templateService } from "@/services/template.service";
import {
  successResponse,
  errorResponse,
  paginatedResponse,
} from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import {
  validate,
  paginationSchema,
  createTemplateSchema,
} from "@/lib/utils/validation";
import { getAuthUser } from "@/lib/utils/auth";
import type { TemplateVisibility } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const pagination = validate(paginationSchema, {
      page: searchParams.get("page") ?? 1,
      pageSize: searchParams.get("pageSize") ?? 20,
    });

    const visibilityParam = searchParams.get("visibility");
    const visibility: TemplateVisibility | undefined =
      visibilityParam && ["ORG", "TEAM", "PRIVATE"].includes(visibilityParam)
        ? (visibilityParam as TemplateVisibility)
        : undefined;

    const filterParams = {
      search: searchParams.get("search") || undefined,
      visibility,
    };

    const { templates, total } = await templateService.getTemplates({
      ...pagination,
      ...filterParams,
    });

    return paginatedResponse(
      templates,
      total,
      pagination.page ?? 1,
      pagination.pageSize ?? 20
    );
  } catch (error) {
    console.error("Error in GET /api/templates", error);
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("body", body);
    const validated = validate(createTemplateSchema, body);
    console.log("validated", validated);
    // Get userId from auth session
    const authUser = await getAuthUser(request);
    const createdById = authUser.id;

    const template = await templateService.createTemplate({
      ...validated,
      createdById,
    });

    return successResponse(template, "Template created successfully", 201);
  } catch (error) {
    console.error("Error in POST /api/templates", error);
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}
