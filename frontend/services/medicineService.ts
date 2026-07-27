import { apiRequest } from "@/lib/api";

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date?: string;
  end_date?: string;
  notes?: string;
  is_active: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  doctor_name: string;
  speciality?: string;
  appointment_date: string;
  location?: string;
  notes?: string;
  is_completed: boolean;
  created_at: string;
}

export const medicineService = {
  list: () => apiRequest<Medicine[]>("/medicines"),
  add: (data: Omit<Medicine, "id" | "is_active" | "created_at">) =>
    apiRequest<Medicine>("/medicines", { method: "POST", body: JSON.stringify(data) }),
  delete: (id: string) => apiRequest<void>(`/medicines/${id}`, { method: "DELETE" }),
  toggle: (id: string) => apiRequest<Medicine>(`/medicines/${id}/toggle`, { method: "PATCH" }),
};

export const appointmentService = {
  list: () => apiRequest<Appointment[]>("/appointments"),
  add: (data: Omit<Appointment, "id" | "is_completed" | "created_at">) =>
    apiRequest<Appointment>("/appointments", { method: "POST", body: JSON.stringify(data) }),
  delete: (id: string) => apiRequest<void>(`/appointments/${id}`, { method: "DELETE" }),
  complete: (id: string) => apiRequest<Appointment>(`/appointments/${id}/complete`, { method: "PATCH" }),
};
