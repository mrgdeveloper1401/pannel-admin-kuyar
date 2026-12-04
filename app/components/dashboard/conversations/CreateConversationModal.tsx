// app/components/dashboard/conversations/CreateConversationModal.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2, MessageSquarePlus } from "lucide-react";
import { createConversation } from "@/app/actions/chat.action";
import { toast } from "sonner";

export default function CreateConversationModal({
  token,
  buildingId,
  onClose,
}: {
  token: string;
  buildingId: number;
  onClose: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await createConversation(token, { title, building_id: buildingId });
      toast.success("مکالمه با موفقیت ایجاد شد");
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
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-brand-500/10 p-2 text-brand-500">
              <MessageSquarePlus className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-fg-primary">
              ایجاد مکالمه جدید
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-fg-muted hover:bg-bg-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-fg-secondary">
              عنوان مکالمه
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={255}
              placeholder="مثلاً: پیگیری مشکل پارکینگ"
              className="w-full rounded-xl border border-border-base bg-bg-primary px-4 py-2.5 text-sm text-fg-primary outline-none focus:border-brand-500"
            />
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
              ایجاد
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
