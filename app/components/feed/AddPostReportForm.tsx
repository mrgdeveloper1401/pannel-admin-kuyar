// app/components/feed/AddPostReportForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, X } from "lucide-react";
import { createPostReportAction } from "@/app/actions/feed.action";

export default function AddPostReportForm({ postId }: { postId: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    user_id: "", // شناسه کاربری که گزارش می‌دهد
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const result = await createPostReportAction(postId, {
      title: formData.title,
      description: formData.description,
      user_id: Number(formData.user_id),
    });

    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    } else {
      setIsOpen(false);
      setFormData({ title: "", description: "", user_id: "" });
      router.refresh();
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1 text-xs font-bold text-brand-500 bg-brand-500/10 px-2.5 py-1.5 rounded-lg hover:bg-brand-500/20 transition"
      >
        <Plus className="h-3.5 w-3.5" /> افزودن گزارش
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-bg-secondary p-6 shadow-2xl relative">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 left-4 text-fg-muted hover:text-fg-primary"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="text-lg font-bold text-fg-primary mb-4">
          ثبت گزارش تخلف جدید
        </h3>

        {error && (
          <div className="mb-4 text-xs text-rose-500 bg-rose-500/10 p-2 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-fg-secondary">
              شناسه گزارش‌دهنده
            </label>
            <input
              type="number"
              required
              value={formData.user_id}
              onChange={(e) =>
                setFormData((p) => ({ ...p, user_id: e.target.value }))
              }
              placeholder="مثلاً 6"
              dir="ltr"
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-fg-secondary">
              عنوان گزارش
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) =>
                setFormData((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="مثلاً محتوای نامناسب"
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-fg-secondary">
              توضیحات
            </label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="توضیحات بیشتر..."
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-brand-500 py-2.5 font-bold text-white transition hover:bg-brand-600 disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "ثبت گزارش"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
