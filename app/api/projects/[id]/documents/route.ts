import { NextRequest } from "next/server";
import { documentService } from "@/services/document.service";
import {
  successResponse,
  errorResponse,
  paginatedResponse,
} from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import {
  validate,
  paginationSchema,
  createDocumentSchema,
} from "@/lib/utils/validation";
import { idSchema } from "@/lib/utils/validation";
import { getAuthUser } from "@/lib/utils/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const searchParams = request.nextUrl.searchParams;
    const pagination = validate(paginationSchema, {
      page: searchParams.get("page") ?? 1,
      pageSize: searchParams.get("pageSize") ?? 20,
    });

    const { documents, total } = await documentService.getDocumentsByProject(
      id,
      pagination
    );
    return paginatedResponse(
      documents,
      total,
      pagination.page ?? 1,
      pagination.pageSize ?? 20
    );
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
    const validated = validate(createDocumentSchema, {
      ...body,
      projectId: id,
    });
    console.log("body", body);

    // Get userId from auth session
    const authUser = await getAuthUser(request);
    const createdById = authUser.id;

    const document = await documentService.createDocument({
      ...validated,
      createdById,
    });

    return successResponse(document, "Document created successfully", 201);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}
