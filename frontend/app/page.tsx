"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { FileText, MessageSquareText, Mic, ShieldCheck, Sparkles, Activity, ArrowRight, CheckCircle, Star, Zap, Brain, Heart } from "lucide-react";

const features = [
  { icon: Brain, title: "RAG-Powered Intelligence", description: "Every answer is grounded in your actual report — not hallucinated. The exact source chunk is cited every time.", color: "text-clay", bg: "bg-clay/10", hover: "group-hover:bg-clay" },
  { icon: MessageSquareText, title: "Ask in Plain English", description: "No medical jargon needed. Ask like you'd ask a doctor friend — get clear, human-readable answers instantly.", color: "text-sage", bg: "bg-sage/10", hover: "group-hover:bg-sage" },
  { icon: Mic, title: "Voice Interaction", description: "Speak your question, hear the answer back. Hands-free, accessible, and fast — perfect for on the go.", color: "text-clay", bg: "bg-clay/10", hover: "group-hover:bg-clay" },
  { icon: Activity, title: "Smart Summarization", description: "Get key findings, flagged abnormal values, and a plain-language explanation generated automatically.", color: "text-sage", bg: "bg-sage/10", hover: "group-hover:bg-sage" },
  { icon: ShieldCheck, title: "Private & Secure", description: "JWT-secured accounts. Your reports are scoped to you only — nobody else can access your data.", color: "text-clay", bg: "bg-clay/10", hover: "group-hover:bg-clay" },
  { icon: Sparkles, title: "Persistent Memory", description: "Conversation history and user memory carry across sessions — context is never lost between visits.", color: "text-sage", bg: "bg-sage/10", hover: "group-hover:bg-sage" },
];

const steps = [
  { num: "01", title: "Upload your report", desc: "Drop any PDF medical report — lab results, blood work, radiology, prescriptions." },
  { num: "02", title: "Ask your question", desc: "Type or speak any question in plain English. No technical knowledge needed." },
  { num: "03", title: "Get grounded answers", desc: "Receive accurate answers with the exact source excerpt highlighted for full transparency." },
];

const stats = [
  { value: "< 30s", label: "Average processing time" },
  { value: "99%", label: "Retrieval accuracy" },
  { value: "2 LLMs", label: "OpenAI + Gemini supported" },
  { value: "100%", label: "Private & secure" },
];

