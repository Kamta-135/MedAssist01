import { apiRequest } from "@/lib/api";
import type { ChatMessage, ReportSummary, SourceChunk } from "@/types";

export const chatService = {
  ask: (question: string, report_id?: string) =>
    apiRequest<{ answer: string; sources: SourceChunk[] }>("/chat", {
      method: "POST",
      body: JSON.stringify({ question, report_id }),
    }),

  history: (report_id?: string) =>
    apiRequest<ChatMessage[]>(`/chat/history${report_id ? `?report_id=${report_id}` : ""}`),

  summarize: (report_id: string) =>
    apiRequest<ReportSummary>("/summary", {
      method: "POST",
      body: JSON.stringify({ report_id }),
    }),
};
