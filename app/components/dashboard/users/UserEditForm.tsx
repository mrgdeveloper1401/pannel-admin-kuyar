// app/components/dashboard/UserEditForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Edit, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/app/utils/config";
import { User } from "@/app/types/users.type"; // اگر تایپ User را ندارید، از any استفاده کنید
import { toast } from "sonner";

interface Props {
  token: string;
  user: User;
}

export default function UserEditForm({ token, user }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // مقداردهی اولیه استیت با اطلاعات فعلی کاربر
  const [formData, setFormData] = useState({
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    phone: user.phone || "",
    email: user.email || "",
    role: user.role || "Resident",
    is_active: user.is_active ?? true,
    is_verified: user.is_verified ?? true,
    is_staff: user.is_staff ?? false,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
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
      // طبق Swagger، فیلدهای مجاز برای PATCH
      const payload = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone,
        email: formData.email,
        role: formData.role,
        is_active: formData.is_active,
        is_verified: formData.is_verified,
        is_staff: formData.is_staff,
      };

      // استفاده از متد PATCH
      const res = await api.patch(`/admin/auth/users/${user.id}/`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 200) {
        toast.success("اپدیت کاربر با موفقیت انجام شد");
        router.push("/dashboard/users");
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
          href="/dashboard/users"
          className="inline-flex items-center gap-2 text-sm text-fg-secondary transition hover:text-brand-500"
        >
          <ArrowRight className="h-4 w-4" />
          بازگشت به لیست کاربران
        </Link>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 sm:p-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
            <Edit className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">ویرایش کاربر</h1>
            <p className="text-sm text-fg-secondary">
              اطلاعات کاربر {user.phone} را ویرایش کنید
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
                نام
              </label>
              <input
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                نام خانوادگی
              </label>
              <input
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                شماره موبایل
              </label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                ایمیل
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                dir="ltr"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-left text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-primary">
                نقش
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="Resident">ساکن/کاربر</option>
                <option value="manager">مدیر ساختمان</option>
              </select>
            </div>

            <div className="flex items-center gap-6 pt-8">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  className="h-4 w-4 rounded accent-brand-500"
                />
                <span className="text-sm text-fg-secondary">فعال</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_verified"
                  checked={formData.is_verified}
                  onChange={handleChange}
                  className="h-4 w-4 rounded accent-brand-500"
                />
                <span className="text-sm text-fg-secondary">
                  شماره تلفن تأیید شده
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_staff"
                  checked={formData.is_staff}
                  onChange={handleChange}
                  className="h-4 w-4 rounded accent-brand-500"
                />
                <span className="text-sm text-fg-secondary">کاربر ادمین</span>
              </label>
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
