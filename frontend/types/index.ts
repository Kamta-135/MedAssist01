export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  created_at: string;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Report {
  id: string;
  file_name: string;
  upload_date: string;
}

export interface SourceChunk {
  report_id: string;
  file_name: string;
  chunk_text: string;
  score: number;
}

export interface ChatMessage {
  id: string;
  question: string;
  answer: string;
  timestamp: string;
  sources?: SourceChunk[];
}

export interface ReportSummary {
  key_findings: string[];
  important_values: string[];
  abnormal_values: string[];
  plain_language_explanation: string;
}

export interface SystemStats {
  total_users: number;
  total_reports: number;
  total_chats: number;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  timestamp: string;
}
