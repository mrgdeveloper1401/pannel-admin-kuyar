// app/dashboard/marketplace/[id]/requests/[reqId]/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, ClipboardList, Clock, Star, User } from "lucide-react";
import { baseurl } from "@/app/utils/config";
import {
  RequestType,
  ScheduleProposalType,
  ReviewType,
} from "@/app/types/marketplace.type";
import ChangeRequestStatus from "@/app/components/dashboard/marketplace/ChangeRequestStatus";

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string; reqId: string }>;
}) {
  const { id, reqId } = await params;
  const token = (await cookies()).get("access_token")?.value;
  const headers = { Authorization: `Bearer ${token}` };

  // درخواست‌ها و زمان‌بندی‌ها را می‌گیریم
  const [requestRes, proposalsRes, reviewsRes] = await Promise.all([
    fetch(
      `${baseurl}/admin/market_place/local_business/${id}/request/${reqId}/`,
      { headers, cache: "no-store" },
    ),
    fetch(
      `${baseurl}/admin/market_place/local_business/${id}/request/${reqId}/proposal/`,
      { headers, cache: "no-store" },
    ),
    fetch(
      `${baseurl}/admin/market_place/local_business/${id}/request/${reqId}/review/`,
      { headers, cache: "no-store" },
    ),
  ]);

  if (!requestRes.ok)
    return (
      <div className="text-rose-500 text-center mt-10">درخواست یافت نشد.</div>
    );

  const request: RequestType = await requestRes.json();

  const proposalsData = proposalsRes.ok
    ? await proposalsRes.json()
    : { results: [] };
  const proposals: ScheduleProposalType[] = proposalsData.results || [];

  const reviewsData = reviewsRes.ok ? await reviewsRes.json() : { results: [] };
  const reviews: ReviewType[] = reviewsData.results || [];

  return (
    <div className="space-y-6">
      <Link
        href={`/dashboard/marketplace/${id}`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به کسب‌وکار
      </Link>

      {/* کارت اصلی درخواست */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <ClipboardList className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-fg-primary">
                درخواست #{request.id}
              </h1>
              <p className="text-sm text-fg-secondary mt-1">
                متقاضی: کاربر {request.requester_user_id}
              </p>
            </div>
          </div>
          <div>
            <ChangeRequestStatus
              businessId={id}
              requestId={reqId}
              currentStatus={request.status}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-bold text-fg-primary mb-2">
              توضیحات درخواست
            </h3>
            <p className="text-sm text-fg-secondary leading-7 bg-bg-primary/50 p-4 rounded-xl">
              {request.description}
            </p>
          </div>
          {request.agreed_price && (
            <div className="flex items-center justify-between text-sm border-t border-border-subtle pt-3">
              <span className="text-fg-secondary">قیمت توافق شده:</span>
              <span className="font-bold text-emerald-500">
                {request.agreed_price.toLocaleString()} تومان
              </span>
            </div>
          )}
          {request.rejected_reason && (
            <div className="flex items-center justify-between text-sm border-t border-border-subtle pt-3">
              <span className="text-fg-secondary">دلیل رد درخواست:</span>
              <span className="font-bold text-rose-500">
                {request.rejected_reason}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* پیشنهادهای زمان‌بندی */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center gap-2 mb-4 text-brand-500">
            <Clock className="h-5 w-5" />
            <h2 className="text-lg font-bold text-fg-primary">
              زمان‌بندی‌ها ({proposals.length})
            </h2>
          </div>
          <div className="space-y-3">
            {proposals.length > 0 ? (
              proposals.map((prop) => (
                <div
                  key={prop.id}
                  className="border border-border-subtle p-3 rounded-xl bg-bg-primary/50"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-fg-primary">
                      {prop.kind === "INITIAL" ? "زمان اولیه" : "درخواست تغییر"}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-md ${prop.status === "ACCEPTED" ? "bg-emerald-500/10 text-emerald-500" : prop.status === "REJECTED" ? "bg-rose-500/10 text-rose-500" : "bg-amber-500/10 text-amber-500"}`}
                    >
                      {prop.status}
                    </span>
                  </div>
                  <p className="text-xs text-fg-secondary" dir="ltr">
                    {new Date(prop.starts_at).toLocaleString("fa-IR")} -{" "}
                    {new Date(prop.ends_at).toLocaleString("fa-IR")}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-fg-muted">زمان‌بندی ثبت نشده است.</p>
            )}
          </div>
        </div>

        {/* نظرات */}
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
          <div className="flex items-center gap-2 mb-4 text-brand-500">
            <Star className="h-5 w-5" />
            <h2 className="text-lg font-bold text-fg-primary">
              نظرات ({reviews.length})
            </h2>
          </div>
          <div className="space-y-3">
            {reviews.length > 0 ? (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="border border-border-subtle p-3 rounded-xl bg-bg-primary/50"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-fg-primary">
                      کاربر {rev.reviewer_user_id}
                    </span>
                    <div className="flex items-center text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-500" />
                      <span className="text-xs font-bold mr-1">
                        {rev.rating}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-fg-secondary">
                    {rev.comment || "بدون متن"}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-fg-muted">نظری ثبت نشده است.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
