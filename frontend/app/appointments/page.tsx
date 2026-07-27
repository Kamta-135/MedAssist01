"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { appointmentService } from "@/services/medicineService";
import { Calendar, Plus, Trash2, CheckCircle, Clock, MapPin, User } from "lucide-react";

export default function AppointmentsPage() {
  const { isAuthenticated } = useRequireAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    doctor_name: "", speciality: "", appointment_date: "", location: "", notes: ""
  });

  const { data: appointments, isLoading } = useQuery({
    queryKey: ["appointments"],
    queryFn: appointmentService.list,
    enabled: isAuthenticated,
  });

  const addMutation = useMutation({
    mutationFn: (data: typeof form) => appointmentService.add({
      ...data,
      appointment_date: new Date(data.appointment_date).toISOString(),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      setShowForm(false);
      setForm({ doctor_name: "", speciality: "", appointment_date: "", location: "", notes: "" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: appointmentService.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["appointments"] }),
  });

  const completeMutation = useMutation({
    mutationFn: appointmentService.complete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["appointments"] }),
  });

  if (!isAuthenticated) return null;

  const upcoming = appointments?.filter(a => !a.is_completed) ?? [];
  const completed = appointments?.filter(a => a.is_completed) ?? [];

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-ink">Appointments</h1>
            <p className="mt-1 text-sm text-ink/50">Track your doctor visits and upcoming consultations.</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 rounded-xl bg-clay px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-clay/25 hover:bg-clay/90"
          >
            <Plus size={16} /> Add Appointment
          </button>
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="mb-8 rounded-2xl border border-clay/20 bg-white p-6 shadow-lg">
            <h2 className="mb-4 font-serif text-lg font-semibold text-ink">New Appointment</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Doctor Name</label>
                <input placeholder="Dr. Anjali Sharma" value={form.doctor_name}
                  onChange={e => setForm({ ...form, doctor_name: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Speciality</label>
                <input placeholder="e.g. Endocrinologist" value={form.speciality}
                  onChange={e => setForm({ ...form, speciality: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Date & Time</label>
                <input type="datetime-local" value={form.appointment_date}
                  onChange={e => setForm({ ...form, appointment_date: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Location</label>
                <input placeholder="e.g. Apollo Hospital, Delhi" value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none" />
              </div>
              <div className="col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Notes</label>
                <input placeholder="e.g. Bring previous reports" value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none" />
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button onClick={() => addMutation.mutate(form)} disabled={!form.doctor_name || !form.appointment_date || addMutation.isPending}
                className="rounded-xl bg-clay px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50 hover:bg-clay/90">
                {addMutation.isPending ? "Adding..." : "Add Appointment"}
              </button>
              <button onClick={() => setShowForm(false)} className="rounded-xl border border-line px-6 py-2.5 text-sm text-ink/60 hover:bg-ink/5">
                Cancel
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="shimmer h-24 rounded-2xl" />)}</div>
        ) : appointments && appointments.length > 0 ? (
          <div className="space-y-6">
            {upcoming.length > 0 && (
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink/60">
                  <Clock size={14} className="text-clay" /> Upcoming ({upcoming.length})
                </h2>
                <div className="space-y-3">
                  {upcoming.map(appt => (
                    <div key={appt.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-clay/10 text-clay flex-shrink-0">
                            <Calendar size={20} />
                          </div>
                          <div>
                            <p className="font-semibold text-ink">{appt.doctor_name}</p>
                            {appt.speciality && <p className="text-sm text-clay">{appt.speciality}</p>}
                            <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-ink/50">
                              <span className="flex items-center gap-1">
                                <Clock size={11} />
                                {new Date(appt.appointment_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                              </span>
                              {appt.location && <span className="flex items-center gap-1"><MapPin size={11} />{appt.location}</span>}
                            </div>
                            {appt.notes && <p className="mt-1 text-xs text-ink/40">{appt.notes}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => completeMutation.mutate(appt.id)}
                            className="rounded-lg border border-sage/30 px-3 py-1.5 text-xs text-sage hover:bg-sage/5">
                            Mark Done
                          </button>
                          <button onClick={() => deleteMutation.mutate(appt.id)}
                            className="rounded-lg p-2 text-ink/30 hover:bg-red-50 hover:text-red-500">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {completed.length > 0 && (
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink/40">
                  <CheckCircle size={14} /> Completed ({completed.length})
                </h2>
                <div className="space-y-3">
                  {completed.map(appt => (
                    <div key={appt.id} className="flex items-center justify-between rounded-2xl border border-line bg-white/50 p-5 opacity-60">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage/10 text-sage">
                          <CheckCircle size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-ink">{appt.doctor_name}</p>
                          <p className="text-xs text-ink/40">
                            {new Date(appt.appointment_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      <button onClick={() => deleteMutation.mutate(appt.id)} className="rounded-lg p-2 text-ink/30 hover:bg-red-50 hover:text-red-500">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-24 text-center rounded-2xl border border-dashed border-line bg-white">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-clay/10 text-clay animate-float">
              <Calendar size={28} />
            </div>
            <p className="font-serif text-xl font-semibold text-ink mb-2">No appointments yet</p>
            <p className="text-sm text-ink/50 mb-6">Add your upcoming doctor visits to stay on track.</p>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 rounded-xl bg-clay px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-clay/25">
              <Plus size={15} /> Add Appointment
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
