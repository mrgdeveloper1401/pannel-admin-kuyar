// app/components/dashboard/building/EditTicketModal.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2 } from "lucide-react";
import { SupportTicketType } from "@/app/types/ticket.type";
import { updateTicket } from "@/app/actions/ticket.action";

const STATUSES = [
  { value: "OPEN", label: "باز" },
  { value: "IN_PROGRESS", label: "در حال بررسی" },
  { value: "RESOLVED", label: "حل شده" },
  { value: "CLOSED", label: "بسته شده" },
];

const CATEGORIES = [
  // مقادیر choices مدل SupportTicketCategory خودتان را اینجا بگذارید
  { value: "technical", label: "فنی" },
  { value: "financial", label: "مالی" },
  { value: "other", label: "سایر" },
];

export default function EditTicketModal({
  ticket,
  token,
  onClose,
}: {
  ticket: SupportTicketType;
  token: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [subject, setSubject] = useState(ticket.subject);
  const [status, setStatus] = useState(ticket.status);
  const [category, setCategory] = useState(ticket.category);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await updateTicket(token, ticket.id, { subject, status, category });
      router.refresh(); // داده‌های سرور را دوباره fetch می‌کند
      onClose();
    } catch (err: any) {
      setError(err.message || "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border-subtle bg-bg-secondary p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-fg-primary">ویرایش تیکت</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-fg-muted hover:bg-bg-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-fg-secondary">موضوع</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              maxLength={160}
              className="w-full rounded-xl border border-border-base bg-bg-primary px-4 py-2.5 text-sm text-fg-primary outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm text-fg-secondary">وضعیت</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-border-base bg-bg-primary px-4 py-2.5 text-sm text-fg-primary outline-none focus:border-brand-500"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm text-fg-secondary">دسته‌بندی</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-border-base bg-bg-primary px-4 py-2.5 text-sm text-fg-primary outline-none focus:border-brand-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-500">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-bg-primary"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              ذخیره تغییرات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}