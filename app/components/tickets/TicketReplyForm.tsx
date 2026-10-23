// app/components/dashboard/tickets/TicketReplyForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Loader2 } from "lucide-react";
import { api } from "@/app/utils/config";

interface Props {
  token: string;
  ticketId: string;
}

export default function TicketReplyForm({ token, ticketId }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [body, setBody] = useState("");

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    setError(null);
    setIsLoading(true);

    try {
      const res = await api.post(
        `/admin/building/support_ticket/${ticketId}/ticket_message/`,
        { body },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (res.status === 201) {
        setBody(""); // پاک کردن فرم
        router.refresh(); // رفرش صفحه برای دریافت پیام جدید
      }
    } catch (err: any) {
      const msg = err.response?.data
        ? Object.values(err.response.data).flat().join(", ")
        : err.message;
      setError(msg || "خطایی در ارسال پیام رخ داد.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
      <h2 className="text-lg font-bold text-fg-primary mb-4">ارسال پاسخ</h2>

      {error && (
        <div className="mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-500">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="پاسخ خود را بنویسید..."
          rows={4}
          required
          className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={isLoading || !body.trim()}
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-8 py-3 font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> در حال ارسال...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" /> ارسال پیام
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
