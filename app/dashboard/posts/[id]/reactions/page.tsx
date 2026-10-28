// app/dashboard/posts/[id]/reactions/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  ThumbsUp,
  User,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { baseurl } from "@/app/utils/config";
import DeleteReactionButton from "@/app/components/feed/DeleteReactionButton";
import AddReactionForm from "@/app/components/feed/AddReactionForm";

// 👈 تابع کمکی برای تبدیل تایپ به متن و آیکون فارسی
const getReactionInfo = (type: string) => {
  switch (type) {
    case "LIKE":
      return {
        icon: ThumbsUp,
        label: "لایک",
        color: "text-blue-500 bg-blue-500/10",
      };
    case "CLAP":
      return {
        icon: Sparkles,
        label: "تشویق",
        color: "text-emerald-500 bg-emerald-500/10",
      };
    case "WARN":
      return {
        icon: AlertTriangle,
        label: "هشدار",
        color: "text-amber-500 bg-amber-500/10",
      };
    default:
      return {
        icon: ThumbsUp,
        label: type,
        color: "text-fg-primary bg-fg-primary/10",
      };
  }
};

async function getReactions(postId: string, page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/feed/post/${postId}/reaction/`);
  if (page) url.searchParams.append("page", page);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return { results: [], count: 0, next: null, previous: null };
  return res.json();
}

export default async function PostReactionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page = "1" } = await searchParams;
  const data = await getReactions(id, page);
  const token = (await cookies()).get("access_token")?.value;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        href={`/dashboard/posts/${id}`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به پست
      </Link>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-black text-fg-primary flex items-center gap-2">
            <ThumbsUp className="h-5 w-5 text-brand-500" /> ری‌اکشن‌ها (
            {data.count})
          </h1>
          <AddReactionForm postId={id} token={token!} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {data.results?.map((reaction: any) => {
            const info = getReactionInfo(reaction.reaction_type); // 👈 گرفتن اطلاعات
            const Icon = info.icon; // 👈 تعیین آیکون

            return (
              <div
                key={reaction.id}
                className="flex items-center justify-between p-3 border border-border-subtle rounded-xl bg-bg-primary/50"
              >
                <div className="flex items-center gap-3">
                  {/* 👈 آیکون با رنگ اختصاصی خودش */}
                  <div
                    className={`h-8 w-8 rounded-lg flex items-center justify-center ${info.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    {/* 👈 نمایش متن فارسی */}
                    <p className="text-sm font-bold text-fg-primary">
                      {info.label}
                    </p>
                    <p className="text-xs text-fg-muted font-mono flex items-center gap-1">
                      <User className="h-3 w-3" /> {reaction.user_id}
                    </p>
                  </div>
                </div>
                <DeleteReactionButton postId={id} reactionId={reaction.id} />
              </div>
            );
          })}
          {data.results?.length === 0 && (
            <p className="col-span-2 text-center text-fg-muted py-4">
              ری‌اکشنی وجود ندارد.
            </p>
          )}
        </div>

        {/* صفحه‌بندی */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-border-subtle">
          <span className="text-sm text-fg-secondary">صفحه {page}</span>
          <div className="flex gap-2">
            {data.previous && (
              <Link
                href={`/dashboard/posts/${id}/reactions?page=${Number(page) - 1}`}
                className="rounded-lg border border-border-base px-4 py-2 text-sm hover:bg-brand-500/5"
              >
                قبلی
              </Link>
            )}
            {data.next && (
              <Link
                href={`/dashboard/posts/${id}/reactions?page=${Number(page) + 1}`}
                className="rounded-lg border border-border-base px-4 py-2 text-sm hover:bg-brand-500/5"
              >
                بعدی
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
