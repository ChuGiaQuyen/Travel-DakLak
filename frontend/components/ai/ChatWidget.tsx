"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Input, Spin } from "antd";
import {
  RobotOutlined,
  SendOutlined,
  CloseOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import { aiApi } from "@/lib/api/ai";

interface ChatLine {
  role: "user" | "assistant";
  content: string;
}

export function ChatWidget() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatLine[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const ensureSession = async (): Promise<string> => {
    if (sessionId) return sessionId;
    const res = await aiApi.createSession();
    const id = res.data.data.id;
    setSessionId(id);
    return id;
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      let answer = "";
      if (isAuthenticated) {
        const id = await ensureSession();
        const res = await aiApi.sendMessage(id, text);
        answer = res.data.data.assistant_message.content;
      } else {
        const res = await aiApi.chat(text);
        answer = res.data.data.response;
      }
      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
    } catch (err) {
      console.error("AI chat failed:", err);
      setError("Không gửi được tin nhắn. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở trợ lý AI"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-lg transition-transform hover:scale-105"
        >
          <MessageOutlined style={{ fontSize: 22 }} />
        </button>
      )}

      {open && (
        <div className="fixed inset-2 z-50 flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-2xl md:inset-auto md:bottom-24 md:right-6 md:h-[540px] md:w-[380px]">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-primary)] px-4 py-3 text-white">
            <div className="flex items-center gap-2 font-semibold">
              <RobotOutlined />
              Trợ lý AI Đắk Lắk
            </div>
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={() => setOpen(false)}
              aria-label="Đóng"
              style={{ color: "white" }}
            />
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="rounded-xl bg-[var(--color-sage)]/40 p-3 text-sm text-[var(--color-text-secondary)]">
                Xin chào! Tôi là trợ lý AI của Đắk Lắk Travel. Hãy hỏi tôi về điểm
                đến, ẩm thực, văn hóa hoặc cà phê Đắk Lắk.
              </div>
            )}

            {messages.map((line, index) => (
              <div
                key={index}
                className={
                  line.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[var(--color-primary)] px-3 py-2 text-sm text-white"
                    : "mr-auto max-w-[85%] rounded-2xl rounded-bl-sm bg-[var(--color-sage)]/50 px-3 py-2 text-sm text-[var(--color-text-primary)]"
                }
              >
                {line.content}
              </div>
            ))}

            {loading && (
              <div className="mr-auto flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                <Spin size="small" /> Đang trả lời...
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-[var(--color-terracotta)]/10 px-3 py-2 text-xs text-[var(--color-terracotta)]">
                {error}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--color-border)] p-3">
            <div className="flex items-end gap-2">
              <Input.TextArea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onPressEnter={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                placeholder="Nhập câu hỏi..."
                autoSize={{ minRows: 1, maxRows: 4 }}
                maxLength={2000}
                disabled={loading}
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSend}
                loading={loading}
                aria-label="Gửi"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}