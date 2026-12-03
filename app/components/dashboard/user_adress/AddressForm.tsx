// app/components/dashboard/user_adress/AddressForm.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { api, baseurl } from "@/app/utils/config";
import { UserAddressType } from "@/app/types/users.type";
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
  userId: string;
  mode: "create" | "edit";
  initialData?: UserAddressType;
  states: StateType[];
}

export default function AddressForm({
  token,
  userId,
  mode,
  initialData,
  states,
}: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // استیت‌های مربوط به شهرها
  const [cities, setCities] = useState<CityType[]>([]);
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    address_line: initialData?.address_line || "",
    postal_code: initialData?.postal_code || "",
    state_id: initialData?.state_id || "",
    city_id: initialData?.city_id || "",
    neighborhood_id: initialData?.neighborhood_id || "",
  });

  // 👈 ۱. تابع هندل کردن تغییرات فرم (که جا افتاده بود)
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    // اگر استان تغییر کرد، شناسه شهر را ریست می‌کنیم
    if (name === "state_id") {
      setCities([]);
      setFormData((prev) => ({ ...prev, state_id: value, city_id: "" }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // ۲. دریافت شهرها بر اساس استان
  useEffect(() => {
    // اگر استانی انتخاب نشده باشد، اصلاً درخواستی نمی‌فرستیم
    if (!formData.state_id) return;

    const fetchCities = async (stateId: number) => {
      setIsCitiesLoading(true);
      try {
        const res = await fetch(`${baseurl}/core/states/${stateId}/cities`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setCities(data);
        }
      } catch (err) {
        console.error("Error fetching cities:", err);
      } finally {
        setIsCitiesLoading(false);
      }
    };

    fetchCities(Number(formData.state_id));
  }, [formData.state_id, token]);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);

    // اعتبارسنجی
    if (!formData.state_id || !formData.city_id) {
      setError("لطفاً استان و شهر را انتخاب کنید.");
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        title: formData.title,
        address_line: formData.address_line,
        postal_code: formData.postal_code,
        state_id: Number(formData.state_id),
        city_id: Number(formData.city_id),
        neighborhood_id: formData.neighborhood_id
          ? Number(formData.neighborhood_id)
          : null,
      };

      const url =
        mode === "create"
          ? `/admin/auth/users/${userId}/user_address/`
          : `/admin/auth/users/${userId}/user_address/${initialData?.id}/`;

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
      if (res.status === 201) {
        toast.success("آدرس با موفقیت ایجاد شد");
      }
      if (res.status === 200) {
        toast.success("آدرس با موفقیت ویرایش شد");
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
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              {mode === "create" ? "افزودن آدرس جدید" : "ویرایش آدرس"}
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
              عنوان آدرس (مثلاً خانه، محل کار)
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
              نشانی کامل
            </label>
            <input
              name="address_line"
              value={formData.address_line}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                کد پستی
              </label>
              <input
                name="postal_code"
                value={formData.postal_code}
                onChange={handleChange}
                required
                dir="ltr"
                type="number"
                inputMode="numeric"
                pattern="\d{10}"
                title="کد پستی باید 10 رقمی باشد"
                placeholder="10 رقم"
                maxLength={10}
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
              {formData.postal_code.length > 0 &&
                formData.postal_code.length < 10 && (
                  <p className="mt-1 text-xs text-rose-500">
                    کد پستی باید ۱۰ رقم باشد ({formData.postal_code.length}/10)
                  </p>
                )}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                شناسه محله (اختیاری)
              </label>
              <input
                name="neighborhood_id"
                type="number"
                value={formData.neighborhood_id}
                onChange={handleChange}
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                استان
              </label>
              <select
                name="state_id"
                value={formData.state_id}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="">انتخاب استان...</option>
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                شهر
              </label>
              <select
                name="city_id"
                value={formData.city_id}
                onChange={handleChange}
                required
                disabled={!formData.state_id || isCitiesLoading}
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:opacity-50"
              >
                <option value="">
                  {isCitiesLoading ? "در حال دریافت شهرها..." : "انتخاب شهر..."}
                </option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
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
                  {mode === "create" ? "ایجاد آدرس" : "ذخیره تغییرات"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
