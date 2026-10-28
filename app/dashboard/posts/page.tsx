// app/dashboard/posts/page.tsx
import Link from "next/link";
import { Eye, Filter } from "lucide-react";
import { cookies } from "next/headers";
import { baseurl } from "@/app/utils/config";
import { PostType, PostsResponse } from "@/app/types/feed.type";

async function getPosts(scope?: string, page?: string) {
  const token = (await cookies()).get("access_token")?.value;
  const url = new URL(`${baseurl}/admin/feed/post/`);

  if (scope) url.searchParams.append("scope", scope);
  if (page) url.searchParams.append("page", page);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok)
    return {
      count: 0,
      next: null,
      previous: null,
      results: [],
    } as PostsResponse;
  return res.json() as Promise<PostsResponse>;
}

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string; page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const scope = resolvedParams.scope;
  const page = resolvedParams.page || "1";

  const data = await getPosts(scope, page);

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-fg-primary">مدیریت پست‌ها</h1>
          <p className="mt-1 text-sm text-fg-secondary">
            مشاهده و مدیریت پست‌های منتشر شده در فید
          </p>
        </div>
      </div>

      {/* نوار فیلتر */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1 flex gap-2" method="GET">
          <select
            name="scope"
            defaultValue={scope || ""}
            className="rounded-xl border border-border-base bg-bg-secondary px-4 py-3 text-sm text-fg-primary outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">همه پست‌ها</option>
            <option value="BUILDING">فقط ساختمان</option>
            <option value="NEIGHBORHOOD">اهالی محله</option>
          </select>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-600"
          >
            <Filter className="h-4 w-4" />
            اعمال فیلتر
          </button>
        </form>
      </div>

      {/* جدول پست‌ها */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border-subtle bg-bg-primary/50 text-xs text-fg-secondary">
              <tr>
                <th className="px-6 py-4 font-medium">متن پست</th>
                <th className="px-6 py-4 font-medium">نویسنده</th>
                <th className="px-6 py-4 font-medium">محدوده</th>
                <th className="px-6 py-4 font-medium">تاریخ</th>
                <th className="px-6 py-4 font-medium">عملیات</th>
                <th className="px-6 py-4 font-medium">نمایش پست</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {data.results?.map((post: PostType) => (
                <tr key={post.id} className="transition hover:bg-bg-primary/50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-fg-primary line-clamp-1 max-w-xs">
                      {post.content}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-fg-secondary font-mono">
                    کاربر {post.author_user_id}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                        post.scope === "BUILDING"
                          ? "bg-blue-500/10 text-blue-500"
                          : "bg-emerald-500/10 text-emerald-500"
                      }`}
                    >
                      {post.scope === "BUILDING" ? "ساختمان" : "محله"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-fg-secondary text-xs" dir="ltr">
                    {new Date(post.created_at).toLocaleDateString("fa-IR")}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/posts/${post.id}`}
                        className="flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs text-fg-secondary transition hover:border-brand-500/30 hover:bg-brand-500/5 hover:text-brand-500"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        جزئیات
                      </Link>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        post.is_active
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-rose-500/10 text-rose-500"
                      }`}
                    >
                      {post.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* صفحه‌بندی */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-fg-secondary">مجموع: {data.count} پست</p>
        <div className="flex gap-2">
          {data.previous && (
            <Link
              href={`/dashboard/posts?page=${Number(page) - 1}${scope ? `&scope=${scope}` : ""}`}
              className="rounded-lg border border-border-base px-4 py-2 text-sm text-fg-secondary hover:bg-brand-500/5"
            >
              قبلی
            </Link>
          )}
          {data.next && (
            <Link
              href={`/dashboard/posts?page=${Number(page) + 1}${scope ? `&scope=${scope}` : ""}`}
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
