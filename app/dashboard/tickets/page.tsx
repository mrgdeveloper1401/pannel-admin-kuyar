// app/dashboard/tickets/page.tsx
import Link from "next/link";
import { Search, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { cookies } from "next/headers";
import { baseurl } from "@/app/utils/config";
import {
  SupportTicketType,
  SupportTicketsResponse,
} from "@/app/types/ticket.type";
import TicketActions from "@/app/components/dashboard/buildings/TicketActions";
import CreateTicketButton from "@/app/components/dashboard/ticket/CreateTicketButton";

// تابع کمکی برای رنگ وضعیت‌ها
const getStatusColor = (status: string) => {
  switch (status) {
    case "OPEN":
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    case "IN_PROGRESS":
      return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    case "RESOLVED":
      return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    case "CLOSED":
      return "bg-fg-muted/10 text-fg-secondary border-border-subtle";
    default:
      return "bg-bg-primary text-fg-secondary border-border-subtle";
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case "OPEN":
      return "باز";
    case "IN_PROGRESS":
      return "در حال بررسی";
    case "RESOLVED":
      return "حل شده";
    case "CLOSED":
      return "بسته شده";
    default:
      return status;
  }
};

async function getTickets(search?: string, status?: string, page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/ticket/support_ticket/`);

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
    } as SupportTicketsResponse;
  return res.json() as Promise<SupportTicketsResponse>;
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const token = (await cookies()).get("access_token")?.value;
  const resolvedParams = await searchParams;
  const search = resolvedParams.search;
  const status = resolvedParams.status;
  const page = resolvedParams.page || "1";

  const data = await getTickets(search, status, page);

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-fg-primary">
            تیکت‌های پشتیبانی
          </h1>
          <p className="mt-1 text-sm text-fg-secondary">
            مدیریت و پاسخگویی به درخواست‌های کاربران
          </p>
        </div>
        <CreateTicketButton token={token!} />
      </div>

      {/* نوار جستجو و فیلتر */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1 flex gap-2" method="GET">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-fg-muted" />
            <input
              name="search"
              defaultValue={search}
              placeholder="جستجو بر اساس موضوع..."
              className="w-full rounded-xl border border-border-base bg-bg-secondary py-3 pr-10 pl-4 text-sm text-fg-primary placeholder:text-fg-muted outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          {/* فیلتر وضعیت */}
          <select
            name="status"
            defaultValue={status || ""}
            className="rounded-xl border border-border-base bg-bg-secondary px-4 py-3 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="OPEN">باز</option>
            <option value="IN_PROGRESS">در حال بررسی</option>
            <option value="RESOLVED">حل شده</option>
            <option value="CLOSED">بسته شده</option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-600"
          >
            اعمال فیلتر
          </button>
        </form>
      </div>

      {/* جدول تیکت‌ها */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">موضوع تیکت</th>
                <th className="px-6 py-4 font-medium">دسته‌بندی</th>
                <th className="px-6 py-4 font-medium">وضعیت</th>
                <th className="px-6 py-4 font-medium">تاریخ ثبت</th>
                <th className="px-6 py-4 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.results?.map((ticket: SupportTicketType) => (
                <tr
                  key={ticket.id}
                  className="transition hover:bg-bg-primary/50"
                >
                  <td className="px-6 py-4">
                    <div className="font-bold text-fg-primary">
                      {ticket.subject}
                    </div>
                    <div className="text-xs text-fg-muted">
                      شناسه: {ticket.id}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-fg-secondary">
                    {ticket.category}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusColor(ticket.status)}`}
                    >
                      {ticket.status === "OPEN" && (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {ticket.status === "IN_PROGRESS" && (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {ticket.status === "RESOLVED" && (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {getStatusLabel(ticket.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-fg-secondary text-xs" dir="ltr">
                    {new Date(ticket.created_at).toLocaleDateString("fa-IR")}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {/* <Link
                        href={`/dashboard/tickets/${ticket.id}`}
                        className="flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-fg-secondary transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        مشاهده و پاسخ
                      </Link> */}
                      <TicketActions ticket={ticket} token={token!} />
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
        <p className="text-sm text-fg-secondary">مجموع: {data.count} تیکت</p>
        <div className="flex gap-2">
          {data.previous && (
            <Link
              href={`/dashboard/tickets?page=${Number(page) - 1}${status ? `&status=${status}` : ""}${search ? `&search=${search}` : ""}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              قبلی
            </Link>
          )}
          {data.next && (
            <Link
              href={`/dashboard/tickets?page=${Number(page) + 1}${status ? `&status=${status}` : ""}${search ? `&search=${search}` : ""}`}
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
