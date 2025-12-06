import { NextRequest } from "next/server";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { getAuthUser } from "@/lib/utils/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    return successResponse(user);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

