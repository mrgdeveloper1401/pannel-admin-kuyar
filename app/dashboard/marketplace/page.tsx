// app/dashboard/marketplace/page.tsx
import Link from "next/link";
import { Search, Filter, Eye, Plus, Store } from "lucide-react";
import { cookies } from "next/headers";
import { baseurl } from "@/app/utils/config";
import { BusinessType, BusinessesResponse } from "@/app/types/marketplace.type";

// تابع کمکی رنگ وضعیت
const getStatusColor = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    case "PENDING":
      return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    case "SUSPENDED":
      return "bg-rose-500/10 text-rose-500 border-rose-500/20";
    default:
      return "bg-bg-primary text-fg-secondary border-border-subtle";
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return "فعال";
    case "PENDING":
      return "در انتظار تأیید";
    case "SUSPENDED":
      return "معلق";
    default:
      return status;
  }
};

async function getBusinesses(status?: string, page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/market_place/local_business/`);

  if (status) url.searchParams.append("status", status);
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
    } as BusinessesResponse;
  return res.json() as Promise<BusinessesResponse>;
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const status = resolvedParams.status;
  const page = resolvedParams.page || "1";

  const data = await getBusinesses(status, page);

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-fg-primary">
            مارکت‌پلیس (کسب‌وکارها)
          </h1>
          <p className="mt-1 text-sm text-fg-secondary">
            مدیریت کسب‌وکارهای محلی و خدمات
          </p>
        </div>
        <Link
          href="/dashboard/marketplace/create"
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 shadow-lg shadow-brand-500/25"
        >
          <Plus className="h-4 w-4" />
          ثبت کسب‌وکار
        </Link>
      </div>

      {/* نوار فیلتر */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1 flex gap-2" method="GET">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-fg-muted" />
            <input
              name="search"
              placeholder="جستجو بر اساس نام کسب‌وکار..."
              className="w-full rounded-xl border border-border-base bg-bg-secondary py-3 pr-10 pl-4 text-sm text-fg-primary placeholder:text-fg-muted outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <select
            name="status"
            defaultValue={status || ""}
            className="rounded-xl border border-border-base bg-bg-secondary px-4 py-3 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="PENDING">در انتظار تأیید</option>
            <option value="ACTIVE">فعال</option>
            <option value="SUSPENDED">معلق</option>
          </select>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-600"
          >
            <Filter className="h-4 w-4" />
            فیلتر
          </button>
        </form>
      </div>

      {/* جدول کسب‌وکارها */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">نام کسب‌وکار</th>
                <th className="px-6 py-4 font-medium">مالک</th>
                <th className="px-6 py-4 font-medium">امتیاز</th>
                <th className="px-6 py-4 font-medium">وضعیت</th>
                <th className="px-6 py-4 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.results?.map((business: BusinessType) => (
                <tr
                  key={business.id}
                  className="transition hover:bg-bg-primary/50"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0">
                        <Store className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-bold text-fg-primary">
                          {business.title}
                        </div>
                        <div className="text-xs text-fg-muted line-clamp-1 max-w-[200px]">
                          {business.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-fg-secondary font-mono">
                    کاربر {business.owner_user_id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-amber-500">
                      <span className="font-bold">{business.rating_avg}</span>
                      <span className="text-xs text-fg-muted">
                        ({business.rating_count} نظر)
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusColor(business.status)}`}
                    >
                      {getStatusLabel(business.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/marketplace/${business.id}`}
                        className="flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-fg-secondary transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        جزئیات
                      </Link>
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
        <p className="text-sm text-fg-secondary">
          مجموع: {data.count} کسب‌وکار
        </p>
        <div className="flex gap-2">
          {data.previous && (
            <Link
              href={`/dashboard/marketplace?page=${Number(page) - 1}${status ? `&status=${status}` : ""}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              قبلی
            </Link>
          )}
          {data.next && (
            <Link
              href={`/dashboard/marketplace?page=${Number(page) + 1}${status ? `&status=${status}` : ""}`}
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
