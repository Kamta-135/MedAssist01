import { apiRequest } from "@/lib/api";
import type { Report } from "@/types";

export const reportService = {
  list: (search?: string) =>
    apiRequest<{ reports: Report[]; total: number }>(
      `/reports${search ? `?search=${encodeURIComponent(search)}` : ""}`
    ),

  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<Report>("/reports/upload", {
      method: "POST",
      isFormData: true,
      body: formData,
    });
  },

  get: (id: string) => apiRequest<Report>(`/reports/${id}`),

  delete: (id: string) => apiRequest<void>(`/reports/${id}`, { method: "DELETE" }),

  downloadUrl: (id: string, apiUrl: string) => `${apiUrl}/reports/${id}/download`,
};
