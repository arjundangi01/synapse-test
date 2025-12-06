import { NextRequest } from "next/server";
import { projectService } from "@/services/project.service";
import {
  successResponse,
  errorResponse,
  paginatedResponse,
} from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { validate, paginationSchema } from "@/lib/utils/validation";
import { createProjectSchema } from "@/lib/utils/validation";
import { getAuthUser } from "@/lib/utils/auth";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const pagination = validate(paginationSchema, {
      page: searchParams.get("page") ?? 1,
      pageSize: searchParams.get("pageSize") ?? 20,
    });

    const filterParams = {
      search: searchParams.get("search") || undefined,
      type: searchParams.get("type") || undefined,
      status: searchParams.get("status") || undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      organizationId: searchParams.get("organizationId") || undefined,
    };

    const { projects, total } = await projectService.getProjects({
      ...pagination,
      ...filterParams,
    });

    return paginatedResponse(
      projects,
      total,
      pagination.page ?? 1,
      pagination.pageSize ?? 20
    );
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = validate(createProjectSchema, body);

    // Get userId from auth session
    const authUser = await getAuthUser(request);
    const createdById = authUser.id;

    const project = await projectService.createProject({
      ...validated,
      createdById,
    });

    return successResponse(project, "Project created successfully", 201);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}
