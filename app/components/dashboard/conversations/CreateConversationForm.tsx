// app/components/dashboard/conversations/CreateConversationForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  MessageSquarePlus,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { createConversation } from "@/app/actions/chat.action";
import { toast } from "sonner";

export default function CreateConversationForm({
  token,
  buildingId,
}: {
  token: string;
  buildingId: number;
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
      const res = await createConversation(token, {
        title,
        building_id: buildingId,
      });
      toast.success("مکالمه با موفقیت ایجاد شد");
      // هدایت به صفحه مکالمه تازه ساخته‌شده (یا لیست)
      router.push(`/dashboard/buildings/${buildingId}/conversations/${res.id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <Link
        href={`/dashboard/buildings/${buildingId}/conversations`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به لیست مکالمات
      </Link>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
            <MessageSquarePlus className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              ایجاد مکالمه جدید
            </h1>
            <p className="text-sm text-fg-secondary">
              برای این ساختمان یک مکالمه بسازید
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-fg-primary">
              عنوان مکالمه
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={255}
              placeholder="مثلاً: پیگیری مشکل پارکینگ"
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-border-subtle">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-brand-500 px-8 py-3 font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> در حال ایجاد...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" /> ایجاد مکالمه
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
