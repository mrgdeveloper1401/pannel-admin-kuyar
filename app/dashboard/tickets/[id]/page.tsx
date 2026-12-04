// app/dashboard/tickets/[id]/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
} from "lucide-react";
import { baseurl } from "@/app/utils/config";
import {
  SupportTicketType,
  SupportTicketMessageType,
} from "@/app/types/ticket.type";
import TicketReplyForm from "@/app/components/tickets/TicketReplyForm";

// توابع کمکی وضعیت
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

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;

  const headers = { Authorization: `Bearer ${token}` };

  // دریافت اطلاعات تیکت و پیام‌های آن
  const [ticketRes, messagesRes] = await Promise.all([
    fetch(`${baseurl}/admin/ticket/support_ticket/${id}/`, { headers }),
    fetch(`${baseurl}/admin/ticket/support_ticket/${id}/ticket_message/`, {
      headers,
    }),
  ]);

  if (!ticketRes.ok) {
    return (
      <div className="text-rose-500 text-center mt-10">تیکت یافت نشد.</div>
    );
  }

  const ticket: SupportTicketType = await ticketRes.json();
  // در DRF پیام‌ها با صفحه‌بندی می‌آیند، پس results را می‌گیریم
  const messagesData = messagesRes.ok
    ? await messagesRes.json()
    : { results: [] };
  const messages: SupportTicketMessageType[] = messagesData.results || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        href="/dashboard/tickets"
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به لیست تیکت‌ها
      </Link>

      {/* هدر تیکت */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-xl font-black text-fg-primary">
              {ticket.subject}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-fg-secondary">
              <span>
                شناسه تیکت: <span className="font-mono">{ticket.id}</span>
              </span>
              <span>دسته‌بندی: {ticket.category}</span>
              <span dir="ltr">
                {new Date(ticket.created_at).toLocaleDateString("fa-IR")}
              </span>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm font-medium ${getStatusColor(ticket.status)}`}
          >
            {ticket.status === "OPEN" && <AlertCircle className="h-4 w-4" />}
            {ticket.status === "IN_PROGRESS" && <Clock className="h-4 w-4" />}
            {ticket.status === "RESOLVED" && (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {getStatusLabel(ticket.status)}
          </span>
        </div>
      </div>

      {/* لیست پیام‌ها */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center gap-2 mb-6 text-brand-500">
          <MessageSquare className="h-5 w-5" />
          <h2 className="text-lg font-bold text-fg-primary">
            گفتگو ({messages.length} پیام)
          </h2>
        </div>

        <div className="space-y-4">
          {messages.length > 0 ? (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-border-subtle p-4 bg-bg-primary/30"
              >
                <div className="flex items-center justify-between mb-2 border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-fg-primary">
                    <User className="h-4 w-4 text-brand-500" />
                    {/* اگر کاربر ادمین باشد، می‌توانیم مشخص کنیم. فعلاً فقط آیدی را نشان می‌دهیم */}
                    کاربر شناسه {msg.author_user_id}
                  </div>
                  <span className="text-xs text-fg-muted" dir="ltr">
                    {new Date(msg.created_at).toLocaleString("fa-IR")}
                  </span>
                </div>
                <p className="text-sm text-fg-secondary leading-7 whitespace-pre-wrap">
                  {msg.body}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-fg-muted text-center py-4">
              هنوز پیامی در این تیکت ثبت نشده است.
            </p>
          )}
        </div>
      </div>

      {/* فرم پاسخ‌دهی */}
      <TicketReplyForm token={token!} ticketId={id} />
    </div>
  );
}
