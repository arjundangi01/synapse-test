import { NextRequest } from "next/server";
import { complianceService } from "@/services/compliance.service";
import { successResponse, errorResponse } from "@/lib/utils/response";
import { handleApiError } from "@/lib/utils/errors";
import { validate, idSchema } from "@/lib/utils/validation";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = validate(idSchema, params);
    const reports = await complianceService.getReportsByProject(id);
    return successResponse(reports);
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

    const report = await complianceService.generateReport({
      projectId: id,
      generatedBy: body.generatedBy || "system",
    });

    return successResponse(report, "Compliance report generated successfully", 201);
  } catch (error) {
    const { statusCode, message } = handleApiError(error);
    return errorResponse(message, statusCode);
  }
}

