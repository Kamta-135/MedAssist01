"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Disclaimer } from "@/components/Disclaimer";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { chatService } from "@/services/chatService";
import { reportService } from "@/services/reportService";
import { voiceService } from "@/services/voiceService";
import type { ChatMessage, ReportSummary } from "@/types";
import { Mic, Send, Square, Volume2, FileSearch } from "lucide-react";

export default function ChatPage() {
  return (
    <Suspense fallback={<ChatPageFallback />}>
      <ChatPageInner />
    </Suspense>
  );
}

function ChatPageFallback() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="mx-auto max-w-5xl px-6 py-10 text-sm text-ink/40">Loading...</div>
    </div>
  );
}

function ChatPageInner() {
  const { isAuthenticated } = useRequireAuth();
  const searchParams = useSearchParams();
  const reportId = searchParams.get("report_id") || undefined;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: report } = useQuery({
    queryKey: ["report", reportId],
    queryFn: () => reportService.get(reportId!),
    enabled: !!reportId,
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    chatService.history(reportId).then((history) =>
      setMessages(
        history
          .slice()
          .reverse()
          .map((h) => ({ ...h }))
      )
    );
  }, [isAuthenticated, reportId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendQuestion = async (question: string) => {
    if (!question.trim()) return;
    setSending(true);
    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: tempId, question, answer: "", timestamp: new Date().toISOString() },
    ]);
    setInput("");
    try {
      const result = await chatService.ask(question, reportId);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempId ? { ...m, answer: result.answer, sources: result.sources } : m
        )
      );
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempId
            ? { ...m, answer: "Something went wrong answering that. Please try again." }
            : m
        )
      );
    } finally {
      setSending(false);
    }
  };

  const handleSummarize = async () => {
    if (!reportId) return;
    setSummaryLoading(true);
    try {
      const result = await chatService.summarize(reportId);
      setSummary(result);
    } finally {
      setSummaryLoading(false);
    }
  };

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    audioChunksRef.current = [];
    recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
    recorder.onstop = async () => {
      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      stream.getTracks().forEach((t) => t.stop());
      try {
        const { text } = await voiceService.transcribe(blob);
        if (text) await sendQuestion(text);
      } catch {
        // transcription failed silently; user can retry
      }
    };
    mediaRecorderRef.current = recorder;
    recorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const handlePlayAnswer = async (msg: ChatMessage) => {
    setSpeakingId(msg.id);
    try {
      const audioBlob = await voiceService.speak(msg.answer);
      const url = URL.createObjectURL(audioBlob);
      const audio = new Audio(url);
      audio.onended = () => setSpeakingId(null);
      audio.play();
    } catch {
      setSpeakingId(null);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-6 py-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="font-serif text-xl font-semibold text-ink">
                {report ? report.file_name : "Chat with all your reports"}
              </h1>
              <p className="text-xs text-ink/40">Ask about values, findings, or terms.</p>
            </div>
            {reportId && (
              <Button variant="ghost" onClick={handleSummarize} loading={summaryLoading}>
                <FileSearch size={14} />
                Summarize
              </Button>
            )}
          </div>

          <Card className="flex h-[60vh] flex-col p-0">
            <div className="flex-1 overflow-y-auto p-5">
              {messages.length === 0 ? (
                <p className="text-sm text-ink/40">
                  No messages yet. Ask something like &quot;What is my hemoglobin level?&quot;
                </p>
              ) : (
                <div className="flex flex-col gap-5">
                  {messages.map((msg) => (
                    <div key={msg.id} className="flex flex-col gap-2">
                      <div className="self-end rounded-lg bg-ink px-4 py-2 text-sm text-paper">
                        {msg.question}
                      </div>
                      <div className="flex items-start gap-2 self-start">
                        <div className="rounded-lg border border-line bg-white px-4 py-2 text-sm text-ink">
                          {msg.answer || (
                            <span className="text-ink/40">Thinking...</span>
                          )}
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="mt-2 border-t border-line pt-2">
                              <p className="text-xs font-medium text-ink/50">Sources</p>
                              {msg.sources.map((s, i) => (
                                <p key={i} className="mt-1 text-xs text-ink/40">
                                  {s.file_name}: &quot;{s.chunk_text.slice(0, 100)}...&quot;
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                        {msg.answer && (
                          <button
                            onClick={() => handlePlayAnswer(msg)}
                            disabled={speakingId === msg.id}
                            className="mt-1 rounded-md p-1.5 text-ink/40 hover:bg-ink/5 hover:text-clay"
                            aria-label="Play answer aloud"
                          >
                            <Volume2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-line p-3"
            >
              <button
                type="button"
                onClick={recording ? stopRecording : startRecording}
                className={`rounded-md p-2 ${
                  recording ? "bg-red-100 text-red-600" : "text-ink/40 hover:bg-ink/5"
                }`}
                aria-label={recording ? "Stop recording" : "Record voice question"}
              >
                {recording ? <Square size={16} /> : <Mic size={16} />}
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your report..."
                className="flex-1 rounded-md border border-line px-3 py-2 text-sm focus:border-clay focus:outline-none"
              />
              <Button type="submit" loading={sending} className="!px-3">
                <Send size={16} />
              </Button>
            </form>
          </Card>
          <div className="mt-4">
            <Disclaimer compact />
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-serif text-lg font-semibold text-ink">Summary</h2>
          {summary ? (
            <Card className="flex flex-col gap-4 text-sm">
              <div>
                <p className="mb-1 font-medium text-ink/70">Key findings</p>
                <ul className="list-inside list-disc text-ink/60">
                  {summary.key_findings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              {summary.abnormal_values.length > 0 && (
                <div>
                  <p className="mb-1 font-medium text-clay">Flagged values</p>
                  <ul className="list-inside list-disc text-ink/60">
                    {summary.abnormal_values.map((v, i) => (
                      <li key={i}>{v}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <p className="mb-1 font-medium text-ink/70">In plain language</p>
                <p className="text-ink/60">{summary.plain_language_explanation}</p>
              </div>
            </Card>
          ) : (
            <Card className="text-sm text-ink/40">
              {reportId
                ? "Click \"Summarize\" to generate key findings for this report."
                : "Select a specific report from your dashboard to generate a summary."}
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
