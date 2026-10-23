// app/dashboard/payments/[id]/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, Wallet, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { baseurl } from "@/app/utils/config";
import {
  WalletType,
  TransactionType,
  TransactionsResponse,
} from "@/app/types/payment.type";
import EditWalletBalance from "@/app/components/dashboard/payments/EditWalletBalance";

// تابع کمکی برای وضعیت تراکنش
const getStatusColor = (status: string) => {
  switch (status) {
    case "SUCCESS":
      return "bg-emerald-500/10 text-emerald-500";
    case "INITIATED":
      return "bg-blue-500/10 text-blue-500";
    case "FAILED":
      return "bg-rose-500/10 text-rose-500";
    case "CANCELED":
      return "bg-fg-muted/10 text-fg-secondary";
    default:
      return "bg-bg-primary text-fg-secondary";
  }
};

export default async function WalletDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;
  const headers = { Authorization: `Bearer ${token}` };

  // دریافت اطلاعات کیف پول و تراکنش‌ها
  const [walletRes, txRes] = await Promise.all([
    fetch(`${baseurl}/admin/payment/user_wallet/${id}/`, {
      headers,
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/payment/user_wallet/${id}/transaction/`, {
      headers,
      cache: "no-store",
    }),
  ]);

  if (!walletRes.ok)
    return (
      <div className="text-rose-500 text-center mt-10">کیف پول یافت نشد.</div>
    );

  const wallet: WalletType = await walletRes.json();
  const txData: TransactionsResponse = txRes.ok
    ? await txRes.json()
    : { results: [], count: 0 };
  const transactions = txData.results || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Link
        href="/dashboard/payments"
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به لیست کیف پول‌ها
      </Link>

      {/* کارت اطلاعات کیف پول */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0">
            <Wallet className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              کیف پول #{wallet.id}
            </h1>
            <p className="text-sm text-fg-secondary mt-1">
              نوع: {wallet.account_type} | شناسه صاحب:{" "}
              {wallet.user_id ||
                wallet.building_id ||
                wallet.business_id ||
                "سیستم"}
            </p>
          </div>
        </div>
        <div>
          <EditWalletBalance
            walletId={wallet.id}
            currentBalance={wallet.balance}
          />
        </div>
      </div>

      {/* جدول تراکنش‌ها */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <h2 className="text-lg font-bold text-fg-primary mb-6">
          تاریخچه تراکنش‌ها ({txData.count})
        </h2>

        {transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
                <tr>
                  <th className="px-4 py-3 font-medium">نوع</th>
                  <th className="px-4 py-3 font-medium">مبلغ (تومان)</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">کد پیگیری</th>
                  <th className="px-4 py-3 font-medium">تاریخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="transition hover:bg-bg-primary/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 font-bold text-fg-primary">
                        {tx.direction === "CREDIT" ? (
                          <ArrowDownRight className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4 text-rose-500" />
                        )}
                        {tx.transaction_type || "نامشخص"}
                      </div>
                    </td>
                    <td
                      className={`px-4 py-3 font-mono font-bold ${tx.direction === "CREDIT" ? "text-emerald-500" : "text-rose-500"}`}
                    >
                      {tx.direction === "CREDIT" ? "+" : "-"}
                      {tx.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(tx.status)}`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-fg-secondary text-xs font-mono">
                      {tx.tracking_code || "-"}
                    </td>
                    <td
                      className="px-4 py-3 text-fg-secondary text-xs"
                      dir="ltr"
                    >
                      {new Date(tx.created_at).toLocaleDateString("fa-IR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-fg-muted">
            هیچ تراکنشی برای این کیف پول ثبت نشده است.
          </p>
        )}
      </div>
    </div>
  );
}
