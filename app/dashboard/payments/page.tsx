// app/dashboard/payments/page.tsx
import Link from "next/link";
import { Search, Filter, Eye, Wallet, ArrowUpDown } from "lucide-react";
import { cookies } from "next/headers";
import { baseurl } from "@/app/utils/config";
import { WalletsResponse, WalletType } from "@/app/types/payment.type";

// تابع کمکی برای نمایش نوع حساب
const getAccountTypeLabel = (type: string) => {
  switch (type) {
    case "USER":
      return "کیف پول کاربر";
    case "BUILDING_FUND":
      return "صندوق ساختمان";
    case "BUSINESS":
      return "کیف پول کسب‌وکار";
    case "PLATFORM":
      return "حساب پلتفرم";
    default:
      return type;
  }
};

async function getWallets(
  account_type?: string,
  ordering?: string,
  page?: string,
) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/payment/user_wallet/`);

  if (account_type) url.searchParams.append("account_type", account_type);
  if (ordering) url.searchParams.append("ordering", ordering);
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
    } as WalletsResponse;
  return res.json() as Promise<WalletsResponse>;
}

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    account_type?: string;
    ordering?: string;
    page?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const account_type = resolvedParams.account_type;
  const ordering = resolvedParams.ordering;
  const page = resolvedParams.page || "1";

  const data = await getWallets(account_type, ordering, page);

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-fg-primary">
            مدیریت کیف پول‌ها
          </h1>
          <p className="mt-1 text-sm text-fg-secondary">
            مشاهده و مدیریت حساب‌های مالی کاربران و ساختمان‌ها
          </p>
        </div>
        <Link
          href="/dashboard/payments/reports"
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 shadow-lg shadow-brand-500/25"
        >
          گزارش کل تراکنش‌ها
        </Link>
      </div>

      {/* نوار فیلتر */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1 flex gap-2" method="GET">
          <select
            name="account_type"
            defaultValue={account_type || ""}
            className="rounded-xl border border-border-base bg-bg-secondary px-4 py-3 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">همه حساب‌ها</option>
            <option value="USER">کیف پول کاربران</option>
            <option value="BUILDING_FUND">صندوق ساختمان‌ها</option>
            <option value="BUSINESS">کیف پول کسب‌وکارها</option>
            <option value="PLATFORM">حساب پلتفرم</option>
          </select>

          <select
            name="ordering"
            defaultValue={ordering || ""}
            className="rounded-xl border border-border-base bg-bg-secondary px-4 py-3 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">مرتب‌سازی پیش‌فرض</option>
            <option value="-balance">بیشترین موجودی</option>
            <option value="balance">کمترین موجودی</option>
          </select>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-600"
          >
            <Filter className="h-4 w-4" />
            اعمال فیلتر
          </button>
        </form>
      </div>

      {/* جدول کیف پول‌ها */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">نوع حساب</th>
                <th className="px-6 py-4 font-medium">شناسه صاحب حساب</th>
                <th className="px-6 py-4 font-medium">موجودی (تومان)</th>
                <th className="px-6 py-4 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.results?.map((wallet: WalletType) => (
                <tr
                  key={wallet.id}
                  className="transition hover:bg-bg-primary/50"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0">
                        <Wallet className="h-4 w-4" />
                      </div>
                      <span className="font-bold text-fg-primary">
                        {getAccountTypeLabel(wallet.account_type)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-fg-secondary font-mono">
                    {wallet.account_type === "USER" &&
                      `کاربر ${wallet.user_id}`}
                    {wallet.account_type === "BUILDING_FUND" &&
                      `ساختمان ${wallet.building_id}`}
                    {wallet.account_type === "BUSINESS" &&
                      `کسب‌وکار ${wallet.business_id}`}
                    {wallet.account_type === "PLATFORM" && `سیستم`}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`font-bold ${wallet.balance > 0 ? "text-emerald-500" : "text-fg-primary"}`}
                    >
                      {wallet.balance.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/dashboard/payments/${wallet.id}`}
                      className="flex w-max items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-fg-secondary transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      جزئیات و تراکنش‌ها
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* صفحه‌بندی */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-fg-secondary">مجموع: {data.count} حساب</p>
        <div className="flex gap-2">
          {data.previous && (
            <Link
              href={`/dashboard/payments?page=${Number(page) - 1}${account_type ? `&account_type=${account_type}` : ""}${ordering ? `&ordering=${ordering}` : ""}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              قبلی
            </Link>
          )}
          {data.next && (
            <Link
              href={`/dashboard/payments?page=${Number(page) + 1}${account_type ? `&account_type=${account_type}` : ""}${ordering ? `&ordering=${ordering}` : ""}`}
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
