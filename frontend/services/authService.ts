import { apiRequest } from "@/lib/api";
import type { TokenPair, User } from "@/types";

export const authService = {
  register: (name: string, email: string, password: string) =>
    apiRequest<User>("/auth/register", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    apiRequest<TokenPair>("/auth/login", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    }),

  me: () => apiRequest<User>("/auth/me"),

  logout: () => apiRequest<void>("/auth/logout", { method: "POST" }),

  changePassword: (current_password: string, new_password: string) =>
    apiRequest<void>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ current_password, new_password }),
    }),
};
