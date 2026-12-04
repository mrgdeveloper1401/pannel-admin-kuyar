// app/dashboard/buildings/[id]/conversations/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, MessageSquare, Plus, Clock, Calendar } from "lucide-react";
import { baseurl } from "@/app/utils/config";

interface ConversationType {
  id: number;
  title: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  building_id: number;
}

interface ConversationsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: ConversationType[];
}

async function getConversations(
  buildingId: string,
  page: string,
  token: string,
): Promise<ConversationsResponse> {
  const url = new URL(`${baseurl}/admin/chat/conversation/`);
  url.searchParams.append("building_id", buildingId);
  url.searchParams.append("page", page);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) return { count: 0, next: null, previous: null, results: [] };
  return res.json();
}

export default async function BuildingConversationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page = "1" } = await searchParams;
  const token = (await cookies()).get("access_token")?.value;

  const data = await getConversations(id, page, token!);

  return (
    <div className="space-y-6">
      {/* هدر */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href={`/dashboard/buildings/${id}`}
            className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
          >
            <ArrowRight className="h-4 w-4" /> بازگشت به ساختمان
          </Link>
          <h1 className="mt-2 text-2xl font-black text-fg-primary flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-brand-500" />
            مکالمات ساختمان
          </h1>
          <p className="mt-1 text-sm text-fg-secondary">
            مجموع {data.count} مکالمه
          </p>
        </div>
        <Link
          href={`/dashboard/buildings/${id}/conversations/create`}
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
        >
          <Plus className="h-4 w-4" />
          ایجاد مکالمه
        </Link>
      </div>

      {/* لیست */}
      {data.results.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.results.map((conv) => (
            <Link
              key={conv.id}
              href={`/dashboard/buildings/${id}/conversations/${conv.id}`}
              className="group rounded-2xl border border-border-subtle bg-bg-secondary p-5 transition hover:border-brand-500/30 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-fg-primary group-hover:text-brand-500 line-clamp-2">
                  {conv.title}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                    conv.is_active
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-rose-500/10 text-rose-500"
                  }`}
                >
                  {conv.is_active ? "فعال" : "غیرفعال"}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4 text-xs text-fg-muted">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(conv.created_at).toLocaleDateString("fa-IR")}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(conv.updated_at).toLocaleTimeString("fa-IR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-12 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-fg-muted" />
          <p className="mt-3 text-sm text-fg-muted">
            هنوز مکالمه‌ای برای این ساختمان ایجاد نشده است.
          </p>
        </div>
      )}

      {/* pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-fg-secondary">مجموع: {data.count} مکالمه</p>
        <div className="flex gap-2">
          {data.previous && (
            <Link
              href={`/dashboard/buildings/${id}/conversations?page=${Number(page) - 1}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              قبلی
            </Link>
          )}
          {data.next && (
            <Link
              href={`/dashboard/buildings/${id}/conversations?page=${Number(page) + 1}`}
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
