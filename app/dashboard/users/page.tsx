// app/dashboard/users/page.tsx
import Link from "next/link";
import {
  Search,
  Filter,
  Eye,
  UserPlus,
  ShieldCheck,
  ShieldAlert,
  Pencil,
} from "lucide-react";
import { cookies } from "next/headers";
import { User } from "@/app/types/users.type";
import { baseurl } from "@/app/utils/config";
import DeleteUserButton from "@/app/components/dashboard/users/DeleteUserButton";
import GroupNotificationModal from "@/app/components/dashboard/users/GroupNotificationModal";

// ۱. اصلاح تابع دریافت دیتا برای جستجوی درست
async function getUsers(search?: string, page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/auth/users/`);

  if (search) {
    url.searchParams.append("search", search);
  }

  if (page) url.searchParams.append("page", page);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) return { results: [], count: 0 };
  return res.json();
}

// ۲. تغییر تایپ searchParams به Promise
export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  // ۳. Await کردن searchParams برای دسترسی به مقادیر
  const resolvedSearchParams = await searchParams;
  const search = resolvedSearchParams.search;

  const data = await getUsers(search, resolvedSearchParams.page);
  const token = (await cookies()).get("access_token")?.value;

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-fg-primary">
            مدیریت کاربران
          </h1>
          <p className="mt-1 text-sm text-fg-secondary">
            لیست تمام کاربران ثبت‌نام شده در سیستم
          </p>
        </div>
        <div className="flex items-center gap-3">
          <GroupNotificationModal token={token!} />
          <Link
            href="/dashboard/users/create"
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 shadow-lg shadow-brand-500/25"
          >
            <UserPlus className="h-4 w-4" />
            افزودن کاربر
          </Link>
        </div>
      </div>

      {/* نوار جستجو و فیلتر */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <form className="flex flex-col gap-3 sm:flex-row w-full" method="GET">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-fg-muted" />
            <input
              name="search"
              defaultValue={search}
              placeholder="جستجو بر اساس شماره موبایل یا نام و نام خوانوادگی..."
              className="w-full rounded-xl border border-border-base bg-bg-secondary py-3 pr-10 pl-4 text-sm text-fg-primary placeholder:text-fg-muted outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          {/* 👈 دکمه جستجو باید داخل فرم باشد */}
          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-600 shadow-lg shadow-brand-500/25"
          >
            <Filter className="h-4 w-4" />
            جستجو
          </button>
        </form>
      </div>

      {/* جدول کاربران */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">کاربر</th>
                <th className="px-6 py-4 font-medium">شماره موبایل</th>
                <th className="px-6 py-4 font-medium">نقش</th>
                <th className="px-6 py-4 font-medium">وضعیت احراز هویت</th>
                <th className="px-6 py-4 font-medium">وضعیت حساب</th>
                <th className="px-6 py-4 font-medium">کاربر ادمین</th>
                <th className="px-6 py-4 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.results?.map((user: User) => (
                <tr key={user.id} className="transition hover:bg-bg-primary/50">
                  <td className="px-6 py-4">
                    <div className="font-bold text-fg-primary">
                      {user.first_name || user.last_name
                        ? `${user.first_name} ${user.last_name}`
                        : "بدون نام"}
                    </div>
                    <div className="text-xs text-fg-muted">
                      {user.email || "ایمیل ثبت نشده"}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-fg-primary" dir="ltr">
                    {user.phone}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        user.role === "manager"
                          ? "bg-brand-500/10 text-brand-500"
                          : "bg-blue-500/10 text-blue-500"
                      }`}
                    >
                      {user.role === "manager" ? "مدیر ساختمان" : "ساکن"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {user.is_verified ? (
                      <span className="flex items-center gap-1 text-emerald-500">
                        <ShieldCheck className="h-4 w-4" /> تأیید شده
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-rose-500">
                        <ShieldAlert className="h-4 w-4" /> تأیید نشده
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        user.is_active
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-rose-500/10 text-rose-500"
                      }`}
                    >
                      {user.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    {user.is_staff ? (
                      <span className="flex items-center gap-1">ادمین</span>
                    ) : (
                      <span className="flex items-center gap-1">عادی</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-6">
                      {/* مشاهده جزئیات */}
                      <Link
                        href={`/dashboard/users/${user.id}`}
                        className="flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-fg-secondary transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        جزئیات
                      </Link>

                      {/* ویرایش (PATCH) */}
                      <Link
                        href={`/dashboard/users/${user.id}/edit`}
                        className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-border-subtle text-fg-secondary transition hover:border-blue-500/30 hover:bg-blue-500/5 hover:text-blue-500"
                        title="ویرایش کاربر"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>

                      {/* حذف (DELETE) */}
                      <DeleteUserButton userId={user.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
