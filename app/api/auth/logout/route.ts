import { NextRequest } from "next/server";
import { successResponse } from "@/lib/utils/response";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  // Clear auth token cookie
  cookies().delete("auth-token");

  return successResponse(null, "Logout successful");
}

