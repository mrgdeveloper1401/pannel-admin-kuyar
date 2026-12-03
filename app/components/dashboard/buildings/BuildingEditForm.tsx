// app/components/dashboard/buildings/BuildingEditForm.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Building2, Loader2, CheckCircle2 } from "lucide-react";
import { api, baseurl } from "@/app/utils/config";
import { updateBuildignType } from "@/app/types/buildign.type";
import { toast } from "sonner";

interface StateType {
  id: number;
  name: string;
}
interface CityType {
  id: number;
  name: string;
  state_id: number;
}

interface Props {
  token: string;
  building: updateBuildignType; // تایپ دقیق BuildingType
  states: StateType[];
}

export default function BuildingEditForm({ token, building, states }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // استیت‌های مربوط به شهر
  const [cities, setCities] = useState<CityType[]>([]);
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: building.name || "",
    address: building.address || "",
    postal_code: building.postal_code || "",
    total_floors: building.total_floors || "",
    total_units: building.total_units || "",
    rules_text: building.rules_text || "",
    latitude: building.latitude || "",
    longitude: building.longitude || "",
    state_id: "", // در بک‌اند شما مستقیم city_id داریم، پس استان را از روی شهر پیدا می‌کنیم یا فعلاً خالی می‌گذاریم
    city_id: building.city_id || "",
    neighborhood: building.neighborhood || "",
    is_active: building.is_active ?? true,
    is_accept: building.is_accept,
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const target = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: target.checked }));
    } else if (name === "state_id") {
      // اگر استان تغییر کرد، شهر ریست شود
      setCities([]);
      setFormData((prev) => ({ ...prev, state_id: value, city_id: "" }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // دریافت شهرها بر اساس استان
  useEffect(() => {
    if (!formData.state_id) return;

    const fetchCities = async () => {
      setIsCitiesLoading(true);
      try {
        const res = await fetch(
          `${baseurl}/core/states/${formData.state_id}/cities/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.ok) setCities(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setIsCitiesLoading(false);
      }
    };
    fetchCities();
  }, [formData.state_id, token]);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const payload = {
        name: formData.name,
        address: formData.address,
        postal_code: formData.postal_code,
        total_floors: Number(formData.total_floors),
        total_units: Number(formData.total_units),
        rules_text: formData.rules_text,
        latitude: formData.latitude,
        longitude: formData.longitude,
        city_id: Number(formData.city_id),
        // neighborhood: Number(formData.neighborhood),
        is_active: formData.is_active,
        is_accept: formData.is_accept,
      };

      const res = await api.patch(
        `/admin/building/building/${building.id}/`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.status === 200) {
        router.push("/dashboard/buildings");
        router.refresh();
        toast.success("ساختمان با موفقیت ویرایش شد");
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
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <Link
          href="/dashboard/buildings"
          className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
        >
          <ArrowRight className="h-4 w-4" /> بازگشت به لیست ساختمان‌ها
        </Link>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              ویرایش ساختمان
            </h1>
            <p className="text-sm text-fg-secondary">
              اطلاعات ساختمان {building.name} را ویرایش کنید
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                نام ساختمان
              </label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                کد پستی
              </label>
              <input
                name="postal_code"
                value={formData.postal_code}
                onChange={handleChange}
                type="text"
                inputMode="numeric"
                pattern="\d{10}"
                maxLength={10}
                required
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
              {formData.postal_code.length > 0 &&
                formData.postal_code.length < 10 && (
                  <p className="mt-1 text-xs text-rose-500">
                    کد پستی باید ۱۰ رقم باشد ({formData.postal_code.length}/10)
                  </p>
                )}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-fg-primary">
              آدرس
            </label>
            <input
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                تعداد طبقات
              </label>
              <input
                name="total_floors"
                type="number"
                value={formData.total_floors}
                onChange={handleChange}
                required
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                تعداد واحدها
              </label>
              <input
                name="total_units"
                type="number"
                value={formData.total_units}
                onChange={handleChange}
                required
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                عرض جغرافیایی (Latitude)
              </label>
              <input
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                طول جغرافیایی (Longitude)
              </label>
              <input
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                شناسه محله
              </label>
              <input
                name="neighborhood"
                type="number"
                value={formData.neighborhood}
                onChange={handleChange}
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div> */}
            {/* check box is_active and is_accept */}
            <div className="flex flex-col gap-3 pt-8">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  className="h-4 w-4 rounded accent-brand-500"
                />
                <span className="text-sm text-fg-secondary">
                  ساختمان فعال است
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_accept"
                  checked={formData.is_accept}
                  onChange={handleChange}
                  className="h-4 w-4 rounded accent-brand-500"
                />
                <span className="text-sm text-fg-secondary">
                  ساختمان مورد تایید است
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-fg-primary">
              قوانین ساختمان
            </label>
            <textarea
              name="rules_text"
              value={formData.rules_text}
              onChange={handleChange}
              rows={4}
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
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
                  <CheckCircle2 className="h-5 w-5" /> ذخیره تغییرات
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
