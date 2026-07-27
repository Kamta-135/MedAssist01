"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { reportService } from "@/services/reportService";
import { ApiError } from "@/lib/api";
import {
  Upload, FileText, Trash2, MessageSquare, TrendingUp,
  Files, Clock, Search, Brain, Sparkles, Activity,
  ChevronRight, Shield, Zap, ArrowUpRight
} from "lucide-react";

const quickActions = [
  { icon: Brain, label: "Ask AI", desc: "Chat with your reports", href: "/chat", color: "bg-clay/10 text-clay" },
  { icon: Activity, label: "Get Summary", desc: "AI-generated insights", href: "/chat", color: "bg-sage/10 text-sage" },
  { icon: Shield, label: "Secure Vault", desc: "All reports encrypted", href: "#", color: "bg-ink/5 text-ink/60" },
  { icon: Zap, label: "Voice Mode", desc: "Talk to your reports", href: "/chat", color: "bg-amber-50 text-amber-600" },
];

export default function DashboardPage() {
  const { isAuthenticated, user } = useRequireAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["reports", search],
    queryFn: () => reportService.list(search || undefined),
    enabled: isAuthenticated,
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => reportService.upload(file),
    onSuccess: () => { setUploadError(""); queryClient.invalidateQueries({ queryKey: ["reports"] }); },
    onError: (err) => setUploadError(err instanceof ApiError ? err.message : "Upload failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reportService.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reports"] }),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") uploadMutation.mutate(file);
  };

  if (!isAuthenticated) return null;

  const totalReports = data?.total ?? 0;
  const recentCount = data?.reports?.filter(r => {
    const d = new Date(r.upload_date);
    const week = new Date(); week.setDate(week.getDate() - 7);
    return d > week;
  }).length ?? 0;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const greetingEmoji = hour < 12 ? "☀️" : hour < 17 ? "👋" : "🌙";

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">

        {/* Hero Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="animate-fade-up">
            <p className="text-sm text-ink/40 mb-1 flex items-center gap-1.5">
              <span>{greetingEmoji}</span> {greeting}
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-semibold text-ink leading-tight">
              {user?.name?.split(" ")[0]}&apos;s<br />
              <span className="gradient-text">Health Dashboard</span>
            </h1>
            <p className="mt-3 text-sm text-ink/50 max-w-md">
              Your personal AI medical assistant — upload reports, ask questions, get clear answers.
            </p>
          </div>
          <div className="animate-fade-up delay-200 flex gap-3">
            <input ref={fileInputRef} type="file" accept="application/pdf" onChange={handleFileChange} className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              className="group inline-flex items-center gap-2 rounded-xl bg-clay px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-clay/25 transition-all hover:bg-clay/90 hover:shadow-2xl hover:-translate-y-0.5 disabled:opacity-60 active:scale-95"
            >
              <Upload size={16} className="transition-transform group-hover:-translate-y-0.5" />
              {uploadMutation.isPending ? "Processing..." : "Upload PDF"}
            </button>
            <Link href="/chat" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3.5 text-sm font-medium text-ink/70 shadow-sm transition-all hover:border-clay/30 hover:text-clay hover:-translate-y-0.5">
              <MessageSquare size={15} /> Chat
            </Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Files, label: "Total Reports", value: totalReports, color: "bg-clay/10 text-clay", sub: "All time" },
            { icon: TrendingUp, label: "This Week", value: recentCount, color: "bg-sage/10 text-sage", sub: "New uploads" },
            { icon: Clock, label: "Last Upload", value: data?.reports?.[0] ? new Date(data.reports[0].upload_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—", color: "bg-ink/5 text-ink/50", sub: "Most recent" },
            { icon: Brain, label: "AI Ready", value: "✓", color: "bg-green-50 text-green-600", sub: "Gemini powered" },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`animate-fade-up delay-${(i+1)*100} rounded-2xl border border-line bg-white p-5 shadow-sm hover:shadow-md transition-all`}>
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${stat.color} mb-3`}>
                  <Icon size={20} />
                </div>
                <p className="font-serif text-3xl font-bold text-ink">{stat.value}</p>
                <p className="text-sm font-medium text-ink/60 mt-0.5">{stat.label}</p>
                <p className="text-xs text-ink/30 mt-0.5">{stat.sub}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Reports Section - 2/3 width */}
          <div className="lg:col-span-2 space-y-4">

            {/* Upload progress */}
            {uploadMutation.isPending && (
              <div className="flex items-center gap-4 rounded-2xl border border-clay/20 bg-gradient-to-r from-clay/5 to-transparent px-5 py-4 animate-fade-in">
                <div className="relative flex-shrink-0">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-clay/20 border-t-clay"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Brain size={14} className="text-clay" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-clay">Processing your report...</p>
                  <p className="text-xs text-clay/60 mt-0.5">Extracting text → Chunking → Generating embeddings → Ready to chat</p>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">{uploadError}</div>
            )}

            {/* Reports Card */}
            <div className="rounded-2xl border border-line bg-white shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-6 py-4 bg-paper/30">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-ink">Your Reports</h2>
                  <p className="text-xs text-ink/40">{totalReports} document{totalReports !== 1 ? "s" : ""} in your vault</p>
                </div>
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
                  <input
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="rounded-lg border border-line bg-white pl-8 pr-3 py-1.5 text-sm focus:border-clay focus:outline-none w-44 transition-all focus:w-52"
                  />
                </div>
              </div>

              {isLoading ? (
                <div className="divide-y divide-line">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center gap-4 px-6 py-4">
                      <div className="shimmer h-11 w-11 rounded-xl flex-shrink-0"></div>
                      <div className="flex-1 space-y-2">
                        <div className="shimmer h-4 w-52 rounded-lg"></div>
                        <div className="shimmer h-3 w-32 rounded-lg"></div>
                      </div>
                      <div className="shimmer h-8 w-16 rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : data && data.reports.length > 0 ? (
                <div className="divide-y divide-line">
                  {data.reports.map((report, idx) => (
                    <div key={report.id} className={`group flex items-center justify-between px-6 py-4 transition-all hover:bg-clay/2 animate-fade-up delay-${idx * 100}`}>
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-clay/10 text-clay transition-all group-hover:bg-clay group-hover:text-white group-hover:scale-105">
                          <FileText size={19} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink truncate">{report.file_name}</p>
                          <p className="text-xs text-ink/40 mt-0.5">
                            📅 {new Date(report.upload_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                        <Link
                          href={`/chat?report_id=${report.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink/60 transition-all hover:border-clay/40 hover:text-clay hover:bg-clay/5 opacity-0 group-hover:opacity-100"
                        >
                          <MessageSquare size={11} /> Chat
                        </Link>
                        <button
                          onClick={() => deleteMutation.mutate(report.id)}
                          className="rounded-lg p-1.5 text-ink/20 transition-all hover:bg-red-50 hover:text-red-500 opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                        <ChevronRight size={14} className="text-ink/20 group-hover:text-clay transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Drag & Drop Empty State */
                <div
                  className={`m-4 rounded-2xl border-2 border-dashed p-12 text-center transition-all ${dragOver ? "border-clay bg-clay/5 scale-[1.01]" : "border-line hover:border-clay/40"}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                >
                  <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-clay/10 text-clay animate-float">
                    <Upload size={32} />
                  </div>
                  <p className="font-serif text-2xl font-semibold text-ink mb-2">No reports yet</p>
                  <p className="text-sm text-ink/50 mb-2 max-w-xs mx-auto">
                    Drag & drop a PDF here, or click below to upload your first medical report.
                  </p>
                  <p className="text-xs text-ink/30 mb-8">Supports: Blood reports, Lab results, Radiology, Prescriptions</p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-clay px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-clay/25 transition-all hover:bg-clay/90 hover:-translate-y-0.5"
                  >
                    <Upload size={15} /> Choose PDF to upload
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar - 1/3 width */}
          <div className="space-y-4">
            {/* Quick Actions */}
            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <h3 className="font-serif text-base font-semibold text-ink mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.label}
                      href={action.href}
                      className="group flex flex-col items-center gap-2 rounded-xl border border-line bg-paper/50 p-3.5 text-center transition-all hover:border-clay/30 hover:shadow-md hover:-translate-y-0.5"
                    >
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.color} transition-all group-hover:scale-110`}>
                        <Icon size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-ink">{action.label}</p>
                        <p className="text-[10px] text-ink/40">{action.desc}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* How it works */}
            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <h3 className="font-serif text-base font-semibold text-ink mb-4">How it works</h3>
              <div className="space-y-4">
                {[
                  { step: "1", title: "Upload PDF", desc: "Drop any medical report — lab results, blood work, radiology." },
                  { step: "2", title: "Ask questions", desc: "Type or speak naturally — \"What is my hemoglobin?\"" },
                  { step: "3", title: "Get answers", desc: "AI cites the exact source chunk from your report." },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-clay text-white text-xs font-bold">{item.step}</div>
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.title}</p>
                      <p className="text-xs text-ink/50 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA to chat */}
            {totalReports > 0 && (
              <Link href="/chat" className="group flex items-center justify-between rounded-2xl bg-ink p-5 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
                <div>
                  <p className="font-serif text-base font-semibold text-paper">Start chatting</p>
                  <p className="text-xs text-paper/50 mt-0.5">Ask about your reports</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clay text-white group-hover:scale-110 transition-transform">
                  <ArrowUpRight size={18} />
                </div>
              </Link>
            )}

            {/* Disclaimer */}
            <div className="rounded-2xl border border-line bg-white/60 p-4">
              <p className="text-[10px] text-ink/35 leading-relaxed text-center">
                ⚕️ This application provides informational assistance only and is not a substitute for professional medical advice, diagnosis, or treatment.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
