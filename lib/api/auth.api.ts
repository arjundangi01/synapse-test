import apiClient from "./client";
import type { SignupInput, LoginInput } from "@/services/auth.service";

export const authApi = {
  // Sign up
  signup: async (data: SignupInput) => {
    return apiClient.post("/api/auth/signup", data);
  },

  // Login
  login: async (data: LoginInput) => {
    return apiClient.post("/api/auth/login", data);
  },

  // Logout
  logout: async () => {
    return apiClient.post("/api/auth/logout");
  },

  // Get current user
  getMe: async () => {
    return apiClient.get("/api/auth/me");
  },
};

