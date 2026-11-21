// app/components/dashboard/buildings/RedFlagCreateForm.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Flag,
  Loader2,
  CheckCircle2,
  Search,
  User,
} from "lucide-react";
import { api, baseurl } from "@/app/utils/config";

interface Props {
  token: string;
  buildingId: string;
}

interface UserType {
  id: number;
  phone: string;
  first_name: string;
  last_name: string;
}

export default function RedFlagCreateForm({ token, buildingId }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // استیت جستجوی کاربر (گزارش‌دهنده)
  const [userSearch, setUserSearch] = useState("");
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);

  const [formData, setFormData] = useState({
    reason: "INAPPROPRIATE_BEHAVIOR",
    severity: "1",
    description: "",
    is_valid: true,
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
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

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
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [userSearch, token]);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedUser) {
      setError("لطفاً گزارش‌دهنده را انتخاب کنید.");
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        reporter_user_id: selectedUser.id,
        reason: formData.reason,
        severity: Number(formData.severity),
        description: formData.description,
        is_valid: formData.is_valid,
      };

      const res = await api.post(
        `/admin/building/building/${buildingId}/red_flag/`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.status === 201) {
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
    <div className="space-y-6 max-w-3xl mx-auto">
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
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
            <Flag className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              ثبت گزارش تخلف جدید
            </h1>
            <p className="text-sm text-fg-secondary">
              اطلاعات گزارش را برای ساختمان مورد نظر وارد کنید
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* انتخاب گزارش‌دهنده (جستجوی کاربر) */}
          <div className="rounded-xl border border-border-subtle p-4 bg-bg-primary/50">
            <label className="mb-2 block text-sm font-medium text-fg-primary">
              گزارش‌دهنده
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

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                علت (Reason)
              </label>
              <select
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="INAPPROPRIATE_BEHAVIOR">رفتار نامناسب</option>
                <option value="NOISE">سر و صدا</option>
                <option value="VIOLATION_OF_RULES">نقض قوانین</option>
                <option value="OTHER">سایر موارد</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                شدت (Severity)
              </label>
              <input
                name="severity"
                type="number"
                value={formData.severity}
                onChange={handleChange}
                required
                dir="ltr"
                min={1}
                max={4}
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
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

          <div className="flex items-center pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="is_valid"
                checked={formData.is_valid}
                onChange={handleChange}
                className="h-4 w-4 rounded accent-brand-500"
              />
              <span className="text-sm text-fg-secondary">گزارش معتبر است</span>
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
                  <Loader2 className="h-5 w-5 animate-spin" /> در حال ثبت...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" /> ثبت گزارش
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
