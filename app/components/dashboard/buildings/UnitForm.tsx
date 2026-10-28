// app/components/dashboard/buildings/UnitForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Layers, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/app/utils/config";
import { BuildingUnitType } from "@/app/types/buildign.type";

interface Props {
  token: string;
  buildingId: string;
  mode: "create" | "edit";
  initialData?: BuildingUnitType;
}

export default function UnitForm({
  token,
  buildingId,
  mode,
  initialData,
}: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    unit_number: initialData?.unit_number || "",
    floor: initialData?.floor || "",
    area_sqm: initialData?.area_sqm || "",
    is_active: initialData?.is_active ?? true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
        unit_number: formData.unit_number,
        floor: Number(formData.floor),
        area_sqm: formData.area_sqm,
        is_active: formData.is_active,
      };

      const url =
        mode === "create"
          ? `/admin/building/building/${buildingId}/building_unit/`
          : `/admin/building/building/${buildingId}/building_unit/${initialData?.id}/`;

      const res =
        mode === "create"
          ? await api.post(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            })
          : await api.patch(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            });

      if (res.status === 200 || res.status === 201) {
        router.push(`/dashboard/buildings/${buildingId}`);
        router.refresh();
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
          href={`/dashboard/buildings/${buildingId}`}
          className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
        >
          <ArrowRight className="h-4 w-4" /> بازگشت به ساختمان
        </Link>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              {mode === "create" ? "افزودن واحد جدید" : "ویرایش واحد"}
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
              شماره واحد
            </label>
            <input
              name="unit_number"
              value={formData.unit_number}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                طبقه
              </label>
              <input
                name="floor"
                type="number"
                value={formData.floor}
                onChange={handleChange}
                required
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                متراژ (متر مربع)
              </label>
              <input
                name="area_sqm"
                value={formData.area_sqm}
                onChange={handleChange}
                required
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="flex items-center pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="h-4 w-4 rounded accent-brand-500"
              />
              <span className="text-sm text-fg-secondary">واحد فعال است</span>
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
                  {mode === "create" ? "ایجاد واحد" : "ذخیره تغییرات"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
