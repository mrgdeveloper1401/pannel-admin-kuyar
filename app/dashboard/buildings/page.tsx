// app/dashboard/buildings/page.tsx
import Link from "next/link";
import { Eye, Pencil, Plus, Search } from "lucide-react";
import { cookies } from "next/headers";
import { baseurl } from "@/app/utils/config";
import { BuildingType, BuildingsResponse } from "@/app/types/buildign.type";
import DeleteBuildingButton from "@/app/components/dashboard/buildings/DeleteBuildingButton";

async function getBuildings(search?: string, page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/building/building/`);

  // اگر بک‌اند پارامتر search را پشتیبانی کند (مثلاً روی name)
  if (search) url.searchParams.append("name", search);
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
    } as BuildingsResponse;
  return res.json() as Promise<BuildingsResponse>;
}

export default async function BuildingsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const search = resolvedParams.search;
  const page = resolvedParams.page || "1";

  const data = await getBuildings(search, page);

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-fg-primary">
            مدیریت ساختمان‌ها
          </h1>
          <p className="mt-1 text-sm text-fg-secondary">
            لیست تمام ساختمان‌های ثبت‌شده
          </p>
        </div>
        <Link
          href="/dashboard/buildings/create"
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 shadow-lg shadow-brand-500/25"
        >
          <Plus className="h-4 w-4" />
          افزودن ساختمان
        </Link>
      </div>

      {/* نوار جستجو */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <form className="flex flex-col gap-3 sm:flex-row w-full" method="GET">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-fg-muted" />
            <input
              name="search"
              defaultValue={search}
              placeholder="جستجو بر اساس نام ساختمان..."
              className="w-full rounded-xl border border-border-base bg-bg-secondary py-3 pr-10 pl-4 text-sm text-fg-primary placeholder:text-fg-muted outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
          {/* 👈 دکمه باید داخل فرم باشد */}
          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-600"
          >
            جستجو
          </button>
        </form>
      </div>

      {/* جدول ساختمان‌ها */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">نام ساختمان</th>
                <th className="px-6 py-4 font-medium">آدرس</th>
                <th className="px-6 py-4 font-medium">تعداد طبقات/واحد</th>
                <th className="px-6 py-4 font-medium">وضعیت</th>
                <th className="px-6 py-4 font-medium">تایید ساختمان</th>
                <th className="px-6 py-4 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.results.map((building: BuildingType) => (
                <tr
                  key={building.id}
                  className="transition hover:bg-bg-primary/50"
                >
                  {/* ۱. ستون نام ساختمان */}
                  <td className="px-6 py-4">
                    <div className="font-bold text-fg-primary">
                      {building.name}
                    </div>
                    <div className="text-xs text-fg-muted font-mono" dir="ltr">
                      {building.postal_code}
                    </div>
                  </td>

                  {/* ۲. ستون آدرس */}
                  <td className="px-6 py-4 text-fg-secondary max-w-xs truncate">
                    {building.address}
                  </td>

                  {/* ۳. ستون تعداد طبقات/واحد */}
                  <td
                    className="px-6 py-4 text-fg-secondary font-mono"
                    dir="ltr"
                  >
                    {building.total_floors} / {building.total_units}
                  </td>

                  {/* ۴. ستون وضعیت (فعال/غیرفعال) */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        building.is_active
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-rose-500/10 text-rose-500"
                      }`}
                    >
                      {building.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </td>

                  {/* ۵. ستون تایید ساختمان */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        building.is_accept
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-amber-500/10 text-amber-500"
                      }`}
                    >
                      {building.is_accept ? "تایید شده" : "در انتظار تایید"}
                    </span>
                  </td>

                  {/* ۶. ستون عملیات */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/dashboard/buildings/${building.id}`}
                        className="flex items-center gap-1 text-xs text-brand-500 hover:underline"
                      >
                        <Eye className="h-3.5 w-3.5" /> جزئیات
                      </Link>
                      <Link
                        href={`/dashboard/buildings/${building.id}/edit`}
                        className="text-blue-500 hover:underline"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <DeleteBuildingButton buildingId={building.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* صفحه‌بندی (Pagination) */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-fg-secondary">مجموع: {data.count} ساختمان</p>
        <div className="flex gap-2">
          {data.previous && (
            <Link
              href={`/dashboard/buildings?page=${Number(page) - 1}${search ? `&search=${search}` : ""}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              قبلی
            </Link>
          )}
          {data.next && (
            <Link
              href={`/dashboard/buildings?page=${Number(page) + 1}${search ? `&search=${search}` : ""}`}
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
