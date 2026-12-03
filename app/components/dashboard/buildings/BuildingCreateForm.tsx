// app/components/dashboard/buildings/BuildingCreateForm.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Loader2,
  CheckCircle2,
  Search,
  User,
} from "lucide-react";
import { api, baseurl } from "@/app/utils/config";
import MapPicker from "./MapPicker";
import { toast } from "sonner";

interface Props {
  token: string;
}

interface UserType {
  id: number;
  phone: string;
  first_name: string;
  last_name: string;
}

export default function BuildingCreateForm({ token }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // استیت برای جستجوی کاربر (سازنده)
  const [userSearch, setUserSearch] = useState("");
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);

  // استیت‌های مربوط به جستجوی شهر
  const [citySearch, setCitySearch] = useState("");
  const [cityResults, setCityResults] = useState<
    { id: number; name: string; state_id: number }[]
  >([]);
  const [isCitySearching, setIsCitySearching] = useState(false);
  const [selectedCity, setSelectedCity] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    postal_code: "",
    total_floors: "",
    total_units: "",
    rules_text: "",
    latitude: "",
    longitude: "",
    city_id: "",
    neighborhood: null,
    is_active: true,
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

  // جستجوی شهر با Debounce
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (citySearch.length < 2) {
        setCityResults([]);
        return;
      }

      setIsCitySearching(true);
      try {
        const res = await fetch(
          `${baseurl}/core/states/cities/?city_name=${encodeURIComponent(citySearch)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.ok) {
          const data = await res.json();
          // اگر پاسخ یک آبجکت بود، داخل آرایه می‌گذاریم
          setCityResults(Array.isArray(data) ? data : [data]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsCitySearching(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [citySearch, token]);

  // جستجوی کاربر با Debounce
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (userSearch.length < 3) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const res = await fetch(
          `${baseurl}/admin/auth/user_list?phone=${userSearch}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 500); // 500ms تاخیر

    return () => clearTimeout(delayDebounceFn);
  }, [userSearch, token]);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedUser) {
      setError("لطفاً سازنده ساختمان را انتخاب کنید.");
      return;
    }
    if (!formData.latitude || !formData.longitude) {
      setError("لطفاً موقعیت ساختمان را روی نقشه انتخاب کنید.");
      return;
    }

    if (!selectedCity) {
      setError("لطفاً شهر را انتخاب کنید.");
      return;
    }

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
        city_id: Number(selectedCity.id),
        // neighborhood: Number(formData.neighborhood),
        is_active: formData.is_active,
        creator_user_id: selectedUser.id,
      };
      console.log(payload);

      const res = await api.post("/admin/building/building/", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 201) {
        router.push("/dashboard/buildings");
        router.refresh();
        toast.success("ساختمان با موفقیت ایجاد شد");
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
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              افزودن ساختمان جدید
            </h1>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* انتخاب سازنده (جستجوی کاربر) */}
          <div className="rounded-xl border border-border-subtle p-4 bg-bg-primary/50">
            <label className="mb-2 block text-sm font-medium text-fg-primary">
              سازنده ساختمان (مالک/مدیر)
            </label>
            {selectedUser ? (
              <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-emerald-500">
                  <User className="h-4 w-4" />
                  <span className="font-bold">
                    {selectedUser.first_name} {selectedUser.last_name}
                  </span>
                  <span className="font-mono text-xs">
                    ({selectedUser.phone})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="text-xs text-rose-500 hover:underline"
                >
                  تغییر
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="جستجو با شماره موبایل..."
                  dir="ltr"
                  className="w-full rounded-lg border border-border-subtle bg-bg-secondary py-2 pr-9 pl-3 text-sm text-left text-fg-primary outline-none focus:border-brand-500"
                />
                {isSearching && (
                  <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-500" />
                )}

                {/* لیست نتایج جستجو */}
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 max-h-40 overflow-y-auto rounded-lg border border-border-subtle bg-bg-secondary shadow-lg z-20">
                    {searchResults.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => {
                          setSelectedUser(user);
                          setSearchResults([]);
                          setUserSearch("");
                        }}
                        className="flex w-full items-center justify-between p-3 text-right text-sm hover:bg-bg-primary transition border-b border-border-subtle last:border-0"
                      >
                        <span className="font-bold text-fg-primary">
                          {user.first_name} {user.last_name}
                        </span>
                        <span
                          className="font-mono text-xs text-fg-secondary"
                          dir="ltr"
                        >
                          {user.phone}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* بقیه فیلدها */}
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
                required
                dir="ltr"
                maxLength={10}
                title="کد پستی"
                placeholder="کد پستی 10 رقمی"
                type="text"
                inputMode="numeric"
                pattern="\d{10}"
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
                min={1}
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
                min={1}
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          {/* انتخاب موقعیت روی نقشه */}
          <div>
            <label className="mb-2 block text-sm font-medium text-fg-primary">
              موقعیت مکانی (روی نقشه کلیک کنید)
            </label>
            <MapPicker
              initialLat={formData.latitude}
              initialLng={formData.longitude}
              onLocationSelect={(lat, lng) =>
                setFormData((prev) => ({
                  ...prev,
                  latitude: lat,
                  longitude: lng,
                }))
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* جستجوی شهر */}
            <div className="relative">
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                شهر
              </label>
              {selectedCity ? (
                <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg h-[46px]">
                  <span className="font-bold text-emerald-500">
                    {selectedCity.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCity(null)}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    تغییر
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
                  <input
                    value={citySearch}
                    onChange={(e) => setCitySearch(e.target.value)}
                    placeholder="جستجوی نام شهر..."
                    className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 pr-10 pl-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                  {isCitySearching && (
                    <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-500" />
                  )}

                  {/* لیست نتایج جستجوی شهر */}
                  {cityResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 max-h-40 overflow-y-auto rounded-lg border border-border-subtle bg-bg-secondary shadow-lg z-20">
                      {cityResults.map((city) => (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => {
                            setSelectedCity(city);
                            setCityResults([]);
                            setCitySearch("");
                          }}
                          className="flex w-full items-center justify-between p-3 text-right text-sm hover:bg-bg-primary transition border-b border-border-subtle last:border-0"
                        >
                          <span className="font-bold text-fg-primary">
                            {city.name}
                          </span>
                          <span className="text-xs text-fg-muted">
                            شناسه: {city.id}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* شناسه محله (همان قبلی) */}
            {/* <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                شناسه محله
              </label>
              <input
                name="neighborhood"
                type="number"
                value={formData.neighborhood}
                onChange={handleChange}
                required
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div> */}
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

          <div className="flex items-center pt-2">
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
                  <CheckCircle2 className="h-5 w-5" /> ایجاد ساختمان
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
