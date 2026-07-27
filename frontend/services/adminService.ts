import { apiRequest } from "@/lib/api";
import type { ActivityLog, Report, SystemStats, User } from "@/types";

export const adminService = {
  users: () => apiRequest<User[]>("/admin/users"),
  reports: () => apiRequest<(Report & { user_id: string })[]>("/admin/reports"),
  stats: () => apiRequest<SystemStats>("/admin/stats"),
  logs: (limit = 100) => apiRequest<ActivityLog[]>(`/admin/logs?limit=${limit}`),
};
