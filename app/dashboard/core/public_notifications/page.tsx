// app/dashboard/core/public_notifications/page.tsx
import Link from "next/link";
import { Plus, Pencil, Bell } from "lucide-react";
import { cookies } from "next/headers";
import { baseurl } from "@/app/utils/config";
import {
  PublicNotificationType,
  PublicNotificationsResponse,
} from "@/app/types/core.type";
import DeleteNotificationButton from "@/app/components/dashboard/notifications/DeleteNotificationButton";

async function getNotifications(page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/core/public_notifications/`);
  if (page) url.searchParams.append("page", page);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok)
    return {
      count: 0,
      next: null,
      previous: null,
      results: [],
    } as PublicNotificationsResponse;
  return res.json() as Promise<PublicNotificationsResponse>;
}

export default async function PublicNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const page = resolvedParams.page || "1";
  const data = await getNotifications(page);

  return (
    <div className="space-y-6">
      {/* هدر */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-fg-primary">اعلانات عمومی</h1>
          <p className="mt-1 text-sm text-fg-secondary">
            مدیریت اطلاعیه‌های سراسری سیستم
          </p>
        </div>
        <Link
          href="/dashboard/core/public_notifications/create"
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 shadow-lg shadow-brand-500/25"
        >
          <Plus className="h-4 w-4" />
          ایجاد اعلان جدید
        </Link>
      </div>

      {/* جدول */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">عنوان</th>
                <th className="px-6 py-4 font-medium">ساختمان</th>
                <th className="px-6 py-4 font-medium">محله</th>
                <th className="px-6 py-4 font-medium">تاریخ ثبت</th>
                <th className="px-6 py-4 font-medium">وضعیت</th>
                <th className="px-6 py-4 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.results?.map((notif: PublicNotificationType) => (
                <tr
                  key={notif.id}
                  className="transition hover:bg-bg-primary/50"
                >
                  {/* ۱. ستون عنوان */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-brand-500" />
                      <span className="font-bold text-fg-primary">
                        {notif.title}
                      </span>
                    </div>
                    <div className="text-xs text-fg-muted line-clamp-1 max-w-md mt-1">
                      {notif.description}
                    </div>
                  </td>

                  {/* ۲. ستون ساختمان */}
                  <td className="px-6 py-4 text-xs text-fg-secondary">
                    {notif.building_id ? `${notif.building_id}` : "-"}
                  </td>

                  {/* ۳. ستون محله */}
                  <td className="px-6 py-4 text-xs text-fg-secondary">
                    {notif.neighborhood_id ? `${notif.neighborhood_id}` : "-"}
                  </td>

                  {/* ۴. ستون تاریخ ثبت */}
                  <td className="px-6 py-4 text-xs text-fg-secondary" dir="ltr">
                    {new Date(notif.created_at).toLocaleDateString("fa-IR")}
                  </td>

                  {/* ۵. ستون وضعیت */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                        notif.is_active
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-rose-500/10 text-rose-500"
                      }`}
                    >
                      {notif.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </td>

                  {/* ۶. ستون عملیات */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/dashboard/core/public_notifications/${notif.id}/edit`}
                        className="text-blue-500 hover:underline"
                        title="ویرایش"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <DeleteNotificationButton notificationId={notif.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* صفحه‌بندی */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-fg-secondary">مجموع: {data.count} اعلان</p>
        <div className="flex gap-2">
          {data.previous && (
            <Link
              href={`/dashboard/core/public_notifications?page=${Number(page) - 1}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              قبلی
            </Link>
          )}
          {data.next && (
            <Link
              href={`/dashboard/core/public_notifications?page=${Number(page) + 1}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              بعدی
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
