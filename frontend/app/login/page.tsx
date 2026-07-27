"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import { ApiError } from "@/lib/api";
import { Heart, ArrowRight, Eye, EyeOff, Shield, Brain, Activity } from "lucide-react";

const features = [
  { icon: Brain, text: "RAG-powered answers from your reports" },
  { icon: Shield, text: "JWT-secured, private by design" },
  { icon: Activity, text: "Voice input & AI summarization" },
];

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const tokens = await authService.login(email, password);
      useAuthStore.getState().setTokens(tokens.access_token, tokens.refresh_token);
      const me = await authService.me();
      setAuth(tokens.access_token, tokens.refresh_token, me);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-ink p-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-clay/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-sage/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-clay/5 blur-2xl" />
        </div>
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clay text-white shadow-lg shadow-clay/30">
              <Heart size={20} />
            </div>
            <span className="font-serif text-xl font-semibold text-paper">MedAssist AI</span>
          </Link>
        </div>
        <div className="relative">
          <h2 className="font-serif text-4xl font-semibold text-paper leading-tight mb-6">
            Your personal<br />
            <span className="text-clay">medical AI</span><br />
            assistant.
          </h2>
          <div className="space-y-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.text} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/10 text-clay">
                    <Icon size={16} />
                  </div>
                  <p className="text-sm text-paper/70">{f.text}</p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="relative">
          <p className="text-xs text-paper/30">
            Informational use only. Not a substitute for professional medical advice.
          </p>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex w-full lg:w-1/2 flex-col items-center justify-center hero-bg px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center lg:text-left">
            <div className="mb-6 flex justify-center lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-clay text-white">
                  <Heart size={18} />
                </div>
                <span className="font-serif text-lg font-semibold text-ink">MedAssist AI</span>
              </Link>
            </div>
            <h1 className="font-serif text-3xl font-semibold text-ink">Welcome back</h1>
            <p className="mt-2 text-sm text-ink/50">Sign in to access your health dashboard.</p>
          </div>

          <div className="glass rounded-2xl p-8 shadow-xl shadow-ink/5 animate-fade-up">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/50">Email address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="rounded-xl border border-line bg-white/80 px-4 py-3 text-sm text-ink placeholder:text-ink/25 focus:border-clay focus:outline-none focus:ring-3 focus:ring-clay/10 transition-all"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/50">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-line bg-white/80 px-4 py-3 pr-11 text-sm text-ink placeholder:text-ink/25 focus:border-clay focus:outline-none focus:ring-3 focus:ring-clay/10 transition-all"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/30 hover:text-ink/60 transition-colors">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 animate-fade-in">
                  <span className="text-lg">⚠️</span> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group relative mt-2 flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-clay py-3.5 text-sm font-semibold text-white shadow-lg shadow-clay/25 transition-all hover:bg-clay/90 hover:shadow-xl hover:shadow-clay/30 disabled:opacity-60 active:scale-[0.98]"
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                {loading ? (
                  <><div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /><span>Signing in...</span></>
                ) : (
                  <><span>Sign in</span><ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></>
                )}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-ink/50">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-clay hover:underline underline-offset-2">
              Create one free →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
