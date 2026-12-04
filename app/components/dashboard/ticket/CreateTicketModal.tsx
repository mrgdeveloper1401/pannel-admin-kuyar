// app/components/dashboard/ticket/CreateTicketModal.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2, Plus } from "lucide-react";
import { createTicket } from "@/app/actions/ticket.action";
import { toast } from "sonner";
import { CATEGORIES, STATUSES } from "@/app/types/ticket.type";


export default function CreateTicketModal({
  token,
  onClose,
}: {
  token: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("OTHER");
  const [status, setStatus] = useState("OPEN");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await createTicket(token, { subject, category, status });
      toast.success("تیکت با موفقیت ایجاد شد");
      router.refresh();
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
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-brand-500/10 p-2 text-brand-500">
              <Plus className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-fg-primary">
              ایجاد تیکت جدید
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-fg-muted hover:bg-bg-primary"
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-fg-secondary">
              موضوع <span className="text-rose-500">*</span>
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              maxLength={160}
              placeholder="موضوع تیکت را وارد کنید..."
              className="w-full rounded-xl border border-border-base bg-bg-primary px-4 py-2.5 text-sm text-fg-primary outline-none focus:border-brand-500"
            />
            <p className="mt-1 text-xs text-fg-muted">{subject.length}/160</p>
          </div>

          <div>
            <label className="mb-1 block text-sm text-fg-secondary">
              دسته‌بندی <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full rounded-xl border border-border-base bg-bg-primary px-4 py-2.5 text-sm text-fg-primary outline-none focus:border-brand-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm text-fg-secondary">
              وضعیت اولیه
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-border-base bg-bg-primary px-4 py-2.5 text-sm text-fg-primary outline-none focus:border-brand-500"
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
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
              ایجاد تیکت
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
