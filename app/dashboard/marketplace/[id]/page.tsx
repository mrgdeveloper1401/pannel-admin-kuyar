// app/dashboard/marketplace/[id]/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  Store,
  Star,
  MessageSquare,
  ClipboardList,
  ShieldCheck,
} from "lucide-react";
import { baseurl } from "@/app/utils/config";
import {
  BusinessType,
  RequestType,
  ConversationType,
} from "@/app/types/marketplace.type";
import ChangeBusinessStatus from "@/app/components/dashboard/marketplace/ChangeBusinessStatus";

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get("access_token")?.value;
  const headers = { Authorization: `Bearer ${token}` };

  // دریافت اطلاعات کسب‌وکار، درخواست‌ها، چت‌ها و نظرات (نظرات در بک‌اند شما زیرمجموعه درخواست است، اما ما اینجا فقط درخواست‌ها و چت‌ها را نشان می‌دهیم)
  const [businessRes, requestsRes, conversationsRes] = await Promise.all([
    fetch(`${baseurl}/admin/market_place/local_business/${id}/`, {
      headers,
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/market_place/local_business/${id}/request/`, {
      headers,
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/market_place/local_business/${id}/conversation/`, {
      headers,
      cache: "no-store",
    }),
  ]);

  if (!businessRes.ok)
    return (
      <div className="text-rose-500 text-center mt-10">کسب‌وکار یافت نشد.</div>
    );

  const business: BusinessType = await businessRes.json();
  const requestsData = requestsRes.ok
    ? await requestsRes.json()
    : { results: [] };
  const requests: RequestType[] = requestsData.results || [];

  const convsData = conversationsRes.ok
    ? await conversationsRes.json()
    : { results: [] };
  const conversations: ConversationType[] = convsData.results || [];

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/marketplace"
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به لیست کسب‌وکارها
      </Link>

      {/* کارت اصلی کسب‌وکار */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0">
              <Store className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-xl font-black text-fg-primary">
                {business.title}
              </h1>
              <p className="text-sm text-fg-secondary mt-1">
                مالک: کاربر {business.owner_user_id}
              </p>
            </div>
          </div>
          <div>
            <ChangeBusinessStatus
              businessId={business.id}
              currentStatus={business.status}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-bold text-fg-primary mb-2">توضیحات</h3>
            <p className="text-sm text-fg-secondary leading-7">
              {business.description}
            </p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Star className="h-4 w-4 text-amber-500" />
              <span className="text-fg-secondary">امتیاز:</span>
              <span className="font-bold text-fg-primary">
                {business.rating_avg} ({business.rating_count} نظر)
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <ShieldCheck
                className={`h-4 w-4 ${business.is_top_neighborhood ? "text-emerald-500" : "text-fg-muted"}`}
              />
              <span className="text-fg-secondary">برترین محله:</span>
              <span className="font-bold text-fg-primary">
                {business.is_top_neighborhood ? "بله" : "خیر"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* بخش درخواست‌ها و چت‌ها */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* درخواست‌ها */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center gap-2 mb-4 text-brand-500">
            <ClipboardList className="h-5 w-5" />
            <h2 className="text-lg font-bold text-fg-primary">
              درخواست‌های خدمات ({requests.length})
            </h2>
          </div>
          <div className="space-y-3">
            {requests.length > 0 ? (
              requests.map((req) => (
                /* 👈 اینجا از Link استفاده می‌کنیم و div قبلی را حذف کرده‌ایم */
                <Link
                  key={req.id}
                  href={`/dashboard/marketplace/${id}/requests/${req.id}`}
                  className="block border border-border-subtle p-3 rounded-xl bg-bg-primary/50 hover:border-brand-500/30 transition"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-fg-primary">
                      درخواست #{req.id}
                    </span>
                    <span className="text-xs text-fg-secondary bg-bg-secondary border border-border-subtle px-2 py-0.5 rounded-md">
                      {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-fg-secondary line-clamp-1">
                    {req.description}
                  </p>
                </Link>
              ))
            ) : (
              <p className="text-sm text-fg-muted">درخواستی ثبت نشده است.</p>
            )}
          </div>
        </div>

        {/* چت‌ها */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center gap-2 mb-4 text-brand-500">
            <MessageSquare className="h-5 w-5" />
            <h2 className="text-lg font-bold text-fg-primary">
              گفتگوها ({conversations.length})
            </h2>
          </div>
          <div className="space-y-3">
            {conversations.length > 0 ? (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  className="flex items-center justify-between border border-border-subtle p-3 rounded-xl bg-bg-primary/50"
                >
                  <div>
                    <p className="text-sm font-bold text-fg-primary">
                      گفتگو #{conv.id}
                    </p>
                    <p className="text-xs text-fg-secondary">
                      ساکن: {conv.resident_user_id}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/marketplace/${id}/conversations/${conv.id}`}
                    className="text-xs text-brand-500 hover:underline"
                  >
                    مشاهده پیام‌ها
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-sm text-fg-muted">گفتگویی وجود ندارد.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
