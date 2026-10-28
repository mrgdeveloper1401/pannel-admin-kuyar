// app/dashboard/posts/[id]/comments/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, MessageSquare, User } from "lucide-react";
import { baseurl } from "@/app/utils/config";
import DeleteCommentButton from "@/app/components/feed/DeleteCommentButton";
import AddCommentForm from "@/app/components/feed/AddCommentForm";
import EditCommentButton from "@/app/components/feed/EditCommentButton";

async function getComments(postId: string, page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/feed/post/${postId}/comments/`);
  if (page) url.searchParams.append("page", page);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return { results: [], count: 0, next: null, previous: null };
  return res.json();
}

export default async function PostCommentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page = "1" } = await searchParams;
  const data = await getComments(id, page);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        href={`/dashboard/posts/${id}`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به پست
      </Link>

      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        {/* 👈 دکمه افزودن کامنت در کنار عنوان */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-black text-fg-primary flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-brand-500" /> کامنت‌ها (
            {data.count})
          </h1>
          <AddCommentForm postId={id} />
        </div>

        <div className="space-y-4">
          {data.results?.map((comment: any) => (
            <div
              key={comment.id}
              className="rounded-xl border border-border-subtle p-4 bg-bg-primary/30"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2 text-sm font-bold text-fg-primary">
                  <User className="h-4 w-4 text-brand-500" /> کاربر{" "}
                  {comment.author_user_id}
                  <span className="text-xs text-fg-muted font-normal mr-2">
                    {new Date(comment.created_at).toLocaleString("fa-IR")}
                  </span>
                  {/* 👈 نمایش وضعیت فعال/غیرفعال */}
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${
                      comment.is_active
                        ? "bg-emerald-500/10 text-emerald-500"
                        : "bg-rose-500/10 text-rose-500"
                    }`}
                  >
                    {comment.is_active ? "فعال" : "غیرفعال"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {/* 👈 دکمه ویرایش در کنار دکمه حذف */}
                  <EditCommentButton
                    postId={id}
                    commentId={comment.id}
                    initialContent={comment.content}
                    initialIsActive={comment.is_active}
                  />
                  <DeleteCommentButton postId={id} commentId={comment.id} />
                </div>
              </div>
              <p className="text-sm text-fg-secondary leading-7">
                {comment.content}
              </p>
            </div>
          ))}
          {data.results?.length === 0 && (
            <p className="text-center text-fg-muted py-4">کامنتی وجود ندارد.</p>
          )}
        </div>

        {/* صفحه‌بندی */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-border-subtle">
          <span className="text-sm text-fg-secondary">صفحه {page}</span>
          <div className="flex gap-2">
            {data.previous && (
              <Link
                href={`/dashboard/posts/${id}/comments?page=${Number(page) - 1}`}
                className="rounded-lg border border-border-base px-4 py-2 text-sm hover:bg-brand-500/5"
              >
                قبلی
              </Link>
            )}
            {data.next && (
              <Link
                href={`/dashboard/posts/${id}/comments?page=${Number(page) + 1}`}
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
