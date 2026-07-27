"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { medicineService } from "@/services/medicineService";
import { Pill, Plus, Trash2, CheckCircle, XCircle, Clock } from "lucide-react";

const FREQUENCIES = [
  { value: "once_daily", label: "Once daily" },
  { value: "twice_daily", label: "Twice daily" },
  { value: "thrice_daily", label: "Thrice daily" },
  { value: "weekly", label: "Weekly" },
  { value: "as_needed", label: "As needed" },
];

export default function MedicinesPage() {
  const { isAuthenticated } = useRequireAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", dosage: "", frequency: "once_daily", notes: "" });

  const { data: medicines, isLoading } = useQuery({
    queryKey: ["medicines"],
    queryFn: medicineService.list,
    enabled: isAuthenticated,
  });

  const addMutation = useMutation({
    mutationFn: medicineService.add,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      setShowForm(false);
      setForm({ name: "", dosage: "", frequency: "once_daily", notes: "" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: medicineService.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["medicines"] }),
  });

  const toggleMutation = useMutation({
    mutationFn: medicineService.toggle,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["medicines"] }),
  });

  if (!isAuthenticated) return null;

  const active = medicines?.filter(m => m.is_active) ?? [];
  const inactive = medicines?.filter(m => !m.is_active) ?? [];

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-ink">Medicine Tracker</h1>
            <p className="mt-1 text-sm text-ink/50">Track your medications and dosage schedules.</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 rounded-xl bg-clay px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-clay/25 transition-all hover:bg-clay/90"
          >
            <Plus size={16} /> Add Medicine
          </button>
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="mb-8 rounded-2xl border border-clay/20 bg-white p-6 shadow-lg">
            <h2 className="mb-4 font-serif text-lg font-semibold text-ink">Add New Medicine</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Medicine Name</label>
                <input
                  placeholder="e.g. Metformin"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Dosage</label>
                <input
                  placeholder="e.g. 500mg"
                  value={form.dosage}
                  onChange={e => setForm({ ...form, dosage: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Frequency</label>
                <select
                  value={form.frequency}
                  onChange={e => setForm({ ...form, frequency: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none"
                >
                  {FREQUENCIES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Notes (optional)</label>
                <input
                  placeholder="e.g. After meals"
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-clay focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => addMutation.mutate(form)}
                disabled={!form.name || !form.dosage || addMutation.isPending}
                className="rounded-xl bg-clay px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50 hover:bg-clay/90"
              >
                {addMutation.isPending ? "Adding..." : "Add Medicine"}
              </button>
              <button onClick={() => setShowForm(false)} className="rounded-xl border border-line px-6 py-2.5 text-sm text-ink/60 hover:bg-ink/5">
                Cancel
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="shimmer h-20 rounded-2xl" />)}
          </div>
        ) : medicines && medicines.length > 0 ? (
          <div className="space-y-6">
            {/* Active */}
            {active.length > 0 && (
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink/60">
                  <CheckCircle size={14} className="text-sage" /> Active ({active.length})
                </h2>
                <div className="space-y-3">
                  {active.map(med => (
                    <div key={med.id} className="flex items-center justify-between rounded-2xl border border-line bg-white p-5 shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage/10 text-sage">
                          <Pill size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-ink">{med.name}</p>
                          <p className="text-sm text-ink/50">{med.dosage} · {FREQUENCIES.find(f => f.value === med.frequency)?.label}</p>
                          {med.notes && <p className="text-xs text-ink/40 mt-0.5">{med.notes}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleMutation.mutate(med.id)} className="rounded-lg border border-line px-3 py-1.5 text-xs text-ink/50 hover:bg-ink/5">
                          Pause
                        </button>
                        <button onClick={() => deleteMutation.mutate(med.id)} className="rounded-lg p-2 text-ink/30 hover:bg-red-50 hover:text-red-500">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inactive */}
            {inactive.length > 0 && (
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink/40">
                  <XCircle size={14} /> Paused ({inactive.length})
                </h2>
                <div className="space-y-3">
                  {inactive.map(med => (
                    <div key={med.id} className="flex items-center justify-between rounded-2xl border border-line bg-white/50 p-5 opacity-60">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink/5 text-ink/40">
                          <Pill size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-ink line-through">{med.name}</p>
                          <p className="text-sm text-ink/50">{med.dosage}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleMutation.mutate(med.id)} className="rounded-lg border border-line px-3 py-1.5 text-xs text-sage hover:bg-sage/5">
                          Resume
                        </button>
                        <button onClick={() => deleteMutation.mutate(med.id)} className="rounded-lg p-2 text-ink/30 hover:bg-red-50 hover:text-red-500">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-24 text-center rounded-2xl border border-dashed border-line bg-white">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-clay/10 text-clay animate-float">
              <Pill size={28} />
            </div>
            <p className="font-serif text-xl font-semibold text-ink mb-2">No medicines yet</p>
            <p className="text-sm text-ink/50 mb-6">Add your first medicine to start tracking.</p>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 rounded-xl bg-clay px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-clay/25">
              <Plus size={15} /> Add Medicine
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
