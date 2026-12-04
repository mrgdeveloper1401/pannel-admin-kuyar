// app/components/dashboard/conversations/ChatRoom.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Send,
  Loader2,
  Wifi,
  WifiOff,
  MessageSquare,
} from "lucide-react";
import { useChatSocket } from "@/app/hooks/useChatSocket";
import type { ChatMessageType, ConversationType } from "@/app/types/chat.type";

export default function ChatRoom({
  token,
  buildingId,
  conversation,
  initialMessages,
}: {
  token: string;
  buildingId: number;
  conversation: ConversationType;
  initialMessages: ChatMessageType[];
}) {
  const [messages, setMessages] = useState<ChatMessageType[]>(initialMessages);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { isConnected, error, send } = useChatSocket({
    conversationId: conversation.id,
    token,
    onMessage: (msg) => {
      setMessages((prev) => {
        // جلوگیری از تکرار (اگر پیام از REST هم آمده باشد)
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    },
  });

  // اسکرول به پایین وقتی پیام جدید می‌آید
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = (e: React.SubmitEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    if (send(content)) {
      setText("");
    }
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <Link
        href={`/dashboard/buildings/${buildingId}/conversations`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به لیست مکالمات
      </Link>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary flex flex-col h-[calc(100vh-220px)]">
        {/* هدر */}
        <div className="flex items-center justify-between border-b border-border-subtle p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-fg-primary">
                {conversation.title || "بدون عنوان"}
              </h1>
              <p className="text-xs text-fg-muted font-mono">
                شناسه: {conversation.id}
              </p>
            </div>
          </div>
          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              isConnected
                ? "bg-emerald-500/10 text-emerald-500"
                : "bg-rose-500/10 text-rose-500"
            }`}
          >
            {isConnected ? (
              <Wifi className="h-3.5 w-3.5" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" />
            )}
            {isConnected ? "متصل" : "قطع"}
          </div>
        </div>

        {/* پیام‌ها */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <p className="text-center text-sm text-fg-muted mt-10">
              هنوز پیامی وجود ندارد. اولین پیام را بفرستید.
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-border-subtle bg-bg-primary p-3"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-fg-muted font-mono">
                    کاربر {msg.sender_user_id}
                  </span>
                  <span className="text-[10px] text-fg-muted">
                    {new Date(msg.created_at).toLocaleTimeString("fa-IR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-sm text-fg-primary whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* ارسال */}
        <form
          onSubmit={handleSend}
          className="border-t border-border-subtle p-3 flex items-center gap-2"
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="پیام خود را بنویسید..."
            disabled={!isConnected}
            className="flex-1 rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!isConnected || !text.trim()}
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 font-bold text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            {!isConnected ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            ارسال
          </button>
        </form>

        {error && (
          <div className="border-t border-border-subtle p-2 text-xs text-rose-500 text-center">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}