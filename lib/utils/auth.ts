import { NextRequest } from "next/server";
import { authService } from "@/services/auth.service";
import { UnauthorizedError } from "./errors";

export interface AuthRequest extends NextRequest {
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string | null;
  };
}

/**
 * Get auth token from request headers
 */
export function getAuthToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }
  return null;
}

/**
 * Get auth token from cookies
 */
export function getAuthTokenFromCookie(request: NextRequest): string | null {
  return request.cookies.get("auth-token")?.value || null;
}

/**
 * Verify authentication and get user from request
 */
export async function getAuthUser(request: NextRequest): Promise<{
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string | null;
}> {
  const token = getAuthToken(request) || getAuthTokenFromCookie(request);

  if (!token) {
    throw new UnauthorizedError("Authentication required");
  }

  try {
    const user = await authService.verifyToken(token);
    return user;
  } catch (error) {
    throw new UnauthorizedError("Invalid or expired token");
  }
}

/**
 * Middleware to protect API routes
 */
export async function requireAuth(request: NextRequest) {
  return getAuthUser(request);
}

