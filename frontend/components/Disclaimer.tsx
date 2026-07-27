export function Disclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <p className={compact ? "text-xs text-ink/50" : "text-sm text-ink/60 leading-relaxed"}>
      This application provides informational assistance only and is not a substitute for
      professional medical advice, diagnosis, or treatment.
    </p>
  );
}
