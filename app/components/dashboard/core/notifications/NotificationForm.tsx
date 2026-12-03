// app/components/dashboard/core/notifications/NotificationForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Bell, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/app/utils/config";
import { PublicNotificationType } from "@/app/types/core.type";
import BuildingSearch from "./BuildingSearch";
import NeighborhoodSearch from "./NeighborhoodSearch";
import { toast } from "sonner";

interface Props {
  token: string;
  mode: "create" | "edit";
  initialData?: PublicNotificationType;
}

export default function NotificationForm({ token, mode, initialData }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    link: initialData?.link || "",
    building_id: initialData?.building_id || null,
    neighborhood_id: initialData?.neighborhood_id || null,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        link: formData.link,
        building_id: formData.building_id,
        neighborhood_id: formData.neighborhood_id,
      };

      const url =
        mode === "create"
          ? "/admin/core/public_notifications/"
          : `/admin/core/public_notifications/${initialData?.id}/`;

      const res =
        mode === "create"
          ? await api.post(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            })
          : await api.patch(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            });

      if (res.status === 200 || res.status === 201) {
        router.push("/dashboard/core/public_notifications");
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
          href="/dashboard/core/public_notifications"
          className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
        >
          <ArrowRight className="h-4 w-4" /> بازگشت به لیست اعلانات
        </Link>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
            <Bell className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              {mode === "create" ? "ایجاد اعلان جدید" : "ویرایش اعلان"}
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
              توضیحات
            </label>
            <textarea
              name="description"
              value={formData.description}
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
              name="link"
              value={formData.link}
              onChange={handleChange}
              dir="ltr"
              placeholder="https://..."
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          {/* 👈 بخش ساختمان و محله */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-border-subtle pt-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                مربوط به ساختمان (اختیاری)
              </label>
              <BuildingSearch
                token={token}
                selectedId={formData.building_id}
                onSelect={(id) =>
                  setFormData((prev) => ({ ...prev, building_id: id }))
                }
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                مربوط به محله (اختیاری)
              </label>
              <NeighborhoodSearch
                token={token}
                selectedId={formData.neighborhood_id}
                onSelect={(id) =>
                  setFormData((prev) => ({ ...prev, neighborhood_id: id }))
                }
              />
            </div>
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
