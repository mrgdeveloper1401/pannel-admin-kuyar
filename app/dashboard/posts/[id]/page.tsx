// app/dashboard/posts/[id]/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  MessageSquare,
  User,
  Calendar,
  ThumbsUp,
  Sparkles,
  AlertTriangle,
  Flag,
} from "lucide-react";
import { baseurl } from "@/app/utils/config";
import { PostType } from "@/app/types/feed.type";
import EditPostForm from "@/app/components/feed/EditPostForm";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const postId = String(resolvedParams.id);
  const token = (await cookies()).get("access_token")?.value;
  const headers = { Authorization: `Bearer ${token}` };

  const res = await fetch(`${baseurl}/admin/feed/post/${postId}/`, {
    headers,
    cache: "no-store",
  });

  if (!res.ok)
    return <div className="text-rose-500 text-center mt-10">پست یافت نشد.</div>;

  const post: PostType = await res.json();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        href="/dashboard/posts"
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به لیست پست‌ها
      </Link>

      {/* کارت اصلی پست */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center justify-between mb-4 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-fg-primary">
                کاربر {post.author_user_id}
              </p>
              <div className="flex items-center gap-2 text-xs text-fg-muted mt-1">
                <Calendar className="h-3 w-3" />
                <span dir="ltr">
                  {new Date(post.created_at).toLocaleString("fa-IR")}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                post.scope === "BUILDING"
                  ? "bg-blue-500/10 text-blue-500"
                  : "bg-emerald-500/10 text-emerald-500"
              }`}
            >
              {post.scope === "BUILDING" ? "فقط ساختمان" : "اهالی محله"}
            </span>
            <EditPostForm post={post} />
          </div>
        </div>

        <p className="text-fg-primary leading-8 whitespace-pre-wrap">
          {post.content}
        </p>

        {post.images && post.images.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3">
            {post.images.map((img, idx) => (
              <div
                key={idx}
                className="relative aspect-video overflow-hidden rounded-xl border border-border-subtle bg-bg-primary"
              >
                <img
                  src={img}
                  alt={`تصویر ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 👈 منوی مدیریت زیرمجموعه‌ها */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* ری‌اکشن‌ها */}
        <Link
          href={`/dashboard/posts/${postId}/reactions`}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border-subtle bg-bg-secondary p-6 transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
        >
          <ThumbsUp className="h-8 w-8 text-brand-500" />
          <h3 className="text-lg font-bold text-fg-primary">ری‌اکشن‌ها</h3>
          <p className="text-sm text-fg-secondary text-center">مدیریت لایک، تشویق و هشدارها</p>
        </Link>

        {/* کامنت‌ها */}
        <Link
          href={`/dashboard/posts/${postId}/comments`}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border-subtle bg-bg-secondary p-6 transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
        >
          <MessageSquare className="h-8 w-8 text-brand-500" />
          <h3 className="text-lg font-bold text-fg-primary">کامنت‌ها</h3>
          <p className="text-sm text-fg-secondary text-center">مشاهده و پاسخ به نظرات کاربران</p>
        </Link>

        {/* گزارش‌ها */}
        <Link
          href={`/dashboard/posts/${postId}/reports`}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border-subtle bg-bg-secondary p-6 transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
        >
          <Flag className="h-8 w-8 text-rose-500" />
          <h3 className="text-lg font-bold text-fg-primary">گزارش‌های تخلف</h3>
          <p className="text-sm text-fg-secondary text-center">بررسی گزارش‌های ثبت‌شده برای پست</p>
        </Link>
      </div>
    </div>
  );
}