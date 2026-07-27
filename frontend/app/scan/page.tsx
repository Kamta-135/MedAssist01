"use client";
import { useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { apiRequest } from "@/lib/api";
import { Camera, FileImage, Loader2, AlertCircle, CheckCircle, RotateCcw } from "lucide-react";

interface ScanResult {
  extracted_text: string;
  answer: string;
  disclaimer: string;
}

export default function ScanPage() {
  const { isAuthenticated } = useRequireAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState("Please explain everything written in this medical report in simple language.");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");

  if (!isAuthenticated) return null;

  const handleFile = (f: File) => {
    setFile(f); setResult(null); setError("");
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true); setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const data = await apiRequest<ScanResult>(`/image/explain?question=${encodeURIComponent(question)}`, {
        method: "POST", isFormData: true, body: formData,
      });
      setResult(data);
    } catch (e: any) {
      setError(e.message || "Could not analyze image. Please try a clearer photo.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setFile(null); setPreview(null); setResult(null); setError(""); };

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-semibold text-ink">Scan Report</h1>
          <p className="mt-1 text-sm text-ink/50">Take a photo or upload an image — AI will explain it in plain language.</p>
        </div>

        {!preview ? (
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button onClick={() => cameraInputRef.current?.click()}
              className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-line bg-white p-10 hover:border-clay/40 hover:bg-clay/5 transition-all">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-clay/10 text-clay"><Camera size={32} /></div>
              <div className="text-center"><p className="font-semibold text-ink">Take Photo</p><p className="text-xs text-ink/40 mt-1">Use camera</p></div>
            </button>
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} className="hidden" />
            <button onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-line bg-white p-10 hover:border-clay/40 hover:bg-clay/5 transition-all">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sage/10 text-sage"><FileImage size={32} /></div>
              <div className="text-center"><p className="font-semibold text-ink">Upload Image</p><p className="text-xs text-ink/40 mt-1">JPG, PNG, WEBP</p></div>
            </button>
            <input ref={fileInputRef} type="file" accept="image/*"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} className="hidden" />
          </div>
        ) : (
          <div className="mb-6">
            <div className="relative rounded-2xl overflow-hidden border border-line shadow-sm">
              <img src={preview} alt="Report" className="w-full max-h-80 object-contain bg-ink/5" />
              <button onClick={reset} className="absolute top-3 right-3 rounded-full bg-white/90 p-2 shadow-sm hover:bg-white">
                <RotateCcw size={16} className="text-ink/60" />
              </button>
            </div>
          </div>
        )}

        {preview && !result && (
          <div className="mb-6 rounded-2xl border border-line bg-white p-5">
            <label className="mb-2 block text-sm font-medium text-ink/70">What do you want to know?</label>
            <div className="flex flex-col gap-2 mb-3">
              {["Explain everything in simple language.", "What are the abnormal values?", "Summarize key findings."].map((q) => (
                <button key={q} onClick={() => setQuestion(q)}
                  className={`rounded-xl px-4 py-2.5 text-left text-sm transition-all ${question === q ? "bg-clay text-white" : "border border-line bg-white text-ink/60 hover:border-clay/30"}`}>
                  {q}
                </button>
              ))}
            </div>
            <button onClick={handleAnalyze} disabled={loading}
              className="w-full rounded-xl bg-clay py-3 text-sm font-semibold text-white shadow-lg disabled:opacity-60 hover:bg-clay/90 flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : "Analyze Report"}
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
            <AlertCircle size={18} className="text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {result && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-sage/20 bg-sage/5 p-6">
              <div className="flex items-center gap-2 mb-3"><CheckCircle size={18} className="text-sage" /><h2 className="font-serif text-lg font-semibold text-ink">AI Explanation</h2></div>
              <p className="text-sm leading-relaxed text-ink/80 whitespace-pre-wrap">{result.answer}</p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5">
              <h3 className="mb-2 text-sm font-semibold text-ink/60">Extracted Text</h3>
              <p className="text-xs text-ink/40 font-mono whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">{result.extracted_text}</p>
            </div>
            <div className="rounded-2xl border border-line bg-white/50 p-4 text-center">
              <p className="text-xs text-ink/40">{result.disclaimer}</p>
            </div>
            <button onClick={reset} className="w-full rounded-xl border border-line bg-white py-3 text-sm font-medium text-ink/60 hover:bg-ink/5">
              Scan Another Report
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
