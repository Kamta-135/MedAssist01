import { apiRequest } from "@/lib/api";

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date?: string;
  notes?: string;
  is_active: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  title: string;
  doctor_name?: string;
  hospital?: string;
  appointment_date: string;
  notes?: string;
  is_completed: boolean;
  created_at: string;
}

export const trackerService = {
  // Medicines
  getMedicines: (activeOnly = true) =>
    apiRequest<Medicine[]>(`/medicines?active_only=${activeOnly}`),

  addMedicine: (data: Omit<Medicine, "id" | "is_active" | "created_at">) =>
    apiRequest<Medicine>("/medicines", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateMedicine: (id: string, data: Partial<Medicine>) =>
    apiRequest<Medicine>(`/medicines/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteMedicine: (id: string) =>
    apiRequest<void>(`/medicines/${id}`, { method: "DELETE" }),

  // Appointments
  getAppointments: (upcomingOnly = false) =>
    apiRequest<Appointment[]>(`/appointments?upcoming_only=${upcomingOnly}`),

  addAppointment: (data: Omit<Appointment, "id" | "is_completed" | "created_at">) =>
    apiRequest<Appointment>("/appointments", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateAppointment: (id: string, data: Partial<Appointment>) =>
    apiRequest<Appointment>(`/appointments/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteAppointment: (id: string) =>
    apiRequest<void>(`/appointments/${id}`, { method: "DELETE" }),
};
