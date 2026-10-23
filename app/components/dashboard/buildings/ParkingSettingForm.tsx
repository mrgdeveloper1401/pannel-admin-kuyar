// app/components/dashboard/buildings/ParkingSettingForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "@/app/utils/config";

export default function ParkingSettingForm({
  token,
  buildingId,
  unitId,
  mode,
  initialData,
}: any) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    default_spots_per_unit: initialData?.default_spots_per_unit || 1,
    guest_spot_count: initialData?.guest_spot_count || 0,
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = {
        default_spots_per_unit: Number(formData.default_spots_per_unit),
        guest_spot_count: Number(formData.guest_spot_count),
      };
      const baseUrl = `/admin/building/building/${buildingId}/building_unit/${unitId}/parking_setting/`;
      const url = mode === "create" ? baseUrl : `${baseUrl}${initialData.id}/`;

      const res =
        mode === "create"
          ? await api.post(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            })
          : await api.patch(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            });

      if (res.status === 200 || res.status === 201) {
        router.push(`/dashboard/buildings/${buildingId}/units/${unitId}`);
        router.refresh();
      }
    } catch (err: any) {
      setError(
        err.response?.data
          ? Object.values(err.response.data).flat().join(", ")
          : "خطا",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <Link
        href={`/dashboard/buildings/${buildingId}/units/${unitId}`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت
      </Link>
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <h1 className="text-xl font-black text-fg-primary mb-6">
          {mode === "create" ? "تنظیم پارکینگ" : "ویرایش پارکینگ"}
        </h1>
        {error && <div className="mb-4 text-rose-500 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              سهمیه پیش‌فرض هر واحد
            </label>
            <input
              type="number"
              value={formData.default_spots_per_unit}
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  default_spots_per_unit: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">
              تعداد جایگاه مهمان
            </label>
            <input
              type="number"
              value={formData.guest_spot_count}
              onChange={(e) =>
                setFormData((p) => ({ ...p, guest_spot_count: e.target.value }))
              }
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm outline-none focus:border-brand-500"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 disabled:opacity-70"
          >
            {isLoading ? "در حال ذخیره..." : "ذخیره تنظیمات"}
          </button>
        </form>
      </div>
    </div>
  );
}
