"use client";
import { useLanguageStore } from "@/store/languageStore";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguageStore();

  return (
    <div className="inline-flex rounded-full border border-line bg-white p-0.5 text-xs font-medium">
      <button
        onClick={() => setLanguage("en")}
        className={`rounded-full px-2.5 py-1 transition-colors ${
          language === "en" ? "bg-ink text-paper" : "text-ink/50 hover:text-ink"
        }`}
      >
        EN
      </button>
      <button
        onClick={() => setLanguage("hi")}
        className={`rounded-full px-2.5 py-1 transition-colors ${
          language === "hi" ? "bg-ink text-paper" : "text-ink/50 hover:text-ink"
        }`}
      >
        हिं
      </button>
    </div>
  );
}
