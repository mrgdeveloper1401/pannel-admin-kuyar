// app/components/feed/EditPostForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit, Loader2, X } from "lucide-react";
import { updatePostAction } from "@/app/actions/feed.action";
import { PostType } from "@/app/types/feed.type";

export default function EditPostForm({ post }: { post: PostType }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    content: post.content,
    scope: post.scope,
    is_active: post.is_active,
    neighborhood_id: post.neighborhood_id || "",
    building_id: post.building_id || "",
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const result = await updatePostAction(String(post.id), {
      content: formData.content,
      scope: formData.scope,
      is_active: formData.is_active,
      // اگر محدوده محله بود آیدی محله را می فرستیم و اگر ساختمان بود آیدی ساختمان را
      ...(formData.scope === "NEIGHBORHOOD" && {
        neighborhood_id: Number(formData.neighborhood_id),
      }),
      ...(formData.scope === "BUILDING" && {
        building_id: Number(formData.building_id),
      }),
    });

    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    } else {
      setIsOpen(false);
      router.refresh();
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 rounded-xl bg-blue-500/10 px-4 py-2 text-sm font-bold text-blue-500 transition hover:bg-blue-500/20"
      >
        <Edit className="h-4 w-4" /> ویرایش پست
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border-subtle bg-bg-secondary p-6 shadow-2xl relative">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 left-4 text-fg-muted hover:text-fg-primary"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="text-lg font-bold text-fg-primary mb-6">ویرایش پست</h3>

        {error && (
          <div className="mb-4 text-xs text-rose-500 bg-rose-500/10 p-2 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-fg-secondary">
              متن پست
            </label>
            <textarea
              required
              rows={4}
              value={formData.content}
              onChange={(e) =>
                setFormData((p) => ({ ...p, content: e.target.value }))
              }
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-secondary">
                محدوده
              </label>
              <select
                value={formData.scope}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    scope: e.target.value as "BUILDING" | "NEIGHBORHOOD",
                  }))
                }
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
              >
                <option value="NEIGHBORHOOD">اهالی محله</option>
                <option value="BUILDING">فقط ساختمان</option>
              </select>
            </div>

            {formData.scope === "NEIGHBORHOOD" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-fg-secondary">
                  شناسه محله
                </label>
                <input
                  type="number"
                  value={formData.neighborhood_id}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      neighborhood_id: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
                />
              </div>
            )}
            {formData.scope === "BUILDING" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-fg-secondary">
                  شناسه ساختمان
                </label>
                <input
                  type="number"
                  value={formData.building_id}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, building_id: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) =>
                setFormData((p) => ({ ...p, is_active: e.target.checked }))
              }
              className="h-4 w-4 rounded accent-brand-500"
            />
            <label
              htmlFor="is_active"
              className="text-sm font-medium text-fg-secondary cursor-pointer"
            >
              پست فعال باشد
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-xl bg-brand-500 px-6 py-2 font-bold text-white transition hover:bg-brand-600 disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "ذخیره تغییرات"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