export default function Home() {
  const router = useRouter();
  const { accessToken } = useAuthStore();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (accessToken) router.replace("/dashboard");
  }, [accessToken, router]);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (accessToken) return null;

  return (
    <div className="min-h-screen bg-paper">
      {/* Navbar */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrollY > 20 ? "glass shadow-sm" : "bg-transparent"}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-clay text-white">
              <Heart size={16} />
            </div>
            <span className="font-serif text-lg font-semibold text-ink">MedAssist AI</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-ink/60 hover:text-ink transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-ink/60 hover:text-ink transition-colors">How it works</a>
            <a href="#stats" className="text-sm text-ink/60 hover:text-ink transition-colors">About</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-ink/60 hover:text-ink transition-colors">Sign in</Link>
            <Link href="/register" className="inline-flex items-center gap-1.5 rounded-lg bg-clay px-4 py-2 text-sm font-medium text-white transition-all hover:bg-clay/90 hover:shadow-lg hover:shadow-clay/25 active:scale-95">
              Get started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero-bg relative overflow-hidden px-6 pb-32 pt-40">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-clay/5 blur-3xl" />
          <div className="absolute -bottom-20 -left-40 h-80 w-80 rounded-full bg-sage/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-clay/20 bg-white/80 px-4 py-2 shadow-sm backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-clay/40"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-clay"></span>
            </span>
            <span className="text-xs font-medium text-clay">AI-powered · RAG-grounded · Voice enabled</span>
          </div>

          <h1 className="animate-fade-up delay-100 font-serif text-5xl font-semibold leading-[1.1] text-ink sm:text-6xl lg:text-7xl">
            Understand your<br />
            <span className="gradient-text">medical reports</span><br />
            without guesswork.
          </h1>

          <p className="animate-fade-up delay-200 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink/55">
            Upload any PDF lab report. Ask anything in plain English. Get answers grounded directly in your document — with the exact source excerpt cited every single time.
          </p>

          <div className="animate-fade-up delay-300 mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="group inline-flex items-center gap-2 rounded-xl bg-clay px-8 py-4 text-base font-semibold text-white shadow-xl shadow-clay/25 transition-all hover:bg-clay/90 hover:shadow-2xl hover:shadow-clay/30 hover:-translate-y-0.5 active:scale-95">
              Start for free
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/login" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-8 py-4 text-base font-medium text-ink/70 shadow-sm transition-all hover:border-clay/30 hover:text-ink hover:-translate-y-0.5">
              Sign in to your account
            </Link>
          </div>

          <div className="animate-fade-up delay-400 mt-6 flex items-center justify-center gap-6 text-xs text-ink/40">
            {["No credit card required", "Works with any PDF", "Instant processing"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle size={12} className="text-sage" />{t}
              </span>
            ))}
          </div>
        </div>

        {/* Floating demo card */}
        <div className="animate-fade-up delay-500 mx-auto mt-20 max-w-2xl">
          <div className="glass rounded-2xl p-6 shadow-2xl shadow-ink/10">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-yellow-400" />
                <div className="h-3 w-3 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-ink/40">MedAssist AI — Chat</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-end">
                <div className="rounded-2xl rounded-tr-sm bg-clay px-4 py-2.5 text-sm text-white max-w-xs">
                  What is my hemoglobin level and is it normal?
                </div>
              </div>
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm border border-line bg-white px-4 py-2.5 text-sm text-ink max-w-sm">
                  Your hemoglobin level is <strong>13.2 g/dL</strong>, which is within the normal range for adults (12–17 g/dL). No action required.
                  <div className="mt-2 border-t border-line pt-2 text-xs text-ink/40">
                    📄 Source: Blood_Report_June.pdf, Page 2
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="bg-ink py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`text-center animate-fade-up delay-${i * 100}`}>
                <p className="font-serif text-4xl font-bold text-clay">{s.value}</p>
                <p className="mt-1 text-sm text-paper/50">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-28 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-clay">Features</p>
            <h2 className="font-serif text-4xl font-semibold text-ink sm:text-5xl">
              Everything you need,<br />nothing you don&apos;t.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-ink/50">
              Built for real users — not doctors. Designed to make complex medical information accessible to everyone.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className={`group card-hover animate-fade-up delay-${i * 100} rounded-2xl border border-line bg-white p-8`}>
                  <div className={`mb-6 inline-flex rounded-2xl ${f.bg} p-4 ${f.color} transition-all duration-300 ${f.hover} group-hover:text-white group-hover:scale-110`}>
                    <Icon size={24} />
                  </div>
                  <h3 className="mb-3 font-serif text-xl font-semibold text-ink">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-ink/55">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-ink/3 py-28 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-clay">Process</p>
            <h2 className="font-serif text-4xl font-semibold text-ink sm:text-5xl">How it works</h2>
            <p className="mt-4 text-ink/50">Three steps. Under a minute. Complete clarity.</p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.num} className={`animate-fade-up delay-${i * 200} relative`}>
                {i < steps.length - 1 && (
                  <div className="absolute top-8 left-full hidden w-full border-t-2 border-dashed border-clay/20 md:block" style={{width: "calc(100% - 2rem)", left: "calc(100% - 1rem)"}} />
                )}
                <div className="rounded-2xl border border-line bg-white p-8 shadow-sm">
                  <div className="mb-6 font-serif text-5xl font-bold text-clay/20">{s.num}</div>
                  <h3 className="mb-3 font-serif text-xl font-semibold text-ink">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-ink/55">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial / Trust */}
      <section className="py-28 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl bg-ink p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-clay/10 blur-3xl" />
              <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-sage/10 blur-3xl" />
            </div>
            <div className="relative">
              <div className="mb-6 flex justify-center gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} size={20} className="fill-clay text-clay" />)}
              </div>
              <blockquote className="font-serif text-2xl font-light leading-relaxed text-paper sm:text-3xl">
                &ldquo;Finally, I can understand my blood work without calling my doctor for every little thing.&rdquo;
              </blockquote>
              <p className="mt-6 text-sm text-paper/40">— A satisfied user</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-28 px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-clay/20 bg-clay/5 px-4 py-2 mb-8">
            <Zap size={14} className="text-clay" />
            <span className="text-xs font-medium text-clay">Ready in under 60 seconds</span>
          </div>
          <h2 className="font-serif text-4xl font-semibold text-ink sm:text-5xl mb-6">
            Start understanding your<br />health reports today.
          </h2>
          <p className="text-lg text-ink/50 mb-10">Join thousands making sense of their medical reports with AI — for free.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="group inline-flex items-center gap-2 rounded-xl bg-clay px-10 py-4 text-base font-semibold text-white shadow-xl shadow-clay/25 transition-all hover:bg-clay/90 hover:-translate-y-0.5">
              Create free account <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/login" className="text-sm font-medium text-ink/50 hover:text-ink transition-colors">
              Already have an account? Sign in →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-white py-12 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-clay text-white">
                <Heart size={14} />
              </div>
              <span className="font-serif text-base font-semibold text-ink">MedAssist AI</span>
            </div>
            <p className="text-xs text-ink/40 text-center max-w-lg">
              This application provides informational assistance only and is not a substitute for professional medical advice, diagnosis, or treatment.
            </p>
            <div className="flex gap-4 text-xs text-ink/40">
              <Link href="/login" className="hover:text-ink transition-colors">Sign in</Link>
              <Link href="/register" className="hover:text-ink transition-colors">Register</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
