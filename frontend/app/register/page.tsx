"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/services/authService";
import { ApiError } from "@/lib/api";
import { Heart, ArrowRight, Eye, EyeOff, CheckCircle } from "lucide-react";

const perks = ["Free forever", "No credit card", "Instant setup"];

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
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
      await authService.register(name, email, password);
      router.push("/login");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-clay text-white shadow-lg shadow-clay/25">
              <Heart size={18} />
            </div>
            <span className="font-serif text-xl font-semibold text-ink">MedAssist AI</span>
          </Link>
          <h1 className="font-serif text-3xl font-semibold text-ink">Create your account</h1>
          <p className="mt-2 text-sm text-ink/50">Start understanding your reports in minutes.</p>
          <div className="mt-4 flex items-center justify-center gap-4">
            {perks.map(p => (
              <span key={p} className="flex items-center gap-1 text-xs text-ink/40">
                <CheckCircle size={11} className="text-sage" />{p}
              </span>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-8 shadow-xl shadow-ink/5">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-ink/70">Full name</label>
              <input
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                className="rounded-xl border border-line bg-white/80 px-4 py-3 text-sm text-ink placeholder:text-ink/30 focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/10 transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-ink/70">Email address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-xl border border-line bg-white/80 px-4 py-3 text-sm text-ink placeholder:text-ink/30 focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/10 transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-ink/70">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full rounded-xl border border-line bg-white/80 px-4 py-3 pr-10 text-sm text-ink placeholder:text-ink/30 focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/10 transition-all"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/30 hover:text-ink/60">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {password && (
                <div className="flex gap-1 mt-1">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-all ${password.length > i * 2 + 1 ? (password.length >= 12 ? "bg-sage" : password.length >= 8 ? "bg-clay" : "bg-red-300") : "bg-line"}`} />
                  ))}
                </div>
              )}
            </div>
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="group mt-2 flex items-center justify-center gap-2 rounded-xl bg-clay py-3.5 text-sm font-semibold text-white shadow-lg shadow-clay/25 transition-all hover:bg-clay/90 hover:shadow-xl disabled:opacity-60 active:scale-95"
            >
              {loading ? "Creating account..." : (
                <><span>Create account</span><ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-ink/50">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-clay hover:underline">Sign in</Link>
        </p>
        <p className="mt-6 text-center text-xs text-ink/30 leading-relaxed">
          Informational use only. Not a substitute for professional medical advice.
        </p>
      </div>
    </div>
  );
}
