// app/dashboard/posts/[id]/reports/page.tsx
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, Flag, User, AlertTriangle } from "lucide-react";
import { baseurl } from "@/app/utils/config";
import DeletePostReportButton from "@/app/components/feed/DeletePostReportButton";
import AddPostReportForm from "@/app/components/feed/AddPostReportForm";
import EditPostReportButton from "@/app/components/feed/EditPostReportButton";

async function getReports(postId: string, page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/feed/post/${postId}/post_report/`);
  if (page) url.searchParams.append("page", page);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return { results: [], count: 0, next: null, previous: null };
  return res.json();
}

export default async function PostReportsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page = "1" } = await searchParams;
  const data = await getReports(id, page);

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
            <Flag className="h-5 w-5 text-rose-500" /> گزارش‌های تخلف (
            {data.count})
          </h1>
          <AddPostReportForm postId={id} />
        </div>

        <div className="space-y-3">
          {data.results?.map((report: any) => (
            <div
              key={report.id}
              className="rounded-xl border border-border-subtle p-4 bg-bg-primary/30"
            >
              <div className="flex items-center justify-between border-b border-border-subtle pb-2 mb-2">
                <div className="flex items-center gap-2 text-sm font-bold text-rose-500">
                  <AlertTriangle className="h-4 w-4" /> {report.title}
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-fg-muted font-mono flex items-center gap-1">
                    <User className="h-3 w-3" /> کاربر {report.user_id}
                  </span>
                  {/* 👈 دکمه ویرایش در کنار دکمه حذف */}
                  <EditPostReportButton
                    postId={id}
                    reportId={report.id}
                    initialTitle={report.title}
                    initialDescription={report.description}
                  />

                  {/* دکمه حذف گزارش ها */}
                  <DeletePostReportButton postId={id} reportId={report.id} />
                </div>
              </div>
              <p className="text-sm text-fg-secondary leading-7">
                {report.description}
              </p>
            </div>
          ))}
          {data.results?.length === 0 && (
            <p className="text-center text-fg-muted py-4">گزارشی وجود ندارد.</p>
          )}
        </div>

        {/* صفحه‌بندی */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-border-subtle">
          <span className="text-sm text-fg-secondary">صفحه {page}</span>
          <div className="flex gap-2">
            {data.previous && (
              <Link
                href={`/dashboard/posts/${id}/reports?page=${Number(page) - 1}`}
                className="rounded-lg border border-border-base px-4 py-2 text-sm hover:bg-brand-500/5"
              >
                قبلی
              </Link>
            )}
            {data.next && (
              <Link
                href={`/dashboard/posts/${id}/reports?page=${Number(page) + 1}`}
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
