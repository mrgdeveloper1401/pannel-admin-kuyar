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
import {
  PostType,
  CommentType,
  ReactionType,
  PostReportType,
} from "@/app/types/feed.type";
import DeleteCommentButton from "@/app/components/feed/DeleteCommentButton";
import AddReactionForm from "@/app/components/feed/AddReactionForm";
import DeleteReactionButton from "@/app/components/feed/DeleteReactionButton";
import DeletePostReportButton from "@/app/components/feed/DeletePostReportButton";
import AddPostReportForm from "@/app/components/feed/AddPostReportForm";

// تابع کمکی برای نمایش آیکون و متن ری‌اکشن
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

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const postId = String(resolvedParams.id);
  const token = (await cookies()).get("access_token")?.value;
  const headers = { Authorization: `Bearer ${token}` };

  // 👈 اضافه کردن درخواست ری‌اکشن‌ها
  const [postRes, commentsRes, reactionsRes, reportsRes] = await Promise.all([
    fetch(`${baseurl}/admin/feed/post/${postId}/`, {
      headers,
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/feed/post/${postId}/comments/`, {
      headers,
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/feed/post/${postId}/reaction/`, {
      headers,
      cache: "no-store",
    }),
    fetch(`${baseurl}/admin/feed/post/${postId}/post_report/`, {
      headers,
      cache: "no-store",
    }),
  ]);

  if (!postRes.ok)
    return <div className="text-rose-500 text-center mt-10">پست یافت نشد.</div>;

  const post: PostType = await postRes.json();
  const commentsData = commentsRes.ok
    ? await commentsRes.json()
    : { results: [] };
  const comments: CommentType[] = commentsData.results || [];

  const reactionsData = reactionsRes.ok
    ? await reactionsRes.json()
    : { results: [] };
  const reactions: ReactionType[] = reactionsData.results || [];

  const reportsData = reportsRes.ok ? await reportsRes.json() : { results: [] };
  const reports: PostReportType[] = reportsData.results || [];
  
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        href="/dashboard/posts"
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به لیست پست‌ها
      </Link>

      {/* کارت اصلی پست (بدون تغییر) */}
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
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
              post.scope === "BUILDING"
                ? "bg-blue-500/10 text-blue-500"
                : "bg-emerald-500/10 text-emerald-500"
            }`}
          >
            {post.scope === "BUILDING" ? "فقط ساختمان" : "اهالی محله"}
          </span>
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

      {/* 👈 بخش جدید: ری‌اکشن‌ها */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-fg-primary">
            ری‌اکشن‌ها ({reactions.length})
          </h2>
          {/* دکمه افزودن ری‌اکشن جدید */}
          <AddReactionForm postId={postId} token={token!} />
        </div>

        {reactions.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {reactions.map((reaction) => {
              const info = getReactionInfo(reaction.reaction_type);
              const Icon = info.icon;
              return (
                <div
                  key={reaction.id}
                  className="flex items-center justify-between p-3 border border-border-subtle rounded-xl bg-bg-primary/50"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-8 w-8 rounded-lg flex items-center justify-center ${info.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-fg-primary">
                        {info.label}
                      </p>
                      <p className="text-xs text-fg-muted font-mono">
                        کاربر {reaction.user_id}
                      </p>
                    </div>
                  </div>
                  <DeleteReactionButton
                    postId={postId}
                    reactionId={reaction.id}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-fg-muted text-center py-4">
            هیچ ری‌اکشنی ثبت نشده است.
          </p>
        )}
      </div>

      {/* لیست کامنت‌ها (بدون تغییر) */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center gap-2 mb-6 text-brand-500">
          <MessageSquare className="h-5 w-5" />
          <h2 className="text-lg font-bold text-fg-primary">
            کامنت‌ها ({comments.length})
          </h2>
        </div>

        <div className="space-y-4">
          {comments.length > 0 ? (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-xl border border-border-subtle p-4 bg-bg-primary/30"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="h-4 w-4 text-brand-500" />
                    <span className="text-sm font-bold text-fg-primary">
                      کاربر {comment.author_user_id}
                    </span>
                    <span className="text-xs text-fg-muted" dir="ltr">
                      {new Date(comment.created_at).toLocaleString("fa-IR")}
                    </span>
                  </div>
                  <DeleteCommentButton postId={postId} commentId={comment.id} />
                </div>
                <p className="text-sm text-fg-secondary leading-7 whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-fg-muted text-center py-4">
              هیچ کامنتی ثبت نشده است.
            </p>
          )}
        </div>
      </div>

      {/* 👈 ۳. بخش جدید: گزارش‌های تخلف (Post Reports) */}
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-brand-500">
            <Flag className="h-5 w-5" />
            <h2 className="text-lg font-bold text-fg-primary">
              گزارش‌های تخلف ({reports.length})
            </h2>
          </div>
          {/* 👈 دکمه افزودن گزارش */}
          <AddPostReportForm postId={postId} />
          
        </div>

        {reports.length > 0 ? (
          <div className="space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="rounded-xl border border-border-subtle p-4 bg-bg-primary/30 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-rose-500">
                    <AlertTriangle className="h-4 w-4" />
                    {report.title}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-fg-muted font-mono">
                      کاربر {report.user_id}
                    </span>
                    <span className="text-xs text-fg-muted" dir="ltr">
                      {new Date(report.created_at).toLocaleString("fa-IR")}
                    </span>
                    <DeletePostReportButton
                      postId={postId}
                      reportId={report.id}
                    />
                  </div>
                </div>
                <p className="text-sm text-fg-secondary leading-7 whitespace-pre-wrap">
                  {report.description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-fg-muted text-center py-4">
            هیچ گزارشی برای این پست ثبت نشده است.
          </p>
        )}
      </div>
    </div>
  );
}
