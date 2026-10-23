// app/dashboard/marketplace/[id]/conversations/[convId]/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, MessageSquare, User } from "lucide-react";
import { baseurl } from "@/app/utils/config";
import { MessageType, MessagesResponse } from "@/app/types/marketplace.type";
import DeleteMessageButton from "@/app/components/dashboard/marketplace/DeleteMessageButton";

export default async function ConversationMessagesPage({
  params,
}: {
  params: Promise<{ id: string; convId: string }>;
}) {
  const { id, convId } = await params;
  const token = (await cookies()).get("access_token")?.value;
  const headers = { Authorization: `Bearer ${token}` };

  const res = await fetch(
    `${baseurl}/admin/market_place/local_business/${id}/conversation/${convId}/message/`,
    { headers, cache: "no-store" },
  );

  if (!res.ok)
    return (
      <div className="text-rose-500 text-center mt-10">گفتگو یافت نشد.</div>
    );

  const data: MessagesResponse = await res.json();
  const messages: MessageType[] = data.results || [];

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Link
        href={`/dashboard/marketplace/${id}`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به کسب‌وکار
      </Link>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-border-subtle pb-4">
          <MessageSquare className="h-5 w-5 text-brand-500" />
          <h1 className="text-xl font-black text-fg-primary">
            تاریخچه گفتگو #{convId}
          </h1>
        </div>

        <div className="space-y-4">
          {messages.length > 0 ? (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-border-subtle p-4 bg-bg-primary/30 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-fg-primary">
                    <User className="h-4 w-4 text-brand-500" />
                    کاربر {msg.author_user_id}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-fg-muted" dir="ltr">
                      {new Date(msg.created_at).toLocaleString("fa-IR")}
                    </span>
                    <DeleteMessageButton
                      businessId={id}
                      convId={convId}
                      messageId={msg.id}
                    />
                  </div>
                </div>
                <p className="text-sm text-fg-secondary leading-7 whitespace-pre-wrap">
                  {msg.body}
                </p>
                {msg.quoted_price && (
                  <div className="mt-2 text-xs font-bold text-emerald-500 bg-emerald-500/10 p-2 rounded-lg w-max">
                    پیشنهاد قیمت: {msg.quoted_price.toLocaleString()} تومان
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-fg-muted text-center py-4">
              هیچ پیامی در این گفتگو ثبت نشده است.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
