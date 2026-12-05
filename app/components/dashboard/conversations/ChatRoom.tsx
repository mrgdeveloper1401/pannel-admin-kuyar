// app/components/dashboard/conversations/ChatRoom.tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Send,
  Loader2,
  Wifi,
  WifiOff,
  MessageSquare,
  Paperclip,
  X,
  File as FileIcon,
  Download,
} from "lucide-react";
import { useChatSocket } from "@/app/hooks/useChatSocket";
import { uploadChatFile } from "@/app/actions/chat.action";
import type {
  ChatMessageType,
  ConversationType,
  UploadedFileType,
} from "@/app/types/chat.type";

interface PendingFile {
  id: number;
  url: string;
  media_type: string | null;
  media_size: number;
  name: string;
}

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
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleIncoming = useCallback((msg: ChatMessageType) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  const { isConnected, error, send } = useChatSocket({
    conversationId: conversation.id,
    token,
    onMessage: handleIncoming,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // آپلود فایل‌های انتخاب‌شده
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const uploaded: PendingFile[] = [];
      for (const file of files) {
        if (file.size > 20 * 1024 * 1024) {
          throw new Error(`فایل ${file.name} بیش از 20 مگابایت است`);
        }
        const res: UploadedFileType = await uploadChatFile(token, file);
        uploaded.push({
          id: res.id,
          url: res.message_file,
          media_type: res.media_type,
          media_size: res.media_size,
          name: file.name,
        });
      }
      setPendingFiles((prev) => [...prev, ...uploaded]);
    } catch (err: any) {
      setUploadError(err.message || "خطا در آپلود");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removePendingFile = (id: number) => {
    setPendingFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSend = (e: React.SubmitEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content && pendingFiles.length === 0) return;

    const fileIds = pendingFiles.map((f) => f.id);
    if (send(content, fileIds)) {
      setText("");
      setPendingFiles([]);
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
            {isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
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
              <MessageBubble key={msg.id} msg={msg} />
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* فایل‌های در انتظار */}
        {pendingFiles.length > 0 && (
          <div className="border-t border-border-subtle p-3 flex flex-wrap gap-2">
            {pendingFiles.map((f) => (
              <div
                key={f.id}
                className="relative flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-primary px-2 py-1.5 text-xs"
              >
                {f.media_type?.startsWith("image/") ? (
                  <img src={f.url} alt={f.name} className="h-8 w-8 rounded object-cover" />
                ) : (
                  <FileIcon className="h-4 w-4 text-fg-muted" />
                )}
                <span className="max-w-[120px] truncate text-fg-secondary">{f.name}</span>
                <button
                  type="button"
                  onClick={() => removePendingFile(f.id)}
                  className="text-rose-500 hover:text-rose-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ارسال */}
        <form
          onSubmit={handleSend}
          className="border-t border-border-subtle p-3 flex items-center gap-2"
        >
          {/* دکمه پیوست */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*,application/pdf,video/*"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!isConnected || isUploading}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-subtle text-fg-secondary transition hover:bg-bg-primary disabled:opacity-50"
            title="پیوست فایل"
          >
            {isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Paperclip className="h-5 w-5" />
            )}
          </button>

          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="پیام خود را بنویسید..."
            disabled={!isConnected}
            className="flex-1 rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!isConnected || (!text.trim() && pendingFiles.length === 0)}
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 font-bold text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            ارسال
          </button>
        </form>

        {(error || uploadError) && (
          <div className="border-t border-border-subtle p-2 text-xs text-rose-500 text-center">
            {uploadError || error}
          </div>
        )}
      </div>
    </div>
  );
}

// کامپوننت نمایش پیام
function MessageBubble({ msg }: { msg: ChatMessageType }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-primary p-3">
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

      {msg.content && (
        <p className="text-sm text-fg-primary whitespace-pre-wrap">{msg.content}</p>
      )}

      {msg.message_files && msg.message_files.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {msg.message_files.map((f) => (
            <FilePreview key={f.id} file={f} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilePreview({ file }: { file: UploadedFileType }) {
  const isImage = file.media_type?.startsWith("image/");
  const isVideo = file.media_type?.startsWith("video/");

  if (isImage) {
    return (
      <a
        href={file.message_file}
        target="_blank"
        rel="noopener noreferrer"
        className="block overflow-hidden rounded-lg border border-border-subtle"
      >
        <img
          src={file.message_file}
          alt="attachment"
          className="max-h-48 max-w-xs object-cover"
        />
      </a>
    );
  }

  if (isVideo) {
    return (
      <video
        src={file.message_file}
        controls
        className="max-h-48 max-w-xs rounded-lg border border-border-subtle"
      />
    );
  }

  return (
    <a
      href={file.message_file}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 rounded-lg border border-border-subtle px-3 py-2 text-xs text-fg-secondary transition hover:bg-bg-secondary"
    >
      <FileIcon className="h-4 w-4" />
      <span>دانلود فایل</span>
      <Download className="h-3.5 w-3.5" />
    </a>
  );
}