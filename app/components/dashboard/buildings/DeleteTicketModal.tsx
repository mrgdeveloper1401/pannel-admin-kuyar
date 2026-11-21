// app/components/dashboard/building/DeleteTicketModal.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertTriangle } from "lucide-react";
import { deleteTicket } from "@/app/actions/ticket.action";

export default function DeleteTicketModal({
  ticketId,
  ticketSubject,
  token,
  onClose,
}: {
  ticketId: number | string;
  ticketSubject: string;
  token: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);
    try {
      await deleteTicket(token, ticketId);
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
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-bg-secondary p-6 shadow-xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-full bg-rose-500/10 p-2 text-rose-500">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-fg-primary">حذف تیکت</h2>
        </div>
        <p className="mb-5 text-sm text-fg-secondary leading-7">
          آیا از حذف تیکت «{ticketSubject}» مطمئن هستید؟ این عمل قابل بازگشت
          نیست.
        </p>

        {error && (
          <p className="mb-3 rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-500">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-bg-primary"
          >
            انصراف
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2 text-sm font-bold text-white hover:bg-rose-600 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            حذف
          </button>
        </div>
      </div>
    </div>
  );
}
