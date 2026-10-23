// app/dashboard/payments/reports/page.tsx
import Link from "next/link";
import { ArrowRight, Filter, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cookies } from "next/headers";
import { baseurl } from "@/app/utils/config";
import {
  TransactionsResponse,
  TransactionType,
} from "@/app/types/payment.type";

// تابع کمکی برای وضعیت تراکنش
const getStatusColor = (status: string) => {
  switch (status) {
    case "SUCCESS":
      return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    case "INITIATED":
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    case "FAILED":
      return "bg-rose-500/10 text-rose-500 border-rose-500/20";
    case "CANCELED":
      return "bg-fg-muted/10 text-fg-secondary border-border-subtle";
    default:
      return "bg-bg-primary text-fg-secondary border-border-subtle";
  }
};

// تابع دریافت تراکنش‌ها
async function getTransactions(
  status?: string,
  transaction_type?: string,
  direction?: string,
  page?: string,
) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/payment/report_transaction/`);

  if (status) url.searchParams.append("status", status);
  if (transaction_type)
    url.searchParams.append("transaction_type", transaction_type);
  if (direction) url.searchParams.append("direction", direction);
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
    } as TransactionsResponse;
  return res.json() as Promise<TransactionsResponse>;
}

export default async function TransactionReportsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    transaction_type?: string;
    direction?: string;
    page?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const status = resolvedParams.status;
  const transaction_type = resolvedParams.transaction_type;
  const direction = resolvedParams.direction;
  const page = resolvedParams.page || "1";

  const data = await getTransactions(status, transaction_type, direction, page);

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard/payments"
            className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500 mb-2"
          >
            <ArrowRight className="h-4 w-4" /> بازگشت به کیف پول‌ها
          </Link>
          <h1 className="text-2xl font-black text-fg-primary">
            گزارش کل تراکنش‌ها
          </h1>
          <p className="mt-1 text-sm text-fg-secondary">
            مشاهده و فیلتر تمام تراکنش‌های مالی سیستم
          </p>
        </div>
      </div>

      {/* نوار فیلتر */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1 flex flex-wrap gap-2" method="GET">
          <select
            name="status"
            defaultValue={status || ""}
            className="rounded-xl border border-border-base bg-bg-secondary px-4 py-3 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="SUCCESS">موفق</option>
            <option value="INITIATED">شروع شده</option>
            <option value="FAILED">ناموفق</option>
            <option value="CANCELED">لغو شده</option>
          </select>

          <select
            name="direction"
            defaultValue={direction || ""}
            className="rounded-xl border border-border-base bg-bg-secondary px-4 py-3 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">جهت تراکنش</option>
            <option value="CREDIT">واریز (CREDIT)</option>
            <option value="DEBIT">برداشت (DEBIT)</option>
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

      {/* جدول تراکنش‌ها */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">شناسه تراکنش</th>
                <th className="px-6 py-4 font-medium">نوع</th>
                <th className="px-6 py-4 font-medium">مبلغ (تومان)</th>
                <th className="px-6 py-4 font-medium">وضعیت</th>
                <th className="px-6 py-4 font-medium">تاریخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.results?.map((tx: TransactionType) => (
                <tr key={tx.id} className="transition hover:bg-bg-primary/50">
                  <td className="px-6 py-4">
                    <div className="font-bold text-fg-primary font-mono text-xs">
                      #{tx.id}
                    </div>
                    <div className="text-[10px] text-fg-muted font-mono mt-1">
                      {tx.tracking_code || "بدون کد"}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 font-bold text-fg-primary">
                      {tx.direction === "CREDIT" ? (
                        <ArrowDownRight className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-rose-500" />
                      )}
                      {tx.transaction_type || "نامشخص"}
                    </div>
                    <div className="text-xs text-fg-muted mt-1">
                      پرداخت‌کننده: {tx.payer_user}
                    </div>
                  </td>
                  <td
                    className={`px-6 py-4 font-mono font-bold ${tx.direction === "CREDIT" ? "text-emerald-500" : "text-rose-500"}`}
                  >
                    {tx.direction === "CREDIT" ? "+" : "-"}
                    {tx.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusColor(tx.status)}`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-fg-secondary text-xs" dir="ltr">
                    {new Date(tx.created_at).toLocaleString("fa-IR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* صفحه‌بندی */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-fg-secondary">مجموع: {data.count} تراکنش</p>
        <div className="flex gap-2">
          {data.previous && (
            <Link
              href={`/dashboard/payments/reports?page=${Number(page) - 1}${status ? `&status=${status}` : ""}${direction ? `&direction=${direction}` : ""}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              قبلی
            </Link>
          )}
          {data.next && (
            <Link
              href={`/dashboard/payments/reports?page=${Number(page) + 1}${status ? `&status=${status}` : ""}${direction ? `&direction=${direction}` : ""}`}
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
