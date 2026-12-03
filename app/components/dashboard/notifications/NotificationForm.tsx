// app/components/dashboard/notifications/NotificationForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Bell, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/app/utils/config";
import { UserNotificationType } from "@/app/types/users.type";
import { toast } from "sonner";

interface Props {
  token: string;
  userId: string;
  mode: "create" | "edit";
  initialData?: UserNotificationType;
}

export default function NotificationForm({
  token,
  userId,
  mode,
  initialData,
}: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    content: initialData?.content || "",
    url_link: initialData?.url_link || "",
    is_read: initialData?.is_read || false,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const target = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: target.checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const payload = {
        title: formData.title,
        content: formData.content,
        url_link: formData.url_link,
        is_read: formData.is_read,
      };

      const url =
        mode === "create"
          ? `/admin/auth/users/${userId}/notification/`
          : `/admin/auth/users/${userId}/notification/${initialData?.id}/`;

      const res =
        mode === "create"
          ? await api.post(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            })
          : await api.patch(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            });

      if (res.status === 200 || res.status === 201) {
        router.push(`/dashboard/users/${userId}`);
        router.refresh();
      }
      if (res.status === 200) {
        toast.success("اعلان با موفقیت ویرایش شد");
      }
      if (res.status === 201) {
        toast.success("اعلان با موفقیت ایجاد شد");
      }
    } catch (err: any) {
      const msg = err.response?.data
        ? Object.values(err.response.data).flat().join(", ")
        : err.message;
      setError(msg || "خطایی رخ داد.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <Link
          href={`/dashboard/users/${userId}`}
          className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
        >
          <ArrowRight className="h-4 w-4" /> بازگشت به پروفایل
        </Link>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
            <Bell className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              {mode === "create" ? "افزودن اعلان جدید" : "ویرایش اعلان"}
            </h1>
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
              عنوان اعلان
            </label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-fg-primary">
              متن اعلان
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              rows={4}
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-fg-primary">
              لینک (اختیاری)
            </label>
            <input
              name="url_link"
              value={formData.url_link}
              onChange={handleChange}
              dir="ltr"
              placeholder="https://..."
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="is_read"
                checked={formData.is_read}
                onChange={handleChange}
                className="h-4 w-4 rounded accent-brand-500"
              />
              <span className="text-sm text-fg-secondary">
                خوانده شده (is_read)
              </span>
            </label>
          </div>

          <div className="flex justify-end pt-4 border-t border-border-subtle">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 rounded-xl bg-brand-500 px-8 py-3 font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-70"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> در حال ذخیره...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" />{" "}
                  {mode === "create" ? "ایجاد اعلان" : "ذخیره تغییرات"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
