import { apiClient } from "./client";
import type { ChatMessage } from "@/types/tourism";

export interface ChatSessionSummary {
  id: string;
  title: string;
  messages_count?: number;
  last_message?: ChatMessage | null;
  created_at: string;
  updated_at: string;
}

export interface ChatAnswer {
  response: string;
  sources: Array<Record<string, unknown>>;
  degraded: boolean;
  session_id: number | null;
}

export interface ChatTurn {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
}

export interface ChatMessagesPage {
  data: ChatMessage[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export const aiApi = {
  // Guest / public ephemeral chat (no persistence).
  chat: (message: string, sessionId?: number) =>
    apiClient.post<{ data: ChatAnswer; message: string }>("/ai/chat", {
      message,
      session_id: sessionId,
    }),

  // Authenticated, persisted chat sessions.
  sessions: () =>
    apiClient.get<{ data: ChatSessionSummary[]; message: string }>("/chat-sessions"),

  createSession: (title?: string, initialMessage?: string) =>
    apiClient.post<{ data: ChatSessionSummary; message: string }>("/chat-sessions", {
      title,
      initial_message: initialMessage,
    }),

  messages: (id: string) =>
    apiClient.get<ChatMessagesPage>(`/chat-sessions/${id}/messages`),

  sendMessage: (id: string, message: string) =>
    apiClient.post<{ data: ChatTurn; message: string }>(
      `/chat-sessions/${id}/messages`,
      { message }
    ),
};