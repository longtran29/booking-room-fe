"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetch } from "@/database";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  confirm_password: string;
}

export interface AuthResponse {
  message: string;
  access: string;
  is_staff: boolean;
  is_superuser: boolean;
}

// Login mutation
export function useLogin() {
  const router = useRouter();

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      console.log("Login attempt with:", credentials);

      const response = await apiFetch("/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
      });

      console.log("Response status:", response.status);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Invalid email or password");
      }

      return data as AuthResponse;
    },
    onSuccess: (data) => {
      // Store access token and user info (refresh token is in httponly cookie)
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("is_staff", String(data.is_staff));
      localStorage.setItem("is_superuser", String(data.is_superuser));
      toast.success("Login successful!");
      router.push("/room/listing");
    },
    onError: (error: Error) => {
      console.error("Login error:", error);
      toast.error(error.message || "Network error. Please try again.");
    },
  });
}

// Register mutation
export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: async (credentials: RegisterCredentials) => {
      console.log("Register attempt with:", credentials);

      const response = await apiFetch("/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      return data;
    },
    onSuccess: () => {
      toast.success("Registration successful! Please login.");
      router.push("/login");
    },
    onError: (error: Error) => {
      console.error("Register error:", error);
      toast.error(error.message || "Network error. Please try again.");
    },
  });
}

// Logout mutation
export function useLogout() {
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      const response = await apiFetch("/logout/", {
        method: "POST",
        requiresAuth: true,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Logout failed");
      }

      return response.json();
    },
    onSuccess: () => {
      // Clear all auth data from localStorage
      localStorage.removeItem("access_token");
      localStorage.removeItem("is_staff");
      localStorage.removeItem("is_superuser");
      toast.success("Logged out successfully");
      router.push("/login");
    },
    onError: (error: Error) => {
      console.error("Logout error:", error);
      // Even if API fails, clear local data
      localStorage.removeItem("access_token");
      localStorage.removeItem("is_staff");
      localStorage.removeItem("is_superuser");
      toast.error(error.message || "Logout failed");
      router.push("/login");
    },
  });
}
