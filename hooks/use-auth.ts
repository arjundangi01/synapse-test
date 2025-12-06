import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api/auth.api";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import type { SignupInput, LoginInput } from "@/services/auth.service";

// Query keys
export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

// Auth hooks
export function useMe() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: () => authApi.getMe(),
    select: (response) => response.data,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useSignup() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: SignupInput) => authApi.signup(data),
    onSuccess: (response) => {
      const { user, token } = response.data;
      
      // Store token in localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("auth-token", token);
      }

      // Update auth query
      queryClient.setQueryData(authKeys.me(), { data: user });

      toast({
        title: "Success",
        description: response.message || "Account created successfully",
      });

      router.push("/projects");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginInput) => authApi.login(data),
    onSuccess: (response) => {
      const { user, token } = response.data;
      
      // Store token in localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("auth-token", token);
      }

      // Update auth query
      queryClient.setQueryData(authKeys.me(), { data: user });

      toast({
        title: "Success",
        description: response.message || "Login successful",
      });

      router.push("/projects");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const router = useRouter();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      // Remove token from localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth-token");
      }

      // Clear auth query
      queryClient.setQueryData(authKeys.me(), null);
      queryClient.clear();

      toast({
        title: "Success",
        description: "Logged out successfully",
      });

      router.push("/login");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

